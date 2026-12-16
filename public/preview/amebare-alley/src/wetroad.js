// ─────────────────────────────────────────────────────────────────────────────
// 雨晴横丁 — wet asphalt road with planar reflections
// Custom ribbon geometry following the alley centreline. A mirror camera renders
// the scene into a HalfFloat render target (oblique near plane clips below the
// road); the road shader projects that image back in world space and mixes:
//   • mirror-sharp reflective puddles (Fresnel, animated rain ripples)
//   • vertically streaked, blurred damp asphalt sheen
//   • matte dry high patches
//   • asphalt albedo with tar-trench repairs, cracks, faded paint & fallen petals
// HDR linear output (renderer.toneMapping = NoToneMapping, post handles grading).
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import {
  PATH_START, PATH_END, ROAD_HALF, SUN_DIR, pathPoint, pathAngle, centerX,
} from './layout.js';

const ROAD_Z0 = PATH_START - 4;   // -40
const ROAD_Z1 = PATH_END + 8;     // 56
const SEG_LEN = 0.5;
const LAT_SEGS = 6;

const VERT = /* glsl */`
attribute vec2 aPath;
uniform mat4 uTextureMatrix;

varying vec2 vPath;
varying vec3 vWorld;
varying vec4 vReflCoord;
varying float vFogDepth;

#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
  varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
#endif

void main() {
  vec4 wp = modelMatrix * vec4( position, 1.0 );
  vWorld = wp.xyz;
  vPath = aPath;
  vReflCoord = uTextureMatrix * wp;
  vec4 mv = viewMatrix * wp;
  vFogDepth = -mv.z;
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    vDirectionalShadowCoord[ 0 ] = directionalShadowMatrix[ 0 ] * vec4( wp.xyz + vec3( 0.0, 0.015, 0.0 ), 1.0 );
  #endif
  gl_Position = projectionMatrix * mv;
}
`;

