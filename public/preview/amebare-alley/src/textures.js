// ─────────────────────────────────────────────────────────────────────────────
// 雨晴横丁 / AMEBARE ALLEY — procedural texture library (agent TEX)
//
//   import { createTextureLibrary } from './textures.js';
//   const tex = createTextureLibrary({ anisotropy: 8 });
//
// Exports a single factory `createTextureLibrary(options)` returning:
//   { names, pbr, raw, standard, canvasTexture, dispose, info, timings }
//
// 10 guaranteed tileable PBR sets (albedo `map` + tangent-space `normalMap` +
// `roughnessMap`). Everything is generated procedurally on 2D canvases from
// typed-array noise fields, wrapped for seamless tiling, 1024×1024 by default
// (override with options.size = 512 etc.). No images, fonts or network.
//
// TEXTURE               WORLD SCALE (1 repeat)   UV NOTES / TINT USAGE
// ───────────────────── ───────────────────────── ─────────────────────────────────────────────
// asphalt               2.5 m                   v = along the road, u across. Final colour (pass
//                                               0xffffff / very light tint). Subtle: road shader
//                                               layers puddles/cracks on top.
// concrete              2.0 m                   u = along wall, v = up wall (drip streaks start at
//                                               the TOP of the image, v = 0 → so flip repeatY if your
//                                               V axis runs upward, or map v with v=0 at top).
//                                               TINT-READY: multiply by 0xd8d6d0…0xffffff.
// stucco                2.2 m                   v = up the wall (top of image = top of wall tile).
//                                               TINT-READY: neutral light plaster; multiply by wall
//                                               tint 0xe8e0d0…0xfff4e4 range (recommended tint light:
//                                               e.g. 0xf0e6d6 cream, 0xe6e2dc grey, 0xe8d6c8 salmon).
// woodDark              1.6 m                   8 horizontal clapboards per tile; u = along wall,
//                                               v = DOWN the wall (shadow sits under each upper
//                                               board). Final colour (0xffffff), gentle warm tint ok.
// woodGrey              1.6 m                   same clapboard layout, bleached/flaking. Final colour.
// woodFence             1.5 m                   vertical boards, v = DOWN (wet streaks run toward
//                                               bottom, nails at 12 % and 88 %). Final colour.
// roofTile              1.2 m                   x = along eave (4 pantile columns), y = DOWN the
//                                               slope (4 courses; upper course laps over lower). If
//                                               your roof V axis runs up-slope, use repeatY = -n or
//                                               swap axes. Final colour (dark slate blue + lichen).
// stoneMoss             1.8 m                   retaining wall, v = up. Final colour.
// metalSiding           1.5 m                   8 vertical ribs per tile, horizontal lap seam at
//                                               image TOP and BOTTOM (v = 0 seam, v = 1 lap).
//                                               TINT-READY: light painted steel; multiply by wall
//                                               tint (0xc8d0d0…0xfff8f0 or saturated paint colours).
// bark                  0.8 m                   vertical furrows along v (v = trunk axis).
//                                               Final colour.
//
// All procedural generation is deterministic (fixed internal seeds).
// Performance: every field sampled on the plain pixel grid is evaluated once per
// row into a small Float32Array (makeRowFiller), and x-only terms (pantile profile,
// rib profile, wheel-track bands, board wobble…) are precomputed per column, which
// keeps all 10 sets well inside the load budget (~1.4 s at 1024² on an M1).
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';

const TEXTURE_NAMES = Object.freeze([
  'asphalt', 'concrete', 'stucco', 'woodDark', 'woodGrey',
  'woodFence', 'roofTile', 'stoneMoss', 'metalSiding', 'bark',
]);

// World-scale metadata for other modules (also in comments above).
const TEXTURE_INFO = {
  asphalt:    { worldSize: 2.5, tintReady: false, color: 0xffffff, usage: 'road surface; v along road; final colour' },
  concrete:   { worldSize: 2.0, tintReady: true,  color: 0xe2e0da, usage: 'gutters, foundations, poles, curbs; multiply by light tint' },
  stucco:     { worldSize: 2.2, tintReady: true,  color: 0xf2ebe0, usage: 'plaster walls; multiply by wall tint (top of image = top of wall)' },
  woodDark:   { worldSize: 1.6, tintReady: false, color: 0xffffff, usage: 'dark umber clapboard; v down; final colour' },
  woodGrey:   { worldSize: 1.6, tintReady: false, color: 0xffffff, usage: 'weathered grey clapboard; v down; final colour' },
  woodFence:  { worldSize: 1.5, tintReady: false, color: 0xffffff, usage: 'vertical cedar fence boards; final colour' },
  roofTile:   { worldSize: 1.2, tintReady: false, color: 0xffffff, usage: 'kawara pantiles; x along eave, y down slope; final colour' },
  stoneMoss:  { worldSize: 1.8, tintReady: false, color: 0xffffff, usage: 'mossy stacked stone retaining wall; final colour' },
  metalSiding:{ worldSize: 1.5, tintReady: true,  color: 0xe8ecec, usage: 'ribbed painted metal; multiply by light/paint tint; seam at v=0' },
  bark:       { worldSize: 0.8, tintReady: false, color: 0xffffff, usage: 'furrowed bark along v; final colour' },
};

// ─────────────────────────────────────────────────────────────────────────────
//  Small math / RNG / tileable noise toolkit
// ─────────────────────────────────────────────────────────────────────────────
const TAU = Math.PI * 2;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a, b, t) => a + (b - a) * t;
/** smoothstep that also works with a > b (descending ramp). */
const sstep = (a, b, x) => {
  let t = (x - a) / (b - a);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return t * t * (3 - 2 * t);
};

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer hash → [0,1). Cheap per-pixel speckle / per-object randomness. */
function ihash(x, y, s) {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// 256×256 table of random values shared by all value-noise lookups.
const RN = 256;
const RND = new Float32Array(RN * RN);
{
  const r = mulberry32(0x5eed1234);
  for (let i = 0; i < RN * RN; i++) RND[i] = r();
}

/**
 * Tileable value noise. x,y in lattice space; px,py = lattice periods (powers of two ≤ 256).
 * sx,sy integer seed shifts. Returns 0..1.
 */
function vn(x, y, px, py, sx, sy) {
  const xi = Math.floor(x), yi = Math.floor(y);
  let fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const x0 = (((xi & (px - 1)) + sx) & 255), x1 = ((((xi + 1) & (px - 1)) + sx) & 255);
  const y0 = ((((yi & (py - 1)) + sy) & 255) << 8), y1 = (((((yi + 1) & (py - 1)) + sy) & 255) << 8);
  const a = RND[y0 | x0], b = RND[y0 | x1], c = RND[y1 | x0], d = RND[y1 | x1];
  const top = a + (b - a) * fx;
  const bot = c + (d - c) * fx;
  return top + (bot - top) * fy;
}

/** Tileable fbm over u,v ∈ [0,1). px,py starting periods (powers of two; px<<oct-1 ≤ 256). */
function fbm(u, v, px, py, oct, sx, sy, gain = 0.5) {
  let a = 1, sum = 0, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += a * vn(u * px, v * py, px, py, (sx + i * 41) & 255, (sy + i * 67) & 255);
    norm += a; a *= gain; px <<= 1; py <<= 1;
  }
  return sum / norm;
}

/** Low-res periodic field: Float32Array(res*res) built from fn(u,v). res must be a power of two. */
function makeField(res, fn) {
  const f = new Float32Array(res * res);
  for (let y = 0; y < res; y++) {
    const v = (y + 0.5) / res;
    for (let x = 0; x < res; x++) f[y * res + x] = fn((x + 0.5) / res, v);
  }
  return f;
}
const fbmField = (res, px, py, oct, sx, sy, gain) => makeField(res, (u, v) => fbm(u, v, px, py, oct, sx, sy, gain));

/** Bilinear sample of a periodic res×res field (wraps in u and v). */
function sampleF(f, res, u, v) {
  u -= Math.floor(u); v -= Math.floor(v);
  const fx = u * res, fy = v * res;
  const ix = fx | 0, iy = fy | 0, m = res - 1;
  const tx = fx - ix, ty = fy - iy;
  const x0 = ix & m, x1 = (ix + 1) & m, y0 = (iy & m) * res, y1 = ((iy + 1) & m) * res;
  const a = f[y0 + x0], b = f[y0 + x1], c = f[y1 + x0], d = f[y1 + x1];
  const top = a + (b - a) * tx, bot = c + (d - c) * tx;
  return top + (bot - top) * ty;
}

/**
 * Row sampler for fields sampled at plain pixel-grid coordinates (no domain warp).
 * Returns fill(f, res, y, out): out[x] = sampleF(f, res, (x+0.5)/S, (y+0.5)/S),
 * identical values to sampleF, but index + weight math is hoisted out of the inner
 * x loop (when S and res are powers of two and res ≤ S, x decomposition is a shift
 * and a mask). Generators call it once per row per field into a small Float32Array,
 * which roughly halves the cost of every plain field lookup in the hot loop.
 */
function makeRowFiller(S) {
  const cache = Object.create(null);
  const pow2 = (S & (S - 1)) === 0;
  return function fill(f, res, y, out) {
    let c = cache[res];
    if (c === undefined) {
      const P = S / res;
      if (pow2 && P >= 1 && Number.isInteger(P) && (P & (P - 1)) === 0) {
        let sh = 0; while ((1 << sh) < P) sh++;
        c = { sh, msk: P - 1, inv: 1 / P, step: res / S };
      } else c = null;
      cache[res] = c;
    }
    if (c !== null) {
      const sh = c.sh, msk = c.msk, inv = c.inv, m = res - 1;
      const fy = (y + 0.5) * c.step, iy = fy | 0, ty = fy - iy;
      const r0 = (iy & m) * res, r1 = ((iy + 1) & m) * res;
      for (let x = 0; x < S; x++) {
        const xi = x >> sh, x0 = xi & m, x1 = (xi + 1) & m, tx = ((x & msk) + 0.5) * inv;
        const a = f[r0 + x0], b = f[r0 + x1], c2 = f[r1 + x0], d = f[r1 + x1];
        const top = a + (b - a) * tx, bot = c2 + (d - c2) * tx;
        out[x] = top + (bot - top) * ty;
      }
    } else {
      const v = (y + 0.5) / S;
      for (let x = 0; x < S; x++) out[x] = sampleF(f, res, (x + 0.5) / S, v);
    }
  };
}

// ─────────────────────────────────────────────────────────────────────────────
//  Buffer helpers + normal-map derivation
// ─────────────────────────────────────────────────────────────────────────────
function newBuffers(S) {
  const n = S * S;
  return {
    albedo: new Uint8ClampedArray(n * 4),
    rough: new Uint8ClampedArray(n * 4),
    height: new Float32Array(n),
  };
}

/** Sobel-filter the height buffer → tangent-space (OpenGL Y+) normal map RGBA bytes. */
function heightToNormal(H, S, relief) {
  const out = new Uint8ClampedArray(S * S * 4);
  const m = S - 1;
  const k = relief / 8; // relief ≈ pixel elevation that maps height 0..1 to full normal relief
  let p = 0;
  for (let y = 0; y < S; y++) {
    const ym = ((y - 1) & m) * S, y0 = y * S, yp = ((y + 1) & m) * S;
    for (let x = 0; x < S; x++) {
      const xm = (x - 1) & m, xp = (x + 1) & m;
      const tl = H[ym + xm], tc = H[ym + x], tr = H[ym + xp];
      const ml = H[y0 + xm], mr = H[y0 + xp];
      const bl = H[yp + xm], bc = H[yp + x], br = H[yp + xp];
      const dx = (tr - tl) + 2 * (mr - ml) + (br - bl);
      const dy = (bl - tl) + 2 * (bc - tc) + (br - tr);
      const nx = -dx * k, ny = dy * k;
      const inv = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      out[p++] = (nx * inv * 0.5 + 0.5) * 255;
      out[p++] = (ny * inv * 0.5 + 0.5) * 255;
      out[p++] = (inv * 0.5 + 0.5) * 255;
      out[p++] = 255;
    }
  }
  return out;
}

function dataToCanvas(data, S) {
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(S, S);
  img.data.set(data);
  ctx.putImageData(img, 0, 0);
  return c;
}

