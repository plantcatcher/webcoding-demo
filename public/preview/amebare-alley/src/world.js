// ─────────────────────────────────────────────────────────────────────────────
// 雨晴横丁 — procedural alley architecture
//   createWorld(scene, textures, options) -> { group, update, renderReflection,
//     setReflectionSize, setQuality, info }
// Builds 24 old Japanese houses + garden gaps + U-gutters/grates/lids + curb +
// background closure, merged into a handful of material batches (vertex-colour
// tinted) so the whole world costs only a couple dozen draw calls.
// Wet asphalt + planar reflections are delegated to wetroad.js.
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import {
  ALLEY_PLOTS, HOUSE_PLOTS, GARDEN_GAP_LIST,
  PATH_START, PATH_END, ROAD_HALF, GUTTER_W, CURB_W, FACADE_OFFSET, CURB_Y, GUTTER_BOTTOM_Y,
  centerX, pathAngle, pathPoint, mulberry32, clamp, lerp, smoothstep, SUN_DIR,
} from './layout.js';
import { createWetRoad } from './wetroad.js';

// ── world scale constants (metres per texture repeat) ────────────────────────
const TILE = {
  stucco: 2.3, woodDark: 1.9, woodGrey: 1.9, metal: 1.7, concrete: 1.7,
  roofU: 1.2, roofV: 1.8, roofPitch: 0.30,
  woodFence: 1.28, stoneMoss: 1.8, soil: 2.2,
};

// ── colour helpers ───────────────────────────────────────────────────────────
const _col = new THREE.Color();
/** Normalised tint for textured materials: preserves hue, sets max channel = gain. */
function tintLin(hex, gain = 1) {
  _col.set(hex);
  const m = Math.max(_col.r, _col.g, _col.b, 1e-4);
  return [(_col.r / m) * gain, (_col.g / m) * gain, (_col.b / m) * gain];
}
/** Raw linear colour (for untextured materials whose vertex colour IS the albedo). */
function lin(hex, gain = 1) {
  _col.set(hex);
  return [_col.r * gain, _col.g * gain, _col.b * gain];
}
function mulCol(c, k) { return [c[0] * k, c[1] * k, c[2] * k]; }
function mixCol(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function warmGlow(r, g = 0.47, b = 0.21) { return [r, r * g, r * b]; }

// ── geometry accumulation ────────────────────────────────────────────────────
class Builder {
  constructor(name) {
    this.name = name;
    this.p = []; this.n = []; this.uv = []; this.c = []; this.i = [];
    this.sV = -1; this.sI = 0;
  }
  get vcount() { return this.p.length / 3; }
  push(x, y, z, nx, ny, nz, u, v, col) {
    // Last-line guard: never let a non-finite value poison a merged batch (would break
    // bounding spheres and cull whole chunks). Callers sanitise their inputs as well.
    if (!Number.isFinite(x + y + z + nx + ny + nz + u + v)) { x = 0; y = -50; z = 0; nx = 0; ny = 1; nz = 0; u = 0; v = 0; }
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.uv.push(u, v); this.c.push(col[0], col[1], col[2]);
    return this.p.length / 3 - 1;
  }
  quadIdx(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  triIdx(a, b, c) { this.i.push(a, b, c); }
  beginSmooth() { this.sV = this.vcount; this.sI = this.i.length; }
  endSmooth() {
    const s = this.sV, p = this.p, n = this.n, i = this.i;
    for (let k = s * 3; k < n.length; k++) n[k] = 0;
    for (let t = this.sI; t < i.length; t += 3) {
      const a = i[t] * 3, b = i[t + 1] * 3, c = i[t + 2] * 3;
      const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
      const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const q of [a, b, c]) { n[q] += nx; n[q + 1] += ny; n[q + 2] += nz; }
    }
    for (let k = s * 3; k < n.length; k += 3) {
      const l = Math.hypot(n[k], n[k + 1], n[k + 2]) || 1;
      n[k] /= l; n[k + 1] /= l; n[k + 2] /= l;
    }
    this.sV = -1;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}

const BOX_FACES = [
  { n: [1, 0, 0], v: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]], bit: 1, uv: [2, 1] },
  { n: [-1, 0, 0], v: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], bit: 2, uv: [2, 1] },
  { n: [0, 1, 0], v: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], bit: 4, uv: [0, 2] },
  { n: [0, -1, 0], v: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], bit: 8, uv: [0, 2] },
  { n: [0, 0, 1], v: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], bit: 16, uv: [0, 1] },
  { n: [0, 0, -1], v: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]], bit: 32, uv: [0, 1] },
];

/** Axis-aligned box in the local frame of rigid matrix M, centred at (cx,cy,cz). UVs from local metres. */
function boxAt(B, M, cx, cy, cz, sx, sy, sz, col, tile = 2, uvOff = 0, faces = 63) {
  const e = M.elements;
  const hx = sx / 2, hy = sy / 2, hz = sz / 2;
  for (let f = 0; f < 6; f++) {
    const F = BOX_FACES[f];
    if (!(faces & F.bit)) continue;
    const n0 = F.n;
    const wnx = e[0] * n0[0] + e[4] * n0[1] + e[8] * n0[2];
    const wny = e[1] * n0[0] + e[5] * n0[1] + e[9] * n0[2];
    const wnz = e[2] * n0[0] + e[6] * n0[1] + e[10] * n0[2];
    const base = B.vcount;
    const [ua, va] = F.uv;
    for (let k = 0; k < 4; k++) {
      const l = F.v[k];
      const lx = l[0] * hx, ly = l[1] * hy, lz = l[2] * hz;
      const ax = cx + lx, ay = cy + ly, az = cz + lz;
      const wx = e[0] * ax + e[4] * ay + e[8] * az + e[12];
      const wy = e[1] * ax + e[5] * ay + e[9] * az + e[13];
      const wz = e[2] * ax + e[6] * ay + e[10] * az + e[14];
      const coords = [ax, ay, az];
      const u = coords[ua] / tile + uvOff;
      const v = coords[va] / tile + uvOff * 0.37;
      B.push(wx, wy, wz, wnx, wny, wnz, u, v, col);
    }
    B.quadIdx(base, base + 1, base + 2, base + 3);
  }
}

/** Arbitrary quad in local coords, auto-wound so its face points along local normal (nx,ny,nz). */
function quadFacing(B, M, pts, nx, ny, nz, uvs, col) {
  const e = M.elements;
  const ax = pts[1][0] - pts[0][0], ay = pts[1][1] - pts[0][1], az = pts[1][2] - pts[0][2];
  const bx = pts[3][0] - pts[0][0], by = pts[3][1] - pts[0][1], bz = pts[3][2] - pts[0][2];
  const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
  const order = (cx * nx + cy * ny + cz * nz) >= 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
  const wnx = e[0] * nx + e[4] * ny + e[8] * nz;
  const wny = e[1] * nx + e[5] * ny + e[9] * nz;
  const wnz = e[2] * nx + e[6] * ny + e[10] * nz;
  const base = B.vcount;
  for (let k = 0; k < 4; k++) {
    const idx = order[k];
    const p = pts[idx];
    const wx = e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12];
    const wy = e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13];
    const wz = e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14];
    const uv = uvs[idx];
    B.push(wx, wy, wz, wnx, wny, wnz, uv[0], uv[1], col);
  }
  B.quadIdx(base, base + 1, base + 2, base + 3);
}

/** Convex polygon in local coords, auto-wound, fan-triangulated. uvm: 'xy' | 'zy' | 'xz' */
function polyLocal(B, M, pts, nx, ny, nz, col, tile, uvm = 'xy', uvOff = 0) {
  const m = pts.length;
  const ax = pts[1][0] - pts[0][0], ay = pts[1][1] - pts[0][1], az = pts[1][2] - pts[0][2];
  const bx = pts[2][0] - pts[0][0], by = pts[2][1] - pts[0][1], bz = pts[2][2] - pts[0][2];
  const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
  const rev = (cx * nx + cy * ny + cz * nz) < 0;
  const e = M.elements;
  const wnx = e[0] * nx + e[4] * ny + e[8] * nz;
  const wny = e[1] * nx + e[5] * ny + e[9] * nz;
  const wnz = e[2] * nx + e[6] * ny + e[10] * nz;
  const base = B.vcount;
  for (let k = 0; k < m; k++) {
    const i = rev ? (m - 1 - k) : k;
    const p = pts[i];
    const wx = e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12];
    const wy = e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13];
    const wz = e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14];
    let u, v;
    if (uvm === 'xy') { u = p[0] / tile + uvOff; v = p[1] / tile; }
    else if (uvm === 'zy') { u = p[2] / tile + uvOff; v = p[1] / tile; }
    else { u = p[0] / tile + uvOff; v = p[2] / tile; }
    B.push(wx, wy, wz, wnx, wny, wnz, u, v, col);
  }
  for (let k = 1; k < m - 1; k++) B.triIdx(base, base + k, base + k + 1);
}

/** Append a THREE geometry transformed by mat. */
function addGeometry(B, geo, mat, col, uS = 1, vS = 1, uO = 0, vO = 0) {
  if (!geo || !geo.attributes || !geo.attributes.position || !geo.attributes.normal) return;
  const pos = geo.attributes.position, nrm = geo.attributes.normal, uv = geo.attributes.uv, idx = geo.index;
  const vc = geo.attributes.color; // optional per-vertex shade multiplier
  const nm = new THREE.Matrix3().getNormalMatrix(mat);
  const v = new THREE.Vector3(), n = new THREE.Vector3();
  const base = B.vcount;
  const count = pos.count;
  for (let i = 0; i < count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(mat);
    n.fromBufferAttribute(nrm, i).applyMatrix3(nm).normalize();
    const u = uv ? uv.getX(i) * uS + uO : 0;
    const vv = uv ? uv.getY(i) * vS + vO : 0;
    if (vc) B.push(v.x, v.y, v.z, n.x, n.y, n.z, u, vv, [col[0] * vc.getX(i), col[1] * vc.getY(i), col[2] * vc.getZ(i)]);
    else B.push(v.x, v.y, v.z, n.x, n.y, n.z, u, vv, col);
  }
  if (idx) {
    for (let k = 0; k < idx.count; k++) B.i.push(base + idx.getX(k));
  } else {
    for (let k = 0; k < count; k++) B.i.push(base + k);
  }
}

const _cylCache = new Map();
function cylGeo(seg = 6, topScale = 1) {
  const k = seg + '_' + topScale;
  if (!_cylCache.has(k)) _cylCache.set(k, new THREE.CylinderGeometry(topScale, 1, 1, seg, 1, false));
  return _cylCache.get(k);
}
const _tmpQ = new THREE.Quaternion();
const _upY = new THREE.Vector3(0, 1, 0);
const _tmpDir = new THREE.Vector3();
const _tmpM1 = new THREE.Matrix4();
const _tmpM2 = new THREE.Matrix4();
const _tmpV1 = new THREE.Vector3();
const _tmpS1 = new THREE.Vector3();

/** Oriented cylinder in local coords of M: centre (cx,cy,cz), axis dir (dx,dy,dz). */
function addCylinderAt(B, M, cx, cy, cz, r, len, dx, dy, dz, col, seg = 6, topScale = 1, uS = 1, vS = 1) {
  const dl = Math.hypot(dx, dy, dz);
  if (!(dl > 1e-6) || !(len > 1e-5) || !(r > 0)) return; // degenerate axis/length would yield NaN
  _tmpDir.set(dx / dl, dy / dl, dz / dl);
  _tmpQ.setFromUnitVectors(_upY, _tmpDir);
  _tmpV1.set(cx, cy, cz); _tmpS1.set(r, len, r);
  _tmpM1.compose(_tmpV1, _tmpQ, _tmpS1);
  _tmpM2.multiplyMatrices(M, _tmpM1);
  addGeometry(B, cylGeo(seg, topScale), _tmpM2, col, uS, vS);
}

const _bX = new THREE.Vector3(), _bY = new THREE.Vector3(), _bZ = new THREE.Vector3(), _bU = new THREE.Vector3();
const _beamM = new THREE.Matrix4();
/** Rectangular beam from p0 to p1 in local coords of M; w across, h in the "up" direction. */
function addBeam(B, M, x0, y0, z0, x1, y1, z1, w, h, col, tile = 1.6, uvOff = 0, up = null) {
  _bX.set(x1 - x0, y1 - y0, z1 - z0);
  const len = _bX.length();
  if (!(len > 1e-5) || !(w > 0) || !(h > 0)) return; // degenerate beam: skip instead of NaN
  _bX.multiplyScalar(1 / len);
  if (up) _bU.set(up[0], up[1], up[2]); else _bU.set(0, 1, 0);
  if (Math.abs(_bX.dot(_bU)) > 0.97) { _bU.set(0, 0, 1); if (Math.abs(_bX.z) > 0.97) _bU.set(1, 0, 0); }
  _bZ.crossVectors(_bX, _bU).normalize();
  _bY.crossVectors(_bZ, _bX);
  _beamM.set(
    _bX.x, _bY.x, _bZ.x, (x0 + x1) / 2,
    _bX.y, _bY.y, _bZ.y, (y0 + y1) / 2,
    _bX.z, _bY.z, _bZ.z, (z0 + z1) / 2,
    0, 0, 0, 1
  );
  _tmpM2.multiplyMatrices(M, _beamM);
  boxAt(B, _tmpM2, 0, 0, 0, len, h, w, col, tile, uvOff, 63);
}

/**
 * Corrugated pantile roof slope from eave edge (e0→e1) up to ridge edge (r0→r1).
 * Returns the geometric normal. Adds smooth-normal triangles to B.
 */
function addSlope(B, M, e0, e1, r0, r1, cols, rows, bulge, col, tileU, tileV, pitch = TILE.roofPitch) {
  let ax = e1[0] - e0[0], ay = e1[1] - e0[1], az = e1[2] - e0[2];
  let bx = r0[0] - e0[0], by = r0[1] - e0[1], bz = r0[2] - e0[2];
  let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
  if (ny < 0) {
    const t0 = e0; e0 = e1; e1 = t0;
    const t1 = r0; r0 = r1; r1 = t1;
    ax = -ax; ay = -ay; az = -az; bx = -bx; by = -by; bz = -bz;
    nx = -nx; ny = -ny; nz = -nz;
  }
  const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
  const slopeLen = Math.hypot(bx, by, bz);
  const nColV = cols * 4;
  const e = M.elements;
  B.beginSmooth();
  const base = B.vcount;
  for (let i = 0; i <= nColV; i++) {
    const f = i / nColV;
    const ex = e0[0] + (e1[0] - e0[0]) * f, ey = e0[1] + (e1[1] - e0[1]) * f, ez = e0[2] + (e1[2] - e0[2]) * f;
    const rx = r0[0] + (r1[0] - r0[0]) * f, ry = r0[1] + (r1[1] - r0[1]) * f, rz = r0[2] + (r1[2] - r0[2]) * f;
    const bump = bulge * (0.5 + 0.5 * Math.cos(f * cols * Math.PI * 2));
    const u = (f * cols * pitch) / tileU;
    for (let j = 0; j <= rows; j++) {
      const t = j / rows;
      const lx = ex + (rx - ex) * t + nx * bump;
      const ly = ey + (ry - ey) * t + ny * bump;
      const lz = ez + (rz - ez) * t + nz * bump;
      const wx = e[0] * lx + e[4] * ly + e[8] * lz + e[12];
      const wy = e[1] * lx + e[5] * ly + e[9] * lz + e[13];
      const wz = e[2] * lx + e[6] * ly + e[10] * lz + e[14];
      B.push(wx, wy, wz, 0, 0, 0, u, (t * slopeLen) / tileV, col);
    }
  }
  const rw = rows + 1;
  for (let i = 0; i < nColV; i++) {
    for (let j = 0; j < rows; j++) {
      const a0 = base + i * rw + j, b0 = a0 + rw, c0 = b0 + 1, d0 = a0 + 1;
      B.quadIdx(a0, b0, c0, d0);
    }
  }
  B.endSmooth();
  return [nx, ny, nz];
}

/** Round kawara end tiles along an eave line. */
function addEaveTiles(B, M, e0, e1, r0, r1, cols, col, radius = 0.058, len = 0.11) {
  for (let k = 0; k < cols; k++) {
    const f = (k + 0.5) / cols;
    const ex = e0[0] + (e1[0] - e0[0]) * f, ey = e0[1] + (e1[1] - e0[1]) * f, ez = e0[2] + (e1[2] - e0[2]) * f;
    const rx = r0[0] + (r1[0] - r0[0]) * f, ry = r0[1] + (r1[1] - r0[1]) * f, rz = r0[2] + (r1[2] - r0[2]) * f;
    let dx = ex - rx, dy = ey - ry, dz = ez - rz;
    const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    addCylinderAt(B, M, ex + dx * 0.025, ey + dy * 0.025, ez + dz * 0.025, radius, len, dx, dy, dz, col, 7);
  }
}

