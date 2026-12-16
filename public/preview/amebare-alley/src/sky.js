// ─────────────────────────────────────────────────────────────────────────────
// 雨晴横丁 / AMEBARE ALLEY — magic-hour sky dome (GLSL, Three.js r170 core only)
//
//   createSky(scene, renderer, options) -> { mesh, sunDir, envMap, update, setQuality, uniforms }
//
// - Inverted dome (depthTest/depthWrite off, renderOrder -1000) that recentres on
//   whatever camera is active (main camera OR the planar-reflection virtual
//   camera) so the world-space ray direction from (worldPos - cameraPosition)
//   is always exact and the sky shows up correctly in the road reflection.
// - Procedural golden-hour → blue-hour gradient, towering 入道雲 cumulonimbus
//   (cauliflower-eroded noise field + 2D light-march towards the sun for
//   volumetric shading + rim/transmission glow), high cirrus streaks, sun disc
//   and horizon glow. Outputs linear HDR — post.js owns tone mapping.
// - Builds a PMREM environment from the sky and assigns scene.environment.
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { SUN_DIR } from './layout.js';

const SKY_VERT = /* glsl */ `
varying vec3 vWorldPos;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const SKY_FRAG = /* glsl */ `
precision highp float;

varying vec3 vWorldPos;

uniform vec3  uSunDir;
uniform float uTime;
uniform float uDrift;
uniform int   uOct;         // fbm octaves for the main cumulus shape (3..5)
uniform float uThreshold;   // coverage threshold (in fbm σ units)
uniform float uTower;       // art-directed tower lobes strength
uniform float uDetail;      // billow erosion amplitude
uniform float uCirrus;      // cirrus opacity multiplier
uniform float uSunPower;    // sun disc / glow HDR multiplier
uniform float uShowClouds;  // debug: 1 normal

// ── noise ────────────────────────────────────────────────────────────────────
vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy) * 2.0 - 1.0;
}