function makeBaseTexture(data, S, colorSpace, anisotropy) {
  const t = new THREE.CanvasTexture(dataToCanvas(data, S));
  t.name = '';
  t.colorSpace = colorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = anisotropy;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

// ═════════════════════════════════════════════════════════════════════════════
//  1. ASPHALT — 2.5 m per repeat, v along the road
//  Dark blue-grey fine aggregate, speckle, glossy tar repair patches & tar
//  seams, hairline cracks, lighter worn wheel tracks. Deliberately moderate
//  contrast so the wet-road shader's puddles / large cracks read on top.
// ═════════════════════════════════════════════════════════════════════════════
function genAsphalt(S) {
  const { albedo: A, rough: R, height: H } = newBuffers(S);
  const fBig = fbmField(256, 4, 4, 5, 11, 23);
  const fPatch = fbmField(128, 4, 2, 4, 7, 43);       // elongated tar patches along road
  const fPatch2 = fbmField(256, 8, 8, 3, 53, 29);     // small tar blobs
  const fWarp = fbmField(128, 4, 4, 3, 61, 17);
  const fStreak = fbmField(256, 32, 2, 3, 31, 5);
  const fWorn = fbmField(128, 8, 2, 3, 71, 19);
  const fCrackX = fbmField(256, 4, 4, 4, 131, 61);
  const fCrackY = fbmField(256, 4, 4, 4, 97, 113);
  // per-column tables: wheel-track bands and the wander of the transverse tar seam
  const bandA = new Float32Array(S), seamVA = new Float32Array(S);
  for (let x = 0; x < S; x++) {
    const u = (x + 0.5) / S;
    bandA[x] = Math.exp(-((u - 0.215) * (u - 0.215)) / 0.0062) + Math.exp(-((u - 0.715) * (u - 0.715)) / 0.0070);
    seamVA[x] = 0.57 + 0.08 * (sampleF(fWarp, 128, u, 0.72) - 0.5);
  }
  const fill = makeRowFiller(S);
  const rBig = new Float32Array(S), rPatch = new Float32Array(S), rWarp = new Float32Array(S), rPatch2 = new Float32Array(S);
  const rStreak = new Float32Array(S), rWorn = new Float32Array(S), rCX = new Float32Array(S), rCY = new Float32Array(S);
  let p = 0, hi = 0;
  for (let y = 0; y < S; y++) {
    const v = (y + 0.5) / S;
    const seamU = 0.40 + 0.10 * (sampleF(fWarp, 128, 0.31, v) - 0.5);
    const seamU2 = 0.83 + 0.07 * (sampleF(fWarp, 128, 0.77, v) - 0.5);
    fill(fBig, 256, y, rBig); fill(fPatch, 128, y, rPatch); fill(fWarp, 128, y, rWarp); fill(fPatch2, 256, y, rPatch2);
    fill(fStreak, 256, y, rStreak); fill(fWorn, 128, y, rWorn); fill(fCrackX, 256, y, rCX); fill(fCrackY, 256, y, rCY);
    for (let x = 0; x < S; x++, p += 4, hi++) {
      const u = (x + 0.5) / S;
      const big = rBig[x];
      const pw = rPatch[x];
      const w = rWarp[x];
      // tar repair patches: sparse elongated pools with ragged edges
      const pt = pw * 0.84 + 0.10 * rPatch2[x] + 0.30 * (w - 0.5) + 0.06 * (big - 0.5);
      const patch = sstep(0.600, 0.614, pt) * 0.94;
      // longitudinal / transverse tar seams (tar snakes)
      const st = rStreak[x];
      const wmod = rWorn[x];
      let duS = u - seamU; duS -= Math.round(duS);
      const su = sstep(0.0046, 0.0012, Math.abs(duS)) * (0.72 + 0.28 * st);
      let duS2 = u - seamU2; duS2 -= Math.round(duS2);
      const su2 = sstep(0.0030, 0.0008, Math.abs(duS2)) * sstep(0.42, 0.58, wmod) * 0.7;
      const seamV = seamVA[x];
      const seamV2 = sstep(0.0038, 0.0009, Math.abs(v - seamV)) * sstep(0.40, 0.55, wmod) * 0.85;
      const seam = Math.max(su, Math.max(su2, seamV2));
      // worn wheel tracks (two soft longitudinal bands)
      let worn = bandA[x] * (0.32 + 0.95 * wmod) * (0.72 + 0.55 * st);
      if (worn > 1) worn = 1;
      // hairline crack network (zero-set of a warped fbm)
      const wu = u + 0.06 * (rCX[x] - 0.5) + 0.013;
      const wv = v + 0.06 * (rCY[x] - 0.5) + 0.021;
      const cf = fbm(wu, wv, 4, 4, 4, 201, 7);
      let crack = sstep(0.0040, 0.0006, Math.abs(cf - 0.5));
      if (crack < 0.02) {
        const cf2 = fbm(wu * 2 + 0.37, wv * 2 + 0.11, 8, 8, 3, 33, 91);
        crack = sstep(0.0034, 0.0005, Math.abs(cf2 - 0.5)) * 0.75 * sstep(0.40, 0.58, wmod);
      }
      // aggregate speckle (1px, 2px, 4px scales) + rare pale stones
      const s1 = ihash(x, y, 5);
      const s2 = ihash(x >> 1, y >> 1, 9);
      const s3 = ihash(x >> 2, y >> 2, 13);
      const lime = ihash(x, y, 21) > 0.972 ? 1 : 0;

      // ── albedo ────────────────────────────────────────────────────────────
      // dark blue-grey base, lighter & warmer where worn
      let r = 57 + 14 * big + 4 * (pw - 0.5) * 2;
      let g = 61 + 14 * big + 3 * (pw - 0.5) * 2;
      let b = 70 + 16 * big + 2 * (pw - 0.5) * 2;
      const wl = worn * 23 + (st - 0.5) * 9;
      r += wl; g += wl * 0.98; b += wl * 0.93;
      const sp = (s1 * 0.36 + s2 * 0.44 + s3 * 0.20 - 0.5) * 32;
      r += sp; g += sp; b += sp * 1.03;
      if (lime) { r += 30; g += 28; b += 22; }
      // tar patch (smooth dark, reduced speckle) with a slightly worn soft edge
      const tS = 33 + 3 * s1 + 5 * (pw - 0.5) * 2;
      r = lerp(r, tS, patch); g = lerp(g, tS + 2, patch); b = lerp(b, tS + 7, patch);
      // tar seams
      const sm = seam * 0.88;
      r = lerp(r, 26, sm); g = lerp(g, 28, sm); b = lerp(b, 33, sm);
      // cracks
      const cr = crack * 0.86;
      r = lerp(r, 16, cr); g = lerp(g, 17, cr); b = lerp(b, 20, cr);

      A[p] = r; A[p + 1] = g; A[p + 2] = b; A[p + 3] = 255;

      // ── roughness ─────────────────────────────────────────────────────────
      let ro = 0.88 + 0.10 * (big - 0.5) - 0.20 * worn + 0.05 * (s1 - 0.5);
      ro = lerp(ro, 0.48 + 0.05 * (s2 - 0.5), patch);
      ro = lerp(ro, 0.34, seam * 0.9);
      ro = lerp(ro, 0.62, crack * 0.5);
      ro = ro < 0.2 ? 0.2 : ro > 0.98 ? 0.98 : ro;
      const rb = ro * 255;
      R[p] = rb; R[p + 1] = rb; R[p + 2] = rb; R[p + 3] = 255;

      // ── height ────────────────────────────────────────────────────────────
      H[hi] = 0.42 + (s1 - 0.5) * 0.018 + (s2 - 0.5) * 0.085 + (s3 - 0.5) * 0.06
        + patch * 0.05 + seam * 0.03 - crack * 0.14 - worn * 0.02;
    }
  }
  return { albedo: A, rough: R, height: H, relief: 10 };
}

// ═════════════════════════════════════════════════════════════════════════════
//  2. CONCRETE — 2.0 m per repeat, v = up the wall (image top = top of tile)
//  Stained weathered cast concrete: mottled cement, pores, 4 formwork boards
//  with joints & tie holes, rain-drip streaks from the top, damp base band.
//  TINT-READY neutral grey (~sRGB 163).
// ═════════════════════════════════════════════════════════════════════════════
function genConcrete(S) {
  const { albedo: A, rough: R, height: H } = newBuffers(S);
  const fM = fbmField(256, 4, 4, 5, 101, 37);
  const fM2 = fbmField(256, 16, 16, 4, 51, 71);
  const fM3 = fbmField(256, 8, 8, 4, 17, 29);
  const fSt = fbmField(256, 8, 8, 4, 5, 105);
  const fSt2 = fbmField(128, 4, 4, 4, 89, 39);
  const fS = fbmField(256, 32, 2, 4, 23, 91);
  const fD = fbmField(128, 8, 1, 3, 77, 33);
  const fWx = fbmField(128, 4, 4, 3, 19, 57);
  const fWy = fbmField(128, 4, 4, 3, 63, 29);
  const NB = 4, bh = S / NB, sc = S / 1024;
  const bTone = new Float32Array(NB);
  for (let k = 0; k < NB; k++) bTone[k] = (ihash(k, 3, 71) - 0.5) * 2;
  const fill = makeRowFiller(S);
  const rM = new Float32Array(S), rM2 = new Float32Array(S), rM3 = new Float32Array(S), rSt = new Float32Array(S);
  const rSt2 = new Float32Array(S), rS = new Float32Array(S), rD = new Float32Array(S), rWx = new Float32Array(S), rWy = new Float32Array(S);
  // tie-hole geometry constants (per texture; R0 = hole radius in px)
  const R0 = 10 * sc, R0_hi = R0 * 1.1, R0_lo = R0 * 0.70, R0_rgHi = R0 * 1.45, R0_rgLo = R0 * 1.02;
  const R0_far = R0 * 2.6, R0_far2 = R0_far * R0_far, R0_drip = R0 * 1.3, R0_d0 = R0 * 0.5, R0_d1 = R0 * 1.8, R0_d2 = R0 * 2.2, R0_d3 = R0 * 9;
  let p = 0, hi = 0;
  for (let y = 0; y < S; y++) {
    const v = (y + 0.5) / S;
    const dv = v * NB; let k = dv | 0; if (k >= NB) k = NB - 1;
    const t = dv - k;
    const bt = bTone[k];
    const jd = Math.min(t, 1 - t) * bh; // px to nearest form-board joint
    const groove = sstep(3.2 * sc, 0.4 * sc, jd);
    const aoJ = 1 - 0.14 * sstep(15 * sc, 0, jd);
    const holeY = (t - 0.5) * bh;
    const topW = 1 - sstep(0.0, 0.9, v);
    // tie holes only reach ~26 px either side of the hole row and drip up to 90 px below
    const anyHole = holeY > -R0_far && holeY < R0_d3;
    const hy2 = holeY * holeY;
    const drOn = holeY > R0 * 0.6 && holeY < R0_d3;
    const drY = sstep(R0_d0, R0_d1, holeY) * (1 - sstep(R0_d2, R0_d3, holeY));
    const hx0 = 0.22 + 0.035 * bt, hx1 = 0.72 + 0.035 * bt;
    fill(fM, 256, y, rM); fill(fM2, 256, y, rM2); fill(fM3, 256, y, rM3); fill(fSt, 256, y, rSt);
    fill(fSt2, 128, y, rSt2); fill(fS, 256, y, rS); fill(fD, 128, y, rD); fill(fWx, 128, y, rWx); fill(fWy, 128, y, rWy);
    for (let x = 0; x < S; x++, p += 4, hi++) {
      const u = (x + 0.5) / S;
      const m1 = (rM[x] - 0.5) * 2;
      const m2 = (rM2[x] - 0.5) * 2;
      const m3 = (rM3[x] - 0.5) * 2;
      const stv = rSt[x];
      const stn = sstep(0.54, 0.76, stv);
      const st2 = sstep(0.52, 0.74, rSt2[x]);
      const sBase = rS[x];
      const sRaw = sBase * (0.60 + 0.55 * rD[x]);
      let streak = sstep(0.47, 0.70, sRaw) * (topW * 0.95 + 0.08) + 0.20 * sstep(0.60, 0.78, sBase);
      if (streak > 1) streak = 1;
      const dn = sstep(0.30, 0.65, stv);
      const damp = sstep(0.82, 1.02, v + 0.12 * m1) * (0.35 + 0.65 * dn);
      // tie holes (two per board) + rust drips below them
      let hole = 0, ring = 0, drip = 0;
      if (anyHole) {
        let dxa = u - hx0; dxa -= Math.round(dxa);
        let dxb = u - hx1; dxb -= Math.round(dxb);
        const dA = dxa * S, dB = dxb * S;
        for (let hI = 0; hI < 2; hI++) {
          const dxp = hI === 0 ? dA : dB;
          const rr = dxp * dxp + hy2;
          if (rr < R0_far2) {
            const rad = Math.sqrt(rr);
            const hh = sstep(R0_hi, R0_lo, rad);
            if (hh > hole) hole = hh;
            const rg = sstep(R0_rgHi, R0_rgLo, rad) * (1 - hh);
            if (rg > ring) ring = rg;
            if (drOn) {
              const dr = (1 - Math.abs(dxp) / R0_drip) * drY;
              if (dr > drip) drip = dr;
            }
          }
        }
      }
      // pores & specks
      const hp = ihash(x >> 1, y >> 1, 31);
      const pore = hp > 0.9935 ? 1 : 0;
      const hp2 = ihash(x, y, 33);
      const pore2 = hp2 > 0.9982 ? 1 : 0;
      // hairline crack (gated to segments)
      const wu = u + 0.05 * (rWx[x] - 0.5) + 0.031;
      const wv = v + 0.05 * (rWy[x] - 0.5) + 0.117;
      const cf = fbm(wu, wv, 4, 4, 3, 77, 3);
      const crack = sstep(0.0042, 0.0005, Math.abs(cf - 0.5)) * sstep(0.40, 0.55, stv);

      // ── albedo ────────────────────────────────────────────────────────────
      let r = 162 + 13 * m1 + 6 * m2 + 6 * m3 + 7 * bt;
      let g = 159 + 13 * m1 + 6 * m2 + 6 * m3 + 7 * bt;
      let b = 151 + 12 * m1 + 5 * m2 + 6 * m3 + 7 * bt - 2 * m2;
      // warm dirt blotches (two scales)
      const sn = stn * 0.62, sn2 = st2 * 0.34;
      r = lerp(r, r * 0.80 + 18, sn); g = lerp(g, g * 0.78 + 10, sn); b = lerp(b, b * 0.73 + 2, sn);
      r = lerp(r, r * 0.86 + 8, sn2); g = lerp(g, g * 0.84 + 4, sn2); b = lerp(b, b * 0.80, sn2);
      // damp base band (greenish dark)
      const dp = damp * 0.50;
      r = lerp(r, 98, dp); g = lerp(g, 107, dp); b = lerp(b, 92, dp);
      // drip streaks
      const sk = streak * 0.58;
      r = lerp(r, 84, sk); g = lerp(g, 88, sk); b = lerp(b, 92, sk);
      // formwork joint, tie holes & rust drips
      r = lerp(r, 82, hole * 0.68); g = lerp(g, 80, hole * 0.68); b = lerp(b, 76, hole * 0.68);
      r = lerp(r, r * 0.80, ring * 0.35); g = lerp(g, g * 0.80, ring * 0.35); b = lerp(b, b * 0.80, ring * 0.35);
      r = lerp(r, 118, drip * 0.55); g = lerp(g, 92, drip * 0.55); b = lerp(b, 60, drip * 0.55);
      const sh = aoJ * (1 - 0.28 * groove) * (1 - 0.50 * pore) * (1 - 0.30 * pore2) * (1 - 0.10 * streak);
      r *= sh; g *= sh; b *= sh;
      r = lerp(r, 62, crack * 0.85); g = lerp(g, 60, crack * 0.85); b = lerp(b, 57, crack * 0.85);
      if (hp2 > 0.9968 && !pore2) { r += 8; g += 8; b += 7; }

      A[p] = r; A[p + 1] = g; A[p + 2] = b; A[p + 3] = 255;

      // ── roughness ─────────────────────────────────────────────────────────
      let ro = 0.90 + 0.035 * m2 - 0.16 * streak - 0.11 * damp - 0.04 * stn - 0.03 * st2
        + 0.03 * groove + 0.05 * pore + 0.04 * pore2 + 0.03 * hole;
      ro = clip01(ro, 0.3, 0.99);
      const rb = ro * 255;
      R[p] = rb; R[p + 1] = rb; R[p + 2] = rb; R[p + 3] = 255;

      // ── height ────────────────────────────────────────────────────────────
      H[hi] = 0.5 + 0.075 * m1 + 0.05 * m2 + 0.05 * m3 + 0.02 * bt - 0.15 * groove - 0.26 * hole
        - 0.06 * ring - 0.11 * pore - 0.04 * pore2 - 0.20 * crack - 0.015 * streak;
    }
  }
  return { albedo: A, rough: R, height: H, relief: 18 };
}

// clip01 with custom lo/hi
function clip01(x, lo, hi) { return x < lo ? lo : x > hi ? hi : x; }

// ═════════════════════════════════════════════════════════════════════════════
//  3. STUCCO — 2.2 m per repeat, v = up the wall (top of image = top of wall)
//  Aged lime/cement plaster: curved trowel mottling (burnished sweeps), sandy
//  grain, pits, hairline crack, dirty rain streaks from the top, greenish-
//  black damp/algae staining at the bottom.
//  TINT-READY neutral warm off-white (~sRGB 200); multiply by light wall tint.
// ═════════════════════════════════════════════════════════════════════════════
function genStucco(S) {
  const { albedo: A, rough: R, height: H } = newBuffers(S);
  const fTr = fbmField(256, 4, 4, 5, 131, 17);
  const fTr2 = fbmField(256, 8, 4, 4, 57, 29);   // horizontally stretched sweeps
  const fTr3 = fbmField(256, 16, 8, 3, 91, 113); // finer overlapping sweeps
  const fW1 = fbmField(128, 4, 4, 3, 11, 87);
  const fW2 = fbmField(128, 4, 4, 3, 43, 71);
  const fStr = fbmField(256, 32, 2, 4, 61, 47);
  const fDrip = fbmField(128, 8, 1, 3, 83, 19);
  const fDamp = fbmField(256, 8, 8, 4, 97, 53);
  const fStn = fbmField(256, 4, 4, 4, 121, 37);
  const fill = makeRowFiller(S);
  const rTr = new Float32Array(S), rW1 = new Float32Array(S), rW2 = new Float32Array(S), rStn = new Float32Array(S);
  const rStr = new Float32Array(S), rDrip = new Float32Array(S), rDamp = new Float32Array(S);
  let p = 0, hi = 0;
  for (let y = 0; y < S; y++) {
    const v = (y + 0.5) / S;
    const topW = 1 - sstep(0.02, 0.74, v);
    fill(fTr, 256, y, rTr); fill(fW1, 128, y, rW1); fill(fW2, 128, y, rW2); fill(fStn, 256, y, rStn);
    fill(fStr, 256, y, rStr); fill(fDrip, 128, y, rDrip); fill(fDamp, 256, y, rDamp);
    for (let x = 0; x < S; x++, p += 4, hi++) {
      const u = (x + 0.5) / S;
      const w1 = rW1[x], w2 = rW2[x];
      const tr = rTr[x];
      const twv = sampleF(fTr2, 256, u + 0.13 * (w1 - 0.5) + 0.07, v + 0.06 + 0.16 * (w2 - 0.5));
      const tw3 = sampleF(fTr3, 256, u + 0.08 * (w2 - 0.5) + 0.37, v + 0.09 + 0.10 * (w1 - 0.5));
      // burnished / raised trowel sweeps (curved by the warp fields)
      const sweep = sstep(0.468, 0.558, twv + 0.28 * (tr - 0.5));
      const sweep2 = sstep(0.475, 0.565, tw3 + 0.22 * (tr - 0.5));
      const m1 = (tr - 0.5) * 2;
      const stnVal = rStn[x];
      const stn = sstep(0.53, 0.74, stnVal);
      const sBase = rStr[x];
      const sRaw = sBase * (0.58 + 0.58 * rDrip[x]);
      let streak = sstep(0.47, 0.70, sRaw) * (0.14 + topW) + 0.16 * sstep(0.60, 0.78, sBase);
      if (streak > 1) streak = 1;
      const dn = rDamp[x];
      let damp = sstep(0.80, 1.05, v + 0.34 * (dn - 0.5) - 0.05 * sweep + 0.05 * (tr - 0.5));
      damp *= 0.30 + 0.70 * sstep(0.40, 0.66, dn);
      // algae / dirt runs inside the damp base
      const dampRun = damp * sstep(0.50, 0.70, sRaw);
      // hairline crack
      const cw = fbm(u + 0.04 * (w1 - 0.5) + 0.03, v + 0.04 * (w2 - 0.5) + 0.11, 4, 4, 3, 133, 51);
      const crack = sstep(0.0042, 0.0006, Math.abs(cw - 0.5)) * sstep(0.43, 0.57, stnVal);
      // sand grain & small pits
      const gr = ihash(x, y, 43), gr2 = ihash(x >> 1, y >> 1, 47);
      const pit = ihash(x, y, 49) > 0.9988 ? 1 : 0;
      const pit2 = ihash(x >> 1, y >> 1, 53) > 0.9972 ? 1 : 0;

      // ── albedo ────────────────────────────────────────────────────────────
      const sw = (sweep - 0.5) * 2, sw2 = (sweep2 - 0.5) * 2;
      let r = 200 + 12 * m1 + 11 * sw + 7 * sw2 + 5 * (gr - 0.5) + 4 * (gr2 - 0.5);
      let g = 194 + 12 * m1 + 11 * sw + 7 * sw2 + 5 * (gr - 0.5) + 4 * (gr2 - 0.5);
      let b = 181 + 11 * m1 + 10 * sw + 6 * sw2 + 5 * (gr - 0.5) + 4 * (gr2 - 0.5);
      // tan / grey weathering blotches
      const sn = stn * 0.62;
      r = lerp(r, r * 0.83 + 15, sn); g = lerp(g, g * 0.81 + 9, sn); b = lerp(b, b * 0.74, sn);
      // dirty drip streaks from top
      const sk = streak * 0.62;
      r = lerp(r, 112, sk); g = lerp(g, 105, sk); b = lerp(b, 91, sk);
      // damp bottom: grey-green algae → dark green-black
      const d1 = damp * 0.60, d2 = damp * damp * 0.50;
      r = lerp(r, 108, d1); g = lerp(g, 113, d1); b = lerp(b, 88, d1);
      r = lerp(r, 52, d2); g = lerp(g, 58, d2); b = lerp(b, 46, d2);
      r = lerp(r, 44, dampRun * 0.35); g = lerp(g, 56, dampRun * 0.35); b = lerp(b, 40, dampRun * 0.35);
      // cracks & pits
      r = lerp(r, 88, crack * 0.85); g = lerp(g, 80, crack * 0.85); b = lerp(b, 68, crack * 0.85);
      const pm = (1 - 0.30 * pit) * (1 - 0.36 * pit2);
      r *= pm; g *= pm; b *= pm;
      A[p] = r; A[p + 1] = g; A[p + 2] = b; A[p + 3] = 255;

      // ── roughness ─────────────────────────────────────────────────────────
      let ro = 0.93 - 0.06 * sweep - 0.04 * sweep2 + 0.04 * (gr - 0.5) - 0.10 * streak - 0.22 * damp
        + 0.02 * pit + 0.02 * pit2 - 0.03 * crack;
      ro = clip01(ro, 0.3, 0.99);
      const rb = ro * 255;
      R[p] = rb; R[p + 1] = rb; R[p + 2] = rb; R[p + 3] = 255;

      // ── height ────────────────────────────────────────────────────────────
      H[hi] = 0.5 + 0.10 * m1 + 0.07 * (twv - 0.5) * 2 + 0.05 * (tw3 - 0.5) * 2
        + 0.024 * (gr - 0.5) + 0.035 * (gr2 - 0.5)
        + 0.035 * (sweep - 0.5) - 0.22 * crack - 0.15 * pit - 0.20 * pit2;
    }
  }
  return { albedo: A, rough: R, height: H, relief: 22 };
}

// ═════════════════════════════════════════════════════════════════════════════
//  4 & 5. CLAPBOARD SIDING (下見板) — 1.6 m per repeat, v = DOWN the wall
//  8 overlapping horizontal boards per tile (0.2 m exposure each). Each board
//  is proud at its lower butt edge; the board above casts a shadow at the top
//  of the next one. Slightly wavy board lines, grain following the boards,
//  knots, nails, worn lower edges. `woodDark`: aged umber cedar.
//  `woodGrey`: weathered silver-grey with flaking remnants of coating.
//  Final colours (pass 0xffffff or a gentle tint).
// ═════════════════════════════════════════════════════════════════════════════
function genClapboard(S, grey) {
  const { albedo: A, rough: R, height: H } = newBuffers(S);
  const seed = grey ? 197 : 83;
  const B = 8, bh = S / B, sc = S / 1024;
  const rnd = mulberry32(seed + 5);
  // shared low-res fields
  const fWarp = fbmField(128, 4, 4, 3, seed + 11, 27);
  const fAge = fbmField(256, 4, 4, 4, seed + 21, 37);
  const fWet = fbmField(256, 32, 2, 4, seed + 31, 47);
  const fDrip = fbmField(128, 4, 1, 3, seed + 41, 57);
  const fFlake = fbmField(256, 8, 8, 4, seed + 51, 67);   // grain-scale flaking patches
  const fFlake2 = fbmField(128, 4, 4, 3, seed + 61, 77);
  // wavy board boundary table (1D, periodic in u)
  const WN = 256, wob = new Float32Array(WN);
  for (let i = 0; i < WN; i++) {
    const t = i / WN;
    wob[i] = vn(t * 8, 0.5, 8, 4, seed + 3, 9) * 0.62 + vn(t * 32, 1.5, 32, 4, seed + 4, 19) * 0.38;
  }
  // per-board attributes
  const bTone = new Float32Array(B), bOff = new Float32Array(B), bTilt = new Float32Array(B);
  const hasK = new Uint8Array(B), kx = new Float32Array(B), kt = new Float32Array(B), kr = new Float32Array(B);
  const nailX = new Float32Array(B * 2), nailY = new Float32Array(B), nailRust = new Float32Array(B * 2);
  for (let k = 0; k < B; k++) {
    bTone[k] = rnd() * 2 - 1;
    bOff[k] = rnd() * 2 - 1;
    bTilt[k] = rnd() * 2 - 1;
    hasK[k] = rnd() > 0.40 ? 1 : 0;
    kx[k] = 0.08 + rnd() * 0.84;
    kt[k] = 0.30 + rnd() * 0.44;
    kr[k] = (15 + rnd() * 11) * sc;
    nailX[k * 2] = 0.20 + rnd() * 0.07;
    nailX[k * 2 + 1] = 0.72 + rnd() * 0.07;
    nailY[k] = 0.155 + (rnd() - 0.5) * 0.035;
    nailRust[k * 2] = rnd(); nailRust[k * 2 + 1] = rnd();
  }
  // per-column table for the wavy board boundary (bilinear lookup of wob, depends only on u)
  const wobCol = new Float32Array(S);
  for (let x = 0; x < S; x++) {
    const wf = ((x + 0.5) / S) * WN, wi = wf | 0, wt = wf - wi;
    const w0 = wi & 255, w1 = (wi + 1) & 255;
    wobCol[x] = wob[w0] + (wob[w1] - wob[w0]) * wt;
  }
  const fill = makeRowFiller(S);
  const rAge = new Float32Array(S), rWarp = new Float32Array(S), rWet = new Float32Array(S), rDrip = new Float32Array(S), rFlake2 = new Float32Array(S);
  let p = 0, hi = 0;
  for (let y = 0; y < S; y++) {
    const v = (y + 0.5) / S;
    const topW = 1 - sstep(0.05, 0.78, v);
    fill(fAge, 256, y, rAge); fill(fWarp, 128, y, rWarp); fill(fWet, 256, y, rWet); fill(fDrip, 128, y, rDrip); fill(fFlake2, 128, y, rFlake2);
    for (let x = 0; x < S; x++, p += 4, hi++) {
      const u = (x + 0.5) / S;
      const dv = v * B + (wobCol[x] - 0.5) * 0.085;
      let k = Math.floor(dv);
      const t = dv - k;
      if (k < 0) k += B; else if (k >= B) k -= B;
      const tone = bTone[k];
      const age = rAge[x];
      // grain: broad bands (32 px tall) + medium streak lines (16 px) warped along the board
      const wg = rWarp[x];
      const gxA = (u + 0.115 * (wg - 0.5)) * 2 + k * 0.53 + 3.1;
      const nA = vn(gxA, v * 32, 2, 32, seed + 5, (11 + k * 7) & 255);
      const nB = vn(gxA * 2 + 0.37, v * 64, 4, 64, seed + 9, (23 + k * 5) & 255);
      const gv = 0.56 * nA + 0.44 * nB;
      const gs = (gv - 0.5) * 2;
      const lA = 1 - Math.abs(2 * nA - 1), lB = 1 - Math.abs(2 * nB - 1);
      const gl = lA * lA * lA * 0.52 + lB * lB * lB * 0.48;
      // board shading terms
      const ao = 0.27 + 0.73 * sstep(0.012, 0.195, t);
      const edgeW = sstep(0.85, 0.985, t);
      const wetBase = rWet[x] * (0.60 + 0.5 * rDrip[x]);
      let wet = sstep(0.54, 0.74, wetBase) * (0.42 + 0.58 * topW);
      if (wet > 1) wet = 1;

      let r, g, b, ro, h;
      let knotD = 0, knotH = 0, knotCore = 0;

      if (!grey) {
        // ── dark umber aged cedar (desaturated, silvered in patches) ────────
        const m = 0.80 + 0.42 * tone;
        r = 74 * m + 10 * gs;
        g = 57 * m + 8 * gs;
        b = 44 * m + 6 * gs;
        r -= 17 * gl; g -= 15 * gl; b -= 12 * gl;
        // silver-grey weathering
        const ag = sstep(0.46, 0.78, age) * 0.46;
        r = lerp(r, 104, ag); g = lerp(g, 93, ag); b = lerp(b, 80, ag);
        // rain streaks (dark, slightly glossy)
        const ws = wet * 0.52;
        r = lerp(r, 32, ws); g = lerp(g, 26, ws); b = lerp(b, 21, ws);
        // worn bottom lip → exposed lighter wood
        const ew = edgeW * (0.34 + 0.30 * age);
        r = lerp(r, 122, ew); g = lerp(g, 99, ew); b = lerp(b, 76, ew);
        ro = 0.86 + 0.04 * tone - 0.09 * ag - 0.12 * edgeW + 0.04 * gl - 0.30 * wet + 0.05 * gs;
        // knot
        if (hasK[k]) {
          let dx = u - kx[k]; dx -= Math.round(dx);
          const dxp = dx * S, dyp = (t - kt[k]) * bh;
          const rr = dxp * dxp + dyp * dyp;
          const R0 = kr[k];
          if (rr < R0 * R0 * 4.6) {
            const q = Math.sqrt(rr) / R0;
            const rings = 0.5 + 0.5 * Math.sin(q * 11 + 2.2 * gs);
            knotCore = sstep(1.02, 0.70, q);
            const halo = sstep(2.1, 0.95, q) * (1 - knotCore);
            knotD = clamp01(knotCore * (0.52 + 0.42 * rings) + halo * 0.42 * (0.45 + 0.55 * rings));
            knotH = 0.10 * knotCore - 0.03 * halo;
          }
        }
        if (knotD > 0) {
          r = lerp(r, 38 + 8 * gs, knotD * 0.94);
          g = lerp(g, 27 + 6 * gs, knotD * 0.94);
          b = lerp(b, 21 + 4 * gs, knotD * 0.94);
          ro = lerp(ro, 0.68, knotCore * 0.6);
        }
        h = 0.13 + 0.63 * t + bOff[k] * 0.035 + bTilt[k] * 0.022 * (u - 0.5)
          - 0.05 * gl + 0.055 * gs + knotH;
      } else {
        // ── weathered silver-grey-brown clapboard with flaking coat ────────
        const m = 0.86 + 0.30 * tone;
        r = 146 * m + 10 * gs;
        g = 138 * m + 9 * gs;
        b = 125 * m + 8 * gs;
        r -= 15 * gl; g -= 14 * gl; b -= 12 * gl;
        // bright bleached patches
        const bl = sstep(0.48, 0.78, age);
        r = lerp(r, 186, bl * 0.44); g = lerp(g, 181, bl * 0.44); b = lerp(b, 169, bl * 0.44);
        // flaking remaining coat: soft-edged patches elongated along the grain, mostly near the top of each board
        const fl1 = sampleF(fFlake, 256, u + 0.03 * wg, v + 0.015 * (age - 0.5));
        const coatRaw = fl1 * 0.94 + 0.10 * (0.55 - t) + 0.30 * gs + 0.06 * (rFlake2[x] - 0.5) + 0.05 * (age - 0.5);
        const coat = sstep(0.548, 0.585, coatRaw);
        const rim = sstep(0.526, 0.552, coatRaw) * (1 - coat);
        const cm = 0.86 + 0.30 * tone;
        const cr = 112 * cm + 5 * gs, cg = 98 * cm + 4 * gs, cb = 83 * cm + 3 * gs;
        r = lerp(r, cr, coat); g = lerp(g, cg, coat); b = lerp(b, cb, coat);
        // pale chipped rim around remaining flakes
        r += rim * 9; g += rim * 9; b += rim * 8;
        // wet dark streaks
        const ws = wet * 0.50;
        r = lerp(r, 54, ws); g = lerp(g, 50, ws); b = lerp(b, 45, ws);
        // worn bottom lip
        r = lerp(r, 194, edgeW * 0.42); g = lerp(g, 188, edgeW * 0.42); b = lerp(b, 175, edgeW * 0.42);
        ro = 0.94 - 0.05 * bl - 0.16 * coat - 0.06 * edgeW + 0.04 * gl - 0.36 * wet + 0.05 * gs;
        // knot (darker compact knot / ring crack)
        if (hasK[k]) {
          let dx = u - kx[k]; dx -= Math.round(dx);
          const dxp = dx * S, dyp = (t - kt[k]) * bh;
          const rr = dxp * dxp + dyp * dyp;
          const R0 = kr[k];
          if (rr < R0 * R0 * 4.6) {
            const q = Math.sqrt(rr) / R0;
            const rings = 0.5 + 0.5 * Math.sin(q * 11 + 2.2 * gs);
            knotCore = sstep(1.0, 0.68, q);
            const halo = sstep(2.1, 0.95, q) * (1 - knotCore);
            knotD = clamp01(knotCore * (0.55 + 0.38 * rings) + halo * 0.36 * (0.45 + 0.55 * rings));
            knotH = 0.09 * knotCore - 0.03 * halo;
          }
        }
        if (knotD > 0) {
          r = lerp(r, 56 + 8 * gs, knotD * 0.92);
          g = lerp(g, 48 + 7 * gs, knotD * 0.92);
          b = lerp(b, 40 + 5 * gs, knotD * 0.92);
          ro = lerp(ro, 0.76, knotCore * 0.5);
        }
        h = 0.13 + 0.63 * t + bOff[k] * 0.035 + bTilt[k] * 0.022 * (u - 0.5)
          - 0.045 * gl + 0.05 * gs + knotH + coat * 0.014;
      }

      // ── nails (two per board near the shadow line) ─────────────────────────
      let nail = 0, nailHl = 0;
      if (t > 0.09 && t < 0.24) {
        const dy = (t - nailY[k]) * bh;
        if (dy > -8 * sc && dy < 8 * sc) {
          for (let q = 0; q < 2; q++) {
            let dx = u - nailX[k * 2 + q]; dx -= Math.round(dx);
            const dxp = dx * S;
            const rr = dxp * dxp + dy * dy;
            const R1 = 6.0 * sc;
            if (rr < R1 * R1) {
              const rad = Math.sqrt(rr);
              const a = sstep(R1, R1 * 0.62, rad);
              if (a > nail) {
                nail = a;
                // small specular glint on the upper-left of the head
                nailHl = clamp01(1 - ((dxp + 1.6 * sc) * (dxp + 1.6 * sc) + (dy + 1.6 * sc) * (dy + 1.6 * sc)) / (R1 * R1 * 0.55));
              }
            }
          }
        }
      }
      // apply board top shadow
      r *= ao; g *= ao; b *= ao;
      if (nail > 0) {
        const nr = grey ? lerp(96, 128, nailRust[k * 2]) : 86;
        const ng = grey ? lerp(62, 78, nailRust[k * 2]) : 62;
        const nb = grey ? lerp(38, 42, nailRust[k * 2]) : 44;
        r = lerp(r, nr + 62 * nailHl, nail); g = lerp(g, ng + 58 * nailHl, nail); b = lerp(b, nb + 52 * nailHl, nail);
        ro = lerp(ro, 0.46, nail * 0.8);
        h += 0.05 * nail;
      }
      A[p] = r; A[p + 1] = g; A[p + 2] = b; A[p + 3] = 255;
      ro = clip01(ro, 0.22, 0.99);
      const rb = ro * 255;
      R[p] = rb; R[p + 1] = rb; R[p + 2] = rb; R[p + 3] = 255;
      H[hi] = h;
    }
  }
  return { albedo: A, rough: R, height: H, relief: 30 };
}

// ═════════════════════════════════════════════════════════════════════════════
//  6. WOOD FENCE — 1.5 m per repeat, vertical cedar boards
//  Uneven board widths & heights/tones, thin dark gaps, long vertical grain,
//  cupping, dark wet rain streaks, damp lower area, rusty nails top & bottom.
//  Final colour.
// ═════════════════════════════════════════════════════════════════════════════
function genWoodFence(S) {
  const { albedo: A, rough: R, height: H } = newBuffers(S);
  const sc = S / 1024;
  const rnd = mulberry32(301);
  const NB = 10;
  const rawW = []; let sum = 0;
  for (let i = 0; i < NB; i++) { const w = 0.58 + rnd() * 1.15; rawW.push(w); sum += w; }
  const bid = new Uint8Array(S), xl = new Int16Array(S), xw = new Int16Array(S), ed = new Int16Array(S), hgap = new Uint8Array(S);
  const bTone = new Float32Array(NB), bGrey = new Float32Array(NB), bH = new Float32Array(NB);
  const bCup = new Float32Array(NB), bGx = new Float32Array(NB), bNailX = new Float32Array(NB * 2), bNailR = new Float32Array(NB * 2);
  let bx0 = 0;
  for (let i = 0; i < NB; i++) {
    let w = i === NB - 1 ? S - bx0 : Math.round(rawW[i] / sum * S);
    if (bx0 + w > S - 48) w = S - bx0;
    const hg = (1 + ((rnd() * 2) | 0)) * Math.max(1, sc);
    for (let j = 0; j < w; j++) {
      const xx = bx0 + j;
      bid[xx] = i; xl[xx] = j; xw[xx] = w; ed[xx] = Math.min(j, w - 1 - j); hgap[xx] = hg;
    }
    bTone[i] = rnd(); bGrey[i] = rnd(); bH[i] = rnd(); bCup[i] = rnd(); bGx[i] = rnd();
    bNailX[i * 2] = 0.24 + (rnd() - 0.5) * 0.05; bNailX[i * 2 + 1] = 0.76 + (rnd() - 0.5) * 0.05;
    bNailR[i * 2] = rnd(); bNailR[i * 2 + 1] = rnd();
    bx0 += w;
  }
  // make a couple of boards distinctly darker / greyer for variety
  const toneAdj = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < NB; i++) toneAdj[i] = ihash(i, 9, 301);
  const fWarp = fbmField(128, 4, 4, 3, 311, 27);
  const fWet = fbmField(256, 16, 2, 4, 321, 47);
  const fDrip = fbmField(128, 4, 1, 3, 331, 57);
  const fAge = fbmField(256, 4, 4, 4, 341, 67);
  const fStain = fbmField(256, 8, 8, 3, 351, 77);
  const fLong = fbmField(256, 16, 4, 3, 361, 87); // long vertical tonal bands
  const yN1 = 0.12 * S, yN2 = 0.88 * S;
  const fill = makeRowFiller(S);
  const rWarp = new Float32Array(S), rAge = new Float32Array(S), rLong = new Float32Array(S);
  const rWet = new Float32Array(S), rDrip = new Float32Array(S), rStain = new Float32Array(S);
  let p = 0, hi = 0;
  for (let y = 0; y < S; y++) {
    const v = (y + 0.5) / S;
    fill(fWarp, 128, y, rWarp); fill(fAge, 256, y, rAge); fill(fLong, 256, y, rLong);
    fill(fWet, 256, y, rWet); fill(fDrip, 128, y, rDrip); fill(fStain, 256, y, rStain);
    for (let x = 0; x < S; x++, p += 4, hi++) {
      const u = (x + 0.5) / S;
      const bI = bid[x], lx = xl[x], bw = xw[x], ePx = ed[x], hg = hgap[x];
      const tone = bTone[bI], grey = bGrey[bI];
      const wg = rWarp[x];
      const age = rAge[x];
      const lng = rLong[x];
      // grain elongated along v: broad growth bands + medium streak lines
      const gxA = (u + 0.040 * (wg - 0.5)) * 32 + bGx[bI] * 27;
      const nA = vn(gxA, v * 8, 32, 8, 5, (11 + bI * 7) & 255);
      const nB = vn(gxA * 2 + 0.41, v * 16, 64, 16, 9, (23 + bI * 5) & 255);
      const gv = 0.62 * nA + 0.38 * nB;
      const gs = (gv - 0.5) * 2;
      const lA = 1 - Math.abs(2 * nA - 1), lB = 1 - Math.abs(2 * nB - 1);
      const gl = lA * lA * lA * 0.55 + lB * lB * lB * 0.45;
      // board bevel / gap
      const inGap = ePx < hg;
      const bevel = sstep(hg + 0.5, hg + 13 * sc, ePx);
      const aoEdge = 0.48 + 0.52 * sstep(hg, hg + 19 * sc, ePx);
      const cup = Math.sin(Math.PI * clamp01(lx / (bw - 1)));
      // wet streaks running down (stronger mid/lower)
      const wBase = rWet[x] * (0.60 + 0.52 * rDrip[x]);
      let wet = sstep(0.52, 0.71, wBase) * (0.48 + 0.52 * sstep(0.05, 0.6, v));
      if (wet > 1) wet = 1;
      const stain = sstep(0.54, 0.76, rStain[x]);

      // ── albedo ────────────────────────────────────────────────────────────
      // per-board palette: warm cedar browns .. grey weathered boards
      const m = (0.72 + 0.56 * tone) * (0.86 + 0.28 * lng);
      const gr = grey * 0.85;
      let r = lerp(98, 118, gr) * m + 8 * gs;
      let g = lerp(68, 104, gr) * m + 7 * gs;
      let b = lerp(47, 88, gr) * m + 6 * gs;
      // a few boards stained darker by old oil/preservative
      const darkB = sstep(0.62, 0.8, toneAdj[bI]) * 0.42;
      r = lerp(r, 58, darkB); g = lerp(g, 48, darkB); b = lerp(b, 38, darkB);
      // silvering / dry grey weathering
      const ag = sstep(0.48, 0.80, age) * 0.36;
      r = lerp(r, 138, ag); g = lerp(g, 130, ag); b = lerp(b, 118, ag);
      // latewood lines
      r -= 11 * gl; g -= 9 * gl; b -= 8 * gl;
      // dark damp stains & streaks
      const st = stain * 0.34;
      r = lerp(r, 52, st); g = lerp(g, 45, st); b = lerp(b, 37, st);
      const ws = wet * 0.62;
      r = lerp(r, 34, ws); g = lerp(g, 28, ws); b = lerp(b, 23, ws);
      // damp bottom
      const db = sstep(0.66, 1.0, v) * 0.30;
      r = lerp(r, 38, db); g = lerp(g, 34, db); b = lerp(b, 29, db);
      // per-board shading: cupping + edge occlusion
      const cupShade = 0.85 + 0.15 * cup;
      r *= aoEdge * cupShade; g *= aoEdge * cupShade; b *= aoEdge * cupShade;

      let ro = 0.87 + 0.05 * tone - 0.08 * ag + 0.04 * gl - 0.38 * wet - 0.14 * db - 0.08 * stain
        + 0.04 * gs;
      let h = 0.12 + 0.38 * bevel + 0.11 * cup * (0.35 + 0.65 * bCup[bI]) + (bH[bI] - 0.5) * 0.10
        + 0.05 * gs - 0.05 * gl + 0.02 * (wg - 0.5) * bevel;

      // ── nails: two rows (upper & lower), two per row ───────────────────────
      let dN = Math.abs(y - yN1);
      if (dN > 8 * sc) dN = Math.abs(y - yN2);
      if (dN < 8 * sc) {
        const dy = dN;
        const dx0 = Math.abs(lx - bNailX[bI * 2] * bw) * sc, dx1 = Math.abs(lx - bNailX[bI * 2 + 1] * bw) * sc;
        const dxp = dx0 < dx1 ? dx0 : dx1;
        const rr = dxp * dxp + dy * dy;
        const R1 = 5.4 * sc;
        if (rr < R1 * R1) {
          const rad = Math.sqrt(rr);
          const a = sstep(R1, R1 * 0.6, rad);
          const hl = clamp01(1 - ((dxp + 1.4 * sc) * (dxp + 1.4 * sc) + (dy + 1.4 * sc) * (dy + 1.4 * sc)) / (R1 * R1 * 0.55));
          r = lerp(r, 80 + 64 * hl, a); g = lerp(g, 56 + 58 * hl, a); b = lerp(b, 36 + 50 * hl, a);
          ro = lerp(ro, 0.48, a * 0.8);
          h += 0.045 * a;
        }
      }

      if (inGap) { r = 11; g = 10; b = 9; ro = 0.95; h = 0.02; }

      A[p] = r; A[p + 1] = g; A[p + 2] = b; A[p + 3] = 255;
      ro = clip01(ro, 0.2, 0.99);
      const rb = ro * 255;
      R[p] = rb; R[p + 1] = rb; R[p + 2] = rb; R[p + 3] = 255;
      H[hi] = h;
    }
  }
  return { albedo: A, rough: R, height: H, relief: 26 };
}