/** Vertical strip following the alley curve: cross-section (latA,yA) → (latB,yB), outward normal = tangent × crossDir. */
function addStrip(B, latA, yA, latB, yB, z0, z1, step, colA, colB, tile, vA = 0, vB = 0.3) {
  const dl = latB - latA, dy = yB - yA;
  const cl = Math.hypot(dl, dy) || 1;
  const nlat = -dy / cl, ny = dl / cl;
  const n = Math.max(1, Math.round((z1 - z0) / step));
  for (let i = 0; i < n; i++) {
    const za = z0 + (z1 - z0) * (i / n), zb = z0 + (z1 - z0) * ((i + 1) / n);
    const ang = pathAngle((za + zb) * 0.5);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = nlat * ca, nyy = ny, nz = -nlat * sa;
    const t = 1 + (((i * 37) % 7) - 3) * 0.012;
    const pA0 = pathPoint(za, latA, yA), pB0 = pathPoint(za, latB, yB);
    const pA1 = pathPoint(zb, latA, yA), pB1 = pathPoint(zb, latB, yB);
    const base = B.vcount;
    const cA = [colA[0] * t, colA[1] * t, colA[2] * t], cB = [colB[0] * t, colB[1] * t, colB[2] * t];
    B.push(pA0.x, yA, pA0.z, nx, nyy, nz, za / tile, vA / tile, cA);
    B.push(pA1.x, yA, pA1.z, nx, nyy, nz, zb / tile, vA / tile, cA);
    B.push(pB1.x, yB, pB1.z, nx, nyy, nz, zb / tile, vB / tile, cB);
    B.push(pB0.x, yB, pB0.z, nx, nyy, nz, za / tile, vB / tile, cB);
    B.quadIdx(base, base + 1, base + 2, base + 3);
  }
}

/** World-space horizontal quad (e.g. garden soil) with UV in metres. */
function groundQuad(B, z0, z1, latA, latB, y, col, tile, step = 1.5) {
  const n = Math.max(1, Math.round((z1 - z0) / step));
  for (let i = 0; i < n; i++) {
    const za = z0 + (z1 - z0) * (i / n), zb = z0 + (z1 - z0) * ((i + 1) / n);
    const a0 = pathPoint(za, latA, y), b0 = pathPoint(za, latB, y);
    const a1 = pathPoint(zb, latA, y), b1 = pathPoint(zb, latB, y);
    const base = B.vcount;
    B.push(a0.x, y, a0.z, 0, 1, 0, latA / tile, za / tile, col);
    B.push(a1.x, y, a1.z, 0, 1, 0, latA / tile, zb / tile, col);
    B.push(b1.x, y, b1.z, 0, 1, 0, latB / tile, zb / tile, col);
    B.push(b0.x, y, b0.z, 0, 1, 0, latB / tile, za / tile, col);
    // winding: (a0→a1 = +z, a0→b0 = +lat): z × lat = -y for latA<latB? +z × +x = +y... check: cross((0,0,1),(1,0,0)) = (0,1,0) +y ✓ so order a0,a1,b1,b0 ok.
    B.quadIdx(base, base + 1, base + 2, base + 3);
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// Canvas textures (decals, emissive window maps, spill gradient)
// ═════════════════════════════════════════════════════════════════════════════
function makeCanvasTextures(textures) {
  const R = (seed) => mulberry32(seed);

  // Shoji paper backing: soft warm mottled paper with faint fibre grain
  const texShoji = textures.canvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgb(255,222,170)');
    g.addColorStop(0.55, 'rgb(255,204,140)');
    g.addColorStop(1, 'rgb(246,176,104)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const r = R(101);
    for (let i = 0; i < 160; i++) {
      const x = r() * w, y = r() * h, ww = 12 + r() * 50, hh = 6 + r() * 30;
      ctx.fillStyle = r() < 0.5 ? `rgba(255,240,205,${0.03 + r() * 0.07})` : `rgba(150,96,50,${0.03 + r() * 0.06})`;
      ctx.beginPath(); ctx.ellipse(x, y, ww, hh, r() * 3, 0, 6.3); ctx.fill();
    }
    for (let i = 0; i < 70; i++) {
      ctx.strokeStyle = `rgba(120,80,45,${0.04 + r() * 0.06})`;
      ctx.lineWidth = 0.6 + r();
      const x = r() * w;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (r() - 0.5) * 6, h); ctx.stroke();
    }
    // darkened edges (sliding-door shadows)
    const eg = ctx.createLinearGradient(0, 0, w, 0);
    eg.addColorStop(0, 'rgba(90,48,18,0.42)'); eg.addColorStop(0.12, 'rgba(90,48,18,0)');
    eg.addColorStop(0.88, 'rgba(90,48,18,0)'); eg.addColorStop(1, 'rgba(90,48,18,0.42)');
    ctx.fillStyle = eg; ctx.fillRect(0, 0, w, h);
    const tg = ctx.createLinearGradient(0, 0, 0, h);
    tg.addColorStop(0, 'rgba(80,42,16,0.35)'); tg.addColorStop(0.18, 'rgba(80,42,16,0)');
    tg.addColorStop(0.85, 'rgba(80,42,16,0)'); tg.addColorStop(1, 'rgba(60,30,10,0.4)');
    ctx.fillStyle = tg; ctx.fillRect(0, 0, w, h);
  }, { srgb: true, wrap: false });

  // Lit window behind curtains: warm glow with soft vertical folds
  const texCurtain = textures.canvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgb(255,214,150)');
    g.addColorStop(0.5, 'rgb(255,196,118)');
    g.addColorStop(1, 'rgb(214,138,70)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // bright lamp hotspots
    const r = R(202);
    for (let i = 0; i < 3; i++) {
      const cx = (0.25 + r() * 0.5) * w, cy = (0.3 + r() * 0.35) * h, rad = 40 + r() * 50;
      const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      rg.addColorStop(0, 'rgba(255,246,214,0.75)'); rg.addColorStop(1, 'rgba(255,230,180,0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, w, h);
    }
    // curtain folds
    const folds = 9;
    for (let i = 0; i < folds; i++) {
      const x0 = (i / folds) * w;
      const fg = ctx.createLinearGradient(x0, 0, x0 + w / folds, 0);
      fg.addColorStop(0, 'rgba(96,52,22,0.34)');
      fg.addColorStop(0.45, 'rgba(255,236,200,0.10)');
      fg.addColorStop(1, 'rgba(96,52,22,0.30)');
      ctx.fillStyle = fg; ctx.fillRect(x0, 0, w / folds + 1, h);
    }
    // window frame shadow & criss-cross silhouette
    ctx.fillStyle = 'rgba(70,40,20,0.5)'; ctx.fillRect(0, 0, w, 10); ctx.fillRect(0, 0, 10, h); ctx.fillRect(w - 10, 0, 10, h);
    ctx.fillStyle = 'rgba(60,30,14,0.18)'; ctx.fillRect(w * 0.5 - 3, 0, 6, h); ctx.fillRect(0, h * 0.45, w, 5);
  }, { srgb: true, wrap: false });

  // Deep warm interior (shop / room with shelves & silhouettes)
  const texRoom = textures.canvasTexture(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgb(196,120,54)');
    g.addColorStop(0.35, 'rgb(255,196,112)');
    g.addColorStop(0.75, 'rgb(255,214,140)');
    g.addColorStop(1, 'rgb(150,88,40)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    const r = R(303);
    // shelves / beams
    ctx.fillStyle = 'rgba(74,38,16,0.62)';
    for (const y of [0.16, 0.42, 0.66]) ctx.fillRect(w * 0.06, y * h, w * 0.88, 6 + r() * 4);
    // items on shelves
    for (let i = 0; i < 34; i++) {
      const row = Math.floor(r() * 3);
      const yBase = [0.16, 0.42, 0.66][row] * h;
      const bw = 6 + r() * 12, bh = 10 + r() * 28;
      const x = w * 0.08 + r() * w * 0.8;
      ctx.fillStyle = `rgba(${40 + r() * 50 | 0},${22 + r() * 24 | 0},${10 + r() * 12 | 0},${0.35 + r() * 0.4})`;
      ctx.fillRect(x, yBase - bh, bw, bh);
    }
    // hanging lamp
    const lg = ctx.createRadialGradient(w * 0.5, h * 0.30, 0, w * 0.5, h * 0.30, w * 0.34);
    lg.addColorStop(0, 'rgba(255,250,228,0.9)'); lg.addColorStop(0.3, 'rgba(255,220,160,0.35)'); lg.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, w, h);
    // dark silhouettes near bottom (counter / furniture / plants)
    ctx.fillStyle = 'rgba(46,24,10,0.55)';
    ctx.fillRect(0, h * 0.82, w * 0.36, h * 0.18);
    ctx.fillRect(w * 0.62, h * 0.76, w * 0.30, h * 0.24);
    ctx.beginPath(); ctx.ellipse(w * 0.52, h * 0.84, 16, 22, 0, 0, 6.3); ctx.fill();
    // side framing shadow
    const eg = ctx.createLinearGradient(0, 0, w, 0);
    eg.addColorStop(0, 'rgba(50,26,10,0.55)'); eg.addColorStop(0.1, 'rgba(50,26,10,0)');
    eg.addColorStop(0.9, 'rgba(50,26,10,0)'); eg.addColorStop(1, 'rgba(50,26,10,0.55)');
    ctx.fillStyle = eg; ctx.fillRect(0, 0, w, h);
  }, { srgb: true, wrap: false });

  // Rain-streak grime (alpha), tileable horizontally, top-weighted
  const texStreak = textures.canvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const r = R(404);
    for (let i = 0; i < 46; i++) {
      const x = r() * w, ww = 2 + r() * 9, len = (0.25 + r() * 0.75) * h;
      const dark = r() < 0.35;
      const cc = dark ? [44, 40, 34] : [52, 48, 40];
      const a0 = 0.10 + r() * 0.28;
      for (const ox of [-w, 0, w]) {
        const g = ctx.createLinearGradient(0, 0, 0, len);
        g.addColorStop(0, `rgba(${cc[0]},${cc[1]},${cc[2]},${a0})`);
        g.addColorStop(0.45, `rgba(${cc[0]},${cc[1]},${cc[2]},${a0 * 0.55})`);
        g.addColorStop(1, `rgba(${cc[0]},${cc[1]},${cc[2]},0)`);
        ctx.fillStyle = g; ctx.fillRect(x + ox - ww / 2, 0, ww, len);
      }
    }
    // a few greenish damp patches
    for (let i = 0; i < 14; i++) {
      const x = r() * w, y = r() * h * 0.5, rad = 10 + r() * 26;
      for (const ox of [-w, 0, w]) {
        const rg = ctx.createRadialGradient(x + ox, y, 0, x + ox, y, rad);
        rg.addColorStop(0, `rgba(44,52,34,${0.06 + r() * 0.10})`); rg.addColorStop(1, 'rgba(44,52,34,0)');
        ctx.fillStyle = rg; ctx.fillRect(x + ox - rad, y - rad, rad * 2, rad * 2);
      }
    }
  }, { srgb: true, wrap: true });
  texStreak.wrapT = THREE.ClampToEdgeWrapping;

  // Moss / damp band at wall bases (alpha), bottom-weighted, tileable horizontally
  const texMoss = textures.canvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const r = R(505);
    const g = ctx.createLinearGradient(0, h, 0, h * 0.2);
    g.addColorStop(0, 'rgba(34,40,24,0.78)');
    g.addColorStop(0.35, 'rgba(40,48,28,0.48)');
    g.addColorStop(0.7, 'rgba(42,48,32,0.16)');
    g.addColorStop(1, 'rgba(42,48,32,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      const x = r() * w, y = h - r() * r() * h * 0.85, rad = 3 + r() * 16;
      const green = r() < 0.55;
      const al = 0.08 + r() * 0.26;
      for (const ox of [-w, 0, w]) {
        const rg = ctx.createRadialGradient(x + ox, y, 0, x + ox, y, rad);
        rg.addColorStop(0, green ? `rgba(62,80,38,${al})` : `rgba(28,26,22,${al})`);
        rg.addColorStop(1, green ? 'rgba(62,80,38,0)' : 'rgba(28,26,22,0)');
        ctx.fillStyle = rg; ctx.fillRect(x + ox - rad, y - rad, rad * 2, rad * 2);
      }
    }
  }, { srgb: true, wrap: true });
  texMoss.wrapT = THREE.ClampToEdgeWrapping;

  // Radial light spill footprint (additive)
  const texSpill = textures.canvasTexture(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, w * 0.5);
    g.addColorStop(0, 'rgba(255,255,255,0.90)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.48)');
    g.addColorStop(0.62, 'rgba(255,255,255,0.14)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }, { srgb: true, wrap: false });

  // Grille vent / meter face? (unused placeholder)
  return { texShoji, texCurtain, texRoom, texStreak, texMoss, texSpill };
}

