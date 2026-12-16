// ─────────────────────────────────────────────────────────────────────────────
// 雨晴横丁 / AMEBARE ALLEY — HDR post pipeline (Three.js r170 core only, no addons)
//
//   const post = createPostPipeline(renderer, scene, camera, options)
//   post.render(dt, elapsed)
//   post.setSize(width, height, pixelRatio)
//   post.setQuality('high' | 'medium' | 'low')
//   post.getExposure() / post.getLuminance()
//   post.uniforms   <- plain object of tunable numbers (mutate freely)
//
// Flow per frame:
//   scene (linear HDR, HalfFloat MSAA) → luminance chain (log average)
//   → GPU auto-exposure adaptation (1×1 ping-pong, asymmetric smooth)
//   → exposure-aware bright pass → 6-level bloom down/up chain
//   → composite: barrel distortion, chromatic aberration, ACES filmic tonemap,
//     teal-shadow / warm-highlight split tone, saturation, sRGB, s-curve
//     contrast, vignette, 24 fps film grain, dither → canvas.
//
// The renderer must stay on THREE.NoToneMapping (this pipeline owns tone mapping).
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';

const QUAD_VS = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// 1. scene → tiny luminance RT: stores weighted (log2 lum, weight, linear lum)
const LUM_INIT_FS = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene;
uniform vec2 uTexel;      // 1 / sceneSize
uniform vec2 uAspect;     // (1, h/w) style centre weighting
void main() {
  vec2 uv = vUv;
  vec3 c = texture2D(tScene, uv + vec2(-1.0, -1.0) * uTexel).rgb;
  c += texture2D(tScene, uv + vec2( 1.0, -1.0) * uTexel).rgb;
  c += texture2D(tScene, uv + vec2(-1.0,  1.0) * uTexel).rgb;
  c += texture2D(tScene, uv + vec2( 1.0,  1.0) * uTexel).rgb;
  c = max(c * 0.25, 0.0);
  c = min(c, vec3(48.0));                              // clamp fireflies
  float lum = max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 0.0);
  lum = clamp(lum, 0.012, 48.0);
  vec2 q = (uv - 0.5) * vec2(1.0, 0.72);
  float w = 0.38 + 0.62 * exp(-dot(q, q) * 5.5);       // centre-weighted metering
  float ll = log2(lum);
  gl_FragColor = vec4(ll * w, w, lum * w, 1.0);
}
`;

// 2. factor-4 box-ish downsample of the luminance sums (4 bilinear taps = 4×4 src texels)
const LUM_DOWN_FS = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;      // 1 / srcSize
void main() {
  vec2 uv = vUv;
  vec4 a = texture2D(tSrc, uv + vec2(-1.0, -1.0) * uTexel);
  vec4 b = texture2D(tSrc, uv + vec2( 1.0, -1.0) * uTexel);
  vec4 c = texture2D(tSrc, uv + vec2(-1.0,  1.0) * uTexel);
  vec4 d = texture2D(tSrc, uv + vec2( 1.0,  1.0) * uTexel);
  gl_FragColor = (a + b + c + d) * 0.25;
}
`;

// 3. final 1×1 reduction over the tiny luminance image
const LUM_FINAL_FS = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uSize;       // src dimensions
void main() {
  vec4 sum = vec4(0.0);
  for (int y = 0; y < 24; y++) {
    for (int x = 0; x < 24; x++) {
      if (float(x) < uSize.x && float(y) < uSize.y) {
        sum += texture2D(tSrc, (vec2(float(x), float(y)) + 0.5) / uSize);
      }
    }
  }
  gl_FragColor = sum;
}
`;

// 4. exposure adaptation (1×1 ping-pong)
const ADAPT_FS = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tLum;
uniform sampler2D tPrev;
uniform float uDt;
uniform float uKey;
uniform float uMinExp;
uniform float uMaxExp;
uniform float uTauUp;     // exposure rising (scene got darker) — slower
uniform float uTauDown;   // exposure falling (scene got brighter) — faster
void main() {
  vec4 l = texture2D(tLum, vec2(0.5));
  float wsum = max(l.g, 1e-6);
  float logAvg = l.r / wsum;
  float avgLum = exp2(logAvg);
  float target = clamp(uKey / max(avgLum, 1e-4), uMinExp, uMaxExp);
  float prev = texture2D(tPrev, vec2(0.5)).r;
  if (prev <= 1e-5) prev = target;                     // first frame: snap
  float tau = target > prev ? uTauUp : uTauDown;
  float k = 1.0 - exp(-uDt / max(tau, 1e-3));
  float expv = mix(prev, target, k);
  gl_FragColor = vec4(expv, avgLum, logAvg, 1.0);
}
`;