// ═════════════════════════════════════════════════════════════════════════════
//  7. ROOF TILE (kawara pantiles) — 1.2 m per repeat
//  x = along the eave (4 pantile columns: broad concave pan + raised round
//  ridge), y = DOWN the slope (4 courses; lip edge at the bottom of each
//  course, lapped by the course above). Course lines warp downward over the
//  ridges like real pantile butts. Dark slate blue-grey with per-tile tone
//  variation, baked ridge shading, pale lichen, grime in pans, wet sheen
//  variation in roughness. If your roof V runs up-slope, flip V.
// ═════════════════════════════════════════════════════════════════════════════
function genRoofTile(S) {
  const { albedo: A, rough: R, height: H } = newBuffers(S);
  const fLich = fbmField(256, 4, 4, 5, 21, 67);
  const fLich2 = fbmField(256, 16, 16, 3, 33, 29);
  const fWet = fbmField(256, 16, 4, 4, 41, 83);
  const fWarp = fbmField(128, 4, 4, 3, 55, 13);
  const fDamp = fbmField(128, 4, 4, 3, 77, 31);
  const T_a = new Float32Array(16), T_b = new Float32Array(16), T_c = new Float32Array(16);
  for (let i = 0; i < 16; i++) { T_a[i] = ihash(i, 1, 91); T_b[i] = ihash(i, 2, 91); T_c[i] = ihash(i, 3, 91); }
  // per-column cross-section tables (pantile profile depends only on x → precompute once;
  // this removes the per-pixel cos/pow/sqrt/sin from the hot loop)
  const colA = new Uint8Array(S), profA = new Float32Array(S), valleyA = new Float32Array(S);
  const bakeA = new Float32Array(S), shDA = new Float32Array(S);
  for (let x = 0; x < S; x++) {
    // cross-section: p in [0,1) across one tile column, ridge crest at p = 0.75
    const pp = ((x + 0.5) / S) * 4; const col = pp | 0; const px = pp - col;
    const wave = 0.5 - 0.5 * Math.cos(TAU * (px - 0.25));
    const prof = Math.pow(wave, 1.45);
    const slope = 1.45 * Math.sqrt(wave) * Math.PI * Math.sin(TAU * (px - 0.25)); // + rising to the right
    // baked directional profile shading (light from the left), clamped
    const sl = slope < -1.4 ? -1.4 : slope > 1.4 ? 1.4 : slope;
    colA[x] = col; profA[x] = prof; valleyA[x] = 1 - prof;
    bakeA[x] = 1 + 0.13 * sl; shDA[x] = 0.22 - 0.07 * prof;
  }
  // per-course surface height LUT ch(py): low under the course above → high at butt lip
  const EY = 0.945, CL = 2048, chLUT = new Float32Array(CL);
  for (let i = 0; i < CL; i++) {
    const py = (i + 0.5) / CL;
    chLUT[i] = py < EY
      ? 0.26 + 0.56 * Math.pow(py / EY, 0.85)
      : 0.82 + 0.12 * Math.sin(((py - EY) / (1 - EY)) * Math.PI * 0.5);
  }
  const fill = makeRowFiller(S);
  const rWarp = new Float32Array(S), rLich2 = new Float32Array(S), rDamp = new Float32Array(S), rWet = new Float32Array(S);
  let p = 0, hi = 0;
  for (let y = 0; y < S; y++) {
    const v = (y + 0.5) / S;
    const v4 = v * 4 + 0.045;
    fill(fWarp, 128, y, rWarp); fill(fLich2, 256, y, rLich2); fill(fDamp, 128, y, rDamp); fill(fWet, 256, y, rWet);
    for (let x = 0; x < S; x++, p += 4, hi++) {
      const col = colA[x], prof = profA[x], valley = valleyA[x], bake = bakeA[x];
      // course coordinate warped downward over the ridges (arched pantile lips)
      const vv = v4 + 0.115 * prof;
      const rw = vv | 0;
      const row = rw & 3;
      const py = vv - rw; // 0 at top of exposed course (shadowed) → 1 at butt lip
      const id = (col + row * 4) & 15;
      const ta = T_a[id], tb = T_b[id], tc = T_c[id];
      const ch = chLUT[(py * 2048) | 0];
      // cast shadow from the lip of the course above: crisp dark band at the top, softer falloff
      const ao = (0.44 + 0.56 * sstep(0.0, shDA[x], py)) * (0.74 + 0.26 * sstep(0.0, 0.075, py));
      const lip = sstep(EY - 0.05, EY, py);
      const wu = (x + 0.5) / S + 0.06 * (rWarp[x] - 0.5);
      const l1 = sampleF(fLich, 256, wu, v);
      const l2 = rLich2[x];
      const dn = rDamp[x];
      // lichen: patchy colonies in the pans & just under the lips
      let li = sstep(0.585, 0.72, l1 * 0.80 + l2 * 0.20 + 0.10 * valley + 0.08 * (1 - py) * valley);
      li *= 0.30 + 0.70 * valley;
      if (l2 > 0.735) li = Math.min(1, li + (l2 - 0.735) * 3.2 * (0.35 + 0.65 * valley));
      // wetness patches
      const wet = sstep(0.50, 0.72, rWet[x]);
      // grit
      const gr = ihash(x, y, 113), gr2 = ihash(x >> 1, y >> 1, 117);

      // ── albedo ────────────────────────────────────────────────────────────
      // dark slate blue-grey; ta mixes to warmer brown-grey tiles; tb tonal value
      const tone = 0.80 + 0.40 * tb;
      let r = lerp(42, 68, ta) * tone + 4 * (gr2 - 0.5);
      let g = lerp(52, 65, ta) * tone + 4 * (gr2 - 0.5);
      let b = lerp(69, 65, ta) * tone + 4 * (gr2 - 0.5);
      // pan valleys slightly darker; ridge crests a touch lighter/bluer
      const gv2 = 0.80 + 0.24 * prof;
      r *= gv2; g *= gv2; b *= gv2;
      // dark algae/grime in valleys and under lips
      const grime = clamp01(valley * valley * 0.58 * (0.5 + dn) + (1 - sstep(0.0, 0.085, py)) * 0.30);
      r = lerp(r, 24, grime * 0.50); g = lerp(g, 31, grime * 0.50); b = lerp(b, 32, grime * 0.50);
      // wet streaks
      const ws = wet * 0.26;
      r = lerp(r, r * 0.60, ws); g = lerp(g, g * 0.65, ws); b = lerp(b, b * 0.74, ws);
      // pale lichen (grey-green, chalky, patchy)
      const lic = li * 0.66;
      r = lerp(r, 128 + 14 * (gr2 - 0.5), lic);
      g = lerp(g, 134 + 14 * (gr2 - 0.5), lic);
      b = lerp(b, 120 + 12 * (gr2 - 0.5), lic);
      // grit speckle
      const sp = (gr - 0.5) * 9;
      r += sp; g += sp; b += sp;
      // lip highlight (wet rounded butt edge catching sky) on the ridge part
      const hl = lip * (0.25 + 0.75 * prof) * (1 - 0.5 * li);
      r += 13 * hl; g += 16 * hl; b += 21 * hl;
      // baked profile shading, cast shadow
      r *= bake * ao; g *= bake * ao * 1.005; b *= bake * ao * 1.01;

      A[p] = r; A[p + 1] = g; A[p + 2] = b; A[p + 3] = 255;

      // ── roughness ─────────────────────────────────────────────────────────
      let ro = 0.45 + 0.16 * valley + 0.10 * (tc - 0.5) - 0.15 * wet - 0.10 * hl + 0.40 * lic + 0.08 * grime;
      ro = clip01(ro, 0.22, 0.96);
      const rb = ro * 255;
      R[p] = rb; R[p + 1] = rb; R[p + 2] = rb; R[p + 3] = 255;

      // ── height ────────────────────────────────────────────────────────────
      H[hi] = 0.16 + 0.40 * prof + 0.38 * ch + 0.015 * (tb - 0.5) + 0.012 * (gr2 - 0.5)
        + 0.010 * lic + 0.016 * (gr - 0.5);
    }
  }
  return { albedo: A, rough: R, height: H, relief: 30 };
}