// ═════════════════════════════════════════════════════════════════════════════
// createWorld
// ═════════════════════════════════════════════════════════════════════════════
export function createWorld(scene, textures, options = {}) {
  const t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const quality = options.quality || 'high';
  const T = makeCanvasTextures(textures);

  const group = new THREE.Group();
  group.name = 'AmeBareWorld';
  scene.add(group);

  // ── materials ──────────────────────────────────────────────────────────────
  function std(name, opts) {
    const m = textures.standard(name, { repeat: [1, 1], ...opts });
    m.vertexColors = true;
    return m;
  }
  const MAT = {};
  MAT.stucco = std('stucco', { roughness: 0.94, normalScale: 0.7, envMapIntensity: 0.85 });
  MAT.woodDark = std('woodDark', { roughness: 0.82, normalScale: 0.8, envMapIntensity: 0.85 });
  MAT.woodGrey = std('woodGrey', { roughness: 0.85, normalScale: 0.8, envMapIntensity: 0.85 });
  MAT.metal = std('metalSiding', { roughness: 0.55, metalness: 0.3, normalScale: 0.85, envMapIntensity: 1.0 });
  MAT.concrete = std('concrete', { roughness: 0.86, normalScale: 0.75, envMapIntensity: 0.85 });
  MAT.roofTile = std('roofTile', { roughness: 0.52, normalScale: 0.9, envMapIntensity: 1.15 });
  MAT.woodFence = std('woodFence', { roughness: 0.86, normalScale: 0.85, envMapIntensity: 0.8 });
  MAT.stoneMoss = std('stoneMoss', { roughness: 0.9, normalScale: 0.95, envMapIntensity: 0.8 });
  MAT.soil = std('concrete', { roughness: 0.95, normalScale: 1.2, envMapIntensity: 0.6 });

  MAT.darkMetal = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.42, metalness: 0.72, envMapIntensity: 1.1 });
  MAT.glass = new THREE.MeshStandardMaterial({ color: 0x10161e, vertexColors: true, roughness: 0.07, metalness: 0.0, envMapIntensity: 2.4 });
  // matte dark kiln tile: barely catches the sky env so eave-end pegs read as dark silhouettes
  MAT.trim = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.84, metalness: 0.0, envMapIntensity: 0.28 });
  MAT.water = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.05, metalness: 0.25, envMapIntensity: 2.2 });
  MAT.foliage = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1.0, metalness: 0.0, envMapIntensity: 0.18 });
  MAT.litA = new THREE.MeshBasicMaterial({ map: T.texShoji, vertexColors: true, color: 0xffffff });
  MAT.litB = new THREE.MeshBasicMaterial({ map: T.texCurtain, vertexColors: true, color: 0xffffff });
  MAT.litC = new THREE.MeshBasicMaterial({ map: T.texRoom, vertexColors: true, color: 0xffffff });
  MAT.spill = new THREE.MeshBasicMaterial({ map: T.texSpill, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.FrontSide, fog: true });
  const decalCommon = {
    vertexColors: true, transparent: true, depthWrite: false, roughness: 1, metalness: 0,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  };
  MAT.decal = new THREE.MeshStandardMaterial({ map: T.texStreak, ...decalCommon });
  MAT.decalMoss = new THREE.MeshStandardMaterial({ map: T.texMoss, ...decalCommon });

  // ── builders ───────────────────────────────────────────────────────────────
  const B = {};
  for (const k of ['stucco', 'woodDark', 'woodGrey', 'metal', 'concrete', 'roofTile', 'woodFence', 'stoneMoss', 'soil',
    'darkMetal', 'glass', 'trim', 'water', 'foliage', 'litA', 'litB', 'litC', 'spill', 'decal', 'decalMoss']) {
    B[k] = new Builder(k);
  }
  const ctx = { B, TILE };

  const wallKeyOf = (w) => (w === 'stucco' ? 'stucco' : w === 'woodDark' ? 'woodDark' : w === 'woodGrey' ? 'woodGrey' : w === 'metal' ? 'metal' : 'stucco');

  // ═══════════════════════════════════════════════════════════════════════════
  // Fenestration helpers (operate in a house's local frame via H)
  // ═══════════════════════════════════════════════════════════════════════════
  function makeWindow(H, openList, o) {
    const { fbox, panel, rr } = H;
    const { z0, z1, y0, y1 } = o;
    const dense = H.simple ? 1.85 : 1;
    openList.push({ z0, z1, y0, y1, lit: !!o.lit, isDoor: false });
    const zc = (z0 + z1) / 2, zw = z1 - z0, yh = y1 - y0;
    if (o.lit) panel(o.mapKey || 'litB', -0.085, y0, y1, z0, z1, o.glow || warmGlow(3.2));
    else panel('glass', -0.085, y0, y1, z0, z1, o.glassCol || [0.62, 0.72, 0.86]);

    const fw = 0.058, fKey = o.frameKey || 'woodDark', fCol = o.frameCol;
    const fo0 = -0.02, fo1 = 0.042;
    // outer frame
    fbox(fKey, fo0, fo1, y1 - fw, y1 + 0.004, z0, z1, fCol, 1.4);
    fbox(fKey, fo0, fo1, y0 - 0.004, y0 + fw, z0, z1, fCol, 1.4);
    fbox(fKey, fo0, fo1, y0, y1, z0, z0 + fw, fCol, 1.4);
    fbox(fKey, fo0, fo1, y0, y1, z1 - fw, z1, fCol, 1.4);
    // sill & drip head
    const sillCol = o.sillCol || (o.sillKey === 'woodDark' ? mulCol(o.frameCol, 0.95) : tintLin(0x9b978e, 0.78));
    fbox(o.sillKey || 'concrete', -0.02, 0.085, y0 - 0.05, y0 - 0.006, z0 - 0.075, z1 + 0.075, sillCol, 1.4);
    fbox(fKey, -0.02, 0.055, y1, y1 + 0.042, z0 - 0.06, z1 + 0.06, mulCol(fCol, 0.92), 1.4);

    const kind = o.kind || 'slide';
    const barKey = fKey, barCol = mulCol(fCol, 0.95);
    const iz0 = z0 + fw, iz1 = z1 - fw, iy0 = y0 + fw, iy1 = y1 - fw;
    if (kind === 'slide' || kind === 'big') {
      const nm = kind === 'big' ? 3 : 2;
      for (let i = 1; i < nm; i++) {
        const zz = lerp(iz0, iz1, i / nm);
        fbox(barKey, -0.062, 0.012, iy0, iy1, zz - 0.026, zz + 0.026, barCol, 1.4);
      }
      if (yh > 1.15) {
        const yy = lerp(iy0, iy1, 0.70);
        fbox(barKey, -0.058, 0.008, yy - 0.02, yy + 0.02, iz0, iz1, barCol, 1.4);
      }
      if (kind === 'slide' && zw > 1.2) {
        // inner sliding-sash frames (two overlapping sashes)
        const mid = (iz0 + iz1) / 2;
        fbox(barKey, -0.055, -0.02, iy0, iy1, mid - 0.075, mid - 0.04, barCol, 1.4);
        fbox(barKey, -0.068, -0.034, iy0, iy1, mid + 0.04, mid + 0.075, mulCol(barCol, 0.9), 1.4);
      }
    } else if (kind === 'renji') {
      // vertical wooden lattice bars
      const pitch = 0.058 * dense;
      const n = Math.max(3, Math.floor((zw - fw * 2) / pitch));
      for (let i = 1; i < n; i++) {
        const zz = lerp(iz0, iz1, i / n);
        fbox(barKey, 0.0, 0.03, iy0, iy1, zz - 0.011, zz + 0.011, barCol, 1.4);
      }
      const ym = lerp(iy0, iy1, 0.5);
      fbox(barKey, -0.005, 0.022, ym - 0.018, ym + 0.018, iz0, iz1, barCol, 1.4);
    } else if (kind === 'shoji') {
      const nx = Math.max(2, Math.round(zw / (0.24 * dense)));
      const ny = Math.max(2, Math.round(yh / (0.3 * dense)));
      for (let i = 1; i < nx; i++) {
        const zz = lerp(iz0, iz1, i / nx);
        fbox(barKey, -0.045, -0.02, iy0, iy1, zz - 0.009, zz + 0.009, barCol, 1.4);
      }
      for (let j = 1; j < ny; j++) {
        const yy = lerp(iy0, iy1, j / ny);
        fbox(barKey, -0.045, -0.02, yy - 0.009, yy + 0.009, iz0, iz1, barCol, 1.4);
      }
    }
  }

  function makeDoor(H, openList, o) {
    const { fbox, panel, rr } = H;
    const dense = H.simple ? 1.7 : 1;
    const z0 = o.dz - o.dw / 2, z1 = o.dz + o.dw / 2;
    const yBase = o.yBase, yDoorTop = yBase + o.hDoor, yTop = yDoorTop + o.hTransom;
    openList.push({ z0, z1, y0: yBase, y1: yTop, lit: !!o.lit, isDoor: true, glow: o.glow });
    const fKey = o.frameKey, fCol = o.frameCol;
    // fills
    if (o.lit) {
      panel(o.style === 'shoji' ? 'litA' : (o.mapKey || 'litA'), -0.092, yBase, yDoorTop, z0, z1, o.glow);
      panel(o.mapKey || 'litB', -0.092, yDoorTop, yTop, z0, z1, mulCol(o.glow, 0.72));
    } else {
      panel('glass', -0.092, yBase, yDoorTop, z0, z1, o.glassCol || [0.5, 0.55, 0.64]);
      panel('glass', -0.092, yDoorTop, yTop, z0, z1, mulCol(o.glassCol || [0.5, 0.55, 0.64], 0.8));
    }
    // casing on the wall
    fbox(fKey, -0.015, 0.05, yTop, yTop + 0.085, z0 - 0.10, z1 + 0.10, mulCol(fCol, 0.86), 1.4);
    fbox(fKey, -0.015, 0.042, yBase, yTop, z0 - 0.085, z0 - 0.005, fCol, 1.4);
    fbox(fKey, -0.015, 0.042, yBase, yTop, z1 + 0.005, z1 + 0.085, fCol, 1.4);
    // threshold track
    fbox('darkMetal', -0.03, 0.05, yBase, yBase + 0.032, z0, z1, [0.075, 0.075, 0.078], 1);
    // concrete step over the curb (out to 0.16 = curb line)
    fbox('concrete', -0.02, 0.165, CURB_Y - 0.02, yBase + 0.018, z0 - 0.14, z1 + 0.14, mulCol(o.cConc, 0.9), TILE.concrete);
    // transom rail
    fbox(fKey, -0.045, 0.03, yDoorTop - 0.022, yDoorTop + 0.03, z0, z1, fCol, 1.4);
    {
      const nBars = Math.max(3, Math.round(o.dw / (0.105 * dense)));
      for (let i = 1; i < nBars; i++) {
        const zz = lerp(z0 + 0.05, z1 - 0.05, i / nBars);
        fbox(fKey, -0.05, -0.028, yDoorTop + 0.04, yTop - 0.04, zz - 0.011, zz + 0.011, fCol, 1.4);
      }
      fbox(fKey, -0.03, 0.025, yTop - 0.05, yTop + 0.004, z0, z1, fCol, 1.4);
    }
    // sliding panels
    const nPan = o.style === 'koshi' ? 4 : 2;
    const pw = o.dw / nPan;
    for (let p = 0; p < nPan; p++) {
      const pz0 = z0 + p * pw, pz1 = pz0 + pw;
      const trackOut = (p % 2 === 0) ? -0.012 : -0.036; // alternate sliding tracks
      const st = 0.042, sw = 0.026;
      const kickH = o.style === 'koshi' ? 0.42 : 0.30;
      // stiles & rails
      fbox(fKey, trackOut - 0.022, trackOut + 0.018, yBase + 0.03, yDoorTop - 0.02, pz0, pz0 + st, fCol, 1.4);
      fbox(fKey, trackOut - 0.022, trackOut + 0.018, yBase + 0.03, yDoorTop - 0.02, pz1 - st, pz1, fCol, 1.4);
      fbox(fKey, trackOut - 0.022, trackOut + 0.018, yDoorTop - 0.02 - st, yDoorTop - 0.02, pz0, pz1, fCol, 1.4);
      fbox(fKey, trackOut - 0.022, trackOut + 0.018, yBase + 0.03, yBase + 0.03 + st, pz0, pz1, fCol, 1.4);
      const ry = yBase + 0.03 + kickH;
      fbox(fKey, trackOut - 0.02, trackOut + 0.016, ry - 0.026, ry + 0.026, pz0, pz1, fCol, 1.4);
      // kick panel (raised wood panel)
      fbox(fKey, trackOut - 0.012, trackOut + 0.006, yBase + st + 0.03, ry - 0.026, pz0 + st, pz1 - st, mulCol(o.panelCol || fCol, 0.9), 1.4);
      // small recessed centre panel frame line
      fbox(fKey, trackOut + 0.006, trackOut + 0.016, yBase + 0.12, ry - 0.09, pz0 + st + 0.035, pz1 - st - 0.035, mulCol(fCol, 1.04), 1.4);
      if (o.style === 'koshi') {
        const pitch = 0.052 * dense;
        const iw = (pz1 - st) - (pz0 + st);
        const nb = Math.max(2, Math.floor(iw / pitch) - 1);
        for (let b = 1; b <= nb; b++) {
          const zz = lerp(pz0 + st, pz1 - st, b / (nb + 1));
          fbox(fKey, trackOut - 0.018, trackOut + 0.002, ry + 0.026, yDoorTop - 0.02 - st, zz - 0.0105, zz + 0.0105, mulCol(fCol, 0.92), 1.4);
        }
      } else {
        // shoji kumiko grid
        const iw = (pz1 - st) - (pz0 + st), ih = (yDoorTop - 0.02 - st) - (ry + 0.026);
        const nx = Math.max(2, Math.round(iw / (0.21 * dense)));
        const ny = Math.max(3, Math.round(ih / (0.27 * dense)));
        for (let i = 1; i < nx; i++) {
          const zz = lerp(pz0 + st, pz1 - st, i / nx);
          fbox(fKey, trackOut - 0.016, trackOut - 0.002, ry + 0.026, yDoorTop - 0.02 - st, zz - 0.008, zz + 0.008, mulCol(fCol, 0.9), 1.4);
        }
        for (let j = 1; j < ny; j++) {
          const yy = lerp(ry + 0.026, yDoorTop - 0.02 - st, j / ny);
          fbox(fKey, trackOut - 0.016, trackOut - 0.002, yy - 0.008, yy + 0.008, pz0 + st, pz1 - st, mulCol(fCol, 0.9), 1.4);
        }
      }
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Roofs & appendages
  // ═══════════════════════════════════════════════════════════════════════════
  function roofTileCols(width) { return Math.max(4, Math.round(width / TILE.roofPitch)); }

  function addPentRoof(H, zA, zB, wallY, pd, cRoof, cTrim, cFrame, cMetal, col) {
    const { M, latAt, s, B: BB, rr } = H;
    if (zB - zA < 0.6) return;
    const drop = pd * 0.34;
    const yE = wallY - drop;
    const cols = roofTileCols(zB - zA);
    const zL = zA, zR = zB;
    const xE = latAt(pd), xR = latAt(-0.02);
    addSlope(BB.roofTile, M, [xE, yE, zL], [xE, yE, zR], [xR, wallY, zL], [xR, wallY, zR], cols, 2, 0.028, cRoof, TILE.roofU, TILE.roofV);
    addEaveTiles(BB.trim, M, [xE, yE, zL], [xE, yE, zR], [xR, wallY, zL], [xR, wallY, zR], cols, cTrim, 0.052, 0.08);
    // fascia
    H.fbox('woodDark', pd - 0.012, pd + 0.032, yE - 0.085, yE + 0.012, zL - 0.03, zR + 0.03, cFrame, 1.5);
    // soffit (plank underside)
    const yS0 = wallY - 0.055, yS1 = yE - 0.06;
    quadFacing(BB.woodDark, M, [[latAt(0.0), yS0, zL], [latAt(0.0), yS0, zR], [latAt(pd * 0.97), yS1, zR], [latAt(pd * 0.97), yS1, zL]], 0, -1, 0, [[0, 0], [1, 0], [1, 1], [0, 1]], mulCol(cFrame, 0.72));
    // rafters: run tight under the soffit plank from just off the wall to the eave tip
    // (never protruding past the fascia, otherwise they read as loose claws in perspective)
    const nr = Math.max(2, Math.round((zR - zL) / 0.42));
    const tilt = Math.atan2(drop, pd) * s;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, tilt));
    const rp0 = 0.05, rp1 = pd * 0.955, rLen = rp1 - rp0, rMidOut = (rp0 + rp1) / 2;
    const soY0 = wallY - 0.055, soY1 = yE - 0.06;
    const cyy = lerp(soY0, soY1, rMidOut / (pd * 0.97)) - 0.037;
    const cx = latAt(rMidOut);
    for (let i = 0; i <= nr; i++) {
      const zz = lerp(zL + 0.05, zR - 0.05, i / nr);
      _tmpV1.set(cx, cyy, zz); _tmpS1.set(rLen, 0.054, 0.044);
      _tmpM1.compose(_tmpV1, q, _tmpS1);
      _tmpM2.multiplyMatrices(M, _tmpM1);
      boxAt(BB.woodDark, _tmpM2, 0, 0, 0, 1, 1, 1, mulCol(cFrame, 0.8), 1.4, 0.2);
    }
    // ledger beam on the wall
    H.fbox('woodDark', -0.01, 0.045, wallY - drop - 0.02, wallY - 0.02, zL - 0.02, zR + 0.02, mulCol(cFrame, 0.85), 1.5);
  }

  function addBalcony(H, span, yFloor, cFrame, cSlats, cFloor) {
    const { M, latAt, B: BB, rr } = H;
    const [zb0, zb1] = span;
    const by = yFloor;
    const dep = 0.60;
    // floor slab & fascia
    H.fbox('woodDark', -0.04, dep, by - 0.09, by, zb0, zb1, cFloor, 1.5);
    H.fbox('woodDark', dep - 0.04, dep + 0.05, by - 0.15, by + 0.03, zb0 - 0.04, zb1 + 0.04, cFrame, 1.5);
    // diagonal brackets
    const nBr = Math.max(2, Math.round((zb1 - zb0) / 1.05));
    for (let i = 0; i <= nBr; i++) {
      const zz = lerp(zb0 + 0.1, zb1 - 0.1, i / nBr);
      addBeam(BB.woodDark, M, latAt(0.01), by - 0.62, zz, latAt(dep - 0.08), by - 0.12, zz, 0.06, 0.075, mulCol(cFrame, 0.85), 1.4);
    }
    // posts
    const railH = 0.94;
    const nPost = Math.max(2, Math.round((zb1 - zb0) / 0.95));
    for (let i = 0; i <= nPost; i++) {
      const zz = lerp(zb0 + 0.02, zb1 - 0.02, i / nPost);
      H.fbox('woodDark', dep - 0.045, dep + 0.035, by, by + railH + 0.07, zz - 0.036, zz + 0.036, cFrame, 1.5);
    }
    // rails
    H.fbox('woodDark', dep - 0.06, dep + 0.055, by + railH, by + railH + 0.055, zb0 - 0.03, zb1 + 0.03, mulCol(cFrame, 1.05), 1.5);
    H.fbox('woodDark', dep - 0.035, dep + 0.03, by + 0.10, by + 0.155, zb0, zb1, mulCol(cFrame, 0.9), 1.5);
    // slats
    const n = Math.max(4, Math.floor((zb1 - zb0 - 0.12) / 0.085));
    for (let i = 0; i < n; i++) {
      const zz = lerp(zb0 + 0.07, zb1 - 0.07, (i + 0.5) / n);
      H.fbox('woodFence', dep - 0.045, dep - 0.016, by + 0.155, by + railH, zz - 0.026, zz + 0.026, cSlats, TILE.woodFence);
    }
  }

  function addDownspout(H, zz, yTop, yBot, fx, cMetal) {
    const { M, latAt, B: BB } = H;
    const out = 0.085;
    const x = latAt(out);
    // vertical pipe
    addCylinderAt(BB.darkMetal, M, x, (yTop + yBot) / 2, zz, 0.034, yTop - yBot, 0, 1, 0, cMetal, 7);
    // top hopper / leader from eave gutter to pipe
    const gOut = Math.max(0.45, Math.abs(fx) - ROAD_HALF - 0.17); // lateral to gutter centre in "out" units
    addCylinderAt(BB.darkMetal, M, (latAt(gOut * 0.85) + x) / 2, yTop + 0.09, zz, 0.03, 0.5, -gOut * 0.85 * H.s, 0.42, 0, cMetal, 6);
    // bottom elbow into the gutter channel
    const tOut = clamp(gOut, 0.32, 0.75);
    addCylinderAt(BB.darkMetal, M, (x + latAt(tOut)) / 2, yBot - 0.045, zz, 0.032, Math.hypot(tOut + 0.1, 0.17), H.s * (tOut - out + 0.02), -0.17, 0, cMetal, 6);
    // brackets
    for (const yy of [yBot + 0.45, (yTop + yBot) * 0.52]) {
      H.fbox('darkMetal', 0.01, out + 0.05, yy - 0.022, yy + 0.022, zz - 0.05, zz + 0.05, mulCol(cMetal, 0.9), 1);
    }
  }

  function addKawaraHirairi(H, p, cRoof, cTrim, cFrame, cGable, cGableTile) {
    const { M, latAt, s, B: BB, rr } = H;
    const a = -p.width / 2 + 0.012, b = p.width / 2 - 0.012;
    const topWall = H.topWall;
    const fx = H.fx, depth = p.depth;
    const oe = 0.58 + rr() * 0.14;
    const eaveY = topWall - 0.055;
    const ridgeY = topWall + p.roofH;
    const xE = latAt(oe), xR = latAt(-(depth * 0.5 + 0.05)), xB = latAt(-(depth + 0.28));
    const zL = a - 0.035, zR = b + 0.035;
    const cols = roofTileCols(zR - zL);
    // front slope
    addSlope(BB.roofTile, M, [xE, eaveY, zL], [xE, eaveY, zR], [xR, ridgeY, zL], [xR, ridgeY, zR], cols, 2, 0.036, cRoof, TILE.roofU, TILE.roofV);
    addEaveTiles(BB.trim, M, [xE, eaveY, zL], [xE, eaveY, zR], [xR, ridgeY, zL], [xR, ridgeY, zR], cols, cTrim, 0.06, 0.115);
    // back slope (coarser)
    const colsB = Math.max(3, Math.round((zR - zL) / 0.45));
    addSlope(BB.roofTile, M, [xB, eaveY, zL], [xB, eaveY, zR], [xR, ridgeY, zL], [xR, ridgeY, zR], colsB, 1, 0.03, mulCol(cRoof, 0.82), TILE.roofU, TILE.roofV, 0.45);
    // fascia board + rain gutter along eave
    const zMid = (zL + zR) / 2, zLen = zR - zL + 0.06;
    boxAt(BB.woodDark, M, xE + s * 0.012, eaveY - 0.055, zMid, 0.048, 0.135, zLen, cFrame, 1.5, 0.4);
    boxAt(BB.darkMetal, M, xE - s * 0.07, eaveY - 0.10, zMid, 0.10, 0.075, zLen - 0.05, H.cMetal, 1);
    // rafter tails under the front eave
    const nR = Math.max(4, Math.round(zLen / 0.46));
    const slopeLen = Math.hypot(xR - xE, ridgeY - eaveY);
    const tiltAng = Math.atan2(ridgeY - eaveY, xR - xE);
    const qr = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, tiltAng));
    for (let i = 0; i <= nR; i++) {
      const zz = lerp(zL + 0.08, zR - 0.08, i / nR);
      // rafter runs from eave inward 0.72 m
      const t = 0.36 / slopeLen;
      const rx = lerp(xE, xR, t) - s * 0.02, ry = lerp(eaveY, ridgeY, t) - 0.085;
      _tmpV1.set(rx, ry, zz); _tmpS1.set(0.86, 0.065, 0.05);
      _tmpM1.compose(_tmpV1, qr, _tmpS1);
      _tmpM2.multiplyMatrices(M, _tmpM1);
      boxAt(BB.woodDark, _tmpM2, 0, 0, 0, 1, 1, 1, mulCol(cFrame, 0.78), 1.4, 0.3);
    }
    // ridge: stacked tiles + round cap + end ornaments
    const ridgeMid = (zL + zR) / 2;
    boxAt(BB.trim, M, xR, ridgeY + 0.045, ridgeMid, 0.27, 0.13, zLen, mulCol(cTrim, 0.92), 1);
    addCylinderAt(BB.trim, M, xR, ridgeY + 0.145, ridgeMid, 0.115, zLen, 0, 0, 1, cTrim, 8);
    for (const zz of [zL - 0.02, zR + 0.02]) {
      boxAt(BB.trim, M, xR, ridgeY + 0.14, zz, 0.23, 0.36, 0.085, mulCol(cTrim, 0.86), 1);
      addCylinderAt(BB.trim, M, xR, ridgeY + 0.30, zz, 0.075, 0.11, 0, 0, zz < 0 ? -1 : 1, mulCol(cTrim, 1.05), 6);
    }
    // gable end fills
    const fxBack = fx + s * depth;
    const roofYFront = (x) => lerp(eaveY, ridgeY, (x - xE) / (xR - xE));
    const roofYBack = (x) => lerp(ridgeY, eaveY, (x - xR) / (xB - xR));
    for (const [zz, nz] of [[a, -1], [b, 1]]) {
      const x0 = fx, x1 = fxBack;
      const pts = [[x0, topWall, zz], [x0, roofYFront(x0) - 0.02, zz], [xR, ridgeY - 0.04, zz], [x1, roofYBack(x1) - 0.02, zz], [x1, topWall, zz]];
      polyLocal(BB[cGableTile], M, pts, 0, 0, nz, cGable, TILE[cGableTile], 'xy', 0.6 + zz * 0.1);
      // bargeboards
      addBeam(BB.woodDark, M, xE - s * 0.06, eaveY - 0.04, zz + nz * 0.03, xR, ridgeY + 0.09, zz + nz * 0.03, 0.055, 0.17, mulCol(cFrame, 0.9), 1.5);
      addBeam(BB.woodDark, M, xR, ridgeY + 0.09, zz + nz * 0.03, xB + s * 0.02, eaveY - 0.04, zz + nz * 0.03, 0.055, 0.17, mulCol(cFrame, 0.82), 1.5);
    }
    return { eaveY, gutterOut: oe + 0.12 };
  }

  function addKawaraTsuma(H, p, cRoof, cTrim, cFrame, cGable, wallKey, tileKey) {
    const { M, latAt, s, B: BB, rr } = H;
    const a = -p.width / 2 + 0.012, b = p.width / 2 - 0.012;
    const topWall = H.topWall, fx = H.fx, depth = p.depth;
    const zRidge = (rr() - 0.5) * 0.5;
    const yEave = topWall - 0.05;
    const ridgeY = topWall + p.roofH + 0.18;
    const xF = latAt(0.32), xBk = latAt(-(depth + 0.26));
    const zE0 = a - 0.42, zE1 = b + 0.42;
    const cols = roofTileCols(xBk - xF);
    // slope toward z0
    addSlope(BB.roofTile, M, [xF, yEave, zE0], [xBk, yEave, zE0], [xF, ridgeY, zRidge], [xBk, ridgeY, zRidge], cols, 2, 0.036, cRoof, TILE.roofU, TILE.roofV);
    addEaveTiles(BB.trim, M, [xF, yEave, zE0], [xBk, yEave, zE0], [xF, ridgeY, zRidge], [xBk, ridgeY, zRidge], cols, cTrim, 0.06, 0.115);
    // slope toward z1
    addSlope(BB.roofTile, M, [xF, yEave, zE1], [xBk, yEave, zE1], [xF, ridgeY, zRidge], [xBk, ridgeY, zRidge], cols, 2, 0.036, mulCol(cRoof, 0.9), TILE.roofU, TILE.roofV);
    addEaveTiles(BB.trim, M, [xF, yEave, zE1], [xBk, yEave, zE1], [xF, ridgeY, zRidge], [xBk, ridgeY, zRidge], cols, cTrim, 0.06, 0.115);
    // fascia + gutters along both eaves
    for (const zz of [zE0, zE1]) {
      addBeam(BB.woodDark, M, xF - s * 0.05, yEave - 0.055, zz, xBk, yEave - 0.055, zz, 0.048, 0.135, cFrame, 1.5);
      addBeam(BB.darkMetal, M, xF - s * 0.02, yEave - 0.10, zz - Math.sign(zz) * 0.07, xBk, yEave - 0.10, zz - Math.sign(zz) * 0.07, 0.10, 0.075, H.cMetal, 1);
    }
    // rafters under z0 eave (visible from the alley)
    const nR = Math.max(4, Math.round((xBk - xF) / 0.46));
    for (let i = 0; i <= nR; i++) {
      const xx = lerp(xF + 0.05, xBk - 0.05, i / nR);
      addBeam(BB.woodDark, M, xx, yEave - 0.10, zE0 + 0.06, xx, yEave - 0.16 + 0.11, zE0 + 0.78, 0.05, 0.065, mulCol(cFrame, 0.78), 1.4);
    }
    // ridge along x
    const xMid = (xF + xBk) / 2, xLen = Math.abs(xBk - xF) + 0.12;
    boxAt(BB.trim, M, xMid, ridgeY + 0.045, zRidge, xLen, 0.13, 0.27, mulCol(cTrim, 0.92), 1);
    addCylinderAt(BB.trim, M, xMid, ridgeY + 0.145, zRidge, 0.115, xLen, 1, 0, 0, cTrim, 8);
    for (const xx of [Math.min(xF, xBk) - 0.03, Math.max(xF, xBk) + 0.03]) {
      boxAt(BB.trim, M, xx, ridgeY + 0.14, zRidge, 0.085, 0.36, 0.23, mulCol(cTrim, 0.86), 1);
      addCylinderAt(BB.trim, M, xx, ridgeY + 0.30, zRidge, 0.075, 0.11, xx < xMid ? -1 : 1, 0, 0, mulCol(cTrim, 1.05), 6);
    }
    // front gable triangle at facade line, plus back
    const pts = [[xF, topWall, a], [xF, topWall, b], [xF, ridgeY - 0.03, zRidge]];
    polyLocal(BB[wallKey], M, pts, -s, 0, 0, mulCol(cGable, 0.94), TILE[wallKey], 'zy', 0.6);
    const ptsB = [[xBk, topWall, a], [xBk, topWall, b], [xBk, ridgeY - 0.03, zRidge]];
    polyLocal(BB[wallKey], M, ptsB, s, 0, 0, mulCol(cGable, 0.8), TILE[wallKey], 'zy', 0.6);
    // bargeboards at both gable ends (x = xF)
    for (const dir of [-1, 1]) {
      const ze = dir < 0 ? zE0 : zE1;
      addBeam(BB.woodDark, M, xF - s * 0.06, yEave - 0.05, ze, xF - s * 0.06, ridgeY + 0.10, zRidge, 0.055, 0.18, mulCol(cFrame, 0.95), 1.5);
      // upper gable infill sides behind the wall
      const xxB = xF + s * 0.05;
      polyLocal(BB[wallKey], M, [[xxB, topWall, a], [xxB, topWall, b], [xxB, ridgeY - 0.06, zRidge]], -s, 0, 0, mulCol(cGable, 0.9), TILE[wallKey], 'zy', 0.4);
      break;
    }
    // small gable vent slats
    for (let i = -1; i <= 1; i++) {
      H.fbox('woodDark', 0.012, 0.05, topWall + 0.28 + i * 0.085, topWall + 0.33 + i * 0.085, zRidge - 0.36, zRidge + 0.36, mulCol(cFrame, 0.85), 1.4);
    }
    return { eaveY: yEave - 0.05, gutterOut: 0.45 };
  }

  function addFlatRoof(H, p, cRoof, cTrim, cConc, cFrame, wallKey, cGable) {
    const { M, latAt, s, B: BB, rr } = H;
    const a = -p.width / 2 + 0.012, b = p.width / 2 - 0.012;
    const topWall = H.topWall, depth = p.depth;
    // tiled kawara cap along the facade top
    const oe = 0.56, drop = 0.20;
    const yE = topWall + 0.02, yR = topWall + 0.38;
    const zL = a - 0.04, zR = b + 0.04;
    const cols = roofTileCols(zR - zL);
    const xE = latAt(oe), xR = latAt(-0.55);
    addSlope(BB.roofTile, M, [xE, yE, zL], [xE, yE, zR], [xR, yR, zL], [xR, yR, zR], cols, 2, 0.03, cRoof, TILE.roofU, TILE.roofV);
    addEaveTiles(BB.trim, M, [xE, yE, zL], [xE, yE, zR], [xR, yR, zL], [xR, yR, zR], cols, cTrim, 0.055, 0.10);
    boxAt(BB.woodDark, M, xE + s * 0.012, yE - 0.05, (zL + zR) / 2, 0.045, 0.12, zR - zL + 0.05, cFrame, 1.5);
    // rafters
    const nR = Math.max(3, Math.round((zR - zL) / 0.5));
    for (let i = 0; i <= nR; i++) {
      const zz = lerp(zL + 0.08, zR - 0.08, i / nR);
      addBeam(BB.woodDark, M, latAt(0.02), yE - 0.115, zz, latAt(oe * 0.92), yE - 0.115, zz, 0.05, 0.06, mulCol(cFrame, 0.8), 1.4);
    }
    // parapet walls (front hidden behind cap, sides & back visible)
    const parH = 0.46;
    H.fbox('concrete', -0.14, 0.02, topWall, topWall + parH, a, a + 0.14, cConc, TILE.concrete);
    H.fbox('concrete', -0.14, 0.02, topWall, topWall + parH, b - 0.14, b, cConc, TILE.concrete);
    H.fbox('concrete', -depth - 0.12, -depth + 0.02, topWall, topWall + parH, a, b, cConc, TILE.concrete);
    H.fbox('concrete', -0.14, -0.10, topWall, topWall + 0.08, a, b, mulCol(cConc, 0.92), TILE.concrete);
    // coping
    H.fbox('concrete', -0.175, 0.045, topWall + parH, topWall + parH + 0.06, a - 0.03, a + 0.17, mulCol(cConc, 0.82), TILE.concrete);
    H.fbox('concrete', -0.175, 0.045, topWall + parH, topWall + parH + 0.06, b - 0.17, b + 0.03, mulCol(cConc, 0.82), TILE.concrete);
    H.fbox('concrete', -depth - 0.15, -depth + 0.05, topWall + parH, topWall + parH + 0.06, a - 0.03, b + 0.03, mulCol(cConc, 0.82), TILE.concrete);
    // rooftop water tank silhouette
    if (rr() < 0.6) {
      const tx = latAt(-depth * 0.55), tz = rr() < 0.5 ? a + 1.1 : b - 1.1;
      addCylinderAt(BB.darkMetal, M, tx, topWall + parH + 0.55, tz, 0.48, 1.0, 0, 1, 0, lin(0x6a7078, 0.5), 10);
    }
    return { eaveY: yE - 0.05, gutterOut: oe + 0.14 };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // House builder
  // ═══════════════════════════════════════════════════════════════════════════
  function buildHouse(p) {
    const rr = mulberry32(((p.seed ?? 1) ^ 0x5eed1234) >>> 0);
    const s = p.side;
    // signed lateral of the facade line; `out` grows toward the alley centre
    const fx = s * (FACADE_OFFSET + (p.setback || 0));
    const a = -(p.width / 2) + 0.012, b = p.width / 2 - 0.012;
    const M = new THREE.Matrix4().makeRotationY(pathAngle(p.zc)).setPosition(centerX(p.zc), 0, p.zc);
    const latAt = (out) => fx - s * out;
    const simple = !!p.simple;

    const baseH = 0.26 + rr() * 0.15;
    const baseTop = CURB_Y + baseH;
    const y1 = baseTop + p.groundH;
    const two = p.floors === 2;
    const topWall = two ? y1 + p.upperH : y1;
    const doorZ = lerp(p.z0, p.z1, clamp(p.doorT, 0.2, 0.8));
    const doorW = Math.min(1.64 + rr() * 0.12, (b - a) - 1.75);
    const dz = clamp(doorZ - p.zc, a + doorW / 2 + 0.42, b - doorW / 2 - 0.42);

    const cWall = tintLin(p.tint, 0.93 + rr() * 0.09);
    const cUpper = tintLin(p.upperTint, 0.92 + rr() * 0.1);
    const cFrame = tintLin(rr() < 0.35 ? 0x3c2c20 : 0x4c3828, 0.76 + rr() * 0.16);
    const cConc = tintLin(0x9b978e, 0.72 + rr() * 0.14);
    const cRoof = tintLin(p.roof, 0.9 + rr() * 0.08);
    const cTrim = lin(p.roof, 1.2 + rr() * 0.28); // untextured trim: raw dark slate albedo
    const cMetal = lin(0x4a4038, 0.65 + rr() * 0.25); // dark bronze downpipes
    const cSlats = tintLin(0x6d6052, 0.86 + rr() * 0.1);
    const wallKey = wallKeyOf(p.wall), upperKey = wallKeyOf(p.upperWall);
    const glassCol = [0.52 + rr() * 0.2, 0.62 + rr() * 0.16, 0.78 + rr() * 0.14];

    const H = {
      M, latAt, s, fx, rr, simple, B, topWall, cMetal, doorZ, doorW,
      cConc, cFrame, cRoof, cTrim,
      fbox(key, o0, o1, y0, y1, z0, z1, col, tile, faces = 63, uvOff = 0) {
        if (z1 < z0) { const t = z0; z0 = z1; z1 = t; }
        if (y1 < y0) { const t = y0; y0 = y1; y1 = t; }
        const xa = latAt(o0), xb = latAt(o1);
        boxAt(B[key], M, (xa + xb) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(xb - xa), y1 - y0, z1 - z0, col, tile, uvOff, faces);
      },
      panel(key, out, y0, y1, z0, z1, col, uvr, uTile = 0) {
        const x = latAt(out);
        const u0 = uTile > 0 ? 0 : (uvr ? uvr[0] : 0), u1 = uTile > 0 ? (z1 - z0) / uTile : (uvr ? uvr[2] : 1);
        const v0 = uvr ? uvr[1] : 0, v1 = uvr ? uvr[3] : 1;
        quadFacing(B[key], M, [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], -s, 0, 0,
          [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], col);
      },
    };

    // ── ground prep: apron for setback houses, foundation, core ───────────────
    if (p.setback > 0.01) {
      H.fbox('concrete', -(p.setback + 0.06), 0.005, 0.02, CURB_Y + 0.012, a, b, mulCol(cConc, 0.84), TILE.concrete);
    }
    H.fbox('concrete', -0.07, 0.048, 0.02, baseTop, a, b, cConc, TILE.concrete, 63);
    H.fbox('concrete', -0.07, 0.064, baseTop - 0.045, baseTop + 0.004, a, b, mulCol(cConc, 0.92), TILE.concrete, 4 | 16 | 32);
    {
      const xa = latAt(-0.155), xb = latAt(-p.depth);
      boxAt(B[wallKey], M, (xa + xb) / 2, (baseTop + topWall) / 2, 0, Math.abs(xb - xa), topWall - baseTop, b - a, mulCol(cWall, 0.8), TILE[wallKey], 0.37 + p.zc * 0.07);
    }

    // ── ground floor ─────────────────────────────────────────────────────────
    const openGF = [];
    const openUp = [];
    const doorH = Math.min(2.04, p.groundH - 0.40);
    const transomH = 0.26;
    const doorStyle = rr() < 0.55 ? 'koshi' : 'shoji';
    const doorFrameKey = rr() < 0.7 ? 'woodDark' : upperKey;
    // door
    const doorLit = !simple ? (p.litDown && rr() < 0.88) : p.litDown;
    const doorGlow = warmGlow(2.9 + rr() * 1.9);
    makeDoor(H, openGF, {
      dz, dw: doorW, yBase: baseTop, hDoor: doorH, hTransom: transomH,
      lit: doorLit, style: doorStyle, mapKey: rr() < 0.5 ? 'litB' : 'litC',
      glow: doorGlow, frameKey: doorFrameKey, frameCol: cFrame, panelCol: mulCol(cFrame, 0.86), cConc,
      glassCol,
    });
    H.doorLit = doorLit; H.doorGlow = doorGlow; H.doorStyle = doorStyle;

    // helper for lit glow
    const litRoll = (prob) => rr() < prob;
    const gfWindows = [];
    function addGFWindowSpan(zA, zB) {
      const avail = zB - zA;
      if (avail < 0.95) return;
      const w = clamp(avail - 0.34 - rr() * 0.25, 0.85, 1.85);
      if (w < 0.8) return;
      const zc = lerp(zA, zB, 0.5) + (rr() - 0.5) * Math.min(0.3, avail - w - 0.2);
      const z0 = zc - w / 2, z1 = zc + w / 2;
      const h = 1.12 + rr() * 0.22;
      const y0 = baseTop + 0.70 + rr() * 0.16;
      const winTopLimit = Math.min(y0 + h, y1 - 0.34);
      if (winTopLimit - y0 < 0.8) return;
      let kind, mapKey;
      const rk = rr();
      if (rk < 0.42) { kind = 'renji'; mapKey = 'litA'; }
      else if (rk < 0.82) { kind = w > 1.35 ? 'slide' : 'slide'; mapKey = rr() < 0.55 ? 'litB' : 'litC'; }
      else { kind = 'big'; mapKey = 'litC'; }
      const lit = simple ? !!p.litDown : (p.litDown ? (kind === 'renji' ? litRoll(0.75) : litRoll(0.86)) : litRoll(0.05));
      const fKey = rr() < 0.7 ? 'woodDark' : 'darkMetal';
      const fCol = fKey === 'woodDark' ? cFrame : [0.09, 0.09, 0.095];
      const o = {
        z0, z1, y0, y1: winTopLimit, lit, mapKey,
        glow: warmGlow(2.4 + rr() * 1.8, 0.45 + rr() * 0.05, 0.2 + rr() * 0.03),
        kind, frameKey: fKey, frameCol: fCol, glassCol,
        sillKey: kind === 'renji' ? 'woodDark' : (rr() < 0.5 ? 'concrete' : 'woodDark'),
        sillCol: kind === 'renji' ? cFrame : undefined,
      };
      makeWindow(H, openGF, o);
      gfWindows.push(o);
    }
    const dl = dz - doorW / 2 - 0.16, dr = dz + doorW / 2 + 0.16;
    const lSpan = [a + 0.14, dl], rSpan = [dr, b - 0.14];
    if (rr() < 0.86) addGFWindowSpan(lSpan[0], lSpan[1]);
    if (rr() < 0.86) addGFWindowSpan(rSpan[0], rSpan[1]);

    // emit ground-floor facade wall with openings
    emitFloorPanels(H, 'woodDark', wallKey, cWall, a, b, baseTop, y1, openGF, TILE[wallKey], 0.13 * p.zc);

    // ── upper floor ──────────────────────────────────────────────────────────
    // decide balcony & pent spans first
    const width = b - a;
    let balcSpan = null, pentSpan = null;
    if (two && p.balcony) {
      let bw = clamp(p.width * 0.40, 1.45, 2.25);
      if (dz >= (a + b) / 2) balcSpan = [a + 0.10, a + 0.10 + bw];
      else balcSpan = [b - 0.10 - bw, b - 0.10];
      if (p.pentRoof) {
        // pent covers the side containing the door
        if (balcSpan[0] < (a + b) / 2) pentSpan = [balcSpan[1] + 0.10, b - 0.05];
        else pentSpan = [a + 0.05, balcSpan[0] - 0.10];
        if (pentSpan[1] - pentSpan[0] < 1.25) {
          // shrink balcony to make room
          bw = Math.max(1.2, p.width - 1.55 - 0.35);
          if (balcSpan[0] < (a + b) / 2) { balcSpan = [a + 0.10, a + 0.10 + bw]; pentSpan = [balcSpan[1] + 0.10, b - 0.05]; }
          else { balcSpan = [b - 0.10 - bw, b - 0.10]; pentSpan = [a + 0.05, balcSpan[0] - 0.10]; }
        }
      }
    } else if (p.pentRoof) {
      pentSpan = [a + 0.06, b - 0.06];
      if (!simple && width > 4.9 && rr() < 0.35) {
        if (rr() < 0.5) pentSpan[0] += 0.5 + rr() * 0.5; else pentSpan[1] -= 0.5 + rr() * 0.5;
      }
    }
    // trim pent roof away from the downspout end
    const spoutAtA = rr() < 0.5;
    const spoutZ = spoutAtA ? a + 0.115 : b - 0.115;
    if (pentSpan) {
      if (spoutAtA) pentSpan[0] = Math.max(pentSpan[0], a + 0.24);
      else pentSpan[1] = Math.min(pentSpan[1], b - 0.24);
    }
    if (balcSpan) {
      // keep balcony clear of spout as well
      if (spoutAtA) balcSpan[0] = Math.max(balcSpan[0], a + 0.235); else balcSpan[1] = Math.min(balcSpan[1], b - 0.235);
    }
    H.pentSpan = pentSpan; H.balcSpan = balcSpan;
    const pentCoversDoor = pentSpan && dz > pentSpan[0] - 0.1 && dz < pentSpan[1] + 0.1;

    if (two) {
      const upWindows = [];
      if (balcSpan) {
        // wide sliding shoji / glass door behind the balcony
        const bw = balcSpan[1] - balcSpan[0];
        const w = clamp(bw - 0.34, 0.95, 1.6);
        const zc = (balcSpan[0] + balcSpan[1]) / 2;
        const y0 = y1 + 0.075, y1o = Math.min(y0 + 1.86, topWall - 0.24);
        const lit = p.litUp && (simple || rr() < 0.9);
        const o = {
          z0: zc - w / 2, z1: zc + w / 2, y0, y1: y1o, lit,
          mapKey: rr() < 0.5 ? 'litA' : 'litB', glow: warmGlow(2.7 + rr() * 1.8),
          kind: 'shoji', frameKey: 'woodDark', frameCol: cFrame, glassCol, sillKey: 'woodDark', sillCol: cFrame,
        };
        makeWindow(H, openUp, o);
        upWindows.push(o);
        // second window outside the balcony
        const other = balcSpan[0] < (a + b) / 2 ? [balcSpan[1] + 0.35, b - 0.32] : [a + 0.32, balcSpan[0] - 0.35];
        addUpperWindowSpan(other[0], other[1], upWindows);
      } else {
        const zA = a + 0.42, zB = b - 0.42;
        if (width > 5.1 && rr() < 0.65) {
          const mid = lerp(zA, zB, 0.5 + (rr() - 0.5) * 0.12);
          addUpperWindowSpan(zA, mid - 0.3, upWindows);
          addUpperWindowSpan(mid + 0.3, zB, upWindows);
        } else {
          addUpperWindowSpan(zA, zB, upWindows);
          if (width > 4.6 && rr() < 0.5) {
            // narrow extra vent window
            const zc = rr() < 0.5 ? lerp(zA, zB, 0.16) : lerp(zA, zB, 0.84);
            const o = {
              z0: zc - 0.26, z1: zc + 0.26, y0: y1 + 1.25, y1: Math.min(y1 + 1.25 + 0.72, topWall - 0.3),
              lit: false, kind: 'renji', frameKey: 'woodDark', frameCol: cFrame, glassCol, sillKey: 'woodDark', sillCol: cFrame,
            };
            // only if not overlapping
            const overlap = upWindows.some((w) => o.z0 < w.z1 + 0.1 && o.z1 > w.z0 - 0.1);
            if (!overlap) { makeWindow(H, openUp, o); upWindows.push(o); }
          }
        }
      }
      emitFloorPanels(H, 'woodDark', upperKey, cUpper, a, b, y1, topWall, openUp, TILE[upperKey], 0.41 * p.zc);
      H.upWindows = upWindows;
    }

    function addUpperWindowSpan(zA, zB, list) {
      const avail = zB - zA;
      if (avail < 0.7) return;
      const w = clamp(avail - 0.2 - rr() * 0.3, 0.7, 1.65);
      const zc = lerp(zA, zB, 0.5 + (rr() - 0.5) * Math.min(0.25, Math.max(0, avail - w - 0.15)));
      const z0 = zc - w / 2, z1 = zc + w / 2;
      const yb = y1 + 0.84 + rr() * 0.1;
      const h = clamp(1.08 + rr() * 0.16, 0.85, topWall - 0.28 - yb);
      const y0 = yb, y1o = yb + h;
      let kind, mapKey;
      const rk = rr();
      if (rk < 0.3) { kind = 'renji'; mapKey = 'litA'; }
      else if (rk < 0.85) { kind = 'slide'; mapKey = rr() < 0.6 ? 'litB' : 'litC'; }
      else { kind = 'shoji'; mapKey = 'litA'; }
      const lit = p.litUp && (simple || rr() < 0.84);
      const fKey = rr() < 0.72 ? 'woodDark' : 'darkMetal';
      const fCol = fKey === 'woodDark' ? cFrame : [0.1, 0.1, 0.105];
      const o = {
        z0, z1, y0, y1: y1o, lit, mapKey: mapKey || 'litB',
        glow: warmGlow(2.3 + rr() * 1.9, 0.44 + rr() * 0.06, 0.19 + rr() * 0.04),
        kind, frameKey: fKey, frameCol: fCol, glassCol,
        sillKey: kind === 'renji' ? 'woodDark' : (rr() < 0.5 ? 'concrete' : 'woodDark'),
        sillCol: kind === 'renji' ? cFrame : undefined,
      };
      makeWindow(H, openUp, o);
      list.push(o);
    }
    // hoisted function declaration works (function declarations are hoisted) ✓

    // ── floor band, pent roof, balcony ───────────────────────────────────────
    // fascia band at y1 on any section not under the pent roof
    function addBand(zA, zB) {
      if (zB - zA < 0.2) return;
      H.fbox('woodDark', -0.012, 0.042, y1 - 0.075, y1 + 0.05, zA, zB, cFrame, 1.5);
    }
    if (two) {
      if (pentSpan) {
        addBand(a, pentSpan[0] - 0.02);
        addBand(pentSpan[1] + 0.02, b);
      } else addBand(a, b);
    } else {
      if (!pentSpan) addBand(a, b);
    }
    if (pentSpan) {
      const pd = 0.60 + rr() * 0.14;
      addPentRoof(H, pentSpan[0], pentSpan[1], y1 - 0.085, pd, cRoof, cTrim, cFrame, cMetal);
    }
    if (balcSpan) {
      const cFloor = mulCol(cFrame, 0.82);
      addBalcony(H, balcSpan, y1 + 0.05, cFrame, cSlats, cFloor);
    }
    // door canopy when the door is not sheltered by the pent roof
    if (!pentCoversDoor) {
      const cy = baseTop + doorH + transomH + 0.42;
      if (cy + 0.1 < (two ? y1 : topWall)) {
        const zL = dz - doorW / 2 - 0.3, zR = dz + doorW / 2 + 0.3;
        const xE = latAt(0.48), xR = latAt(-0.02);
        addSlope(B.roofTile, M, [xE, cy - 0.08, zL], [xE, cy - 0.08, zR], [xR, cy + 0.07, zL], [xR, cy + 0.07, zR], roofTileCols(zR - zL), 1, 0.022, cRoof, TILE.roofU, TILE.roofV);
        addEaveTiles(B.trim, M, [xE, cy - 0.08, zL], [xE, cy - 0.08, zR], [xR, cy + 0.07, zL], [xR, cy + 0.07, zR], roofTileCols(zR - zL), cTrim, 0.045, 0.075);
        H.fbox('woodDark', 0.44, 0.48, cy - 0.16, cy - 0.08, zL, zR, cFrame, 1.5);
        // short horizontal arms under the canopy edge (diagonal struts read as stray sticks)
        for (const zz of [zL + 0.09, zR - 0.09]) {
          addBeam(B.woodDark, M, latAt(-0.01), cy - 0.125, zz, latAt(0.455), cy - 0.125, zz, 0.05, 0.06, mulCol(cFrame, 0.85), 1.4);
        }
      }
    }

    // ── main roof ────────────────────────────────────────────────────────────
    let roofInfo;
    const gableKey = two ? upperKey : wallKey;
    const cGable = two ? cUpper : cWall;
    if (p.roofType === 'flat') {
      roofInfo = addFlatRoof(H, p, cRoof, cTrim, cConc, cFrame, gableKey, cGable);
    } else {
      const tsuma = !simple && (p.floors === 1 || rr() < 0.22) && width > 4.0;
      if (tsuma) roofInfo = addKawaraTsuma(H, p, cRoof, cTrim, cFrame, cGable, gableKey, gableKey);
      else roofInfo = addKawaraHirairi(H, p, cRoof, cTrim, cFrame, cGable, gableKey);
    }

    // ── downspout ────────────────────────────────────────────────────────────
    {
      const yTop = roofInfo.eaveY - 0.055;
      const yBot = p.setback > 0.05 ? baseTop + 0.10 : CURB_Y + 0.24;
      addDownspout(H, spoutZ, yTop, yBot, fx, cMetal);
    }

    // ── small fixtures: gas meter + wall vent on solid wall areas ─────────────
    const spansGF = solidSpans(a, b, openGF, 0.3);
    const spansUp = two ? solidSpans(a, b, openUp, 0.3) : [];
    if (!simple) {
      if (spansGF.length) {
        // gas meter on the widest solid span (or one wide enough)
        const sp = spansGF.reduce((m, x) => ((x.z1 - x.z0) > (m.z1 - m.z0) ? x : m), spansGF[0]);
        if (sp.z1 - sp.z0 > 0.36) {
          const zc = (sp.z0 + sp.z1) / 2;
          const my = baseTop + 0.88 + rr() * 0.15;
          H.fbox('darkMetal', 0.0, 0.13, my, my + 0.30, zc - 0.105, zc + 0.105, [0.24, 0.25, 0.25], 1);
          H.fbox('darkMetal', 0.06, 0.14, my - 0.10, my + 0.36, zc - 0.035, zc + 0.035, [0.19, 0.2, 0.2], 1);
          addCylinderAt(B.darkMetal, M, latAt(0.05), baseTop + 0.45, zc, 0.016, 0.86, 0, 1, 0, [0.1, 0.09, 0.085], 5);
        }
      }
      if (spansUp.length) {
        const sp = spansUp.reduce((m, x) => ((x.z1 - x.z0) > (m.z1 - m.z0) ? x : m), spansUp[0]);
        if (sp.z1 - sp.z0 > 0.34) {
          const zc = (sp.z0 + sp.z1) / 2;
          const vy = topWall - 0.45 - rr() * 0.12;
          H.fbox('darkMetal', 0.0, 0.035, vy, vy + 0.22, zc - 0.11, zc + 0.11, [0.2, 0.2, 0.19], 1);
          for (let k = 0; k < 3; k++) H.fbox('darkMetal', 0.03, 0.045, vy + 0.045 + k * 0.045, vy + 0.07 + k * 0.045, zc - 0.085, zc + 0.085, [0.07, 0.07, 0.07], 1);
        }
      }
    }

    // ── weathering decals ────────────────────────────────────────────────────
    if (!simple) {
      const sCol = [0.86, 0.82, 0.77];
      // streaks below ground-floor sills
      for (const w of gfWindows) {
        if (w.y0 - baseTop > 0.5) {
          const hh = Math.min(0.55 + rr() * 0.25, w.y0 - baseTop - 0.08);
          H.panel('decal', 0.013, w.y0 - 0.06 - hh, w.y0 - 0.055, w.z0 - 0.06, w.z1 + 0.06, sCol, [0, 0, 1, 1], 1.25);
        }
      }
      // streaks on solid piers (GF & upper)
      for (const sp of spansGF) {
        if (rr() < 0.8) H.panel('decal', 0.013, baseTop + 0.25, y1 - 0.08, sp.z0 + 0.03, sp.z1 - 0.03, sCol, [0, 0, 1, 1], 1.3);
      }
      if (two) for (const sp of spansUp) {
        if (rr() < 0.75) H.panel('decal', 0.013, y1 + 0.12, topWall - 0.08, sp.z0 + 0.03, sp.z1 - 0.03, sCol, [0, 0, 1, 1], 1.3);
      }
      // top bands under eaves
      for (const w of gfWindows) {
        const top = y1 - 0.07, bot = Math.max(w.y1 + 0.06, top - (0.35 + rr() * 0.25));
        if (top - bot > 0.12) H.panel('decal', 0.013, bot, top, w.z0 - 0.04, w.z1 + 0.04, sCol, [0, 0, 1, 1], 1.3);
      }
      if (two) for (const w of (H.upWindows || [])) {
        const top = topWall - 0.07, bot = Math.max(w.y1 + 0.06, top - (0.4 + rr() * 0.25));
        if (top - bot > 0.12) H.panel('decal', 0.013, bot, top, w.z0 - 0.04, w.z1 + 0.04, sCol, [0, 0, 1, 1], 1.3);
      }
      // moss / damp base on foundation + wall base on solid spans
      const mCol = [0.92, 0.96, 0.86];
      H.panel('decalMoss', 0.062, baseTop - 0.40, baseTop - 0.02, a + 0.04, b - 0.04, mCol, [0, 0, 1, 1], 1.7);
      for (const sp of spansGF) {
        const hh = 0.35 + rr() * 0.28;
        H.panel('decalMoss', 0.013, baseTop - 0.01, baseTop + hh, sp.z0 + 0.02, sp.z1 - 0.02, mCol, [0, 0, 1, 1], 1.7);
      }
    }

    // ── spill decals on road / curb from lit ground openings ─────────────────
    if (!simple) {
      const spillR = H.doorLit ? 1.0 : 0.0;
      const addSpill = (zA, zB, k, strength) => {
        const zC = (zA + zB) / 2, halfZ = (zB - zA) / 2;
        const warm = [0.075 * strength, 0.035 * strength, 0.014 * strength];
        const xr0 = latAt(1.60), xr1 = latAt(0.15);
        // road quad (y = 0.016)
        quadFacing(B.spill, M, [[xr0, 0.016, zC - halfZ], [xr1, 0.016, zC - halfZ], [xr1, 0.016, zC + halfZ], [xr0, 0.016, zC + halfZ]], 0, 1, 0,
          [[0, 0], [1, 0], [1, 1], [0, 1]], warm);
        // gutter/curb strip (y = 0.058, slightly dimmer)
        const xg0 = latAt(0.02), xg1 = latAt(1.62);
        quadFacing(B.spill, M, [[xg0, 0.062, zC - halfZ * 0.9], [xg1, 0.02, zC - halfZ * 0.9], [xg1, 0.02, zC + halfZ * 0.9], [xg0, 0.062, zC + halfZ * 0.9]], 0, 1, 0,
          [[0, 0], [1, 0], [1, 1], [0, 1]], mulCol(warm, 0.55));
      };
      if (H.doorLit) addSpill(dz - doorW / 2 - 0.35, dz + doorW / 2 + 0.35, 1, 0.85 + rr() * 0.4);
      for (const w of gfWindows) {
        if (w.lit) addSpill(w.z0 - 0.55, w.z1 + 0.55, 1, 0.45 + rr() * 0.35);
      }
      H.spillStrength = spillR;
    }
    // record for later info / lights
    H.houseInfo = { p, dz: p.zc + dz, doorW, doorLit, doorGlow: H.doorGlow, topWall, baseTop };
    return H;
  }

  function solidSpans(zA, zB, openings, minW = 0.25) {
    const ops = [...openings].sort((u, v) => u.z0 - v.z0);
    const out = [];
    let cur = zA;
    for (const o of ops) {
      if (o.z0 - cur >= minW) out.push({ z0: cur, z1: o.z0 });
      cur = Math.max(cur, o.z1);
    }
    if (zB - cur >= minW) out.push({ z0: cur, z1: zB });
    return out;
  }

  function emitFloorPanels(H, auxKey, wallKey, col, zA, zB, yA, yB, openings, tile, uvOff) {
    const ops = [...openings].sort((u, v) => u.z0 - v.z0);
    let cur = zA;
    const fb = H.fbox;
    for (const o of ops) {
      const z0 = Math.max(o.z0, zA), z1 = Math.min(o.z1, zB);
      if (z0 > cur + 0.004) fb(wallKey, -0.14, 0, yA, yB, cur, z0, col, tile, 63, uvOff);
      if (o.y0 > yA + 0.004) fb(wallKey, -0.14, 0, yA, o.y0, z0, z1, col, tile, 63, uvOff);
      if (o.y1 < yB - 0.004) fb(wallKey, -0.14, 0, o.y1, yB, z0, z1, col, tile, 63, uvOff);
      cur = Math.max(cur, z1);
    }
    if (cur < zB - 0.004) fb(wallKey, -0.14, 0, yA, yB, cur, zB, col, tile, 63, uvOff);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Garden gaps
  // ═══════════════════════════════════════════════════════════════════════════
  // ── foliage: lumpy, faceted leaf clumps (NOT smooth spheres) ───────────────
  function leafHash(x, y, z, sd) {
    const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + sd * 19.19) * 43758.5453;
    return h - Math.floor(h);
  }
  function makeLeafGeo(seed) {
    // one big displaced core + three smaller side lobes; non-indexed → flat leaf facets
    const rnd = mulberry32(seed * 977 + 13);
    const parts = [{ c: [0, -0.05, 0], r: 1.0, detail: 2, sq: [1.0, 0.86, 1.0] }];
    for (let k = 0; k < 3; k++) {
      const a = k * 2.094 + rnd() * 0.9;
      parts.push({
        c: [Math.cos(a) * (0.42 + rnd() * 0.22), -0.32 + rnd() * 0.5, Math.sin(a) * (0.42 + rnd() * 0.22)],
        r: 0.5 + rnd() * 0.22, detail: 1, sq: [1.0, 0.82 + rnd() * 0.3, 1.0],
      });
    }
    const pos = [], nrm = [], col = [], idx = [];
    for (let pi = 0; pi < parts.length; pi++) {
      const part = parts[pi];
      const g = new THREE.IcosahedronGeometry(1, part.detail);
      const gp = g.attributes.position;
      for (let i = 0; i < gp.count; i += 3) {
        const base = pos.length / 3;
        const tri = [];
        for (let k = 0; k < 3; k++) {
          const x = gp.getX(i + k), y = gp.getY(i + k), z = gp.getZ(i + k);
          // displacement keyed on the unit-sphere direction → shared corners stay welded
          const q = 0.74 + 0.42 * leafHash(x, y, z, seed + pi * 3.7);
          const lx = part.c[0] + x * part.r * q * part.sq[0];
          const ly = part.c[1] + y * part.r * q * part.sq[1];
          const lz = part.c[2] + z * part.r * q * part.sq[2];
          const sh = (0.58 + 0.62 * leafHash(x * 1.3 + 2.1, y * 1.7 + 0.4, z * 1.1, seed * 1.9 + pi * 5.3)) * (0.66 + 0.46 * (y * 0.5 + 0.5));
          pos.push(lx, ly, lz); nrm.push(0, 0, 0); col.push(sh, sh * (0.92 + 0.16 * leafHash(x, y + 4.0, z, seed + 11.0)), sh * 0.88);
          tri.push([lx, ly, lz]);
        }
        // flat face normal + slight per-facet jitter so highlights break up like leaves
        const ux = tri[1][0] - tri[0][0], uy = tri[1][1] - tri[0][1], uz = tri[1][2] - tri[0][2];
        const vx = tri[2][0] - tri[0][0], vy = tri[2][1] - tri[0][1], vz = tri[2][2] - tri[0][2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        const jx = (leafHash(nx + 1.0, ny, nz, seed + pi) - 0.5) * 0.5, jy = (leafHash(nx, ny + 2.0, nz, seed + pi + 7.7) - 0.5) * 0.5, jz = (leafHash(nx, ny, nz + 3.0, seed + pi + 3.3) - 0.5) * 0.5;
        nx += jx; ny += jy + 0.15; nz += jz;
        const nl2 = Math.hypot(nx, ny, nz) || 1;
        for (let k = 0; k < 3; k++) { nrm[(base + k) * 3] = nx / nl2; nrm[(base + k) * 3 + 1] = ny / nl2; nrm[(base + k) * 3 + 2] = nz / nl2; }
        idx.push(base, base + 1, base + 2);
      }
      g.dispose();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeBoundingSphere();
    return geo;
  }
  const leafGeos = [makeLeafGeo(1), makeLeafGeo(2), makeLeafGeo(3)];
  function addBlob(M, cx, cy, cz, sx, sy, sz, col, rotY = 0, variant = 0) {
    _tmpV1.set(cx, cy, cz); _tmpS1.set(sx, sy, sz);
    _tmpQ.setFromEuler(new THREE.Euler(0, rotY, 0));
    _tmpM1.compose(_tmpV1, _tmpQ, _tmpS1);
    _tmpM2.multiplyMatrices(M, _tmpM1);
    addGeometry(B.foliage, leafGeos[variant % leafGeos.length], _tmpM2, col, 1, 1);
  }

  function buildGap(g) {
    const rr = mulberry32((Math.abs(Math.round(g.z0 * 100)) * 131 + (g.side > 0 ? 7 : 3)) >>> 0);
    const s = g.side;
    const fx = s * FACADE_OFFSET;
    const gzc = (g.z0 + g.z1) / 2;
    const zA = g.z0 - gzc + 0.02, zB = g.z1 - gzc - 0.02;
    const M = new THREE.Matrix4().makeRotationY(pathAngle(gzc)).setPosition(centerX(gzc), 0, gzc);
    const latAt = (out) => fx - s * out;
    const H = {
      M, latAt, s,
      fbox(key, o0, o1, y0, y1, z0, z1, col, tile, faces = 63, uvOff = 0) {
        const xa = latAt(o0), xb = latAt(o1);
        boxAt(B[key], M, (xa + xb) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(xb - xa), y1 - y0, z1 - z0, col, tile, uvOff, faces);
      },
      panel(key, out, y0, y1, z0, z1, col, uvr, uTile = 0) {
        const x = latAt(out);
        const u0 = uTile > 0 ? 0 : (uvr ? uvr[0] : 0), u1 = uTile > 0 ? (z1 - z0) / uTile : (uvr ? uvr[2] : 1);
        const v0 = uvr ? uvr[1] : 0, v1 = uvr ? uvr[3] : 1;
        quadFacing(B[key], M, [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], -s, 0, 0,
          [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], col);
      },
    };
    const len = zB - zA;
    const cConc = tintLin(0x9b978e, 0.7 + rr() * 0.12);
    const cWoodDark = tintLin(0x463325, 0.82);

    // end piers (both ends)
    for (const zz of [zA, zB]) {
      H.fbox('concrete', -0.10, 0.075, 0.03, 0.42, zz - 0.09, zz + 0.09, cConc, TILE.concrete);
    }
    let wallTop = 0;
    if (g.wall === 'fence') {
      // retaining base beam
      H.fbox('concrete', -0.12, 0.05, 0.02, 0.26, zA, zB, cConc, TILE.concrete);
      // posts
      const nPosts = Math.max(2, Math.round(len / 1.85));
      for (let i = 0; i <= nPosts; i++) {
        const zz = lerp(zA + 0.075, zB - 0.075, i / nPosts);
        H.fbox('woodDark', -0.055, 0.075, 0.24, 2.08 + rr() * 0.05, zz - 0.052, zz + 0.052, cWoodDark, 1.5);
        H.fbox('trim', -0.075, 0.095, 2.08, 2.135, zz - 0.07, zz + 0.07, lin(0x3a332c, 0.9), 1);
      }
      // backing rails
      H.fbox('woodDark', -0.012, 0.012, 0.62, 0.72, zA + 0.05, zB - 0.05, mulCol(cWoodDark, 0.85), 1.5);
      H.fbox('woodDark', -0.012, 0.012, 1.48, 1.58, zA + 0.05, zB - 0.05, mulCol(cWoodDark, 0.85), 1.5);
      // vertical boards
      const pitch = 0.142, bw = 0.124;
      const nB = Math.floor((len - 0.08) / pitch);
      const wave = rr() * 6.28;
      for (let i = 0; i < nB; i++) {
        const zz = zA + 0.045 + (i + 0.5) * ((len - 0.09) / nB);
        const tone = 0.86 + rr() * 0.26;
        const hTop = 1.86 + 0.06 * Math.sin(zz * 0.7 + wave) + (rr() < 0.16 ? 0.05 + rr() * 0.09 : 0);
        H.fbox('woodFence', 0.018, 0.043, 0.25, hTop, zz - bw / 2, zz + bw / 2, mulCol(tintLin(0x8a6a4a, 1), tone), TILE.woodFence);
      }
      // top cap rail
      H.fbox('woodDark', 0.002, 0.062, 1.985, 2.03, zA + 0.02, zB - 0.02, mulCol(cWoodDark, 0.95), 1.5);
      // garden ground: gravel + stepping stones
      {
        const gl0 = latAt(-6.6), gl1 = latAt(-0.15);
        groundQuad(B.soil, g.z0, g.z1, Math.min(gl0, gl1), Math.max(gl0, gl1), 0.055, [0.34, 0.29, 0.24], TILE.soil, 1.2);
      }
      for (let k = 0; k < 4; k++) {
        const zz = lerp(zA + 0.5, zB - 0.5, k / 3);
        const out = -(0.55 + (k % 2) * 0.22);
        boxAt(B.concrete, M, latAt(out), 0.085, zz, 0.42, 0.07, 0.34, tintLin(0x8f8c85, 0.7), 1.2, 0.3 + k * 0.17);
      }
      // back hedge & boundary wall
      for (let k = 0; k < 5; k++) {
        const zz = lerp(zA + 0.5, zB - 0.5, (k + 0.5) / 5);
        const out = -(4.5 + rr() * 1.2);
        const r = 0.95 + rr() * 0.45;
        addBlob(M, latAt(out), r * 0.55 + 0.25, zz, r, r * (0.72 + rr() * 0.25), r * 1.35, mulCol([0.030, 0.041, 0.027], 0.8 + rr() * 0.4), rr() * 6, k);
      }
      H.fbox('concrete', -6.9, -6.55, 0.03, 2.25, zA - 0.05, zB + 0.05, mulCol(cConc, 0.55), TILE.concrete);
      // small shed roof silhouette at the back
      H.fbox('woodDark', -6.5, -4.4, 0.06, 1.85, zA + 0.4, zB - 1.4, mulCol(cWoodDark, 0.7), TILE.woodDark);
      H.fbox('trim', -6.7, -4.2, 1.85, 1.95, zA + 0.28, zB - 1.28, lin(0x2e3238, 0.8), 1);
      wallTop = 2.0;
    } else {
      // mossy stone retaining wall with concrete coping
      const wh = 0.96 + rr() * 0.34;
      wallTop = wh;
      const cStone = tintLin(0xb0a896, 0.86 + rr() * 0.1);
      H.fbox('stoneMoss', -0.22, 0.055, 0.02, wh, zA + 0.06, zB - 0.06, cStone, TILE.stoneMoss, 63, 0.23);
      // slight batter courses (two stepped bands) for depth
      H.fbox('stoneMoss', 0.055, 0.085, 0.02, wh * 0.42, zA + 0.1, zB - 0.1, mulCol(cStone, 0.86), TILE.stoneMoss, 63, 0.61);
      // coping
      H.fbox('concrete', -0.25, 0.10, wh, wh + 0.085, zA, zB, mulCol(cConc, 0.9), TILE.concrete);
      H.fbox('concrete', -0.27, 0.12, wh + 0.085, wh + 0.115, zA, zB, mulCol(cConc, 0.78), TILE.concrete);
      // end pillars
      for (const zz of [zA + 0.06, zB - 0.06]) {
        H.fbox('stoneMoss', -0.22, 0.12, 0.03, wh + 0.2, zz - 0.15, zz + 0.15, mulCol(cStone, 0.92), TILE.stoneMoss);
        H.fbox('concrete', -0.26, 0.16, wh + 0.2, wh + 0.27, zz - 0.19, zz + 0.19, mulCol(cConc, 0.82), TILE.concrete);
      }
      // raised garden soil behind wall
      const soilY = wh - 0.10;
      boxAt(B.soil, M, latAt(-3.3), soilY - 0.3, 0, 6.5, 0.6, len + 0.1, [0.30, 0.25, 0.2], TILE.soil, 0.4);
      boxAt(B.soil, M, latAt(-0.33), soilY - 0.02, 0, 0.5, 0.06, len + 0.05, [0.30, 0.25, 0.2], TILE.soil, 0.4);
      // shrubs/hedge along the back
      // dark hedge mass along the back only (front stays open — props supplies pots/trees)
      for (let k = 0; k < 5; k++) {
        const zz = lerp(zA + 0.45, zB - 0.45, (k + 0.5) / 5);
        const out = -(4.2 + rr() * 1.3);
        const r = 0.9 + rr() * 0.45;
        addBlob(M, latAt(out), soilY + r * 0.5, zz, r, r * (0.72 + rr() * 0.25), r * 1.35, mulCol([0.029, 0.039, 0.026], 0.8 + rr() * 0.4), rr() * 6, k);
      }
      // back boundary wall
      H.fbox('concrete', -6.9, -6.5, soilY - 0.1, soilY + 2.2, zA - 0.05, zB + 0.05, mulCol(cConc, 0.52), TILE.concrete);
      // moss decals on wall face & base
      H.panel('decalMoss', 0.078, 0.08, wh * 0.8, zA + 0.2, zB - 0.2, [0.92, 0.96, 0.86], [0, 0, 1, 1], 1.7);
      H.panel('decal', 0.013, 0.62, wh + 0.05, zA + 0.2, zB - 0.2, [0.8, 0.8, 0.75], [0, 0, 1, 1], 1.4);
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Background closure: cross buildings, skyline masses, continuation rows
  // ═══════════════════════════════════════════════════════════════════════════
  function addCrossBuilding(o) {
    const M = new THREE.Matrix4().makeRotationY(o.rotY || 0).setPosition(o.x, 0, o.z);
    const f = o.facing || -1;
    const w = o.width, h = o.height, d = o.depth;
    const wk = o.wallKey || 'stucco';
    const cTint = tintLin(o.tint ?? 0xcabfa8, o.gain ?? 0.72);
    const cRoof = tintLin(o.roofTint ?? 0x2c3138, 0.7);
    const cTrim = tintLin(o.roofTint ?? 0x2c3138, 0.55);
    // body & base
    boxAt(B[wk], M, 0, (0.4 + h) / 2, -f * d / 2, w, h - 0.4, d, cTint, TILE[wk], 0.3 + (o.uvOff || 0));
    boxAt(B.concrete, M, 0, 0.42, -f * 0.04, w + 0.04, 0.84, 0.14, tintLin(0x9b978e, 0.66), TILE.concrete, 0.2);
    // roof
    const roiH = o.roofH ?? 1.5;
    const zE = f * 0.62, zR = -f * (d * 0.5 + 0.05), zBk = -f * (d + 0.34);
    const yE = h - 0.02, yR = h + roiH;
    const cols = Math.max(4, Math.round((w + 0.3) / 0.34));
    addSlope(B.roofTile, M, [-w / 2 - 0.16, yE, zE], [w / 2 + 0.16, yE, zE], [-w / 2 - 0.16, yR, zR], [w / 2 + 0.16, yR, zR], cols, 2, 0.035, cRoof, TILE.roofU, TILE.roofV);
    addSlope(B.roofTile, M, [-w / 2 - 0.16, yE - 0.02, zBk], [w / 2 + 0.16, yE - 0.02, zBk], [-w / 2 - 0.16, yR, zR], [w / 2 + 0.16, yR, zR], Math.round(cols * 0.7), 1, 0.03, mulCol(cRoof, 0.78), TILE.roofU, TILE.roofV, 0.46);
    addBeam(B.trim, M, -w / 2 - 0.2, yR + 0.06, zR, w / 2 + 0.2, yR + 0.06, zR, 0.26, 0.15, lin(0x2a2f36, 0.75), 1);
    // gables
    for (const sx of [-1, 1]) {
      const xx = sx * w / 2;
      polyLocal(B[wk], M, [[xx, h - 0.05, zE], [xx, h - 0.05, zBk], [xx, yR - 0.03, zR]], sx, 0, 0, mulCol(cTint, 0.82), TILE[wk], 'zy', 0.4);
    }
    // floor line
    if (o.pent !== false) {
      boxAt(B.woodDark, M, 0, h * 0.46, f * 0.04, w, 0.12, 0.08, tintLin(0x4c3828, 0.7), 1.5);
    }
    // windows
    for (const win of (o.windows || [])) {
      const { x = 0, y = 1.4, w: ww = 1.2, h: wh = 1.1, map: mk = null, glow = null, col = [0.6, 0.7, 0.85] } = win;
      const zz = f * 0.012;
      const lit = !!mk;
      const key = lit ? mk : 'glass';
      const c = lit ? (glow || warmGlow(3.0)) : col;
      quadFacing(B[key], M, [[x - ww / 2, y, zz], [x + ww / 2, y, zz], [x + ww / 2, y + wh, zz], [x - ww / 2, y + wh, zz]], 0, 0, f,
        [[0, 0], [1, 0], [1, 1], [0, 1]], c);
      // simple frame bars
      boxAt(B.woodDark, M, x, y + wh, zz + f * 0.03, ww + 0.16, 0.07, 0.07, tintLin(0x4c3828, 0.68), 1.4);
      boxAt(B.woodDark, M, x, y, zz + f * 0.04, ww + 0.2, 0.06, 0.11, tintLin(0x9b978e, 0.7), 1.4);
      boxAt(B.woodDark, M, x, y + wh / 2, zz + f * 0.025, 0.055, wh, 0.05, tintLin(0x4c3828, 0.6), 1.4);
    }
    if (o.spill) {
      // additive spill on ground in front of the cross building
      const sz = f * 2.4;
      quadFacing(B.spill, M, [[-w * 0.28, 0.02, f * 0.05], [w * 0.28, 0.02, f * 0.05], [w * 0.2, 0.02, sz], [-w * 0.2, 0.02, sz]], 0, 1, 0,
        [[0, 0], [1, 0], [1, 1], [0, 1]], [0.12 * o.spill, 0.055 * o.spill, 0.02 * o.spill]);
    }
  }

  function addSkylineMass(side, zc, out, width, height, depth, tint, gain) {
    const s = side, fx = s * (FACADE_OFFSET + out);
    const M = new THREE.Matrix4().makeRotationY(pathAngle(zc)).setPosition(centerX(zc), 0, zc);
    const latAt = (o) => fx - s * o;
    const xa = latAt(0), xb = latAt(-depth);
    const cTint = tintLin(tint, gain);
    boxAt(B.stucco, M, (xa + xb) / 2, height / 2 + 0.5, 0, depth, height - 1, width, cTint, TILE.stucco, 0.3 + zc * 0.05);
    // hip-ish simple roof: two slopes ridge along z
    const xm = (xa + xb) / 2;
    const yE = height, yR = height + 1.5;
    const cRoof = tintLin(0x2c3138, 0.62);
    addSlope(B.roofTile, M, [xa - s * 0.3, yE, -width / 2 - 0.2], [xa - s * 0.3, yE, width / 2 + 0.2], [xm, yR, -width / 2 - 0.05], [xm, yR, width / 2 + 0.05], Math.round(width / 0.5), 1, 0.03, cRoof, TILE.roofU, TILE.roofV, 0.48);
    addSlope(B.roofTile, M, [xb + s * 0.3, yE, -width / 2 - 0.2], [xb + s * 0.3, yE, width / 2 + 0.2], [xm, yR, -width / 2 - 0.05], [xm, yR, width / 2 + 0.05], Math.round(width / 0.5), 1, 0.03, mulCol(cRoof, 0.8), TILE.roofU, TILE.roofV, 0.5);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. U-gutters, curb, grates, lids, water, manholes
  // ═══════════════════════════════════════════════════════════════════════════
  const gutterZ0 = PATH_START - 4, gutterZ1 = PATH_END + 8;
  const cConcTop = tintLin(0x9b978e, 0.86);
  const cConcCurb = tintLin(0x9b978e, 0.78);
  const cConcChan = tintLin(0x8a8b80, 0.62);
  const cConcChanBot = tintLin(0x6f7466, 0.52);
  const cWater = [0.022, 0.03, 0.04];
  for (const side of [-1, 1]) {
    const mir = (la, ya, lb, yb) => (side > 0 ? [la, ya, lb, yb] : [-lb, yb, -la, ya]);
    // channel bottom
    { const [la, ya, lb, yb] = mir(1.62, GUTTER_BOTTOM_Y, 1.96, GUTTER_BOTTOM_Y); addStrip(B.concrete, la, ya, lb, yb, gutterZ0, gutterZ1, 1.0, cConcChanBot, cConcChanBot, TILE.concrete, 0.02, 0.22); }
    // outer channel wall (up to rim 0.06)
    { const [la, ya, lb, yb] = mir(1.96, GUTTER_BOTTOM_Y, 1.96, CURB_Y); addStrip(B.concrete, la, ya, lb, yb, gutterZ0, gutterZ1, 1.0, cConcChan, cConcCurb, TILE.concrete, 0.03, 0.12); }
    // inner channel wall (road side)
    { const [la, ya, lb, yb] = mir(1.62, 0.0, 1.62, GUTTER_BOTTOM_Y); addStrip(B.concrete, la, ya, lb, yb, gutterZ0, gutterZ1, 1.0, cConcCurb, cConcChan, TILE.concrete, 0.3, 0.42); }
    // curb top
    { const [la, ya, lb, yb] = mir(1.96, CURB_Y, 2.12, CURB_Y); addStrip(B.concrete, la, ya, lb, yb, gutterZ0, gutterZ1, 1.0, cConcTop, mulCol(cConcTop, 1.04), TILE.concrete, 0.34, 0.44); }
    // water strip (water material, plain)
    { const [la, ya, lb, yb] = mir(1.635, GUTTER_BOTTOM_Y + 0.022, 1.945, GUTTER_BOTTOM_Y + 0.022); addStrip(B.water, la, ya, lb, yb, gutterZ0, gutterZ1, 1.5, mulCol(cWater, 0.55), mulCol(cWater, 1.15), 2.5, 0.1, 0.3); }
    // little rim lip on the road side (concrete edge)
    { const [la, ya, lb, yb] = mir(1.60, 0.008, 1.62, 0.008); addStrip(B.concrete, la, ya, lb, yb, gutterZ0, gutterZ1, 1.0, cConcCurb, cConcCurb, TILE.concrete, 0.32, 0.34); }
    { const [la, ya, lb, yb] = mir(1.60, 0.008, 1.60, -0.03); addStrip(B.concrete, la, ya, lb, yb, gutterZ0, gutterZ1, 1.0, cConcCurb, cConcChan, TILE.concrete, 0.32, 0.38); }
  }

  // Grates: instanced geometry (frame + slats)
  const gratePositions = [];
  {
    const gb = new Builder('grate');
    const L = 0.62, W = 0.33;
    // frame side bars (along z)
    boxAt(gb, new THREE.Matrix4(), -W / 2 + 0.022, -0.004, 0, 0.044, 0.052, L, [0.105, 0.105, 0.11], 1);
    boxAt(gb, new THREE.Matrix4(), W / 2 - 0.022, -0.004, 0, 0.044, 0.052, L, [0.105, 0.105, 0.11], 1);
    // end bars
    boxAt(gb, new THREE.Matrix4(), 0, -0.004, -L / 2 + 0.024, W - 0.088, 0.052, 0.05, [0.1, 0.1, 0.105], 1);
    boxAt(gb, new THREE.Matrix4(), 0, -0.004, L / 2 - 0.024, W - 0.088, 0.052, 0.05, [0.1, 0.1, 0.105], 1);
    // centre spine
    boxAt(gb, new THREE.Matrix4(), 0, -0.012, 0, 0.032, 0.044, L - 0.1, [0.085, 0.085, 0.09], 1);
    // slats (across the channel)
    const nS = 8;
    for (let i = 0; i < nS; i++) {
      const zz = lerp(-L / 2 + 0.075, L / 2 - 0.075, i / (nS - 1));
      boxAt(gb, new THREE.Matrix4(), 0, -0.012, zz, W - 0.092, 0.036, 0.034, (i % 2 === 0) ? [0.12, 0.12, 0.125] : [0.1, 0.1, 0.105], 1);
    }
    var grateGeo = gb.build();
  }
  for (const side of [-1, 1]) {
    const rng = mulberry32(side > 0 ? 0x91a7e : 0x51a7e);
    const list = [];
    for (let z = -29.5 + rng() * 2.2; z < 46.5; z += 3.4 + rng() * 1.9) list.push(z + (side > 0 ? 0.25 : -0.15));
    list.sort((x, y) => x - y);
    // concrete lids in clusters, avoiding grates
    let zc = -35 + rng() * 2;
    while (zc < 52) {
      if (rng() < 0.42) {
        const n = 2 + Math.floor(rng() * 3);
        for (let k = 0; k < n; k++) {
          const z0 = zc, z1 = zc + 0.62;
          const nearGrate = list.some((gz) => z1 > gz - 0.5 && z0 < gz + 0.5);
          // also keep clear of door steps: steps protrude to out=0.165 (lat 1.955) at doorZ — skip lids within 0.55 of a house door
          if (!nearGrate) {
            const a = pathAngle((z0 + z1) / 2);
            const p = pathPoint((z0 + z1) / 2, side * 1.79, 0);
            const Ml = new THREE.Matrix4().makeRotationY(a).setPosition(p.x, 0, p.z);
            const tone = 0.82 + rng() * 0.2;
            boxAt(B.concrete, Ml, 0, -0.026, 0, 0.334, 0.138, 0.602, mulCol(tintLin(0x9b978e, 0.8), tone), TILE.concrete, 0.3 + rng() * 0.5);
          }
          zc += 0.635;
        }
      } else {
        zc += 0.5 + rng() * 1.2;
      }
    }
    for (const z of list) gratePositions.push({ z, side });
  }
  const grateMat = new THREE.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 0.46, metalness: 0.72, envMapIntensity: 1.15 });
  const grateMesh = new THREE.InstancedMesh(grateGeo, grateMat, Math.max(1, gratePositions.length));
  grateMesh.name = 'world:grates';
  grateMesh.receiveShadow = true;
  {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    gratePositions.forEach((g, i) => {
      const a = pathAngle(g.z);
      const p = pathPoint(g.z, g.side * 1.792, 0.046);
      e.set(0, a, 0); q.setFromEuler(e);
      m.compose(new THREE.Vector3(p.x, p.y, p.z), q, new THREE.Vector3(1, 1, 1));
      grateMesh.setMatrixAt(i, m);
    });
    grateMesh.instanceMatrix.needsUpdate = true;
    grateMesh.count = gratePositions.length;
    grateGeo = null;
  }

  // manhole covers
  for (const [mz, mlat] of [[-3.1, -0.42], [13.8, 0.38], [24.2, -0.2]]) {
    const a = pathAngle(mz);
    const p = pathPoint(mz, mlat, 0.004);
    const Mm = new THREE.Matrix4().makeRotationY(a).setPosition(p.x, 0, p.z);
    // cast-iron cover: outer frame ring, recessed seat, patterned lid (rings + radial ribs + studs)
    const cMhFrame = [0.090, 0.090, 0.094], cMhLid = [0.128, 0.128, 0.130], cMhDark = [0.052, 0.053, 0.056], cMhHi = [0.172, 0.170, 0.164];
    addCylinderAt(B.darkMetal, Mm, 0, 0.010, 0, 0.315, 0.020, 0, 1, 0, cMhFrame, 24);          // frame ring (top y=0.020)
    addCylinderAt(B.darkMetal, Mm, 0, 0.012, 0, 0.272, 0.016, 0, 1, 0, cMhDark, 24);            // dark seat groove (top y=0.020)
    addCylinderAt(B.darkMetal, Mm, 0, 0.014, 0, 0.250, 0.022, 0, 1, 0, cMhLid, 24);             // lid plate (top y=0.025)
    // concentric raised rings
    addCylinderAt(B.darkMetal, Mm, 0, 0.0275, 0, 0.205, 0.006, 0, 1, 0, cMhHi, 24);
    addCylinderAt(B.darkMetal, Mm, 0, 0.0275, 0, 0.196, 0.006, 0, 1, 0, cMhDark, 24);
    addCylinderAt(B.darkMetal, Mm, 0, 0.0285, 0, 0.132, 0.008, 0, 1, 0, cMhHi, 20);
    addCylinderAt(B.darkMetal, Mm, 0, 0.0285, 0, 0.122, 0.008, 0, 1, 0, cMhDark, 20);
    addCylinderAt(B.darkMetal, Mm, 0, 0.0300, 0, 0.046, 0.012, 0, 1, 0, cMhHi, 14);            // centre boss
    // radial anti-slip ribs between the rings and in the outer band
    for (let r = 0; r < 12; r++) {
      const ang = r * Math.PI / 6 + 0.13;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (const [rc, len] of [[0.168, 0.070], [0.064, 0.072]]) {
        addBeam(B.darkMetal, Mm, ca * (rc - len / 2), 0.0285, sa * (rc - len / 2), ca * (rc + len / 2), 0.0285, sa * (rc + len / 2), 0.016, 0.007, cMhDark, 1);
      }
    }
    // 4 pick-holes / embossed pads
    for (let r = 0; r < 4; r++) {
      const ang = r * Math.PI / 2 + Math.PI / 4;
      addBoxMI(B.darkMetal, Mm, Math.cos(ang) * 0.168, 0.0295, Math.sin(ang) * 0.168, 0.030, 0.006, 0.030, cMhHi);
    }
    // small square hatch plate beside
    addBoxMI(B.concrete, Mm, 0.55, 0.006, 0.05, 0.44, 0.012, 0.44, tintLin(0x9b978e, 0.6));
    addBoxMI(B.darkMetal, Mm, 0.55, 0.017, 0.05, 0.35, 0.007, 0.35, [0.034, 0.034, 0.038]);
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. Houses, gaps, background
  // ═══════════════════════════════════════════════════════════════════════════
  const houseInfos = [];
  for (const p of HOUSE_PLOTS) {
    const H = buildHouse(p);
    if (H.houseInfo) houseInfos.push(H.houseInfo);
  }
  for (const g of GARDEN_GAP_LIST) buildGap(g);

  // continuation rows beyond the player range (synthetic simple houses)
  const extraSpecs = [
    // behind spawn
    { side: -1, z0: -42.6, z1: -36.05, floors: 2, wall: 'stucco', tint: 0xcabfa8, upperWall: 'woodGrey', upperTint: 0x7b7061, roof: 0x2b3037, roofType: 'kawara', litUp: true, litDown: false, setback: 0.0 },
    { side: 1, z0: -42.8, z1: -36.05, floors: 2, wall: 'woodGrey', tint: 0x786b5b, upperWall: 'stucco', upperTint: 0xd6ccb9, roof: 0x2e333b, roofType: 'kawara', litUp: false, litDown: true, setback: 0.1 },
    { side: -1, z0: -48.9, z1: -42.6, floors: 2, wall: 'stucco', tint: 0xbfb8a8, upperWall: 'woodDark', upperTint: 0x514136, roof: 0x30353d, roofType: 'flat', litUp: true, litDown: true, setback: 0.0 },
    { side: 1, z0: -49.2, z1: -42.8, floors: 2, wall: 'stucco', tint: 0xd9cfba, upperWall: 'woodDark', upperTint: 0x443329, roof: 0x272c33, roofType: 'kawara', litUp: true, litDown: false, setback: 0.0 },
    { side: -1, z0: -55.2, z1: -48.9, floors: 2, wall: 'woodDark', tint: 0x4a382c, upperWall: 'stucco', upperTint: 0xcfc4ad, roof: 0x242930, roofType: 'kawara', litUp: false, litDown: true, setback: 0.14 },
    { side: 1, z0: -55.3, z1: -49.2, floors: 2, wall: 'metal', tint: 0x8d877c, upperWall: 'woodGrey', upperTint: 0x7b7061, roof: 0x2f343c, roofType: 'kawara', litUp: true, litDown: true, setback: 0.0 },
    // beyond far end
    { side: -1, z0: 48.05, z1: 54.4, floors: 2, wall: 'stucco', tint: 0xcabfa8, upperWall: 'woodDark', upperTint: 0x514136, roof: 0x2c3138, roofType: 'kawara', litUp: true, litDown: false, setback: 0.0 },
    { side: 1, z0: 48.05, z1: 55.0, floors: 2, wall: 'stucco', tint: 0xd9cfba, upperWall: 'woodGrey', upperTint: 0x7b7061, roof: 0x2b3037, roofType: 'kawara', litUp: true, litDown: true, setback: 0.0 },
    { side: -1, z0: 54.4, z1: 61.0, floors: 2, wall: 'woodGrey', tint: 0x786b5b, upperWall: 'stucco', upperTint: 0xd6ccb9, roof: 0x2e333b, roofType: 'flat', litUp: false, litDown: true, setback: 0.0 },
    { side: 1, z0: 55.0, z1: 61.6, floors: 2, wall: 'stucco', tint: 0xbfb8a8, upperWall: 'woodDark', upperTint: 0x443329, roof: 0x30353d, roofType: 'kawara', litUp: true, litDown: true, setback: 0.08 },
    { side: -1, z0: 61.0, z1: 67.0, floors: 2, wall: 'stucco', tint: 0xd9cfba, upperWall: 'woodDark', upperTint: 0x514136, roof: 0x272c33, roofType: 'kawara', litUp: true, litDown: false, setback: 0.0 },
    { side: 1, z0: 61.6, z1: 68.0, floors: 2, wall: 'woodDark', tint: 0x5c4637, upperWall: 'stucco', upperTint: 0xcfc4ad, roof: 0x242930, roofType: 'kawara', litUp: true, litDown: true, setback: 0.0 },
  ];
  extraSpecs.forEach((sp, i) => {
    const rng = mulberry32(9000 + i * 77);
    const groundH = 2.64 + rng() * 0.2;
    const plot = {
      kind: 'house', id: 'X' + i, side: sp.side, z0: sp.z0, z1: sp.z1, zc: (sp.z0 + sp.z1) / 2, width: sp.z1 - sp.z0,
      depth: 6.4 + rng() * 1.3, floors: sp.floors, groundH, upperH: 2.2 + rng() * 0.22, roofH: 1.3 + rng() * 0.4,
      setback: sp.setback || 0, seed: 1000 + i * 313, wall: sp.wall, upperWall: sp.upperWall, tint: sp.tint, upperTint: sp.upperTint,
      roof: sp.roof, roofType: sp.roofType, balcony: false, pentRoof: rng() < 0.6, doorT: 0.32 + rng() * 0.36,
      litUp: sp.litUp, litDown: sp.litDown, hasNameplate: false, hasAC: false, hasDownspout: true, simple: true,
    };
    buildHouse(plot);
  });

  // far end closure buildings (the alley bends right into them)
  {
    const zf = 66.5;
    const pf = pathPoint(zf, 0, 0);
    const af = pathAngle(zf);
    addCrossBuilding({
      x: pf.x + 1.2, z: pf.z, rotY: af, width: 13.5, height: 6.4, depth: 7, facing: -1, wallKey: 'stucco',
      tint: 0xcabfa8, gain: 0.7, roofTint: 0x2b3037, roofH: 1.7, spill: 1.0,
      windows: [
        { x: -4.6, y: 1.35, w: 1.5, h: 1.15, map: 'litB', glow: warmGlow(3.4) },
        { x: -1.2, y: 1.45, w: 1.9, h: 1.9, map: 'litC', glow: warmGlow(3.9) },
        { x: 2.2, y: 1.5, w: 1.3, h: 1.1 },
        { x: 4.7, y: 1.35, w: 1.2, h: 1.2, map: 'litA', glow: warmGlow(2.8) },
        { x: -3.4, y: 4.15, w: 1.3, h: 1.05, map: 'litB', glow: warmGlow(2.6) },
        { x: 0.6, y: 4.2, w: 1.0, h: 0.95 },
        { x: 3.6, y: 4.15, w: 1.3, h: 1.05, map: 'litB', glow: warmGlow(2.3) },
      ],
    });
    // taller flats behind the cross block
    addCrossBuilding({
      x: pf.x + 6.5, z: pf.z + 10, rotY: af + 0.12, width: 11, height: 10.5, depth: 8, facing: -1, wallKey: 'stucco',
      tint: 0x9aa3b8, gain: 0.42, roofTint: 0x2b3037, roofH: 1.0, pent: false,
      windows: [
        { x: -3.5, y: 5.2, w: 1.2, h: 1.0, map: 'litB', glow: warmGlow(1.8) },
        { x: 0.8, y: 7.8, w: 1.1, h: 0.9, map: 'litB', glow: warmGlow(1.6) },
        { x: 3.4, y: 5.2, w: 1.2, h: 1.0 },
      ],
    });
    // ground filler at far end so no void under the cross block
    groundQuad(B.soil, 52, zf + 14, -14, 14, -0.02, [0.16, 0.15, 0.15], 3, 2.0);
  }
  // behind-spawn closure building
  {
    const zb = -58.6;
    const pb = pathPoint(zb, 0, 0);
    const ab = pathAngle(zb) + Math.PI;
    addCrossBuilding({
      x: pb.x + 0.3, z: pb.z, rotY: ab, width: 13.5, height: 6.2, depth: 7, facing: 1, wallKey: 'stucco',
      tint: 0xbfb8a8, gain: 0.62, roofTint: 0x2b3037, roofH: 1.7, spill: 0.7,
      windows: [
        { x: -4.2, y: 1.4, w: 1.4, h: 1.1, map: 'litB', glow: warmGlow(2.8) },
        { x: 0.2, y: 1.45, w: 1.8, h: 1.8, map: 'litC', glow: warmGlow(3.0) },
        { x: 3.6, y: 1.4, w: 1.3, h: 1.1 },
        { x: -1.6, y: 4.1, w: 1.2, h: 1.0, map: 'litB', glow: warmGlow(2.2) },
        { x: 2.4, y: 4.1, w: 1.2, h: 1.0 },
      ],
    });
    const pb2 = pathPoint(-64.5, 0, 0);
    addCrossBuilding({
      x: pb2.x - 2, z: pb2.z, rotY: pathAngle(-64.5) + Math.PI + 0.15, width: 12, height: 9.5, depth: 8, facing: 1, wallKey: 'stucco',
      tint: 0x8f98ad, gain: 0.4, roofTint: 0x2b3037, roofH: 1.0, pent: false,
      windows: [{ x: -2, y: 5.4, w: 1.1, h: 0.9, map: 'litB', glow: warmGlow(1.5) }],
    });
    groundQuad(B.soil, zb - 14, -54, -14, 14, -0.02, [0.16, 0.15, 0.15], 3, 2.0);
  }
  // distant skyline masses behind the rows (fill sky holes above low roofs)
  addSkylineMass(-1, -22, 10.5, 11, 8.0, 7, 0x55607a, 0.5);
  addSkylineMass(1, -8, 12.0, 12, 8.8, 7, 0x5a6680, 0.46);
  addSkylineMass(-1, 4, 12.5, 10, 7.0, 7, 0x55607a, 0.5);
  addSkylineMass(1, 18, 11.5, 11, 8.4, 7, 0x5a6680, 0.44);
  addSkylineMass(-1, 36, 11.0, 11, 7.6, 8, 0x55607a, 0.48);
  addSkylineMass(1, 42, 12.0, 10, 9.0, 8, 0x5a6680, 0.44);
  addSkylineMass(-1, -44, 11.5, 12, 7.4, 8, 0x55607a, 0.44);
  addSkylineMass(1, -52, 12.0, 11, 8.2, 8, 0x5a6680, 0.42);

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. Build merged meshes
  // ═══════════════════════════════════════════════════════════════════════════
  const stats = { vertices: 0, triangles: 0 };
  const meshSpecs = [
    ['stucco', MAT.stucco, { cast: true }],
    ['woodDark', MAT.woodDark, { cast: true }],
    ['woodGrey', MAT.woodGrey, { cast: true }],
    ['metal', MAT.metal, { cast: true }],
    ['concrete', MAT.concrete, { cast: true }],
    ['roofTile', MAT.roofTile, { cast: true }],
    ['woodFence', MAT.woodFence, { cast: true }],
    ['stoneMoss', MAT.stoneMoss, { cast: true }],
    ['soil', MAT.soil, { cast: false }],
    ['darkMetal', MAT.darkMetal, { cast: true }],
    ['glass', MAT.glass, { cast: false }],
    ['trim', MAT.trim, { cast: true }],
    ['water', MAT.water, { cast: false, receive: false }],
    ['foliage', MAT.foliage, { cast: true }],
    ['litA', MAT.litA, { cast: false, receive: false }],
    ['litB', MAT.litB, { cast: false, receive: false }],
    ['litC', MAT.litC, { cast: false, receive: false }],
    ['spill', MAT.spill, { cast: false, receive: false }],
    ['decal', MAT.decal, { cast: false }],
    ['decalMoss', MAT.decalMoss, { cast: false }],
  ];
  const batchInfo = {};
  for (const [key, mat, o] of meshSpecs) {
    const b = B[key];
    if (!b || b.vcount === 0) continue;
    const geo = b.build();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'world:' + key;
    mesh.castShadow = !!o.cast;
    mesh.receiveShadow = o.receive !== false;
    mesh.frustumCulled = false;
    group.add(mesh);
    stats.vertices += b.vcount;
    stats.triangles += b.i.length / 3;
    batchInfo[key] = { verts: b.vcount, tris: b.i.length / 3 };
    B[key] = null;
  }
  group.add(grateMesh);
  // 14 boxes (84 faces = 168 tris) per grate instance
  stats.triangles += gratePositions.length * 168;
  batchInfo.grates = { instances: gratePositions.length };

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. Road (wetroad) + cheap window fill lights
  // ═══════════════════════════════════════════════════════════════════════════
  const road = createWetRoad(scene, textures, { quality, wetness: options.wetness });
  const roadT0 = road; // alias

  const windowLights = [];
  if (options.windowLights !== false) {
    const picks = [];
    // strongest lit ground floors near the player's path
    for (const hi of houseInfos) {
      if (!hi.doorLit) continue;
      const score = -Math.abs(hi.dz - (hi.p.side > 0 ? 8 : 3)) + (hi.p.seed % 5) * 0.2;
      picks.push({ hi, score });
    }
    picks.sort((a, b) => b.score - a.score);
    const usedSides = new Set();
    for (const { hi } of picks) {
      const side = hi.p.side;
      if (usedSides.has(side)) continue;
      const z = hi.dz;
      const lat = side * 1.62;
      const p = pathPoint(z, lat, 1.35);
      const light = new THREE.PointLight(0xffa458, 4.2, 6.5, 2);
      light.position.set(p.x, p.y, p.z);
      light.castShadow = false;
      light.name = 'WindowFill';
      group.add(light);
      windowLights.push(light);
      usedSides.add(side);
      if (windowLights.length >= 2) break;
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. API
  // ═══════════════════════════════════════════════════════════════════════════
  const buildMs = Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0);

  function update(time, camera, dt) {
    road.update(time, camera);
  }
  function renderReflection(renderer, camera) {
    road.renderReflection(renderer, camera);
  }
  function setReflectionSize(w, h) {
    road.setSize(w, h);
  }
  function setQuality(q) {
    road.setQuality(q);
  }
  const info = {
    houses: HOUSE_PLOTS.length,
    gapCount: GARDEN_GAP_LIST.length,
    extraHouses: extraSpecs.length,
    buildMs,
    stats,
    batches: batchInfo,
    grates: gratePositions.length,
    road,
    windowLights,
    houseInfos,
  };

  return {
    group,
    update,
    renderReflection,
    setReflectionSize,
    setQuality,
    info,
    dispose() {
      road.dispose();
      group.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
      });
      scene.remove(group);
    },
  };
}

/** Tiny helper for axis-aligned boxes in an arbitrary frame (plain material batches). */
function addBoxMI(B, M, cx, cy, cz, sx, sy, sz, col) {
  boxAt(B, M, cx, cy, cz, sx, sy, sz, col, 1);
}