// 5. encode exposure + luminance into an 8-bit 1×1 RT for CPU readback
const READOUT_FS = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tExp;
uniform float uAuto;
uniform float uFixed;
uniform float uBias;
void main() {
  vec4 e = texture2D(tExp, vec2(0.5));
  float eff = mix(uFixed, e.r, uAuto) * uBias;
  float r = clamp((log2(max(eff, 1e-4)) + 6.0) / 11.0, 0.0, 1.0);
  float g = clamp((log2(max(e.g, 1e-4)) + 12.0) / 24.0, 0.0, 1.0);
  gl_FragColor = vec4(r, g, 0.0, 1.0);
}
`;

// 6. bloom prefilter: exposure-aware soft-knee bright pass, Karis-averaged
const BLOOM_PREFILTER_FS = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene;
uniform sampler2D tExp;
uniform vec2 uTexel;      // 1 / sceneSize
uniform float uThreshold;
uniform float uAuto;
uniform float uBias;
void main() {
  vec2 uv = vUv;
  vec3 s0 = texture2D(tScene, uv + vec2(-1.0, -1.0) * uTexel).rgb;
  vec3 s1 = texture2D(tScene, uv + vec2( 1.0, -1.0) * uTexel).rgb;
  vec3 s2 = texture2D(tScene, uv + vec2(-1.0,  1.0) * uTexel).rgb;
  vec3 s3 = texture2D(tScene, uv + vec2( 1.0,  1.0) * uTexel).rgb;
  s0 = min(max(s0, 0.0), vec3(64.0));
  s1 = min(max(s1, 0.0), vec3(64.0));
  s2 = min(max(s2, 0.0), vec3(64.0));
  s3 = min(max(s3, 0.0), vec3(64.0));
  // Karis average to suppress single-pixel fireflies (avoids bloom flicker)
  float w0 = 1.0 / (1.0 + dot(s0, vec3(0.2126, 0.7152, 0.0722)) * 0.25);
  float w1 = 1.0 / (1.0 + dot(s1, vec3(0.2126, 0.7152, 0.0722)) * 0.25);
  float w2 = 1.0 / (1.0 + dot(s2, vec3(0.2126, 0.7152, 0.0722)) * 0.25);
  float w3 = 1.0 / (1.0 + dot(s3, vec3(0.2126, 0.7152, 0.0722)) * 0.25);
  vec3 col = (s0 * w0 + s1 * w1 + s2 * w2 + s3 * w3) / (w0 + w1 + w2 + w3);

  float expv = mix(1.0, texture2D(tExp, vec2(0.5)).r, uAuto) * uBias;
  col *= expv;

  float br = max(col.r, max(col.g, col.b));
  float thresh = uThreshold;
  float knee = thresh * 0.65;
  float soft = clamp(br - thresh + knee, 0.0, 2.0 * knee);
  soft = soft * soft / (4.0 * knee + 1e-4);
  float contrib = max(soft, br - thresh) / max(br, 1e-4);
  gl_FragColor = vec4(col * contrib, 1.0);
}
`;