// ═════════════════════════════════════════════════════════════════════════════
//  8. STONE MOSS — 1.8 m per repeat, stacked-stone retaining wall
//  Irregular jittered-Voronoi stones in 5 uneven courses (26 stones, varying
//  warm greys / slate / tan), beveled pillow faces, deep recessed mortar
//  joints, vivid damp moss clinging to joints & blotches, black algae/water
//  streaks running down the wall. Final colour.
// ═════════════════════════════════════════════════════════════════════════════
function genStoneMoss(S) {
  const { albedo: A, rough: R, height: H } = newBuffers(S);
  const NR = 5;
  const rowH = [0.24, 0.20, 0.22, 0.16, 0.18];   // uneven courses (sum = 1)
  const colsRow = [4, 3, 5, 4, 5];               // 21 stones of differing widths
  const rowStart = new Float32Array(NR);
  const fxFlat = new Float32Array(NR * 8), fyFlat = new Float32Array(NR * 8); // 8 slots per row (sid = row*8 + col)
  {
    let acc = 0;
    for (let r = 0; r < NR; r++) {
      rowStart[r] = acc; acc += rowH[r];
      const nc = colsRow[r];
      for (let c = 0; c < nc; c++) {
        fxFlat[r * 8 + c] = (c + 0.5 + (ihash(c, r, 101) - 0.5) * 0.95) / nc;
        fyFlat[r * 8 + c] = rowStart[r] + (0.5 + (ihash(c, r, 103) - 0.5) * 0.72) * rowH[r];
      }
    }
  }
  // neighbour-row lookup for the 3×3 Voronoi search (rows wrap)
  const cA = new Uint8Array(NR), cC = new Uint8Array(NR);
  for (let r = 0; r < NR; r++) { cA[r] = (r + NR - 1) % NR; cC[r] = (r + 1) % NR; }
  // per-stone attributes
  const ST = new Float32Array(48), SH = new Float32Array(48), SW = new Float32Array(48), SM = new Float32Array(48);
  for (let i = 0; i < 48; i++) {
    ST[i] = ihash(i, 1, 211); SH[i] = ihash(i, 2, 211); SW[i] = ihash(i, 3, 211); SM[i] = ihash(i, 4, 211);
  }
  const fStone = fbmField(256, 16, 16, 4, 213, 17);
  const fMoss = fbmField(256, 8, 8, 4, 223, 37);
  const fMoss2 = fbmField(256, 32, 32, 3, 233, 57);
  const fBig = fbmField(128, 4, 4, 4, 243, 77);
  const fWet = fbmField(256, 16, 2, 4, 253, 97);
  const fDrip = fbmField(128, 4, 1, 3, 263, 117);
  const fWx = fbmField(128, 4, 4, 3, 273, 137);
  const fWy = fbmField(128, 4, 4, 3, 283, 157);
  const fill = makeRowFiller(S);
  const rWx = new Float32Array(S), rWy = new Float32Array(S), rMoss = new Float32Array(S), rMoss2 = new Float32Array(S);
  const rBig = new Float32Array(S), rWet = new Float32Array(S), rDrip = new Float32Array(S);
  // neighbour rows are vertically compressed by 1.15 in the distance metric → 1.18 * 1.15²
  const YSIB = 1.18 * 1.15 * 1.15;
  let p = 0, hi = 0;
  for (let y = 0; y < S; y++) {
    const v = (y + 0.5) / S;
    fill(fWx, 128, y, rWx); fill(fWy, 128, y, rWy); fill(fMoss, 256, y, rMoss); fill(fMoss2, 256, y, rMoss2);
    fill(fBig, 128, y, rBig); fill(fWet, 256, y, rWet); fill(fDrip, 128, y, rDrip);
    for (let x = 0; x < S; x++, p += 4, hi++) {
      const u = (x + 0.5) / S;
      // domain warp for hand-stacked wobble lines
      const wx = rWx[x], wy = rWy[x];
      const uw = u + 0.024 * (wx - 0.5);
      let vw = v + 0.020 * (wy - 0.5); vw -= Math.floor(vw);
      let rI = 0;
      while (rI < NR - 1 && vw >= rowStart[rI] + rowH[rI]) rI++;
      // ── jittered Voronoi (9 candidates: current row + two neighbours) ─────
      let f1 = 9, f2 = 9, sid = 0;
      for (let o = 0; o < 3; o++) {
        const rr = o === 0 ? cA[rI] : o === 1 ? rI : cC[rI];
        const nc = colsRow[rr];
        const base = rr * 8;
        const ys = o === 1 ? 1.18 : YSIB; // slightly favour staying in the current row so courses read clearly
        const cb = Math.floor(uw * nc);
        for (let q = -1; q <= 1; q++) {
          let cc = cb + q; if (cc < 0) cc += nc; else if (cc >= nc) cc -= nc;
          let dx = uw - fxFlat[base + cc]; if (dx > 0.5) dx -= 1; else if (dx < -0.5) dx += 1;
          let dy = vw - fyFlat[base + cc]; if (dy > 0.5) dy -= 1; else if (dy < -0.5) dy += 1;
          const d = dx * dx + dy * dy * ys;
          if (d < f1) { f2 = f1; f1 = d; sid = base + cc; }
          else if (d < f2) f2 = d;
        }
      }
      const edge = (f2 - f1) / (2 * Math.sqrt(f1) + 0.012);
      const gr = ihash(x, y, 213), gr2 = ihash(x >> 1, y >> 1, 217);
      // noisy edge → not perfectly straight bevels
      const edgeN = edge + 0.007 * (gr2 - 0.5) + 0.011 * (wy - 0.5);
      const bevel = sstep(0.002, 0.021, edgeN);
      const mort = 1 - bevel;
      const m = sampleF(fStone, 256, u + 0.035 * (wy - 0.5) + 0.11, v + 0.035 * (wx - 0.5) + 0.07);
      const ms = rMoss[x];
      const ms2 = rMoss2[x];
      const mb = rBig[x];
      const tone = ST[sid], sh = SH[sid], warm = SW[sid], sm = SM[sid];

      // ── stone colour ──────────────────────────────────────────────────────
      const tv = (tone - 0.5) * 2, wv = (warm - 0.5) * 2;
      let r = 101 + 27 * wv + 27 * tv + 16 * (m - 0.5) * 2 + 6 * (gr - 0.5);
      let g = 96 + 11 * wv + 27 * tv + 16 * (m - 0.5) * 2 + 6 * (gr - 0.5);
      let b = 87 - 14 * wv + 26 * tv + 14 * (m - 0.5) * 2 + 6 * (gr - 0.5);
      // mineral speckle & darker pits
      if (gr2 > 0.93) { r += 13; g += 13; b += 12; } else if (gr > 0.955) { r -= 17; g -= 17; b -= 16; }
      if (gr2 < 0.035) { r -= 22; g -= 22; b -= 20; }
      // mortar in joints
      const mr = 54 + 10 * (gr - 0.5), mg = 52 + 10 * (gr - 0.5), mb2 = 46 + 9 * (gr - 0.5);
      r = lerp(r, mr, mort); g = lerp(g, mg, mort); b = lerp(b, mb2, mort);
      // joint occlusion on stone edges
      const ao = 0.58 + 0.42 * sstep(0.002, 0.036, edgeN);
      r *= ao; g *= ao; b *= ao;
      // dark damp / algae blotches
      const blk = sstep(0.57, 0.76, mb) * (0.45 + 0.55 * sstep(0.35, 0.65, ms));
      r = lerp(r, 40, blk * 0.46); g = lerp(g, 45, blk * 0.46); b = lerp(b, 40, blk * 0.46);
      // black water streaks running down
      const wRaw = rWet[x] * (0.6 + 0.5 * rDrip[x]);
      const wet = sstep(0.53, 0.72, wRaw) * (0.55 + 0.45 * sstep(0.15, 0.75, v));
      const wk = wet * 0.46;
      r = lerp(r, 32, wk); g = lerp(g, 35, wk); b = lerp(b, 32, wk);

      // ── moss (ribbons along joints + damp colonies, stones stay dominant) ──
      const jointZone = 1 - sstep(0.002, 0.036, edgeN);
      const colony = sstep(0.675, 0.80, ms * 0.60 + mb * 0.55 + 0.16 * (sm - 0.5))
        + 0.25 * sstep(0.62, 0.78, mb) * sstep(0.3, 0.7, v);
      let mAmt = jointZone * (0.42 + 0.80 * ms2) * (0.65 + 0.35 * sm) + colony * 0.92 + 0.16 * (ms - 0.5);
      const moss = clamp01(sstep(0.42, 0.62, mAmt) * (0.74 + 0.45 * ms2));
      if (moss > 0.002) {
        // vivid damp moss: deep green → mid green → lit yellow-green tufts
        const mc = clamp01(ms2 * 1.75 - 0.30 + 0.35 * (m - 0.5));
        let mR, mG, mB;
        if (mc < 0.5) {
          const t = mc * 2;
          mR = lerp(26, 58, t); mG = lerp(48, 88, t); mB = lerp(22, 34, t);
        } else {
          const t = (mc - 0.5) * 2;
          mR = lerp(58, 104, t); mG = lerp(88, 128, t); mB = lerp(34, 54, t);
        }
        const mv = 0.72 + 0.28 * sstep(0.2, 0.8, mb);
        const mk = moss * 0.94;
        r = lerp(r, mR * mv + 6 * (gr - 0.5), mk);
        g = lerp(g, mG * mv + 6 * (gr - 0.5), mk);
        b = lerp(b, mB * mv + 5 * (gr - 0.5), mk);
      }
      // wet darkening also touches moss
      const wm = moss * wet * 0.22;
      r = lerp(r, r * 0.72, wm); g = lerp(g, g * 0.74, wm); b = lerp(b, b * 0.78, wm);

      A[p] = r; A[p + 1] = g; A[p + 2] = b; A[p + 3] = 255;

      // ── roughness ─────────────────────────────────────────────────────────
      let ro = 0.80 + 0.08 * tv - 0.30 * wet * (1 - 0.5 * moss) + 0.13 * moss + 0.10 * mort;
      ro = clip01(ro, 0.28, 0.98);
      const rb = ro * 255;
      R[p] = rb; R[p + 1] = rb; R[p + 2] = rb; R[p + 3] = 255;

      // ── height ────────────────────────────────────────────────────────────
      H[hi] = 0.10 + 0.54 * bevel + 0.11 * sh * bevel + 0.16 * (m - 0.5) * bevel
        + 0.04 * (gr - 0.5) + 0.04 * (mb - 0.5) + moss * 0.07 + 0.02 * (ms - 0.5) + 0.012 * (gr2 - 0.5);
    }
  }
  return { albedo: A, rough: R, height: H, relief: 44 };
}