// gradient noise, sd ≈ 0.176
float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash22(i), f);
  float b = dot(hash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// fbm, sd ≈ 0.103 (5 oct) .. 0.13 (2 oct)
float fbm(vec2 p, int oct) {
  const mat2 M = mat2(1.624, -1.218, 1.218, 1.624);
  float amp = 0.5, sum = 0.0, norm = 0.0;
  for (int i = 0; i < 6; i++) {
    if (i >= oct) break;
    sum += amp * gnoise(p);
    norm += amp;
    p = M * p + vec2(13.7, 7.1);
    amp *= 0.52;
  }
  return sum / norm;
}

// billow: mean ≈ 0.14, sd ≈ 0.07
float billow(vec2 p, int oct) {
  const mat2 M = mat2(1.64, -1.23, 1.23, 1.64);
  float amp = 0.5, sum = 0.0, norm = 0.0;
  for (int i = 0; i < 4; i++) {
    if (i >= oct) break;
    sum += amp * abs(gnoise(p));
    norm += amp;
    p = M * p + vec2(5.3, 17.9);
    amp *= 0.5;
  }
  return sum / norm;
}

float gauss(float x, float w) {
  float t = x / w;
  return exp(-t * t);
}

// Cloud ceiling projection of the view ray.
// r ≈ 0 zenith, 1.0 ≈ 43°, 1.35 ≈ 30°, 1.72 ≈ 20°, 2.4 ≈ 10°, 4.17 horizon.
vec2 cloudQ(vec3 d) {
  float dy = max(d.y, 0.0);
  return vec2(d.x, d.z) / (dy + 0.24);
}

// Map cloud-plane coords to noise space: radial distance is compressed
// (sqrt) so isotropic noise blobs become vertically towering structures on
// screen, while staying continuous at the zenith.
vec2 qToP(vec2 q) {
  float r = length(q);
  vec2 dir = q / max(r, 1e-4);
  return dir * (sqrt(r) * 1.35);
}

// ── cumulus coverage field (units: fbm σ ≈ 0.72) ────────────────────────────
float towerLobes(float relAz, float r) {
  float rBase = smoothstep(4.20, 3.20, r);
  float t = 0.0;
  // hero tower just right of the sun (rises to ~45°)
  t += 1.55 * gauss(relAz - 0.50, 0.20) * smoothstep(0.95, 1.22, r) * rBase;
  // second tower left of the sun
  t += 1.20 * gauss(relAz + 0.60, 0.16) * smoothstep(1.10, 1.45, r) * rBase;
  // far-right cluster
  t += 1.10 * gauss(relAz - 1.02, 0.20) * smoothstep(1.12, 1.50, r) * rBase;
  // far-left cluster
  t += 0.95 * gauss(relAz + 1.25, 0.18) * smoothstep(1.28, 1.68, r) * rBase;
  // anti-solar cloud bank (lower, pink-lit)
  t += 1.25 * gauss(3.14159 - abs(relAz), 0.95) * smoothstep(1.16, 1.66, r) * rBase;
  // low horizon cumulus band all around
  t += 0.88 * smoothstep(2.02, 2.62, r) * smoothstep(4.20, 3.55, r);
  return t;
}

float cumulusCov(vec2 q, vec2 wind, int oct, bool artistic) {
  float r = length(q);
  vec2 dir = q / max(r, 1e-4);
  vec2 sH = normalize(uSunDir.xz);
  // azimuth relative to sun azimuth: 0 toward the sun, positive to the right
  float relAz = atan(sH.y * dir.x - sH.x * dir.y, dot(sH, dir));

  vec2 p = qToP(q) + wind;
  // large-scale domain warp → irregular non-grid cloud masses
  vec2 w = vec2(
    gnoise(p * 0.42 + vec2(4.2, 1.3)),
    gnoise(p * 0.42 + vec2(9.7, 6.1))
  ) * 1.5;
  float f = fbm(p * 1.15 + w, oct) * 7.0;
  float t = artistic ? towerLobes(relAz, r) * uTower : 0.0;
  return f + t - uThreshold;
}

// cauliflower erosion: billow lumps that break up the coverage boundary
float cumulusErode(vec2 q, vec2 wind, int fineOct) {
  float r = length(q);
  float fade = 1.0 - smoothstep(1.6, 3.8, r) * 0.8;
  vec2 p = qToP(q) + wind * 0.8;
  float mid  = (billow(p * 2.35 + vec2(1.7, 8.3), 3) - 0.14) * 5.4;
  float fine = (billow(p * 5.80 + vec2(7.1, 2.4), fineOct) - 0.14) * 3.0 * fade;
  return (mid + fine) * uDetail;
}

float cumulusErodeFine(vec2 q, vec2 wind) {
  float r = length(q);
  float fade = 1.0 - smoothstep(1.5, 3.4, r);
  vec2 p = qToP(q) + wind * 0.8;
  float micro = (billow(p * 13.0 + vec2(3.3, 5.9), 2) - 0.14) * 2.2 * fade;
  return micro * uDetail;
}

// ── sky gradient ─────────────────────────────────────────────────────────────
vec3 skyBase(vec3 d) {
  float h = max(d.y, 0.0);
  float dl = length(d.xz);
  vec2 hd = dl > 1e-4 ? d.xz / dl : vec2(0.0, 1.0);
  vec2 sH = normalize(uSunDir.xz);
  float sa = dot(hd, sH);
  float w = pow(smoothstep(-0.55, 1.0, sa), 2.0);

  vec3 zenCol    = vec3(0.004, 0.013, 0.060);
  vec3 upperCol  = mix(vec3(0.008, 0.022, 0.085), vec3(0.020, 0.042, 0.140), w);
  vec3 midCol    = mix(vec3(0.018, 0.036, 0.150), vec3(0.080, 0.052, 0.230), w);
  vec3 lowMidCol = mix(vec3(0.050, 0.045, 0.170), vec3(0.230, 0.068, 0.215), pow(w, 1.4));
  vec3 bandCol   = mix(vec3(0.120, 0.075, 0.235), vec3(0.500, 0.110, 0.170), pow(w, 1.5));
  vec3 horCol    = mix(vec3(0.170, 0.105, 0.235), vec3(1.050, 0.330, 0.065), pow(w, 1.4));

  vec3 col = zenCol;
  col = mix(col, upperCol,  smoothstep(0.92, 0.22, h));
  col = mix(col, midCol,    exp(-pow(h / 0.40, 1.8)));
  col = mix(col, lowMidCol, exp(-pow(h / 0.19, 1.8)));
  col = mix(col, bandCol,   exp(-pow(h / 0.085, 1.9)));
  col = mix(col, horCol,    exp(-pow(h / 0.032, 1.5)));

  // belt of Venus: dusty rose band on the anti-solar side
  float anti = smoothstep(0.05, -0.75, sa);
  col = mix(col, vec3(0.22, 0.10, 0.15), anti * exp(-pow((h - 0.07) / 0.06, 2.0)) * 0.50);

  // below horizon → dark ground haze
  col = mix(col, vec3(0.018, 0.020, 0.036), smoothstep(0.0, -0.06, d.y));
  return col;
}

// ── sun glow + disc ──────────────────────────────────────────────────────────
vec3 sunGlow(vec3 d) {
  float sd = clamp(dot(d, uSunDir), -1.0, 1.0);
  float ang = acos(sd);
  vec3 c = vec3(0.0);
  // Kept deliberately modest around the sun so the bloom pass sees a halo, not a
  // white-out: at exposure 1.4 the disc peaks ~20× display white, the inner glow
  // sits just above bloom threshold.
  c += vec3(0.95, 0.48, 0.18) * exp(-ang * 9.0) * 0.42;
  c += vec3(0.55, 0.26, 0.14) * exp(-ang * 2.6) * 0.30;
  c += vec3(1.00, 0.72, 0.40) * smoothstep(0.020, 0.0085, ang) * 14.0;

  // long golden sheen hugging the horizon around the sun azimuth
  float dl = length(d.xz);
  float sa = dl > 1e-4 ? dot(d.xz / dl, normalize(uSunDir.xz)) : 0.0;
  float sheen = pow(max(sa, 0.0), 12.0) * exp(-abs(d.y - uSunDir.y) * 46.0);
  c += vec3(0.95, 0.40, 0.11) * sheen * 0.30;
  return c * uSunPower;
}

// ── cirrus ───────────────────────────────────────────────────────────────────
vec4 cirrusLayer(vec3 d, vec2 wind) {
  if (d.y < -0.02) return vec4(0.0);
  vec2 p = qToP(cloudQ(d)) + wind * 0.6;
  const mat2 R = mat2(0.94, -0.34, 0.34, 0.94);
  vec2 pr = R * p;
  vec2 sp = vec2(pr.x * 0.55, pr.y * 2.9) + vec2(5.0, 2.0);
  vec2 w = vec2(gnoise(sp * 0.5 + vec2(3.7, 1.1)), gnoise(sp * 0.5 + vec2(8.1, 5.5))) * 1.2;
  float f = fbm(sp + w, 5) * 7.0;
  float pmask = smoothstep(-0.4, 0.9, fbm(p * 0.45 + vec2(13.0, 4.0), 2) * 7.0);
  float a = smoothstep(0.55, 2.4, f);
  a = a * a * (0.35 + 0.65 * pmask) * 0.42 * smoothstep(-0.01, 0.08, d.y) * uCirrus;

  float sunProx = smoothstep(0.10, 0.95, dot(d, uSunDir));
  float low = exp(-max(d.y, 0.0) * 3.2);
  vec3 c = mix(vec3(0.12, 0.11, 0.24), vec3(0.50, 0.26, 0.34), sunProx * (0.4 + 0.6 * low));
  c = mix(c, vec3(1.05, 0.42, 0.20), low * 0.65 * sunProx);
  return vec4(c, clamp(a, 0.0, 0.6));
}

// ── cumulus layer ────────────────────────────────────────────────────────────
vec4 cumulusLayer(vec3 d, vec2 wind, vec3 skyCol) {
  if (d.y < 0.0) return vec4(0.0);
  vec2 q = cloudQ(d);
  float r = length(q);
  float raw0 = cumulusCov(q, wind, uOct, true) + cumulusErode(q, wind, 2) + cumulusErodeFine(q, wind);
  float dens = smoothstep(0.0, 0.55, raw0);
  float horizonFade = 1.0 - smoothstep(4.02, 4.24, r);
  dens *= horizonFade;
  if (dens < 0.002) return vec4(0.0);

  // light march toward the sun azimuth (the sun is low → mostly horizontal)
  vec2 L = normalize(uSunDir.xz);
  float s = 0.075 + 0.062 * r;
  // near step: directional slope of the billow surface → puffy micro shading
  vec2 qn = q + L * s * 0.42;
  float rawN = cumulusCov(qn, wind, 4, true) + cumulusErode(qn, wind, 2);
  float slope = (raw0 - rawN) * 1.9;
  float localLit = smoothstep(-0.75, 0.75, slope);
  // big steps: self-shadowing towards the sun
  float d2 = smoothstep(0.0, 0.55, cumulusCov(q + L * s * 1.50, wind, 3, true));
  float d3 = smoothstep(0.0, 0.55, cumulusCov(q + L * s * 3.00, wind, 3, true));
  float d4 = smoothstep(0.0, 0.55, cumulusCov(q + L * s * 5.20, wind, 3, true));
  float d5 = smoothstep(0.0, 0.55, cumulusCov(q + L * s * 8.00, wind, 3, true));
  float occ = d2 * 0.32 + d3 * 0.27 + d4 * 0.23 + d5 * 0.18;
  float bigLight = exp(-occ * 2.4);

  float sunProx = smoothstep(0.0, 0.90, dot(d, uSunDir));
  float back = pow(max(dot(d, uSunDir), 0.0), 3.0);
  float lit = clamp(bigLight * (0.10 + 0.98 * localLit), 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.05, 0.62, dens);
  float glow = edge * exp(-occ * 1.5) * (0.10 + 0.90 * back);

  vec3 shd  = mix(vec3(0.022, 0.020, 0.070), vec3(0.020, 0.024, 0.082), sunProx);
  vec3 embr = mix(vec3(0.060, 0.036, 0.085), vec3(0.440, 0.125, 0.050), sunProx);
  vec3 litC = mix(vec3(0.290, 0.125, 0.140), vec3(1.050, 0.340, 0.060), sunProx);
  vec3 hotC = mix(vec3(0.420, 0.190, 0.180), vec3(2.150, 0.900, 0.280), sunProx);

  vec3 col = mix(shd, embr, smoothstep(0.0, 0.58, lit));
  col = mix(col, litC, smoothstep(0.38, 1.0, lit));
  col += hotC * glow * 0.50;

  // aerial perspective (mostly on the cool side)
  float haze = smoothstep(2.8, 4.2, r) * 0.30 * (1.0 - sunProx * 0.8);
  col = mix(col, skyCol, haze);

  return vec4(col, dens);
}

void main() {
  vec3 d = normalize(vWorldPos - cameraPosition);

  vec3 col = skyBase(d);
  col += sunGlow(d);

  vec2 wind = vec2(uTime * 0.014, uTime * 0.005) * uDrift;

  // cirrus behind cumulus
  vec4 cir = cirrusLayer(d, wind);
  col = mix(col, cir.rgb, cir.a);

  // cumulus
  if (uShowClouds > 0.5) {
    vec4 cum = cumulusLayer(d, wind, col);
    col = mix(col, cum.rgb, cum.a);
  }

  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

function qualityOctaves(q) {
  if (q === 'low' || q === 0) return 3;
  if (q === 'medium' || q === 1) return 4;
  return 5;
}

/**
 * createSky(scene, renderer, options)
 * options: { sunDir?, environmentIntensity?, quality?, drift?, threshold?, tower?, detail?, cirrus?, sunPower? }
 */
export function createSky(scene, renderer, options = {}) {
  const sunSrc = options.sunDir || SUN_DIR;
  const sunDir = new THREE.Vector3(sunSrc.x, sunSrc.y, sunSrc.z).normalize();

  const uniforms = {
    uSunDir: { value: sunDir.clone() },
    uTime: { value: 0 },
    uDrift: { value: options.drift !== undefined ? options.drift : 1.0 },
    uOct: { value: qualityOctaves(options.quality || 'high') },
    uThreshold: { value: options.threshold !== undefined ? options.threshold : 0.72 },
    uTower: { value: options.tower !== undefined ? options.tower : 1.0 },
    uDetail: { value: options.detail !== undefined ? options.detail : 0.55 },
    uCirrus: { value: options.cirrus !== undefined ? options.cirrus : 1.0 },
    uSunPower: { value: options.sunPower !== undefined ? options.sunPower : 1.0 },
    uShowClouds: { value: 1.0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    toneMapped: false,
  });

  const geometry = new THREE.SphereGeometry(1, 64, 40);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'SkyDome';
  mesh.scale.setScalar(8.0);
  mesh.renderOrder = -1000;
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = true;

  const _tmp = new THREE.Vector3();
  const Y_OFFSET = 0.35;

  // Recentre on whatever camera is rendering (main camera or planar-reflection camera).
  mesh.onBeforeRender = function (_renderer, _scene, camera) {
    camera.getWorldPosition(_tmp);
    mesh.position.set(_tmp.x, _tmp.y - Y_OFFSET, _tmp.z);
    mesh.updateMatrixWorld(true);
  };

  scene.add(mesh);

  // ── PMREM environment from the sky ─────────────────────────────────────────
  const envScene = new THREE.Scene();
  const envMesh = new THREE.Mesh(geometry, material);
  envMesh.scale.setScalar(1.0);
  envMesh.renderOrder = -1000;
  envMesh.frustumCulled = false;
  envScene.add(envMesh);

  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null;
  let envMap = null;
  try {
    envRT = pmrem.fromScene(envScene, 0, 0.1, 100);
    envMap = envRT.texture;
  } catch (err) {
    console.warn('[sky] PMREM env generation failed, continuing without env map:', err && err.message);
  }
  pmrem.dispose();
  envScene.remove(envMesh);

  if (envMap) {
    scene.environment = envMap;
    scene.environmentIntensity = options.environmentIntensity !== undefined ? options.environmentIntensity : 0.9;
  }

  function update(time, camera) {
    uniforms.uTime.value = time;
    if (camera) {
      camera.getWorldPosition(_tmp);
      mesh.position.set(_tmp.x, _tmp.y - Y_OFFSET, _tmp.z);
      mesh.updateMatrixWorld(true);
    }
  }

  function setQuality(q) {
    uniforms.uOct.value = qualityOctaves(q);
  }

  return { mesh, sunDir, envMap, envRenderTarget: envRT, update, setQuality, uniforms, material, geometry };
}

export default createSky;