// 7. 13-tap downsample (Call-of-Duty style; clean, flicker-free)
const BLOOM_DOWN_FS = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tSrc;
uniform vec2 uTexel;      // 1 / srcSize
vec3 T(vec2 uv) { return texture2D(tSrc, uv).rgb; }
void main() {
  vec2 uv = vUv;
  vec2 ts = uTexel;
  vec3 A = T(uv + ts * vec2(-2.0, -2.0));
  vec3 B = T(uv + ts * vec2( 0.0, -2.0));
  vec3 C = T(uv + ts * vec2( 2.0, -2.0));
  vec3 D = T(uv + ts * vec2(-2.0,  0.0));
  vec3 E = T(uv);
  vec3 F = T(uv + ts * vec2( 2.0,  0.0));
  vec3 G = T(uv + ts * vec2(-2.0,  2.0));
  vec3 H = T(uv + ts * vec2( 0.0,  2.0));
  vec3 I = T(uv + ts * vec2( 2.0,  2.0));
  vec3 J = T(uv + ts * vec2(-1.0, -1.0));
  vec3 K = T(uv + ts * vec2( 1.0, -1.0));
  vec3 L = T(uv + ts * vec2(-1.0,  1.0));
  vec3 M = T(uv + ts * vec2( 1.0,  1.0));
  vec3 outC = E * 0.125
            + (A + C + G + I) * 0.03125
            + (B + D + F + H) * 0.0625
            + (J + K + L + M) * 0.125;
  gl_FragColor = vec4(outC, 1.0);
}
`;

// 8. 9-tap tent upsample + add the matching down level
const BLOOM_UP_FS = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tSmall;
uniform sampler2D tBase;
uniform vec2 uTexel;      // 1 / smallSize
uniform float uWeight;
void main() {
  vec2 uv = vUv;
  vec2 ts = uTexel;
  vec3 c = texture2D(tSmall, uv + ts * vec2(-1.0, -1.0)).rgb
         + texture2D(tSmall, uv + ts * vec2( 0.0, -1.0)).rgb * 2.0
         + texture2D(tSmall, uv + ts * vec2( 1.0, -1.0)).rgb
         + texture2D(tSmall, uv + ts * vec2(-1.0,  0.0)).rgb * 2.0
         + texture2D(tSmall, uv).rgb * 4.0
         + texture2D(tSmall, uv + ts * vec2( 1.0,  0.0)).rgb * 2.0
         + texture2D(tSmall, uv + ts * vec2(-1.0,  1.0)).rgb
         + texture2D(tSmall, uv + ts * vec2( 0.0,  1.0)).rgb * 2.0
         + texture2D(tSmall, uv + ts * vec2( 1.0,  1.0)).rgb;
  c *= 0.0625;
  vec3 base = texture2D(tBase, uv).rgb;
  gl_FragColor = vec4(c + base * uWeight, 1.0);
}
`;

// 9. final composite
const COMPOSITE_FS = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene;
uniform sampler2D tBloom;
uniform sampler2D tExp;
uniform vec2  uResolution;
uniform float uTime;
uniform float uAuto;
uniform float uBias;
uniform float uDistortion;
uniform float uChroma;
uniform float uVignette;
uniform float uSaturation;
uniform float uContrast;
uniform float uGrain;
uniform float uBloomStrength;
uniform float uShadowTint;
uniform float uHighlightTint;
uniform float uShadowLift;

// ── ACES filmic (Stephen Hill RRT+ODT fit, same as three.js ACESFilmicToneMapping) ──
const mat3 ACES_IN = mat3(
  vec3(0.59719, 0.07600, 0.02840),
  vec3(0.35458, 0.90834, 0.13383),
  vec3(0.04823, 0.01566, 0.83777)
);
const mat3 ACES_OUT = mat3(
  vec3( 1.60475, -0.10208, -0.00327),
  vec3(-0.53108,  1.10813, -0.07276),
  vec3(-0.07367, -0.00605,  1.07602)
);
vec3 RRTAndODTFit(vec3 v) {
  vec3 a = v * (v + 0.0245786) - 0.000090537;
  vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081;
  return a / b;
}
vec3 ACESFitted(vec3 color) {
  color = ACES_IN * color;
  color = RRTAndODTFit(color);
  color = ACES_OUT * color;
  return clamp(color, 0.0, 1.0);
}