// ═════════════════════════════════════════════════════════════════════════════
//  9. METAL SIDING — 1.5 m per repeat, 8 vertical ribs per tile
//  Weathered painted ribbed steel panels: trapezoid ribs, horizontal lap seam
//  at image top (v = 0) with shadow below and proud lap lip at the bottom
//  (v → 1), 2 screws per rib just under the seam, chalky fade patches, dirt
//  streaks under the seam & screws, rust + chipped paint exposing dark steel
//  concentrated on seams, rib bevels and screw heads.
//  TINT-READY light cool grey paint (~sRGB 180); multiply by wall tint.
// ═════════════════════════════════════════════════════════════════════════════
function genMetalSiding(S) {
  const { albedo: A, rough: R, height: H } = newBuffers(S);
  const sc = S / 1024, pw = S / 8;
  const fFade = fbmField(256, 4, 4, 5, 301, 17);
  const fDirt = fbmField(256, 32, 2, 4, 311, 37);
  const fDirt2 = fbmField(128, 4, 1, 3, 321, 57);
  const fRust = fbmField(256, 16, 16, 4, 331, 77);   // smaller blobs (64 px cells)
  const fRust2 = fbmField(256, 64, 64, 2, 341, 97);  // fine granulation
  const fRustW = fbmField(128, 4, 4, 3, 351, 117);
  const fOil = fbmField(128, 4, 4, 3, 361, 137);
  const ribTone = new Float32Array(8);
  for (let i = 0; i < 8; i++) ribTone[i] = (ihash(i, 2, 77) - 0.5) * 2;
  const sy0 = 0.036 * S;
  const hw = 0.205 * pw, hw2 = 0.13 * pw, bev = 0.168 * pw;
  // per-column rib profile tables (match depends only on x)
  const ribIA = new Uint8Array(S), ribA = new Float32Array(S), ribBevA = new Float32Array(S), ribSignA = new Float32Array(S);
  const sdxA = new Float32Array(S), sadxA = new Float32Array(S);
  for (let x = 0; x < S; x++) {
    const pp = ((x + 0.5) / S) * 8; const ribI = pp | 0; const px = pp - ribI;
    const dC = Math.abs(px - 0.5) * pw;                 // px distance from rib centre line
    ribIA[x] = ribI;
    ribA[x] = sstep(hw, hw2, dC);
    ribBevA[x] = sstep(0.046 * pw, 0.0, Math.abs(dC - bev));
    ribSignA[x] = px < 0.5 ? 1 : -1;
    const d1 = (px - 0.16) * pw, d2 = (px - 0.84) * pw;
    const dxs = Math.abs(d1) < Math.abs(d2) ? d1 : d2;
    sdxA[x] = dxs; sadxA[x] = Math.abs(dxs);
  }
  const fill = makeRowFiller(S);
  const rOil = new Float32Array(S), rFade = new Float32Array(S), rRust2 = new Float32Array(S);
  const rDirt = new Float32Array(S), rDirt2 = new Float32Array(S), rRustW = new Float32Array(S);
  let p = 0, hi = 0;
  for (let y = 0; y < S; y++) {
    const v = (y + 0.5) / S;
    const yS = v * S;
    const seamSh = 1 - sstep(0, 18 * sc, yS);          // shadow just below upper panel edge
    const lap = sstep(1 - 0.017, 1 - 0.013, v);         // proud bottom lap lip of this panel
    const lapHl = sstep(1 - 0.022, 1 - 0.014, v) * (1 - sstep(1 - 0.008, 1.0, v));
    const below = sstep(0, 24 * sc, yS) * (1 - sstep(40 * sc, 320 * sc, yS));
    const edgeTop = 1 - sstep(0, 58 * sc, yS);
    const edgeBot = sstep(S - 46 * sc, S - 6 * sc, yS);
    fill(fOil, 128, y, rOil); fill(fFade, 256, y, rFade); fill(fRust2, 256, y, rRust2);
    fill(fDirt, 256, y, rDirt); fill(fDirt2, 128, y, rDirt2); fill(fRustW, 128, y, rRustW);
    for (let x = 0; x < S; x++, p += 4, hi++) {
      const u = (x + 0.5) / S;
      const ribI = ribIA[x], rib = ribA[x], ribBevel = ribBevA[x];
      const oil = rOil[x];
      const fade = rFade[x];
      const rt = sampleF(fRust, 256, u + 0.035 * (oil - 0.5), v + 0.035 * (rRustW[x] - 0.5));
      const rt2 = rRust2[x];
      const dB = rDirt[x] * (0.55 + 0.6 * rDirt2[x]);

      // ── screws (at px = 0.16 & 0.84, just below the seam) ────────────────
      let screwHead = 0, screwHl = 0, screwRust = 0, screwDirt = 0;
      const dyS = yS - sy0;
      if (dyS > -10 * sc && dyS < 130 * sc) {
        const dx = sdxA[x];
        const adx = sadxA[x];
        const rr = dx * dx + dyS * dyS;
        const R1 = 4.8 * sc;
        if (rr < R1 * R1) {
          const rad = Math.sqrt(rr);
          screwHead = sstep(R1, R1 * 0.6, rad);
          screwHl = clamp01(1 - ((dx + 1.3 * sc) * (dx + 1.3 * sc) + (dyS + 1.3 * sc) * (dyS + 1.3 * sc)) / (R1 * R1 * 0.5));
        }
        if (dyS > 0) {
          const wd = (1 - dyS / (105 * sc)) * 4.4 * sc;
          if (adx < wd) screwRust = (1 - adx / wd) * (1 - dyS / (105 * sc));
          const wd2 = (1 - dyS / (135 * sc)) * 8.5 * sc;
          if (adx < wd2) screwDirt = (1 - adx / wd2) * (1 - dyS / (135 * sc));
        }
      }

      // rust / chipped paint mask (edges & screws bias)
      const prox = Math.max(edgeTop * 0.92, edgeBot * 0.85, ribBevel * 0.78);
      const rustT = rt * 0.88 + 0.27 * prox + 0.15 * (rt2 - 0.5) + 0.34 * screwRust + 0.04 * (fade - 0.5) + 0.05 * (oil - 0.5);
      const rust = sstep(0.650, 0.672, rustT);
      const core = sstep(0.692, 0.712, rustT);
      // dirt streaks under seam
      const dirt = sstep(0.50, 0.72, dB) * (0.20 + 0.66 * below) + 0.26 * sstep(0.60, 0.78, rDirt[x]);
      const dirtC = dirt > 1 ? 1 : dirt;

      // ── albedo ────────────────────────────────────────────────────────────
      const pt = ribTone[ribI];
      let r = 177 + 4 * pt, g = 182 + 4 * pt, b = 187 + 4 * pt;
      // chalky fade patches
      const fd = sstep(0.40, 0.72, fade);
      r = lerp(r, 207, fd * 0.55); g = lerp(g, 210, fd * 0.55); b = lerp(b, 208, fd * 0.55);
      // rib bevel shading: left flank lit, right flank in shade, crest a touch lighter
      if (ribSignA[x] > 0) { r += 9 * ribBevel; g += 8 * ribBevel; b += 7 * ribBevel; }
      else { r -= 12 * ribBevel; g -= 11 * ribBevel; b -= 10 * ribBevel; }
      // grime in the inside corners of the rib
      r -= 5 * rib; g -= 5 * rib; b -= 5 * rib;
      // dirt streaks
      const dk = dirtC * 0.48 + screwDirt * 0.36;
      r = lerp(r, 106, dk); g = lerp(g, 106, dk); b = lerp(b, 102, dk);
      // rust ring colour → dark bare steel core
      const rc = clamp01(rt2 * 1.6 - 0.25);
      const rr0 = lerp(82, 152, rc), rg0 = lerp(49, 92, rc), rb0 = lerp(29, 45, rc);
      r = lerp(r, rr0, rust * 0.92); g = lerp(g, rg0, rust * 0.92); b = lerp(b, rb0, rust * 0.92);
      r = lerp(r, 70, core * 0.85); g = lerp(g, 67, core * 0.85); b = lerp(b, 64, core * 0.85);
      // seam shadow + lap lip highlight
      const ss = 1 - seamSh * 0.52;
      r *= ss; g *= ss; b *= ss;
      r += 9 * lapHl; g += 9 * lapHl; b += 11 * lapHl;
      // screws
      if (screwHead > 0) {
        r = lerp(r, 116 + 68 * screwHl, screwHead); g = lerp(g, 118 + 66 * screwHl, screwHead); b = lerp(b, 120 + 64 * screwHl, screwHead);
      }

      A[p] = r; A[p + 1] = g; A[p + 2] = b; A[p + 3] = 255;

      // ── roughness ─────────────────────────────────────────────────────────
      let ro = 0.40 + 0.17 * fd + 0.15 * dirtC + 0.10 * screwDirt - 0.07 * (rt2 - 0.5);
      ro = lerp(ro, 0.86, rust); ro = lerp(ro, 0.66, core);
      ro = lerp(ro, 0.42, screwHead * 0.8);
      ro = clip01(ro, 0.22, 0.98);
      const rb = ro * 255;
      R[p] = rb; R[p + 1] = rb; R[p + 2] = rb; R[p + 3] = 255;

      // ── height ────────────────────────────────────────────────────────────
      H[hi] = 0.20 + 0.50 * rib + 0.07 * (oil - 0.5) * 2 + 0.085 * lap + 0.05 * screwHead
        - 0.03 * core + 0.01 * rust - 0.008 * (rt - 0.5);
    }
  }
  return { albedo: A, rough: R, height: H, relief: 30 };
}