const FRAG = /* glsl */`
#include <common>
#include <packing>
#include <shadowmap_pars_fragment>

uniform sampler2D tReflection;
uniform sampler2D tAsphalt;
uniform sampler2D tAsphaltN;
uniform sampler2D tAsphaltR;

uniform float uTime;
uniform float uWetness;
uniform float uPuddleBias;
uniform float uDryness;
uniform float uRipple;
uniform float uDistortion;
uniform float uReflectionStrength;
uniform float uReflectionBlur;
uniform float uPaint;
uniform float uSunSpec;
uniform float uFogDensity;
uniform float uDebug;

uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmbientColor;
uniform vec3 uFogColor;

varying vec2 vPath;
varying vec3 vWorld;
varying vec4 vReflCoord;
varying float vFogDepth;

// ── noise ────────────────────────────────────────────────────────────────────
float hash12( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * 0.1031 );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.x + p3.y ) * p3.z );
}
vec2 hash22( vec2 p ) {
  vec3 p3 = fract( vec3( p.xyx ) * vec3( 0.1031, 0.1030, 0.0973 ) );
  p3 += dot( p3, p3.yzx + 33.33 );
  return fract( ( p3.xx + p3.yz ) * p3.zy );
}
float vnoise( vec2 p ) {
  vec2 i = floor( p );
  vec2 f = fract( p );
  vec2 u = f * f * ( 3.0 - 2.0 * f );
  float a = hash12( i );
  float b = hash12( i + vec2( 1.0, 0.0 ) );
  float c = hash12( i + vec2( 0.0, 1.0 ) );
  float d = hash12( i + vec2( 1.0, 1.0 ) );
  return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y );
}
float fbm3( vec2 p ) {
  float s = 0.0;
  float a = 0.5;
  mat2 R = mat2( 0.80, -0.60, 0.60, 0.80 );
  for ( int i = 0; i < 3; i ++ ) {
    s += a * vnoise( p );
    p = R * p * 2.03 + 17.7;
    a *= 0.5;
  }
  return s / 0.875;
}
float fbm4( vec2 p ) {
  float s = 0.0;
  float a = 0.5;
  mat2 R = mat2( 0.80, -0.60, 0.60, 0.80 );
  for ( int i = 0; i < 4; i ++ ) {
    s += a * vnoise( p );
    p = R * p * 2.03 + 17.7;
    a *= 0.5;
  }
  return s / 0.9375;
}

// Expanding raindrop rings in shallow water. Sparse because the rain has cleared.
vec2 rippleGrad( vec2 p, float t ) {
  vec2 g = vec2( 0.0 );
  for ( int i = 0; i < 2; i ++ ) {
    vec2 q = p * ( 1.0 + float( i ) * 0.37 ) + float( i ) * 11.3;
    vec2 cell = floor( q );
    vec2 f = fract( q ) - 0.5;
    float h = hash12( cell + float( i ) * 3.17 );
    float tt = fract( t * 0.42 + h * 7.31 );
    vec2 center = ( hash22( cell + 1.7 ) - 0.5 ) * 0.62;
    vec2 d = f - center;
    float r = length( d ) + 1e-4;
    float ringR = tt * 0.44;
    float env = ( 1.0 - tt ) * ( 1.0 - tt ) * smoothstep( 0.035, 0.0, abs( r - ringR ) );
    float wave = sin( ( r - ringR ) * 62.0 ) * env;
    g += ( d / r ) * wave;
  }
  return g;
}

void main() {
  float lat = vPath.y;
  float z = vPath.x;
  float al = abs( lat );
  vec2 uvA = vec2( lat, z );

  // ── Puddle & wetness fields (metres) ───────────────────────────────────────
  // Standing water gathers in the wheel ruts and along the gutters; the crown of the
  // lane stays merely damp, and broad patches stay drier, so the mirror is broken up
  // into discrete pools connected by dark, mid-roughness sheen.
  float edge = smoothstep( 1.02, 1.50, al );
  float rut = exp( - pow( ( al - 0.66 ) / 0.26, 2.0 ) );
  float crown = 1.0 - smoothstep( 0.0, 0.46, al );
  float n1 = fbm4( vec2( lat * 0.78 + 3.7, z * 0.30 + 1.3 ) );
  float n2 = fbm3( vec2( lat * 2.5 + 9.1, z * 1.10 + 4.2 ) );
  float fld = n1 * 0.64 + n2 * 0.20 + edge * 0.25 + rut * 0.15 - crown * 0.11 + 0.012;
  float thr = mix( 0.92, 0.632, uWetness ) + uPuddleBias * 0.12;
  float puddle = smoothstep( thr - 0.014, thr + 0.014, fld );
  puddle *= smoothstep( 0.15, 0.55, uWetness );
  float rim = smoothstep( thr - 0.045, thr - 0.005, fld ) * ( 1.0 - smoothstep( thr - 0.005, thr + 0.004, fld ) );
  // shallow-water halo just outside the mirror puddle (soaked, super-glossy film)
  float halo = smoothstep( thr - 0.085, thr - 0.012, fld ) * ( 1.0 - puddle );

  // damp vs. matte-dry patches: ragged dry islands on the crown and mid-lane
  float dryF = fbm4( vec2( lat * 0.62 + 21.0, z * 0.27 + 7.0 ) );
  float dryMask = smoothstep( 0.47, 0.63, dryF ) * ( 1.0 - edge * 0.85 ) * uDryness;
  dryMask *= 1.0 - smoothstep( thr - 0.16, thr - 0.03, fld );
  float wetDamp = clamp( 1.0 - dryMask * 0.92, 0.0, 1.0 ) * uWetness;
  // sheen breakup: wet streaks along the lane rather than an unbroken film
  float wetStreak = fbm3( vec2( lat * 3.1 + 5.0, z * 0.42 + 2.0 ) );
  wetDamp *= mix( 0.42, 1.0, smoothstep( 0.34, 0.66, wetStreak ) );
  float dampAmt = clamp( wetDamp * ( 1.0 - puddle ) + halo * 0.80, 0.0, 1.0 );

  // ── Long trench repairs (darker, smoother asphalt cuts) ────────────────────
  vec2 rp = vec2( lat, z ) * vec2( 1.05, 0.16 ) + vec2( 0.42, 3.1 );
  vec2 rc = floor( rp );
  vec2 rf = fract( rp );
  float rPresent = step( 0.60, hash12( rc + 7.7 ) );
  vec2 rIn = vec2( 0.17, 0.09 + 0.16 * hash12( rc + 2.3 ) );
  float w1 = ( vnoise( rp * 11.0 ) - 0.5 ) * 0.03;
  float w2 = ( vnoise( rp * 11.0 + 5.0 ) - 0.5 ) * 0.02;
  float inX = smoothstep( rIn.x, rIn.x + 0.012, rf.x + w1 ) * ( 1.0 - smoothstep( 0.988 - rIn.x, 1.0 - rIn.x, rf.x + w1 ) );
  float inY = smoothstep( rIn.y, rIn.y + 0.015, rf.y + w2 ) * ( 1.0 - smoothstep( 0.985 - rIn.y, 1.0 - rIn.y, rf.y + w2 ) );
  float repair = rPresent * inX * inY;

  // ── Cracks (isolines of a low-frequency field) ─────────────────────────────
  float cN = fbm4( vec2( lat * 2.1 + 5.0, z * 0.95 + 2.0 ) );
  float crack = 1.0 - smoothstep( 0.0, 0.020, abs( cN - 0.5 ) );
  crack *= smoothstep( 0.38, 0.60, fbm3( vec2( lat * 0.7 + 1.1, z * 0.33 + 4.0 ) ) );
  crack *= 1.0 - 0.75 * puddle;

  // ── Asphalt albedo (two scales of the library texture) ─────────────────────
  vec3 a1 = texture2D( tAsphalt, uvA * 0.40 + vec2( 0.13, 0.71 ) ).rgb;
  vec3 a2 = texture2D( tAsphalt, uvA * 1.07 + vec2( 0.57, 0.21 ) ).rgb;
  vec3 base = mix( a1, a2, 0.35 );
  float lumaB = dot( base, vec3( 0.299, 0.587, 0.114 ) );
  base = mix( vec3( lumaB ), base, 1.22 );
  float macro = fbm3( uvA * vec2( 0.33, 0.19 ) + 7.0 );
  base *= mix( 0.78, 1.16, macro );
  base = mix( base, base * vec3( 0.60, 0.61, 0.66 ), repair );
  base = mix( base, base * vec3( 0.30, 0.29, 0.28 ), crack * 0.88 );
  // grime along the gutter edge
  base *= 1.0 - 0.25 * smoothstep( 1.42, 1.60, al );

  // ── Faded paint: edge lines + stop bar before the bend ─────────────────────
  float wearN = fbm3( vec2( lat * 3.1 + 2.0, z * 2.3 + 1.0 ) );
  float wearC = fbm4( vec2( lat * 8.0 + 3.0, z * 6.0 + 3.0 ) );
  float gapN = fbm3( vec2( z * 0.33 + 0.7, 4.2 ) );
  float lineBand = smoothstep( 1.405, 1.418, al ) * ( 1.0 - smoothstep( 1.50, 1.515, al ) );
  float paintA = lineBand * smoothstep( 0.30, 0.52, wearN ) * smoothstep( 0.26, 0.52, wearC ) * smoothstep( 0.30, 0.44, gapN );
  float zb = z - 29.05;
  float barBand = smoothstep( 0.0, 0.012, zb ) * ( 1.0 - smoothstep( 0.30, 0.315, zb ) ) * ( 1.0 - smoothstep( 0.94, 0.96, al ) );
  paintA = max( paintA, barBand * smoothstep( 0.26, 0.52, wearN + wearC * 0.35 ) * 0.9 );
  paintA = clamp( paintA * uPaint, 0.0, 1.0 );

  // ── Wet darkening & composition of albedo ──────────────────────────────────
  float wetAll = clamp( wetDamp + puddle, 0.0, 1.0 );
  vec3 albedo = base;
  albedo *= mix( 1.0, 0.44, wetAll * 0.95 );
  albedo *= mix( 1.0, 0.52, puddle );
  albedo *= mix( 1.0, 0.80, repair * ( 1.0 - puddle ) );
  vec3 paintCol = vec3( 0.46, 0.45, 0.40 ) * mix( 0.72, 1.0, wearC ) * mix( 1.0, 0.42, wetAll );
  albedo = mix( albedo, paintCol, paintA * 0.80 );
  albedo *= 1.0 - rim * 0.30;
  albedo *= 1.0 - halo * 0.08;

  // ── Surface normals, water ripples ─────────────────────────────────────────
  vec3 nTex = texture2D( tAsphaltN, uvA * 0.62 + vec2( 0.31, 0.17 ) ).xyz * 2.0 - 1.0;
  vec3 roughTex3 = texture2D( tAsphaltR, uvA * 0.62 + vec2( 0.31, 0.17 ) ).rgb;
  float roughTex = roughTex3.r;
  vec2 nxy = nTex.xy * mix( 0.85, 0.28, puddle );
  vec2 rip = rippleGrad( vec2( lat * 1.75, z * 1.75 ), uTime ) * uRipple;
  vec2 wob = vec2(
    vnoise( uvA * vec2( 2.4, 1.3 ) + vec2( uTime * 0.10, 3.1 ) ),
    vnoise( uvA * vec2( 2.4, 1.3 ) + vec2( 7.7, uTime * 0.08 + 1.9 ) )
  ) - 0.5;
  rip += wob * 0.42;
  nxy = mix( nxy, rip * 0.85, clamp( puddle + halo * 0.6, 0.0, 1.0 ) );
  nxy = clamp( nxy, vec2( -1.2 ), vec2( 1.2 ) );

  // ── Planar reflection sampling ─────────────────────────────────────────────
  float rW = max( vReflCoord.w, 1e-4 );
  vec2 ruv = vReflCoord.xy / rW;
  float persp = clamp( rW * 0.55, 0.30, 1.7 );
  vec2 nDir = vec2( nxy.x, -nxy.y );

  // puddles: mirror-sharp, only ripple distortion
  vec2 uvP = ruv + nDir * ( uDistortion * 0.050 / persp ) * ( 0.55 + 0.45 * puddle );
  vec2 uvP2 = ruv + nDir * ( uDistortion * 0.030 / persp );
  // damp: stronger scatter
  vec2 uvD = ruv + nDir * ( uDistortion * 0.034 / persp );

  float pb = 0.0015 * uReflectionBlur;
  vec3 reflSharp = texture2D( tReflection, uvP ).rgb * 0.44
                 + texture2D( tReflection, uvP2 + vec2( 0.0, pb ) ).rgb * 0.14
                 + texture2D( tReflection, uvP2 - vec2( 0.0, pb ) ).rgb * 0.14
                 + texture2D( tReflection, uvP2 + vec2( pb, 0.0 ) ).rgb * 0.14
                 + texture2D( tReflection, uvP2 - vec2( pb, 0.0 ) ).rgb * 0.14;

  // damp asphalt: long vertical streaks (anisotropic blur, weighted toward the viewer)
  float sLen = mix( 0.075, 0.042, clamp( roughTex, 0.0, 1.0 ) ) * uReflectionBlur * ( 0.62 + 0.38 * wetDamp );
  sLen *= 1.0 - 0.35 * repair;
  vec3 reflStreak = vec3( 0.0 );
  float wSum = 0.0;
  #if QUALITY >= 2
    const int TAPS = 9;
  #elif QUALITY == 1
    const int TAPS = 7;
  #else
    const int TAPS = 5;
  #endif
  for ( int i = 0; i < TAPS; i ++ ) {
    float fi = ( float( i ) / float( TAPS - 1 ) ) * 2.0 - 1.0;
    float w = exp( - fi * fi * 2.6 );
    float jx = sin( fi * 17.3 + 1.7 ) * 0.0035 * ( 1.0 + abs( fi ) * 2.0 );
    vec2 o = vec2( jx, fi * sLen );
    reflStreak += texture2D( tReflection, uvD + o ).rgb * w;
    wSum += w;
  }
  reflStreak /= wSum;
  reflStreak *= 1.55;

  // ── Fresnel & combination ──────────────────────────────────────────────────
  vec3 V = normalize( cameraPosition - vWorld );
  float cosT = clamp( V.y, 0.0, 1.0 );
  float fres = pow( 1.0 - cosT, 5.0 );
  float Fp = clamp( 0.06 + 1.05 * fres, 0.0, 1.0 ) * puddle;
  float Fd = ( 0.030 + 0.97 * fres ) * dampAmt;
  float Ffilm = ( 1.0 - wetDamp ) * 0.022 * fres * ( 1.0 - puddle );

  vec3 refl = reflSharp * ( Fp * uReflectionStrength );
  refl += reflStreak * ( ( Fd * 0.92 + Ffilm ) * uReflectionStrength );
  // Keep the mirror cool & neutral: damp down green foliage/hedge reflections so the
  // road reads as wet slate with warm window accents rather than a green-tinted sheet.
  {
    float lumaR = dot( refl, vec3( 0.2126, 0.7152, 0.0722 ) );
    refl = mix( refl, vec3( lumaR ), 0.16 );
    float gExcess = max( refl.g - max( refl.r, refl.b ) * 1.06, 0.0 );
    refl.g -= gExcess * 0.62;
  }

  // ── Lighting (ambient + sun diffuse, shadowed) ─────────────────────────────
  float sunShadow = 1.0;
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow dls = directionalLightShadows[ 0 ];
    sunShadow = getShadow( directionalShadowMap[ 0 ], dls.shadowMapSize, dls.shadowIntensity, dls.shadowBias, dls.shadowRadius, vDirectionalShadowCoord[ 0 ] );
  #endif
  vec3 L = normalize( uSunDir );
  float ndl = max( L.y, 0.0 );
  vec3 lightAmb = uAmbientColor * ( 0.80 + 0.34 * cosT );
  vec3 lightSun = uSunColor * ndl * sunShadow;
  vec3 diffuse = albedo * ( lightAmb + lightSun );

  // grazing sun specular sheen on the wet film
  vec3 H = normalize( L + V );
  float nh = max( H.y, 0.0 );
  float gloss = mix( 48.0, 520.0, clamp( puddle + repair * dampAmt * 0.6, 0.0, 1.0 ) );
  float spec = pow( nh, gloss ) * ( 1.0 + gloss * 0.022 );
  spec *= sunShadow * smoothstep( 0.0, 0.08, ndl ) * uSunSpec;
  spec *= ( puddle * 0.9 + dampAmt * 0.26 + repair * 0.12 );
  vec3 specCol = uSunColor * spec;

  vec3 col = diffuse * ( 1.0 - 0.55 * puddle ) * ( 1.0 - 0.18 * dampAmt );
  col += refl + specCol;

  // ── Fallen petals / leaf flecks caught in puddles & gutter edges ───────────
  vec2 pp = vec2( lat, z ) * vec2( 7.2, 4.3 ) + vec2( 3.3, 1.7 );
  vec2 pc = floor( pp );
  vec2 pf = fract( pp ) - 0.5;
  float ph = hash12( pc + 1.3 );
  float pang = ph * 40.0;
  mat2 prot = mat2( cos( pang ), -sin( pang ), sin( pang ), cos( pang ) );
  vec2 pr = prot * ( pf - ( hash22( pc + 4.1 ) - 0.5 ) * 0.55 );
  float petal = step( 0.905, ph ) * ( 1.0 - smoothstep( 0.075, 0.115, length( pr * vec2( 1.9, 1.0 ) ) ) );
  petal *= smoothstep( 0.20, 0.80, max( puddle, edge * 0.8 ) );
  petal *= smoothstep( 0.3, 0.6, wetDamp + puddle ) * ( 1.0 - repair );
  vec3 pcol = mix( vec3( 0.48, 0.31, 0.28 ), vec3( 0.52, 0.42, 0.25 ), step( 0.45, hash12( pc + 9.2 ) ) );
  col = mix( col, pcol * ( lightAmb * 1.25 + lightSun * 1.6 ), petal * 0.9 );

  // ── Fog (matches scene.fog FogExp2) ────────────────────────────────────────
  if ( uFogDensity > 0.0 ) {
    float fogF = 1.0 - exp( - uFogDensity * uFogDensity * vFogDepth * vFogDepth );
    col = mix( col, uFogColor, clamp( fogF, 0.0, 1.0 ) );
  }

  // ── Debug views ────────────────────────────────────────────────────────────
  if ( uDebug > 0.5 ) {
    if ( uDebug < 1.5 ) col = vec3( puddle );
    else if ( uDebug < 2.5 ) col = vec3( dampAmt );
    else if ( uDebug < 3.5 ) col = vec3( repair );
    else if ( uDebug < 4.5 ) col = albedo * 5.0;
    else if ( uDebug < 5.5 ) col = refl;
    else if ( uDebug < 6.5 ) col = vec3( paintA, crack, petal );
    else col = vec3( fld );
  }

  gl_FragColor = vec4( col, 1.0 );
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

function buildRoadGeometry() {
  const segs = Math.round((ROAD_Z1 - ROAD_Z0) / SEG_LEN);
  const cols = LAT_SEGS + 1;
  const rowVerts = cols;
  const count = (segs + 1) * rowVerts;
  const pos = new Float32Array(count * 3);
  const aPath = new Float32Array(count * 2);
  const idx = [];
  let p = 0;
  let q = 0;
  for (let i = 0; i <= segs; i++) {
    const z = ROAD_Z0 + (ROAD_Z1 - ROAD_Z0) * (i / segs);
    for (let j = 0; j <= LAT_SEGS; j++) {
      const lat = -ROAD_HALF + (2 * ROAD_HALF) * (j / LAT_SEGS);
      const pt = pathPoint(z, lat, 0);
      pos[p++] = pt.x;
      pos[p++] = 0;
      pos[p++] = pt.z;
      aPath[q++] = z;
      aPath[q++] = lat;
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < LAT_SEGS; j++) {
      const a = i * rowVerts + j;
      const b = a + rowVerts;
      // +y up winding: (a, b, a+1) check: a=(z0,lat0), b=(z1,lat0), c=(z0,lat1)
      // v1 = b-a ≈ +z, v2 = (a+1)-a ≈ +x → cross(+z, +x) = +y  ✓
      idx.push(a, b, a + 1);
      idx.push(a + 1, b, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aPath', new THREE.BufferAttribute(aPath, 2));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  geo.computeBoundingBox();
  return geo;
}

/**
 * createWetRoad(scene, textures, options)
 * @returns {{ mesh, update, renderReflection, setSize, setQuality, uniforms, dispose }}
 */
export function createWetRoad(scene, textures, options = {}) {
  const qualityKey = options.quality || 'high';
  const geometry = buildRoadGeometry();

  // HalfFloat RT when the platform can render to it, else fall back to 8-bit.
  function pickType(renderer) {
    try {
      const ext = renderer.extensions;
      if (ext.has('EXT_color_buffer_half_float') || ext.has('EXT_color_buffer_float')) {
        return THREE.HalfFloatType;
      }
    } catch { /* ignore */ }
    return THREE.UnsignedByteType;
  }

  let rt = null;
  let rtW = 0;
  let rtH = 0;

  const uniforms = {
    ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights),
    tReflection: { value: null },
    tAsphalt: { value: textures.raw('asphalt', 'map', 1, 1) },
    tAsphaltN: { value: textures.raw('asphalt', 'normalMap', 1, 1) },
    tAsphaltR: { value: textures.raw('asphalt', 'roughnessMap', 1, 1) },
    uTextureMatrix: { value: new THREE.Matrix4() },
    uTime: { value: 0 },
    uWetness: { value: options.wetness ?? 1.0 },
    uPuddleBias: { value: options.puddleBias ?? 0.0 },
    uDryness: { value: options.dryness ?? 1.0 },
    uRipple: { value: options.ripple ?? 0.55 },
    uDistortion: { value: options.distortion ?? 1.0 },
    uReflectionStrength: { value: options.reflectionStrength ?? 1.0 },
    uReflectionBlur: { value: options.reflectionBlur ?? 1.0 },
    uPaint: { value: options.paint ?? 1.0 },
    uSunSpec: { value: options.sunSpec ?? 1.0 },
    uFogDensity: { value: 0 },
    uDebug: { value: 0 },
    uSunDir: { value: new THREE.Vector3(SUN_DIR.x, SUN_DIR.y, SUN_DIR.z).normalize() },
    uSunColor: { value: new THREE.Color(0.92, 0.50, 0.24) },
    uAmbientColor: { value: new THREE.Color(0.105, 0.135, 0.235) },
    uFogColor: { value: new THREE.Color(0x3e4064) },
  };

  const material = new THREE.ShaderMaterial({
    name: 'WetRoadMaterial',
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
    lights: true,
    fog: false,
    defines: { QUALITY: 2 },
  });
  material.extensions = { derivatives: false };

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'WetRoad';
  mesh.receiveShadow = true;
  mesh.castShadow = false;
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  mesh.updateMatrix();
  mesh.renderOrder = 0;
  mesh.userData.noReflect = true;
  scene.add(mesh);

  // ── Mirror camera state ────────────────────────────────────────────────────
  const mirrorCamera = new THREE.PerspectiveCamera();
  mirrorCamera.matrixAutoUpdate = true;
  const _camPos = new THREE.Vector3();
  const _camQuat = new THREE.Quaternion();
  const _dir = new THREE.Vector3();
  const _target = new THREE.Vector3();
  const _up = new THREE.Vector3();
  const _planeNormal = new THREE.Vector3(0, 1, 0);
  const _planeOrigin = new THREE.Vector3(0, 0, 0);
  const _plane = new THREE.Plane();
  const _clip = new THREE.Vector4();
  const _q = new THREE.Vector4();
  const _texMat = new THREE.Matrix4();
  const CLIP_BIAS = 0.003;

  let rendererRef = null;
  let lastCamera = null;

  function ensureTarget(renderer) {
    if (rt) return;
    rendererRef = renderer;
    const type = pickType(renderer);
    rt = new THREE.WebGLRenderTarget(Math.max(2, rtW), Math.max(2, rtH), {
      type,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: true,
      stencilBuffer: false,
      generateMipmaps: false,
    });
    rt.texture.name = 'WetRoadReflection';
    rt.texture.wrapS = THREE.ClampToEdgeWrapping;
    rt.texture.wrapT = THREE.ClampToEdgeWrapping;
    rt.texture.colorSpace = THREE.NoColorSpace;
    uniforms.tReflection.value = rt.texture;
  }

  function setSize(w, h) {
    const nw = Math.max(2, Math.min(2048, Math.floor(w)));
    const nh = Math.max(2, Math.min(1536, Math.floor(h)));
    if (nw === rtW && nh === rtH) return;
    rtW = nw;
    rtH = nh;
    if (rt) rt.setSize(rtW, rtH);
  }

  // Default size (main will override via setReflectionSize)
  if (typeof window !== 'undefined') {
    setSize(Math.floor(window.innerWidth * 0.5), Math.floor(window.innerHeight * 0.5));
  } else {
    setSize(640, 360);
  }

  function setQuality(q) {
    const def = q === 'low' ? 0 : q === 'medium' ? 1 : 2;
    if (material.defines.QUALITY !== def) {
      material.defines.QUALITY = def;
      material.needsUpdate = true;
    }
  }
  setQuality(qualityKey);

  function renderReflection(renderer, camera) {
    if (!camera || !renderer) return;
    if (!rt) ensureTarget(renderer);
    if (!rt || rtW < 2 || rtH < 2) return;
    lastCamera = camera;

    camera.updateMatrixWorld();
    camera.getWorldPosition(_camPos);
    camera.getWorldQuaternion(_camQuat);
    _dir.set(0, 0, -1).applyQuaternion(_camQuat);

    // Mirror camera across the plane y = 0
    const mc = mirrorCamera;
    mc.position.set(_camPos.x, -_camPos.y, _camPos.z);
    _target.set(_camPos.x + _dir.x * 4, -(_camPos.y + _dir.y * 4), _camPos.z + _dir.z * 4);
    _up.set(0, 1, 0).applyQuaternion(_camQuat);
    _up.y = -_up.y;
    mc.up.copy(_up);
    mc.lookAt(_target);
    mc.near = camera.near;
    mc.far = camera.far;
    mc.updateMatrixWorld(true);
    mc.projectionMatrix.copy(camera.projectionMatrix);

    // Oblique near plane = road plane (clips everything below y = 0)
    _plane.setFromNormalAndCoplanarPoint(_planeNormal, _planeOrigin);
    _plane.applyMatrix4(mc.matrixWorldInverse);
    _clip.set(_plane.normal.x, _plane.normal.y, _plane.normal.z, _plane.constant);
    const pm = mc.projectionMatrix;
    _q.x = (Math.sign(_clip.x) + pm.elements[8]) / pm.elements[0];
    _q.y = (Math.sign(_clip.y) + pm.elements[9]) / pm.elements[5];
    _q.z = -1.0;
    _q.w = (1.0 + pm.elements[10]) / pm.elements[14];
    _clip.multiplyScalar(2.0 / _clip.dot(_q));
    pm.elements[2] = _clip.x;
    pm.elements[6] = _clip.y;
    pm.elements[10] = _clip.z + 1.0 - CLIP_BIAS;
    pm.elements[14] = _clip.w;
    mc.projectionMatrixInverse.copy(pm).invert();

    // Projective texture matrix: world position -> reflection RT uv
    _texMat.set(
      0.5, 0.0, 0.0, 0.5,
      0.0, 0.5, 0.0, 0.5,
      0.0, 0.0, 0.5, 0.5,
      0.0, 0.0, 0.0, 1.0
    );
    _texMat.multiply(pm);
    _texMat.multiply(mc.matrixWorldInverse);
    uniforms.uTextureMatrix.value.copy(_texMat);

    // Render reflection pass (hide the road itself)
    const prevTarget = renderer.getRenderTarget();
    const prevAutoClear = renderer.autoClear;
    const prevXr = renderer.xr.enabled;
    const wasVisible = mesh.visible;
    mesh.visible = false;

    renderer.setRenderTarget(rt);
    if (renderer.autoClear === false) renderer.clear();
    renderer.render(scene, mc);

    mesh.visible = wasVisible;
    renderer.setRenderTarget(prevTarget);
    renderer.autoClear = prevAutoClear;
    renderer.xr.enabled = prevXr;
  }

  // Fog sync (scene.fog may be FogExp2 or Fog)
  let fogSeen = null;
  function syncFog() {
    const fog = scene.fog;
    if (!fog) { uniforms.uFogDensity.value = 0; return; }
    if (fog !== fogSeen) {
      fogSeen = fog;
      uniforms.uFogColor.value.copy(fog.color);
    }
    if (fog.isFogExp2) {
      uniforms.uFogDensity.value = fog.density;
    } else if (fog.isFog) {
      uniforms.uFogDensity.value = 0.004; // rough equivalent; world designed for FogExp2
    }
  }

  function update(time, camera) {
    uniforms.uTime.value = time || 0;
    syncFog();
    if (camera) lastCamera = camera;
  }

  function dispose() {
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();
    if (rt) rt.dispose();
    rt = null;
  }

  return {
    mesh,
    get material() { return material; },
    update,
    renderReflection,
    setSize,
    setQuality,
    uniforms,
    dispose,
  };
}