vec3 linearToSRGB(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// barrel distortion on centred coords p ∈ [-1,1] (aspect-corrected, radial)
vec2 distortP(vec2 p, float k, float aspect) {
  vec2 pc = vec2(p.x * aspect, p.y);
  float r2 = dot(pc, pc);
  float f = (1.0 + k * r2) / (1.0 + k * (aspect * aspect + 1.0));
  return vec2(pc.x / aspect, pc.y) * f;
}

void main() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float cornerR2 = aspect * aspect + 1.0;

  vec2 p = vUv * 2.0 - 1.0;
  vec2 pc = vec2(p.x * aspect, p.y);
  float r2n = dot(pc, pc) / cornerR2;       // 0 centre → 1 corners

  float k = uDistortion;
  float ca = uChroma * 0.012;

  // chromatic aberration grows toward the edges
  vec2 uvR = distortP(p * (1.0 + ca * r2n), k, aspect) * 0.5 + 0.5;
  vec2 uvG = distortP(p, k, aspect) * 0.5 + 0.5;
  vec2 uvB = distortP(p * (1.0 - ca * r2n), k, aspect) * 0.5 + 0.5;

  float adapted = texture2D(tExp, vec2(0.5)).r;
  float exposure = mix(1.0, adapted, uAuto) * uBias;

  vec3 col;
  col.r = texture2D(tScene, uvR).r;
  col.g = texture2D(tScene, uvG).g;
  col.b = texture2D(tScene, uvB).b;
  col = max(col, vec3(0.0));
  col = min(col, vec3(400.0));

  vec3 bloom = max(texture2D(tBloom, uvG).rgb, vec3(0.0));
  col += bloom * uBloomStrength;

  // exposure + ACES ( /0.6 matches three.js ACESFilmicToneMapping scaling)
  col = ACESFitted(col * (exposure / 0.6));

  // ── grade on display-linear ────────────────────────────────────────────────
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float shMask = 1.0 - smoothstep(0.015, 0.28, lum);
  float hiMask = smoothstep(0.32, 0.92, lum);
  col *= mix(vec3(1.0), vec3(0.80, 0.96, 1.16), shMask * uShadowTint);
  col *= mix(vec3(1.0), vec3(1.10, 1.02, 0.88), hiMask * uHighlightTint);
  // gentle shadow lift for readable darks (in linear display space)
  col += vec3(0.35, 0.65, 1.0) * uShadowLift * shMask * (1.0 - smoothstep(0.0, 0.10, lum));

  lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = max(mix(vec3(lum), col, uSaturation), vec3(0.0));

  // ── sRGB ───────────────────────────────────────────────────────────────────
  col = linearToSRGB(col);

  // contrast: smooth s-curve with slope = uContrast at 0.5, endpoints fixed
  col = clamp(col, 0.0, 1.0);
  col += 4.0 * (uContrast - 1.0) * col * (1.0 - col) * (col - 0.5);
  col = clamp(col, 0.0, 1.0);

  // vignette
  float vig = smoothstep(0.28, 1.12, r2n);
  col *= 1.0 - uVignette * vig;

  // film grain: 24 fps stepped, fine (per-pixel), strongest in mids/shadows
  float frame = floor(uTime * 24.0);
  vec2 gp = floor(gl_FragCoord.xy);
  float g1 = hash12(gp + vec2(frame * 37.0, frame * 17.0));
  float g2 = hash12(gp * 1.31 + vec2(11.0 + frame * 13.0, 53.0 - frame * 29.0));
  float gn = g1 + g2 - 1.0;                                 // triangular [-1,1]
  float gl = dot(col, vec3(0.299, 0.587, 0.114));
  float gAmp = uGrain * (1.0 - 0.55 * smoothstep(0.40, 1.0, gl));
  col += gn * gAmp;

  // dither to hide 8-bit banding in sky gradients
  col += (hash12(gp + vec2(0.5, 0.5)) - 0.5) / 255.0;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function qualitySamples(q) {
  if (q === 'low' || q === 0) return 0;
  if (q === 'medium' || q === 1) return 2;
  return 4;
}

function makeMat(fs, uniforms, extra = {}) {
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: QUAD_VS,
    fragmentShader: fs,
    depthTest: false,
    depthWrite: false,
    fog: false,
    toneMapped: false,
    ...extra,
  });
}