// ═════════════════════════════════════════════════════════════════════════════
// 10. BARK — 0.8 m per repeat, vertical furrows along v (v = trunk axis)
//  Deep meandering vertical furrows separating elongated bark plates (good
//  for pine & broadleaf), secondary sub-furrows, sparse horizontal cross
//  cracks, weathered grey-brown plates with warm underbark, pale lichen,
//  darker & slightly glossier when wet. Final colour.
// ═════════════════════════════════════════════════════════════════════════════
function genBark(S) {
  const { albedo: A, rough: R, height: H } = newBuffers(S);
  const fM1 = fbmField(128, 4, 2, 3, 411, 17);   // slow meander of the main furrows (u fast, v slow)
  const fM2 = fbmField(256, 16, 8, 3, 427, 41);
  const fM3 = fbmField(256, 8, 4, 3, 439, 57);
  const fW1 = fbmField(128, 4, 4, 3, 459, 71);
  const fW2 = fbmField(128, 4, 4, 3, 463, 83);
  const fAge = fbmField(128, 4, 4, 4, 481, 23);
  const fAge2 = fbmField(256, 16, 16, 3, 487, 43);
  const fLi = fbmField(256, 16, 16, 3, 497, 59);
  const fWet = fbmField(256, 16, 4, 3, 419, 71);
  const fCrk = fbmField(256, 4, 16, 2, 453, 91); // near-horizontal contours for cross-cracks
  const fill = makeRowFiller(S);
  const rM1 = new Float32Array(S), rM2 = new Float32Array(S), rM3 = new Float32Array(S), rW1 = new Float32Array(S), rW2 = new Float32Array(S);
  const rAge = new Float32Array(S), rAge2 = new Float32Array(S), rWet = new Float32Array(S);
  let p = 0, hi = 0;
  for (let y = 0; y < S; y++) {
    const v = (y + 0.5) / S;
    fill(fM1, 128, y, rM1); fill(fM2, 256, y, rM2); fill(fM3, 256, y, rM3); fill(fW1, 128, y, rW1); fill(fW2, 128, y, rW2);
    fill(fAge, 128, y, rAge); fill(fAge2, 256, y, rAge2); fill(fWet, 256, y, rWet);
    for (let x = 0; x < S; x++, p += 4, hi++) {
      const u = (x + 0.5) / S;
      const m1 = rM1[x], m2 = rM2[x], m3 = rM3[x];
      const w1 = rW1[x], w2 = rW2[x];
      const age = rAge[x], age2 = rAge2[x];
      // ── main vertical furrows: 5 meandering ridges across u ────────────────
      const xw = u * 5 + 1.25 * (m1 - 0.5) + 0.50 * (m2 - 0.5) + 0.5;
      const fx = xw - Math.floor(xw);
      const fd = Math.min(fx, 1 - fx) * 2;          // 0 at furrow line, 1 at plate centre
      const ridge = sstep(0.04, 0.50, fd);
      // furrow floor rises where the bark is worn (plates bridge)
      const fDepth = 0.40 + 0.60 * sstep(0.34, 0.66, m3);
      let h = 1 - fDepth * (1 - ridge);
      // ── secondary sub-furrows splitting the plates ─────────────────────────
      const xw2 = xw * 2 + 0.9 * (w2 - 0.5) + 0.31;
      const fx2 = xw2 - Math.floor(xw2);
      const fd2 = Math.min(fx2, 1 - fx2) * 2;
      const sub = sstep(0.02, 0.46, fd2);
      const subGate = 0.35 + 0.65 * sstep(0.36, 0.62, w1);
      h -= 0.20 * (1 - sub) * subGate * ridge * ridge;
      // plate relief / weathering bumps
      h += 0.12 * (age2 - 0.5) * ridge + 0.06 * (m2 - 0.5) * ridge;
      // ── sparse short horizontal cross-cracks ───────────────────────────────
      const nc = sampleF(fCrk, 256, u + 0.025 * (w1 - 0.5) + 0.17, v + 0.03 * (w2 - 0.5) + 0.29);
      const cg = sstep(0.007, 0.0016, Math.abs(nc - 0.5)) * sstep(0.56, 0.68, age);
      h = clamp01(h - 0.40 * cg);
      const gr = ihash(x, y, 419), gr2 = ihash(x >> 1, y >> 1, 421);
      const wetV = sstep(0.55, 0.74, rWet[x]);
      const liV = sstep(0.63, 0.74, sampleF(fLi, 256, u + 0.04 * (w2 - 0.5), v));

      // ── albedo ────────────────────────────────────────────────────────────
      // furrow (near black-brown) → plate faces (grey-brown)
      let r = lerp(17, 86, h), g = lerp(14, 76, h), b = lerp(13, 63, h);
      // weathered pale plate crests
      const crest = sstep(0.55, 0.95, h);
      const wx = sstep(0.45, 0.75, age) * 0.7 + 0.3 * age2;
      r = lerp(r, 124, crest * wx * 0.52); g = lerp(g, 114, crest * wx * 0.52); b = lerp(b, 98, crest * wx * 0.52);
      // warm reddish-brown underbark patches at mid height
      const warm = sstep(0.50, 0.72, w2) * (0.35 + 0.65 * (1 - Math.abs(h - 0.6) * 2));
      r = lerp(r, r + 24, warm * 0.6); g = lerp(g, g + 7, warm * 0.6); b = lerp(b, b - 5, warm * 0.6);
      // fine vertical tonal streaking inside plates
      const st = (age2 - 0.5) * 28 * ridge;
      r += st; g += st; b += st;
      // faint green algae in crevices
      const al = (1 - ridge) * sstep(0.46, 0.70, w1) * 0.35;
      r = lerp(r, r - 4, al); g = lerp(g, g + 11, al);
      // pale lichen flecks on plate faces
      const li = liV * sstep(0.45, 0.9, h) * (0.55 + 0.45 * gr2);
      r = lerp(r, 142, li * 0.60); g = lerp(g, 146, li * 0.60); b = lerp(b, 128, li * 0.60);
      // grit
      const sp = (gr * 0.55 + gr2 * 0.45 - 0.5) * 14;
      r += sp; g += sp; b += sp;
      // wet darkening
      r = lerp(r, r * 0.68, wetV); g = lerp(g, g * 0.71, wetV); b = lerp(b, b * 0.76, wetV);
      // deep furrow occlusion
      const occ = 0.72 + 0.28 * sstep(0.0, 0.45, h);
      r *= occ; g *= occ; b *= occ;

      A[p] = r; A[p + 1] = g; A[p + 2] = b; A[p + 3] = 255;

      // ── roughness ─────────────────────────────────────────────────────────
      let ro = 0.94 - 0.09 * h + 0.04 * (age - 0.5) + 0.05 * liV - 0.26 * wetV;
      ro = clip01(ro, 0.3, 0.98);
      const rb = ro * 255;
      R[p] = rb; R[p + 1] = rb; R[p + 2] = rb; R[p + 3] = 255;

      // ── height ────────────────────────────────────────────────────────────
      H[hi] = 0.06 + 0.80 * h + 0.035 * (age - 0.5) + 0.03 * (gr - 0.5) + 0.02 * (gr2 - 0.5);
    }
  }
  return { albedo: A, rough: R, height: H, relief: 36 };
}