/**
 * createPostPipeline(renderer, scene, camera, options)
 * options: { quality?: 'high'|'medium'|'low', width?, height?, pixelRatio?, ...uniform overrides }
 *   - numeric uniform overrides are copied into `uniforms`; boolean `autoExposure` is honoured too
 */
export function createPostPipeline(renderer, scene, camera, options = {}) {
  // ── public tunable uniforms (plain numbers) ────────────────────────────────
  const uniforms = {
    autoExposure: 1,          // 1 = GPU auto exposure on, 0 = fixed (fixedExposure)
    exposureBias: 1.0,        // EV-style multiplier applied after adaptation
    key: 0.07,                // target average log luminance (scene linear)
    fixedExposure: 1.0,       // used when autoExposure = 0
    distortion: 0.085,        // barrel lens distortion strength
    chroma: 0.30,             // chromatic aberration at corners
    grain: 0.035,             // film grain amplitude (sRGB units)
    bloomStrength: 0.30,      // bloom composite strength
    bloomThreshold: 1.25,     // bright-pass threshold (display-referred, after exposure)
    vignette: 0.40,           // vignette depth
    saturation: 1.05,
    contrast: 1.08,
    shadowTint: 0.55,         // teal/blue push in shadows
    highlightTint: 0.60,      // warm push in highlights
    shadowLift: 0.018,        // cool lift of the deepest shadows (readability)
    minExposure: 0.35,
    maxExposure: 1.40,
    adaptUp: 0.80,            // seconds (tau) when exposure must rise (scene darker)
    adaptDown: 0.45,          // seconds (tau) when exposure must fall (scene brighter)
  };
  for (const k of Object.keys(uniforms)) {
    if (typeof options[k] === 'number') uniforms[k] = options[k];
  }
  if (typeof options.autoExposure === 'boolean') uniforms.autoExposure = options.autoExposure ? 1 : 0;

  let quality = options.quality || 'high';
  let samples = qualitySamples(quality);
  let W = 2, H = 2;
  let pixelRatio = 1;

  // capability detection (graceful fallback to 8-bit RTs)
  let hdrType = THREE.UnsignedByteType;
  const isWebGL2 = renderer.capabilities && renderer.capabilities.isWebGL2;
  if (isWebGL2 !== false) {
    const ok = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
    if (ok) hdrType = THREE.HalfFloatType;
  }

  // ── fullscreen quad ────────────────────────────────────────────────────────
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadScene = new THREE.Scene();
  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const quad = new THREE.Mesh(quadGeo, null);
  quad.frustumCulled = false;
  quadScene.add(quad);

  const RT_OPTS = {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: hdrType,
    depthBuffer: false,
    stencilBuffer: false,
    generateMipmaps: false,
  };

  // ── materials ──────────────────────────────────────────────────────────────
  const lumInitMat = makeMat(LUM_INIT_FS, {
    tScene: { value: null },
    uTexel: { value: new THREE.Vector2(1, 1) },
    uAspect: { value: new THREE.Vector2(1, 1) },
  });
  const lumDownMat = makeMat(LUM_DOWN_FS, {
    tSrc: { value: null },
    uTexel: { value: new THREE.Vector2(1, 1) },
  });
  const lumFinalMat = makeMat(LUM_FINAL_FS, {
    tSrc: { value: null },
    uSize: { value: new THREE.Vector2(1, 1) },
  });
  const adaptMat = makeMat(ADAPT_FS, {
    tLum: { value: null },
    tPrev: { value: null },
    uDt: { value: 0.016 },
    uKey: { value: 0.07 },
    uMinExp: { value: 0.35 },
    uMaxExp: { value: 1.40 },
    uTauUp: { value: 0.80 },
    uTauDown: { value: 0.45 },
  });
  const readoutMat = makeMat(READOUT_FS, {
    tExp: { value: null },
    uAuto: { value: 1 },
    uFixed: { value: 1 },
    uBias: { value: 1 },
  });
  const prefilterMat = makeMat(BLOOM_PREFILTER_FS, {
    tScene: { value: null },
    tExp: { value: null },
    uTexel: { value: new THREE.Vector2(1, 1) },
    uThreshold: { value: 1.25 },
    uAuto: { value: 1 },
    uBias: { value: 1 },
  });
  const bloomDownMat = makeMat(BLOOM_DOWN_FS, {
    tSrc: { value: null },
    uTexel: { value: new THREE.Vector2(1, 1) },
  });
  const bloomUpMat = makeMat(BLOOM_UP_FS, {
    tSmall: { value: null },
    tBase: { value: null },
    uTexel: { value: new THREE.Vector2(1, 1) },
    uWeight: { value: 1.0 },
  });
  const compositeMat = makeMat(COMPOSITE_FS, {
    tScene: { value: null },
    tBloom: { value: null },
    tExp: { value: null },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uAuto: { value: 1 },
    uBias: { value: 1 },
    uDistortion: { value: 0.085 },
    uChroma: { value: 0.30 },
    uVignette: { value: 0.40 },
    uSaturation: { value: 1.05 },
    uContrast: { value: 1.08 },
    uGrain: { value: 0.035 },
    uBloomStrength: { value: 0.30 * 0.2 },
    uShadowTint: { value: 0.55 },
    uHighlightTint: { value: 0.60 },
    uShadowLift: { value: 0.018 },
  });

  const allMaterials = [lumInitMat, lumDownMat, lumFinalMat, adaptMat, readoutMat, prefilterMat, bloomDownMat, bloomUpMat, compositeMat];

  // ── render targets ─────────────────────────────────────────────────────────
  let rtScene = null;
  let lumRT = [];       // 4 downsample levels
  let lumFinalRT = null;
  let expRT = [null, null];
  let expIdx = 0;
  let encRT = null;
  const BLOOM_LEVELS = 6;
  let bloomDown = [];
  let bloomUp = [];     // upsample / accumulation targets (levels 0..4)
  let sizes = null;

  function disposeTargets() {
    const list = [rtScene, lumFinalRT, encRT, ...lumRT, ...expRT, ...bloomDown, ...bloomUp];
    for (const t of list) if (t && t.dispose) t.dispose();
    rtScene = null; lumRT = []; lumFinalRT = null; expRT = [null, null]; encRT = null; bloomDown = []; bloomUp = [];
  }

  function resize() {
    disposeTargets();

    rtScene = new THREE.WebGLRenderTarget(W, H, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: hdrType,
      depthBuffer: true,
      stencilBuffer: false,
      samples: samples,
      generateMipmaps: false,
    });

    // luminance chain (factor 4 each step, then 1×1)
    let lw = Math.max(2, Math.floor(W / 4));
    let lh = Math.max(2, Math.floor(H / 4));
    lumRT = [];
    for (let i = 0; i < 4; i++) {
      lumRT.push(new THREE.WebGLRenderTarget(lw, lh, { ...RT_OPTS, depthBuffer: false }));
      lw = Math.max(1, Math.ceil(lw / 4));
      lh = Math.max(1, Math.ceil(lh / 4));
    }
    lumFinalRT = new THREE.WebGLRenderTarget(1, 1, { ...RT_OPTS, depthBuffer: false });

    const flash = new Float32Array(4); // unused; kept for clarity
    expRT = [
      new THREE.WebGLRenderTarget(1, 1, { ...RT_OPTS, depthBuffer: false }),
      new THREE.WebGLRenderTarget(1, 1, { ...RT_OPTS, depthBuffer: false }),
    ];
    expIdx = 0;
    encRT = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false,
      generateMipmaps: false,
    });

    // bloom down chain: level 0 = half res, then halve
    bloomDown = [];
    bloomUp = [];
    let bw = Math.max(2, Math.floor(W / 2));
    let bh = Math.max(2, Math.floor(H / 2));
    for (let i = 0; i < BLOOM_LEVELS; i++) {
      bloomDown.push(new THREE.WebGLRenderTarget(bw, bh, { ...RT_OPTS, depthBuffer: false }));
      if (i < BLOOM_LEVELS - 1) {
        bloomUp.push(new THREE.WebGLRenderTarget(bw, bh, { ...RT_OPTS, depthBuffer: false }));
      }
      bw = Math.max(2, Math.ceil(bw / 2));
      bh = Math.max(2, Math.ceil(bh / 2));
    }

    sizes = {
      lum: lumRT.map((t) => [t.width, t.height]),
      bloomDown: bloomDown.map((t) => [t.width, t.height]),
      bloomUp: bloomUp.map((t) => [t.width, t.height]),
    };
  }

  function drawQuad(material, target) {
    quad.material = material;
    renderer.setRenderTarget(target);
    renderer.render(quadScene, quadCam);
  }

  // ── readback buffer ────────────────────────────────────────────────────────
  const _buf = new Uint8Array(4);
  const _v2 = new THREE.Vector2();
  let _expCache = 1;
  let _lumCache = 0.18;

  function readStat() {
    try {
      renderer.readRenderTargetPixels(encRT, 0, 0, 1, 1, _buf);
      const r = _buf[0] / 255;
      const g = _buf[1] / 255;
      _expCache = Math.pow(2, r * 11 - 6);
      _lumCache = Math.pow(2, g * 24 - 12);
    } catch (e) {
      /* target not readable — keep last cached values */
    }
    return _buf;
  }

  // ── sizing / quality ───────────────────────────────────────────────────────
  function setSize(width, height, pr) {
    pixelRatio = pr || 1;
    const w = Math.max(2, Math.floor(width * pixelRatio));
    const h = Math.max(2, Math.floor(height * pixelRatio));
    if (w === W && h === H && rtScene) return;
    W = w; H = h;
    resize();
  }

  function setQuality(q) {
    quality = q;
    const s = qualitySamples(q);
    if (s === samples) return;
    samples = s;
    if (rtScene) resize();
  }

  function getExposure() {
    if (!encRT) return _expCache;
    readStat();
    return _expCache;
  }

  function getLuminance() {
    if (!encRT) return _lumCache;
    readStat();
    return _lumCache;
  }

  // ── main render ────────────────────────────────────────────────────────────
  const _size = { width: 0, height: 0 };

  function render(dt, elapsed) {
    if (!rtScene) {
      renderer.getDrawingBufferSize(_v2);
      setSize(_v2.x, _v2.y, 1);
    }
    const d = Math.min(Math.max(dt || 0, 0), 0.1);
    const time = elapsed || 0;

    // 1) scene → HDR target
    renderer.setRenderTarget(rtScene);
    renderer.clear(true, true, true);
    renderer.render(scene, camera);

    // 2) luminance chain: scene → lum0 (log-lum init) → lum1 → lum2 → lum3 → 1×1
    lumInitMat.uniforms.tScene.value = rtScene.texture;
    lumInitMat.uniforms.uTexel.value.set(1 / W, 1 / H);
    drawQuad(lumInitMat, lumRT[0]);
    for (let i = 1; i < 4; i++) {
      lumDownMat.uniforms.tSrc.value = lumRT[i - 1].texture;
      lumDownMat.uniforms.uTexel.value.set(1 / lumRT[i - 1].width, 1 / lumRT[i - 1].height);
      drawQuad(lumDownMat, lumRT[i]);
    }
    lumFinalMat.uniforms.tSrc.value = lumRT[3].texture;
    lumFinalMat.uniforms.uSize.value.set(lumRT[3].width, lumRT[3].height);
    drawQuad(lumFinalMat, lumFinalRT);

    // 3) exposure adaptation (ping-pong 1×1)
    const prev = expRT[expIdx];
    const next = expRT[1 - expIdx];
    adaptMat.uniforms.tLum.value = lumFinalRT.texture;
    adaptMat.uniforms.tPrev.value = prev.texture;
    adaptMat.uniforms.uDt.value = d > 0 ? d : 1 / 60;
    adaptMat.uniforms.uKey.value = uniforms.key;
    adaptMat.uniforms.uMinExp.value = uniforms.minExposure;
    adaptMat.uniforms.uMaxExp.value = uniforms.maxExposure;
    adaptMat.uniforms.uTauUp.value = uniforms.adaptUp;
    adaptMat.uniforms.uTauDown.value = uniforms.adaptDown;
    drawQuad(adaptMat, next);
    expIdx = 1 - expIdx;

    // 4) readout encode (8-bit 1×1)
    readoutMat.uniforms.tExp.value = next.texture;
    readoutMat.uniforms.uAuto.value = uniforms.autoExposure > 0.5 ? 1 : 0;
    readoutMat.uniforms.uFixed.value = uniforms.fixedExposure;
    readoutMat.uniforms.uBias.value = uniforms.exposureBias;
    drawQuad(readoutMat, encRT);

    // 5) bloom
    prefilterMat.uniforms.tScene.value = rtScene.texture;
    prefilterMat.uniforms.tExp.value = next.texture;
    prefilterMat.uniforms.uTexel.value.set(1 / W, 1 / H);
    prefilterMat.uniforms.uThreshold.value = uniforms.bloomThreshold;
    prefilterMat.uniforms.uAuto.value = uniforms.autoExposure > 0.5 ? 1 : 0;
    prefilterMat.uniforms.uBias.value = uniforms.exposureBias;
    drawQuad(prefilterMat, bloomDown[0]);
    for (let i = 1; i < BLOOM_LEVELS; i++) {
      bloomDownMat.uniforms.tSrc.value = bloomDown[i - 1].texture;
      bloomDownMat.uniforms.uTexel.value.set(1 / bloomDown[i - 1].width, 1 / bloomDown[i - 1].height);
      drawQuad(bloomDownMat, bloomDown[i]);
    }
    // upsample: cur = down[last]; up[i] = tent(cur) + down[i] * weight
    let small = bloomDown[BLOOM_LEVELS - 1];
    for (let i = BLOOM_LEVELS - 2; i >= 0; i--) {
      bloomUpMat.uniforms.tSmall.value = small.texture;
      bloomUpMat.uniforms.tBase.value = bloomDown[i].texture;
      bloomUpMat.uniforms.uTexel.value.set(1 / small.width, 1 / small.height);
      bloomUpMat.uniforms.uWeight.value = 1.0;
      drawQuad(bloomUpMat, bloomUp[i]);
      small = bloomUp[i];
    }
    const bloomTex = bloomUp[0].texture;

    // 6) composite → canvas
    const cu = compositeMat.uniforms;
    cu.tScene.value = rtScene.texture;
    cu.tBloom.value = bloomTex;
    cu.tExp.value = next.texture;
    cu.uResolution.value.set(W, H);
    cu.uTime.value = time;
    cu.uAuto.value = uniforms.autoExposure > 0.5 ? 1 : 0;
    cu.uBias.value = uniforms.exposureBias;
    cu.uDistortion.value = uniforms.distortion;
    cu.uChroma.value = uniforms.chroma;
    cu.uVignette.value = uniforms.vignette;
    cu.uSaturation.value = uniforms.saturation;
    cu.uContrast.value = uniforms.contrast;
    cu.uGrain.value = uniforms.grain;
    cu.uBloomStrength.value = uniforms.bloomStrength * 0.2;
    cu.uShadowTint.value = uniforms.shadowTint;
    cu.uHighlightTint.value = uniforms.highlightTint;
    cu.uShadowLift.value = uniforms.shadowLift;
    drawQuad(compositeMat, null);

    renderer.setRenderTarget(null);
  }

  // initial size: explicit options.width/height/pixelRatio, else the renderer's buffer
  renderer.getDrawingBufferSize(_v2);
  if (typeof options.width === 'number' && typeof options.height === 'number' && options.width > 0 && options.height > 0) {
    setSize(options.width, options.height, typeof options.pixelRatio === 'number' ? options.pixelRatio : 1);
  } else {
    setSize(_v2.x || 2, _v2.y || 2, 1);
  }

  function dispose() {
    disposeTargets();
    for (const m of allMaterials) m.dispose();
    quadGeo.dispose();
  }

  return {
    render,
    setSize,
    setQuality,
    getExposure,
    getLuminance,
    uniforms,
    dispose,
    get quality() { return quality; },
    get width() { return W; },
    get height() { return H; },
    get hdr() { return hdrType === THREE.HalfFloatType; },
  };
}

export default createPostPipeline;