// ─────────────────────────────────────────────────────────────────────────────
//  Generator registry
// ─────────────────────────────────────────────────────────────────────────────
const GENERATORS = {
  asphalt: genAsphalt,
  concrete: genConcrete,
  stucco: genStucco,
  woodDark: (S) => genClapboard(S, false),
  woodGrey: (S) => genClapboard(S, true),
  woodFence: genWoodFence,
  roofTile: genRoofTile,
  stoneMoss: genStoneMoss,
  metalSiding: genMetalSiding,
  bark: genBark,
};

// ─────────────────────────────────────────────────────────────────────────────
//  Public factory
// ─────────────────────────────────────────────────────────────────────────────
const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

/**
 * Create the procedural texture library.
 * @param {{ anisotropy?: number, size?: number, validate?: boolean }} [options]
 *   anisotropy — default anisotropy for all textures (default 8)
 *   size       — edge length of each albedo/normal/roughness map (default 1024, power of two)
 *   validate   — run a quick self-check on the generated buffers (default false)
 */
export function createTextureLibrary(options = {}) {
  const anisotropy = options.anisotropy !== undefined ? options.anisotropy : 8;
  const size = options.size || 1024;
  const base = {};
  const owned = new Set();
  const timings = {};
  const stageTimings = {};

  // ── build all 10 sets eagerly (deterministic, ~1 s total) ──────────────────
  for (const name of TEXTURE_NAMES) {
    const t0 = now();
    const gen = GENERATORS[name];
    const { albedo, rough, height, relief } = gen(size);
    const t1 = now();
    const normal = heightToNormal(height, size, relief);
    const t2 = now();
    const map = makeBaseTexture(albedo, size, THREE.SRGBColorSpace, anisotropy);
    map.name = `${name}.map`;
    const normalMap = makeBaseTexture(normal, size, THREE.NoColorSpace, anisotropy);
    normalMap.name = `${name}.normalMap`;
    const roughnessMap = makeBaseTexture(rough, size, THREE.NoColorSpace, anisotropy);
    roughnessMap.name = `${name}.roughnessMap`;
    base[name] = { map, normalMap, roughnessMap };
    owned.add(map); owned.add(normalMap); owned.add(roughnessMap);
    const t3 = now();
    timings[name] = t3 - t0;
    stageTimings[name] = { gen: t1 - t0, normal: t2 - t1, canvas: t3 - t2 };
  }

  function getSet(name) {
    const s = base[name];
    if (!s) {
      throw new Error(`[textures] Unknown texture "${name}". Valid names: ${TEXTURE_NAMES.join(', ')}`);
    }
    return s;
  }

  function cloneTexture(tex, rx, ry) {
    const c = tex.clone();
    c.repeat.set(rx === undefined ? 1 : rx, ry === undefined ? 1 : ry);
    c.wrapS = THREE.RepeatWrapping;
    c.wrapT = THREE.RepeatWrapping;
    c.anisotropy = tex.anisotropy;
    c.needsUpdate = true;
    owned.add(c);
    return c;
  }

  /** Cloned albedo/normal/roughness textures with independent repeat. */
  function pbr(name, repeatX = 1, repeatY = 1) {
    const s = getSet(name);
    return {
      map: cloneTexture(s.map, repeatX, repeatY),
      normalMap: cloneTexture(s.normalMap, repeatX, repeatY),
      roughnessMap: cloneTexture(s.roughnessMap, repeatX, repeatY),
    };
  }

  /** One cloned texture: kind = 'map' (alias 'albedo') | 'normalMap' | 'roughnessMap'. */
  function raw(name, kind, repeatX = 1, repeatY = 1) {
    const s = getSet(name);
    let key = kind;
    if (kind === 'albedo' || kind === 'color') key = 'map';
    if (key !== 'map' && key !== 'normalMap' && key !== 'roughnessMap') {
      throw new Error(`[textures] Unknown texture kind "${kind}" for "${name}". Valid kinds: map, normalMap, roughnessMap`);
    }
    return cloneTexture(s[key], repeatX, repeatY);
  }

  /**
   * MeshStandardMaterial bound to the named PBR set.
   * `roughness` is a MULTIPLIER on the roughness map (default 1).
   * `normalScale` accepts a number or [x, y]. Any extra MeshStandardMaterial
   * properties are passed through.
   */
  function standard(name, params = {}) {
    const {
      color = 0xffffff,
      repeat = [1, 1],
      roughness = 1,
      metalness = 0,
      normalScale = 1,
      envMapIntensity = 1,
      emissive = 0x000000,
      emissiveIntensity = 1,
      transparent = false,
      opacity = 1,
      side = THREE.FrontSide,
      ...rest
    } = params;
    let rx = 1, ry = 1;
    if (Array.isArray(repeat)) { rx = repeat[0]; ry = repeat.length > 1 ? repeat[1] : repeat[0]; }
    else if (typeof repeat === 'number') { rx = ry = repeat; }
    const tex = pbr(name, rx, ry);
    let ns;
    if (typeof normalScale === 'number') ns = new THREE.Vector2(normalScale, normalScale);
    else if (Array.isArray(normalScale)) ns = new THREE.Vector2(normalScale[0], normalScale[1]);
    else if (normalScale && normalScale.isVector2) ns = normalScale.clone();
    else ns = new THREE.Vector2(1, 1);
    const mat = new THREE.MeshStandardMaterial({
      map: tex.map,
      normalMap: tex.normalMap,
      normalScale: ns,
      roughnessMap: tex.roughnessMap,
      color,
      roughness,
      metalness,
      emissive,
      emissiveIntensity,
      envMapIntensity,
      transparent,
      opacity,
      side,
      ...rest,
    });
    mat.name = `alley.${name}`;
    mat.userData.textureName = name;
    return mat;
  }

  /**
   * Generic CanvasTexture helper for decals / glow sprites / signs.
   * drawFn(ctx, width, height) paints the canvas. srgb=true by default.
   */
  function canvasTexture(width, height, drawFn, opts = {}) {
    const { srgb = true, repeat = [1, 1], wrap = true, anisotropy: aniso } = opts;
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, width, height);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    const wmode = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.wrapS = wmode; t.wrapT = wmode;
    t.repeat.set(repeat[0] !== undefined ? repeat[0] : 1, repeat[1] !== undefined ? repeat[1] : 1);
    t.anisotropy = aniso !== undefined ? aniso : anisotropy;
    t.needsUpdate = true;
    owned.add(t);
    return t;
  }

  /** Dispose every texture created by this library (base maps + clones + helpers). */
  function dispose() {
    for (const t of owned) { try { t.dispose(); } catch (e) { /* ignore */ } }
    owned.clear();
  }

  const info = {};
  for (const n of TEXTURE_NAMES) info[n] = { ...TEXTURE_INFO[n] };

  return {
    names: [...TEXTURE_NAMES],
    pbr,
    raw,
    standard,
    canvasTexture,
    dispose,
    info,
    timings,
    stageTimings,
    size,
  };
}

export default createTextureLibrary;
