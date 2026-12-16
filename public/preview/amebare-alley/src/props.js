// ─────────────────────────────────────────────────────────────────────────────
// 雨晴横丁 / AMEBARE ALLEY — street furniture, wires, lamps, plants, trees, car
// props.js (agent PROPS).  Only THREE core + layout.js + textures library API.
//
//   createProps(scene, textures, options = {}) ->
//     { group, update(time, camera, dt), lights, car, setQuality(q), info }
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import {
  POLES, POLE_LATERAL, LAMP_POSTS, LAMP_LIGHTS, GARDEN_GAP_LIST, HOUSE_PLOTS, CAR, SURNAMES,
  CURB_Y, FACADE_OFFSET, ROAD_HALF, SUN_DIR,
  pathPoint, pathAngle, mulberry32, clamp, lerp,
} from './layout.js';

// ═════════════════════════════════════════════════════════════════════════════
// 0. Small build-time helpers (batches, transforms, tubes)
// ═════════════════════════════════════════════════════════════════════════════
const WHITE = new THREE.Color(1, 1, 1);
const COL = (hex) => new THREE.Color(hex);
const _ni = new WeakMap();
function nonIndexed(g) {
  if (!g.index) return g;
  let r = _ni.get(g);
  if (!r) { r = g.toNonIndexed(); _ni.set(g, r); }
  return r;
}

/** Accumulates transformed geometry into flat arrays; build() -> one Mesh. */
class Batch {
  constructor(useColor = false) {
    this.pos = []; this.nor = []; this.uv = [];
    this.col = useColor ? [] : null;
    this.tris = 0;
  }
  _vc(c) {
    const col = this.col;
    col.push(c.r, c.g, c.b);
  }
  add(geom, matrix, color) {
    const g = nonIndexed(geom);
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    const e = matrix ? matrix.elements : null;
    let m3 = null;
    if (e) m3 = new THREE.Matrix3().getNormalMatrix(matrix).elements;
    const cnt = p.count;
    const c = this.col ? (color || WHITE) : null;
    const pos = this.pos, nor = this.nor, uvs = this.uv;
    for (let i = 0; i < cnt; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (e) {
        pos.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
        const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
        const tx = m3[0] * nx + m3[3] * ny + m3[6] * nz;
        const ty = m3[1] * nx + m3[4] * ny + m3[7] * nz;
        const tz = m3[2] * nx + m3[5] * ny + m3[8] * nz;
        const l = Math.hypot(tx, ty, tz) || 1;
        nor.push(tx / l, ty / l, tz / l);
      } else {
        pos.push(x, y, z);
        nor.push(n.getX(i), n.getY(i), n.getZ(i));
      }
      if (uv) uvs.push(uv.getX(i), uv.getY(i)); else uvs.push(0, 0);
      if (c) this._vc(c);
    }
    this.tris += cnt / 3;
  }
  build(material, opts = {}) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    if (this.col) geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.computeBoundingSphere();
    geo.computeBoundingBox();
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = !!opts.castShadow;
    mesh.receiveShadow = opts.receiveShadow !== false;
    mesh.matrixAutoUpdate = false;
    mesh.name = opts.name || 'prop';
    if (opts.renderOrder !== undefined) mesh.renderOrder = opts.renderOrder;
    return mesh;
  }
}

function M(px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Matrix4();
  m.compose(
    new THREE.Vector3(px, py, pz),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')),
    new THREE.Vector3(sx, sy, sz),
  );
  return m;
}
const mul = (a, b) => new THREE.Matrix4().multiplyMatrices(a, b);
const mul3 = (a, b, c) => new THREE.Matrix4().multiplyMatrices(mul(a, b), c);

/** Path-aligned frame: local +x = alley-right (lateral+), local +z = forward along alley. */
function frame(z, lateral = 0, y = 0, extraYaw = 0) {
  const a = pathAngle(z) + extraYaw;
  const p = pathPoint(z, lateral, y);
  const m = new THREE.Matrix4().makeRotationY(a);
  m.setPosition(p.x, p.y, p.z);
  return m;
}
/** Facade-mounted frame: local +z points toward the road centre. */
function facadeFrame(z, worldLateral, y, side) {
  return frame(z, worldLateral, y, -side * Math.PI / 2);
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Shared unit geometries
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  sph: new THREE.SphereGeometry(1, 7, 5),      // 56 tris — foliage blob
  sphHi: new THREE.SphereGeometry(1, 12, 8),
  ico: new THREE.SphereGeometry(1, 5, 4),
  circle: new THREE.CircleGeometry(1, 18),
  circle12: new THREE.CircleGeometry(1, 12),
};
const _cylCache = new Map();
function cylGeo(rT, rB, h, seg = 10, open = false) {
  const k = `${rT.toFixed(3)}|${rB.toFixed(3)}|${h.toFixed(3)}|${seg}|${open ? 1 : 0}`;
  let g = _cylCache.get(k);
  if (!g) { g = new THREE.CylinderGeometry(rT, rB, h, seg, 1, open); _cylCache.set(k, g); }
  return g;
}

/** Sample a Catmull-Rom curve through pts at n+1 evenly spaced points. */
function sampleSpline(pts, n) {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const out = [];
  for (let i = 0; i <= n; i++) out.push(curve.getPointAt(i / n));
  return out;
}
/** Quadratic bezier samples. */
function sampleBezier(p0, p1, p2, n) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    out.push(V(
      u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
      u * u * p0.z + 2 * u * t * p1.z + t * t * p2.z,
    ));
  }
  return out;
}

/**
 * Sweep a circular tube through sample points directly into a Batch.
 * uv.v runs 0..vRepeat along the tube, uv.u 0..1 around.
 */
function addTube(batch, pts, r0, r1, radial = 6, color = null, vRepeat = 1) {
  const n = pts.length;
  if (n < 2) return;
  const T = new Array(n);
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    T[i] = V(b.x - a.x, b.y - a.y, b.z - a.z).normalize();
  }
  const t0 = T[0];
  const ref = Math.abs(t0.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0);
  const nrm = V().crossVectors(t0, ref).normalize();
  const pos = batch.pos, nor = batch.nor, uvs = batch.uv;
  const col = batch.col ? (color || WHITE) : null;
  const rings = [];
  for (let i = 0; i < n; i++) {
    const t = T[i];
    if (i > 0) {
      nrm.addScaledVector(t, -nrm.dot(t));
      if (nrm.lengthSq() < 1e-7) nrm.crossVectors(t, ref);
      nrm.normalize();
    }
    const bn = V().crossVectors(t, nrm);
    const u = n === 1 ? 0 : i / (n - 1);
    const r = r0 + (r1 - r0) * u;
    const ring = new Array(radial);
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const nx = nrm.x * ca + bn.x * sa, ny = nrm.y * ca + bn.y * sa, nz = nrm.z * ca + bn.z * sa;
      ring[j] = {
        x: pts[i].x + nx * r, y: pts[i].y + ny * r, z: pts[i].z + nz * r,
        nx, ny, nz,
      };
    }
    rings.push(ring);
  }
  const put = (v, u, w, c) => {
    pos.push(v.x, v.y, v.z); nor.push(v.nx, v.ny, v.nz); uvs.push(u, w);
    if (c) batch.col.push(c.r, c.g, c.b);
  };
  for (let i = 0; i < n - 1; i++) {
    const ra = rings[i], rb = rings[i + 1];
    const v0 = (i / (n - 1)) * vRepeat, v1 = ((i + 1) / (n - 1)) * vRepeat;
    for (let j = 0; j < radial; j++) {
      const j1 = (j + 1) % radial;
      const u0 = j / radial, u1 = (j + 1) / radial;
      const A = ra[j], Bv = ra[j1], C = rb[j], D = rb[j1];
      put(A, u0, v0, col); put(Bv, u1, v0, col); put(C, u0, v1, col);
      put(Bv, u1, v0, col); put(D, u1, v1, col); put(C, u0, v1, col);
    }
  }
  batch.tris += (n - 1) * radial * 2;
}

/** Like addTube but the sample points are in a local space transformed by matrix Mx. */
function addTubeX(batch, pts, r0, r1, radial, Mx, color = null, vRepeat = 1) {
  addTube(batch, pts.map((p) => p.clone().applyMatrix4(Mx)), r0, r1, radial, color, vRepeat);
}

/** Textured quad in local XY plane (facing +z), centred at origin of matrix m. */
function addQuadUV(batch, m, w, h, u0, v0, u1, v1, color) {
  const e = m.elements;
  const hw = w / 2, hh = h / 2;
  const c = batch.col ? (color || WHITE) : null;
  const corners = [
    [-hw, -hh, u0, v0], [hw, -hh, u1, v0], [hw, hh, u1, v1],
    [-hw, -hh, u0, v0], [hw, hh, u1, v1], [-hw, hh, u0, v1],
  ];
  // normal = normalized column 2 of matrix
  const nx = e[8], ny = e[9], nz = e[10];
  const nl = Math.hypot(nx, ny, nz) || 1;
  for (const q of corners) {
    const x = q[0], y = q[1];
    batch.pos.push(e[0] * x + e[4] * y + e[12], e[1] * x + e[5] * y + e[13], e[2] * x + e[6] * y + e[14]);
    batch.nor.push(nx / nl, ny / nl, nz / nl);
    batch.uv.push(q[2], q[3]);
    if (c) batch.col.push(c.r, c.g, c.b);
  }
  batch.tris += 2;
}

/** Triangle fan from 3D points with a flat face normal (winding-agnostic — for DoubleSide materials). */
function addFan(batch, pts, color) {
  const a = pts[0], b = pts[1], c = pts[2];
  const n = V().crossVectors(V(b.x - a.x, b.y - a.y, b.z - a.z), V(c.x - a.x, c.y - a.y, c.z - a.z)).normalize();
  const col = batch.col ? (color || WHITE) : null;
  for (let i = 1; i < pts.length - 1; i++) {
    for (const p of [pts[0], pts[i], pts[i + 1]]) {
      batch.pos.push(p.x, p.y, p.z);
      batch.nor.push(n.x, n.y, n.z);
      batch.uv.push(0.5, 0.5);
      if (col) batch.col.push(col.r, col.g, col.b);
    }
    batch.tris++;
  }
}

/** Jitter a sphere geometry's vertices deterministically for lumpy foliage blobs. */
function jitterSphere(geo, amount, seed) {
  const g = geo.clone();
  const p = g.attributes.position;
  const rng = mulberry32(seed);
  const map = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    let s = map.get(k);
    if (s === undefined) { s = 1 + (rng() - 0.5) * 2 * amount; map.set(k, s); }
    p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s);
  }
  g.computeVertexNormals();
  return g;
}

const FONT_MINCHO = '"Hiragino Mincho ProN", "Yu Mincho", "Hiragino Sans", "Yu Gothic", "Noto Serif CJK JP", "Songti SC", serif';
const FONT_SANS = '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans CJK JP", "PingFang SC", sans-serif';

// ═════════════════════════════════════════════════════════════════════════════
// 1. createProps
// ═════════════════════════════════════════════════════════════════════════════
export function createProps(scene, textures, options = {}) {
  const tBuild0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const qualityOpt = options.quality || 'high';

  const group = new THREE.Group();
  group.name = 'props';
  const fineGroup = new THREE.Group();     // tiny details hidden at low quality
  fineGroup.name = 'props-fine';
  const carGroup = new THREE.Group();
  carGroup.name = 'props-car';
  group.add(fineGroup);
  group.add(carGroup);

  // Batch dictionaries
  const B = {};   // world (group)
  const F = {};   // fineGroup
  const CB = {};  // carGroup
  const gb = (dict, name, vc = false) => (dict[name] || (dict[name] = new Batch(vc)));

  const stats = {
    poles: 0, wires: 0, lamps: 0, pointLights: 0, spotLights: 0,
    acUnits: 0, nameplates: 0, mailboxes: 0, addressPlates: 0,
    pots: 0, plants: 0, trees: 0, halos: 0,
  };
  const lights = [];
  const lampLights = [];
  const spotLights = [];
  const lampHalos = [];
  const headHalos = [];
  const coneMeshes = [];
  const gatePostBlocks = [];   // { side, z0, z1 } kept clear of potted plants
  const groundBlocks = [];     // { side, z0, z1 } AC units etc.

  const rng = mulberry32(0xA1BE7);

  // ---------------------------------------------------------------- materials
  const hazardTex = textures.canvasTexture(256, 320, drawHazardWrap);
  const polePlateTex = textures.canvasTexture(192, 72, drawPolePlate, { wrap: false });
  const nameAtlas = textures.canvasTexture(384, 1792, drawNameAtlas, { wrap: false, anisotropy: 8 });
  const addrAtlas = textures.canvasTexture(1152, 320, drawAddressAtlas, { wrap: false, anisotropy: 8 });
  const acTex = textures.canvasTexture(384, 288, drawACGrille, { wrap: false });
  const vendTex = textures.canvasTexture(384, 720, drawVendingFront, { wrap: false, anisotropy: 8 });
  const carPlateTex = textures.canvasTexture(256, 128, drawCarPlate, { wrap: false, anisotropy: 8 });
  const haloTex = textures.canvasTexture(128, 128, drawHalo, { wrap: false });
  const leafTex = textures.canvasTexture(256, 256, drawLeafSprig, { wrap: false });
  const pineTex = textures.canvasTexture(256, 256, drawPineSprig, { wrap: false });

  const mats = {
    concrete: textures.standard('concrete', { color: 0xa6a094, repeat: [2, 4], roughness: 0.97 }),
    cement: textures.standard('concrete', { color: 0x8d8a82, repeat: [1, 1], roughness: 0.98 }),
    wood: textures.standard('woodDark', { color: 0x8f6c52, repeat: [1, 1], roughness: 0.84 }),
    bark: textures.standard('bark', { color: 0x7d6a59, repeat: [1, 3], roughness: 0.94 }),
    terracotta: textures.standard('stucco', { color: 0xb0603c, repeat: [1, 1], roughness: 0.9 }),
    metalDark: new THREE.MeshStandardMaterial({ color: 0x2a2d32, roughness: 0.5, metalness: 0.72 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x7f868c, roughness: 0.42, metalness: 0.82 }),
    porcelain: new THREE.MeshStandardMaterial({ color: 0xe0dacc, roughness: 0.2, metalness: 0.0 }),
    transformer: new THREE.MeshStandardMaterial({ color: 0x899196, roughness: 0.48, metalness: 0.5 }),
    wire: new THREE.MeshStandardMaterial({ color: 0x0d0e11, roughness: 0.42, metalness: 0.35 }),
    hazard: new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.58, metalness: 0.05 }),
    polePlate: new THREE.MeshStandardMaterial({ map: polePlateTex, roughness: 0.5, metalness: 0.1 }),
    enamel: new THREE.MeshStandardMaterial({ color: 0x21403a, roughness: 0.3, metalness: 0.3, side: THREE.DoubleSide }),
    bulb: new THREE.MeshBasicMaterial({ color: new THREE.Color(3.1, 1.72, 0.8) }),
    lampInner: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.74, 0.4, 0.18), side: THREE.DoubleSide }),
    acBody: new THREE.MeshStandardMaterial({ color: 0x8e8b81, roughness: 0.68, metalness: 0.05, envMapIntensity: 0.55 }),
    acGrille: new THREE.MeshStandardMaterial({ map: acTex, roughness: 0.68, metalness: 0.05, envMapIntensity: 0.55 }),
    pipe: new THREE.MeshStandardMaterial({ color: 0xa39d8d, roughness: 0.7, metalness: 0.0 }),
    plastic: new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.55, metalness: 0.1 }),
    blueGlaze: new THREE.MeshStandardMaterial({ color: 0x1c4a78, roughness: 0.16, metalness: 0.08, envMapIntensity: 1.5 }),
    blackPot: new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.55, metalness: 0.05 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x20170f, roughness: 1.0, metalness: 0.0 }),
    nameAtlas: new THREE.MeshStandardMaterial({ map: nameAtlas, roughness: 0.55, metalness: 0.05 }),
    addrAtlas: new THREE.MeshStandardMaterial({ map: addrAtlas, roughness: 0.32, metalness: 0.25, envMapIntensity: 1.1 }),
    mailRed: new THREE.MeshStandardMaterial({ color: 0x8f2a21, roughness: 0.42, metalness: 0.35, envMapIntensity: 1.1 }),
    mailSteel: new THREE.MeshStandardMaterial({ color: 0x8b9296, roughness: 0.38, metalness: 0.8 }),
    leaves: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.0, side: THREE.DoubleSide, envMapIntensity: 0.7 }),
    flowers: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.0, side: THREE.DoubleSide, envMapIntensity: 0.7 }),
    broadCanopy: new THREE.MeshStandardMaterial({
      map: leafTex, alphaTest: 0.34, vertexColors: true, roughness: 0.9, metalness: 0.0,
      side: THREE.DoubleSide, envMapIntensity: 0.28,
    }),
    pineCanopy: new THREE.MeshStandardMaterial({
      map: pineTex, alphaTest: 0.26, vertexColors: true, roughness: 0.9, metalness: 0.0,
      side: THREE.DoubleSide, envMapIntensity: 0.28,
    }),
    carBody: new THREE.MeshStandardMaterial({ color: 0xc3c7b6, roughness: 0.26, metalness: 0.38, envMapIntensity: 1.3 }),
    carGlass: new THREE.MeshStandardMaterial({ color: 0x0a0f15, roughness: 0.06, metalness: 0.6, envMapIntensity: 1.6, side: THREE.DoubleSide }),
    carBlack: new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.62, metalness: 0.15 }),
    carChrome: new THREE.MeshStandardMaterial({ color: 0xc8cdd0, roughness: 0.14, metalness: 0.95, envMapIntensity: 1.5 }),
    carHub: new THREE.MeshStandardMaterial({ color: 0xaeb4b8, roughness: 0.3, metalness: 0.85, envMapIntensity: 1.3 }),
    carLamp: new THREE.MeshBasicMaterial({ color: new THREE.Color(30, 21, 11) }),
    carTail: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 0.13, 0.06) }),
    carAmber: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 0.62, 0.08) }),
    carPlate: new THREE.MeshStandardMaterial({ map: carPlateTex, roughness: 0.45, metalness: 0.1, emissive: 0xffffff, emissiveMap: carPlateTex, emissiveIntensity: 0.18 }),
    vendBody: new THREE.MeshStandardMaterial({ color: 0x9c1c18, roughness: 0.34, metalness: 0.3, envMapIntensity: 1.1 }),
    vendWhite: new THREE.MeshStandardMaterial({ color: 0xe2ded2, roughness: 0.4, metalness: 0.1 }),
    // Internally lit lightbox: pure emissive (no diffuse/specular response) so the alley lamps can't wash the display out.
    vendFront: new THREE.MeshStandardMaterial({ color: 0x000000, emissiveMap: vendTex, emissive: new THREE.Color(1.0, 1.0, 1.0), emissiveIntensity: 0.9, roughness: 1.0, metalness: 0.0, envMapIntensity: 0.0 }),
    mirrorOrange: new THREE.MeshStandardMaterial({ color: 0xd95f1a, roughness: 0.42, metalness: 0.25 }),
    mirrorGlass: new THREE.MeshStandardMaterial({ color: 0xd0dae0, roughness: 0.045, metalness: 1.0, envMapIntensity: 1.9 }),
    bikeFrame: new THREE.MeshStandardMaterial({ color: 0x2c5b60, roughness: 0.38, metalness: 0.5, envMapIntensity: 1.1 }),
    bikeTire: new THREE.MeshStandardMaterial({ color: 0x131416, roughness: 0.85, metalness: 0.0 }),
    saddle: new THREE.MeshStandardMaterial({ color: 0x241a14, roughness: 0.6, metalness: 0.05 }),
  };

  // Halo sprite materials (shared per group)
  const lampHaloMat = new THREE.SpriteMaterial({
    map: haloTex, color: new THREE.Color(1.2, 0.66, 0.31), blending: THREE.AdditiveBlending,
    transparent: true, depthWrite: false, opacity: 0.5,
  });
  const headHaloMat = new THREE.SpriteMaterial({
    map: haloTex, color: new THREE.Color(2.5, 1.9, 1.2), blending: THREE.AdditiveBlending,
    transparent: true, depthWrite: false, opacity: 0.8,
  });
  const vendGlowMat = new THREE.MeshBasicMaterial({
    map: haloTex, color: new THREE.Color(0.46, 0.58, 0.8), blending: THREE.AdditiveBlending,
    transparent: true, depthWrite: false, opacity: 0.2,
  });
  const carGlowMat = new THREE.MeshBasicMaterial({
    map: haloTex, color: new THREE.Color(1.25, 0.95, 0.62), blending: THREE.AdditiveBlending,
    transparent: true, depthWrite: false, opacity: 0.3,
  });
  const coneMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(1.0, 0.84, 0.62) },
      uOpacity: { value: 0.05 },
    },
    vertexShader: `
      varying float vT; varying vec3 vN; varying vec3 vV;
      void main() {
        vT = uv.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uOpacity;
      varying float vT; varying vec3 vN; varying vec3 vV;
      void main() {
        float ndv = abs(dot(normalize(vN), normalize(vV)));
        float body = pow(1.0 - ndv, 2.0);
        float fade = pow(clamp(1.0 - vT, 0.0, 1.0), 2.4) * smoothstep(0.0, 0.05, vT);
        gl_FragColor = vec4(uColor * uOpacity * body * fade, 1.0);
      }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });

  // ────────────────────────────────────────────────────────────── 1. POLES
  const poleYaw = (p) => pathAngle(p.z);
  const poleData = POLES.map((p, i) => {
    const side = p.side, z = p.z;
    const lateral = side * POLE_LATERAL;
    const topY = CURB_Y + p.height;
    const nArms = p.crossArms >= 2 ? 2 : 1;
    const armY = nArms === 2 ? [topY - 0.36, topY - 0.98] : [topY - 0.40];
    const slots0 = nArms === 2 ? [-0.82, 0, 0.82] : [-0.62, 0, 0.62];
    const slots1 = [-0.58, 0, 0.58];
    const armLen0 = nArms === 2 ? 2.05 : 1.75;
    const armLen1 = 1.55;
    return { def: p, i, side, z, lateral, height: p.height, topY, nArms, armY, slots0, slots1, armLen0, armLen1 };
  });

  function buildPoles() {
    const bC = gb(B, 'poleConcrete');
    const bM = gb(B, 'poleMetal');
    const bS = gb(B, 'poleSteel');
    const bP = gb(B, 'polePorcelain');
    const bT = gb(B, 'poleTransformer');
    const bH = gb(B, 'poleHazard');
    const bPla = gb(B, 'polePlate');
    const bWire = gb(B, 'wires');

    const insGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0.030, 0.0), new THREE.Vector2(0.050, 0.012), new THREE.Vector2(0.050, 0.026),
      new THREE.Vector2(0.028, 0.040), new THREE.Vector2(0.054, 0.056), new THREE.Vector2(0.054, 0.072),
      new THREE.Vector2(0.028, 0.088), new THREE.Vector2(0.022, 0.100), new THREE.Vector2(0.024, 0.116),
      new THREE.Vector2(0.0, 0.122),
    ], 8);

    for (const pd of poleData) {
      const { side, z, lateral, height: h, topY } = pd;
      const Fp = frame(z, lateral, CURB_Y);
      const rAt = (yy) => 0.165 - (0.165 - 0.105) * (yy / h);   // yy above pole base

      // Tapered shaft + base collar + cap + top rod
      bC.add(cylGeo(0.105, 0.165, h, 12), mul(Fp, M(0, h / 2, 0)));
      bC.add(cylGeo(0.19, 0.225, 0.20, 14), mul(Fp, M(0, 0.04, 0)));
      bC.add(cylGeo(0.085, 0.11, 0.07, 12), mul(Fp, M(0, h + 0.035, 0)));
      bM.add(cylGeo(0.012, 0.018, 0.34, 6), mul(Fp, M(0, h + 0.2, 0)));
      bP.add(GEO.ico, mul(Fp, M(0, h + 0.38, 0, 0, 0, 0, 0.03, 0.035, 0.03)), COL(0x8a8f93));

      // Hazard wrap (follows taper)
      const wrapB = 0.26, wrapT = 1.82;
      bH.add(
        cylGeo(rAt(wrapT) + 0.011, rAt(wrapB) + 0.011, wrapT - wrapB, 16, true),
        mul(Fp, M(0, (wrapT + wrapB) / 2, 0)),
      );

      // Crossarms + braces + insulators
      for (let a = 0; a < pd.nArms; a++) {
        const yL = pd.armY[a] - CURB_Y;
        const len = a === 0 ? pd.armLen0 : pd.armLen1;
        bM.add(GEO.box, mul(Fp, M(0, yL, 0, 0, 0, 0, len, 0.085, 0.085)));
        // braces
        for (const sgn of [-1, 1]) {
          const ax = sgn * len * 0.31;
          const dx = Math.abs(ax) - rAt(yL - 0.42);
          const dy = 0.42;
          const L = Math.hypot(dx, dy);
          bM.add(GEO.box, mul(Fp, M(sgn * (Math.abs(ax) + rAt(yL - 0.42)) / 2, yL - dy / 2, 0, 0, 0, -sgn * Math.atan2(dx, dy), 0.035, L, 0.035)));
        }
        // clamp band
        bS.add(cylGeo(rAt(yL) + 0.016, rAt(yL) + 0.016, 0.075, 12, true), mul(Fp, M(0, yL, 0)));
        // insulators
        const slots = a === 0 ? pd.slots0 : pd.slots1;
        for (const off of slots) {
          bS.add(cylGeo(0.014, 0.014, 0.07, 6), mul(Fp, M(off, yL + 0.07, 0)));
          bP.add(insGeo, mul(Fp, M(off, yL + 0.045, 0)));
        }
      }

      // Step bolts alternating sides
      let alt = 1;
      for (let yy = 2.25; yy < h - 1.35; yy += 0.44) {
        const r = rAt(yy) + 0.085;
        bM.add(cylGeo(0.011, 0.011, 0.19, 5), mul(Fp, M(alt * r, yy, 0, 0, 0, Math.PI / 2)));
        bM.add(GEO.ico, mul(Fp, M(alt * (r + 0.09), yy, 0, 0, 0, 0, 0.02, 0.02, 0.02)));
        alt = -alt;
      }

      // Junction boxes + conduit risers on road-facing side
      const bx = -side * 0.185;
      const boxY = 2.72 + ((pd.i * 37) % 5) * 0.05;
      bS.add(GEO.box, mul(Fp, M(bx, boxY, 0.0, 0, 0, 0, 0.19, 0.34, 0.26)));
      bS.add(GEO.box, mul(Fp, M(bx - side * 0.02, boxY + 0.44, 0.03, 0, 0, 0, 0.14, 0.2, 0.2)));
      bM.add(GEO.box, mul(Fp, M(bx - side * 0.10, boxY, 0, 0, 0, 0, 0.012, 0.3, 0.22)), COL(0x3a3d42));
      // risers
      const topRiser = pd.armY[pd.nArms - 1] - CURB_Y - 0.08;
      for (const zoff of [-0.055, 0.055]) {
        const pts = [];
        for (let k = 0; k <= 4; k++) {
          const yy = lerp(boxY + 0.2, topRiser, k / 4);
          pts.push(V(-side * (rAt(yy) + 0.03) - 0.0, yy, zoff));
        }
        addTubeX(bS, pts, 0.021, 0.021, 6, Fp);
      }
      // straps
      bM.add(cylGeo(rAt(boxY) + 0.02, rAt(boxY) + 0.02, 0.035, 12, true), mul(Fp, M(0, boxY - 0.12, 0)));
      bM.add(cylGeo(rAt(boxY) + 0.02, rAt(boxY) + 0.02, 0.035, 12, true), mul(Fp, M(0, boxY + 0.12, 0)));

      // Pole number plate
      const py = 1.98;
      bS.add(GEO.box, mul(frame(z, lateral - side * (rAt(py) + 0.028), CURB_Y + py, -side * Math.PI / 2), M(0, 0, 0, 0, 0, 0, 0.2, 0.075, 0.014)));
      addQuadUV(
        bPla,
        mul(frame(z, lateral - side * (rAt(py) + 0.045), CURB_Y + py, -side * Math.PI / 2), M(0, 0, 0)),
        0.195, 0.071, 0, 0, 1, 1, COL(0xffffff),
      );

      // Transformer
      if (pd.def.transformer) {
        const yC = topY - 1.98;                  // can centre
        const tx = -side * 0.44;                 // offset toward road side
        const Ftr = mul(Fp, M(tx, yC, 0));
        bT.add(cylGeo(0.285, 0.285, 0.94, 16), mul(Ftr, M(0, 0, 0)));
        bT.add(cylGeo(0.305, 0.305, 0.06, 16), mul(Ftr, M(0, 0.48, 0)));
        bT.add(cylGeo(0.1, 0.265, 0.1, 12), mul(Ftr, M(0, 0.56, 0)));
        bT.add(cylGeo(0.29, 0.29, 0.055, 16), mul(Ftr, M(0, -0.485, 0)));
        // cooling fins
        const finGeo = new THREE.BoxGeometry(0.085, 0.68, 0.024);
        for (let k = 0; k < 16; k++) {
          const ang = (k / 16) * Math.PI * 2 + 0.13;
          bT.add(finGeo, mul(Ftr, M(Math.cos(ang) * 0.315, 0, Math.sin(ang) * 0.315, 0, -ang, 0)));
        }
        // bushings on top
        for (const [bx2, bz2] of [[-0.12, 0.14], [0.1, 0.14], [-0.02, -0.14]]) {
          bP.add(insGeo, mul(Ftr, M(bx2, 0.605, bz2, 0, 0, 0, 1.2, 1.2, 1.2)));
        }
        // mounting brackets + straps
        for (const yy of [yC - 0.30, yC + 0.30]) {
          const yyL = yy - CURB_Y;
          bM.add(GEO.box, mul(Fp, M(-side * 0.23, yyL, 0, 0, 0, 0, 0.5, 0.075, 0.1)));
          bM.add(cylGeo(rAt(yyL) + 0.02, rAt(yyL) + 0.02, 0.055, 12, true), mul(Fp, M(0, yyL, 0)));
        }
        // HV leads from bushings to pole
        for (const [bx2, bz2] of [[-0.1, 0.12], [0.08, 0.12]]) {
          const wp = (x, y, zz) => V(tx + x, yC + y, zz);
          addTubeX(bWire, sampleSpline([wp(bx2, 0.76, bz2), wp(bx2 + 0.05, 0.86, bz2 * 1.1), wp(-side * 0.1, 1.02, 0.1), wp(-side * 0.12, 1.16, 0.04)], 6), 0.012, 0.012, 5, Fp);
        }
      }
      stats.poles++;
    }
    return insGeo;
  }

  // ────────────────────────────────────────────────────────────── 2. WIRES
  function insWorld(pd, arm, off) {
    const p = pathPoint(pd.z, pd.lateral + off, CURB_Y + pd.armY[arm] + 0.16);
    return V(p.x, p.y, p.z);
  }
  function commPoint(pd, dy, dl = 0) {
    const p = pathPoint(pd.z, pd.lateral - pd.side * (0.14 + dl), pd.topY - dy);
    return V(p.x, p.y, p.z);
  }
  function houseAt(side, z) {
    for (const h of HOUSE_PLOTS) if (h.side === side && z >= h.z0 + 0.05 && z <= h.z1 - 0.05) return h;
    return null;
  }
  function addWire(bW, p0, p1, sag, radius, segs = 14, radial = 6, asym = 0.18) {
    const pts = new Array(segs + 1);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const k = 4 * t * (1 - t) * (1 + asym * (0.5 - t));
      pts[i] = V(lerp(p0.x, p1.x, t), lerp(p0.y, p1.y, t) - sag * k, lerp(p0.z, p1.z, t));
    }
    addTube(bW, pts, radius, radius, radial, null, 1);
    stats.wires++;
  }

  function buildWires() {
    const bW = gb(B, 'wires');
    // virtual poles extending the line beyond the player's range
    const virt = (z, side, height) => {
      const topY = CURB_Y + height;
      return { z, side, lateral: side * POLE_LATERAL, height, topY, nArms: 2, armY: [topY - 0.36, topY - 0.98], slots0: [-0.82, 0, 0.82], slots1: [-0.58, 0, 0.58] };
    };
    const chain = [virt(-36.6, -1, 8.6), ...poleData, virt(46.8, 1, 8.35)];

    // 2a. sequential spans: HV phases, neutral, comm bundles
    for (let i = 0; i < chain.length - 1; i++) {
      const a = chain[i], b = chain[i + 1];
      const span = Math.hypot(pathPoint(b.z, b.lateral, 0).x - pathPoint(a.z, a.lateral, 0).x, b.z - a.z);
      const sK = clamp(span / 12.5, 0.7, 2.2);
      const r = mulberry32(9100 + i * 131);

      // 3 HV wires on arm 0 insulators
      for (let k = 0; k < 3; k++) {
        const p0 = insWorld(a, 0, a.slots0[k]);
        const p1 = insWorld(b, 0, b.slots0[k]);
        addWire(bW, p0, p1, (0.78 + r() * 0.42) * sK, 0.0175, 16, 6);
      }
      // neutral on arm 1 centre
      if (a.armY[1] !== undefined && b.armY[1] !== undefined) {
        addWire(bW, insWorld(a, 1, 0), insWorld(b, 1, 0), (1.12 + r() * 0.35) * sK, 0.0145, 14, 6);
        addWire(bW, insWorld(a, 1, a.slots1[0]), insWorld(b, 1, b.slots1[2]), (1.3 + r() * 0.4) * sK, 0.0125, 14, 5);
        addWire(bW, insWorld(a, 1, a.slots1[2]), insWorld(b, 1, b.slots1[0]), (1.42 + r() * 0.4) * sK, 0.0125, 14, 5);
      }
      // thick sagging comm bundles
      const bundles = [
        [1.95, 0.020, 1.45 + r() * 0.4],
        [2.28, 0.021, 1.65 + r() * 0.45],
        [2.62, 0.013, 1.2 + r() * 0.5],
        [2.05, 0.011, 2.0 + r() * 0.5, 0.09],
      ];
      for (const [dy, rad, sag, dl] of bundles) {
        addWire(bW, commPoint(a, dy, dl || 0), commPoint(b, dy, dl || 0), sag * sK, rad, 16, rad > 0.015 ? 6 : 5, 0.22);
      }
    }

    // 2b. skip-one long spans (depth)
    const real = poleData;
    for (let i = 0; i < real.length - 2; i++) {
      const a = real[i], b = real[i + 2];
      if (a.armY[1] === undefined || b.armY[1] === undefined) continue;
      const r = mulberry32(5200 + i * 17);
      const span = Math.abs(b.z - a.z);
      const sK = span / 22;
      addWire(bW, insWorld(a, 1, a.slots1[0]), insWorld(b, 1, b.slots1[2]), (1.9 + r() * 0.5) * sK, 0.0125, 20, 5);
      addWire(bW, insWorld(a, 1, a.slots1[2]), insWorld(b, 1, b.slots1[0]), (2.2 + r() * 0.5) * sK, 0.0125, 20, 5);
      addWire(bW, commPoint(a, 1.95, 0.05), commPoint(b, 1.95, 0.05), (2.3 + r() * 0.5) * sK, 0.017, 20, 6);
    }

    // 2c. diagonal crossing wires near every pole (across the alley)
    for (const pd of real) {
      const r = mulberry32(3300 + pd.i * 53);
      const slots = pd.slots1;
      const tries = [3.3, -3.6, 4.6, -4.9, 5.6];
      let made = 0;
      for (let k = 0; k < tries.length && made < 2; k++) {
        const dz = tries[k] + (r() - 0.5) * 0.5;
        const tz = pd.z + dz;
        const h = houseAt(-pd.side, tz);
        if (!h) continue;
        const facL = FACADE_OFFSET + h.setback;
        const off = slots[made === 0 ? (dz > 0 ? 2 : 0) : (dz > 0 ? 0 : 2)];
        const p0 = insWorld(pd, pd.nArms === 2 ? 1 : 0, off);
        const ep = pathPoint(tz, -pd.side * (facL - 0.03), h.groundH + 0.95 + r() * 1.1);
        const dist = p0.distanceTo(V(ep.x, ep.y, ep.z));
        addWire(bW, p0, V(ep.x, ep.y, ep.z), dist * (0.035 + r() * 0.02), 0.013, 12, 5, 0.25);
        made++;
      }
    }

    // 2d. service drops from poles to house facades
    for (const pd of real) {
      const r = mulberry32(7700 + pd.i * 91);
      for (const side of [-1, 1]) {
        const cands = HOUSE_PLOTS
          .filter((h) => h.side === side && Math.abs(h.zc - pd.z) < 9.2)
          .sort((a, b) => Math.abs(a.zc - pd.z) - Math.abs(b.zc - pd.z));
        const picked = [];
        for (const h of cands) {
          if (picked.length >= 2) break;
          if (picked.length === 1 && Math.abs(picked[0].zc - h.zc) < 1.8) continue;
          picked.push(h);
        }
        for (const h of picked) {
          const facL = FACADE_OFFSET + h.setback;
          const doorZc = lerp(h.z0, h.z1, clamp(h.doorT, 0.2, 0.8));
          let ez = lerp(h.z0 + 0.35, h.z1 - 0.35, 0.15 + r() * 0.7);
          if (Math.abs(ez - doorZc) < 0.4) ez = clamp(doorZc + (ez >= doorZc ? 0.6 : -0.6), h.z0 + 0.35, h.z1 - 0.35);
          const ey = h.groundH + 0.72 + r() * 0.95;
          const ep = pathPoint(ez, side * (facL - 0.03), ey);
          const p0 = commPoint(pd, 1.55 + r() * 0.5, -0.04);
          const dist = Math.hypot(ep.x - p0.x, ey - p0.y, ep.z - p0.z);
          addWire(bW, p0, V(ep.x, ey, ep.z), 0.12 + dist * (0.03 + r() * 0.022), 0.013 + r() * 0.0035, 12, 5, 0.28);
        }
      }
      // one extra cross-alley drop
      const opposite = -pd.side;
      const zTry = pd.z + (pd.i % 2 ? 2.4 : -2.6);
      const h = houseAt(opposite, zTry);
      if (h) {
        const facL = FACADE_OFFSET + h.setback;
        const ez = clamp(zTry, h.z0 + 0.4, h.z1 - 0.4);
        const ey = h.groundH + 1.55 + r() * 0.7;
        const ep = pathPoint(ez, opposite * (facL - 0.03), ey);
        const p0 = commPoint(pd, 1.05 + r() * 0.3, -0.02);
        const dist = Math.hypot(ep.x - p0.x, ey - p0.y, ep.z - p0.z);
        addWire(bW, p0, V(ep.x, ey, ep.z), 0.15 + dist * 0.032, 0.0145, 14, 5, 0.2);
      }
    }
  }

  // ────────────────────────────────────────────────────────────── 3. LAMPS
  const lampHeadList = [];
  function buildLampHead(headM, fixture) {
    const bE = gb(B, 'lampEnamel');
    const bM = gb(B, 'poleMetal');
    const bG = gb(B, 'lampGlow');
    const bB = gb(B, 'lampBulb');
    if (!buildLampHead._geo) {
      buildLampHead._geo = {
        shade: new THREE.LatheGeometry([
          new THREE.Vector2(0.062, 0.155), new THREE.Vector2(0.105, 0.128), new THREE.Vector2(0.165, 0.082),
          new THREE.Vector2(0.202, 0.038), new THREE.Vector2(0.214, 0.0),
        ], 16),
        rim: new THREE.TorusGeometry(0.213, 0.012, 5, 18),
        cap: cylGeo(0.072, 0.088, 0.055, 12),
        finial: cylGeo(0.012, 0.045, 0.05, 8),
      };
    }
    const G2 = buildLampHead._geo;
    bE.add(G2.shade, headM);
    bE.add(G2.cap, mul(headM, M(0, 0.185, 0)));
    bE.add(G2.finial, mul(headM, M(0, 0.235, 0)));
    bE.add(GEO.ico, mul(headM, M(0, 0.265, 0, 0, 0, 0, 0.022, 0.024, 0.022)));
    bE.add(G2.rim, mul(headM, M(0, 0.004, 0, Math.PI / 2, 0, 0)));
    bM.add(cylGeo(0.019, 0.019, 0.2, 6), mul(headM, M(0, 0.285, 0)));
    // warm inner reflector & bulb
    bG.add(GEO.circle, mul(headM, M(0, 0.122, 0, Math.PI / 2, 0, 0, 0.172, 0.172, 1)));
    bB.add(GEO.sphHi, mul(headM, M(0, 0.03, 0, 0, 0, 0, 0.078, 0.078, 0.078)));

    const wp = V(0, 0.015, 0).applyMatrix4(headM);
    const sp = new THREE.Sprite(lampHaloMat);
    sp.position.copy(wp);
    const base = fixture.light ? 2.05 : 1.55;
    sp.scale.set(base, base, 1);
    sp.userData.baseScale = base;
    group.add(sp);
    lampHalos.push(sp);
    stats.halos++;
    fixture.world = wp;
  }

  function buildLamps() {
    const bM = gb(B, 'poleMetal');
    const addPost = (post, light) => {
      const side = post.side, z = post.z, h = post.height;
      const lat = side * post.lateral;
      const Fp = frame(z, lat, CURB_Y, side > 0 ? Math.PI : 0);  // local +x toward road
      const headLat = light ? light.lateral : side * 0.55;
      const headY = light ? light.y : 4.05;
      const D = post.lateral - Math.abs(headLat);
      const hl = headY - CURB_Y;

      bM.add(cylGeo(0.085, 0.135, 0.40, 10), mul(Fp, M(0, 0.20, 0)));
      bM.add(cylGeo(0.062, 0.085, 0.10, 10), mul(Fp, M(0, 0.45, 0)));
      bM.add(cylGeo(0.034, 0.052, h - 0.42, 10), mul(Fp, M(0, 0.42 + (h - 0.42) / 2, 0)));
      bM.add(cylGeo(0.060, 0.060, 0.035, 10), mul(Fp, M(0, 1.18, 0)));
      bM.add(cylGeo(0.052, 0.052, 0.03, 10), mul(Fp, M(0, h - 0.42, 0)));
      bM.add(cylGeo(0.008, 0.05, 0.09, 8), mul(Fp, M(0, h + 0.035, 0)));
      // curved gooseneck arm
      const armPts = sampleBezier(V(0, h - 0.07, 0), V(D * 0.52, h + 0.46, 0), V(D, hl + 0.40, 0), 12);
      addTubeX(bM, armPts, 0.028, 0.022, 7, Fp);
      // little scroll brace
      const brace = sampleBezier(V(0, h - 0.55, 0), V(D * 0.35, h - 0.35, 0), V(D * 0.52, h + 0.28, 0), 7);
      addTubeX(bM, brace, 0.014, 0.012, 5, Fp);

      const headM = mul(Fp, M(D, hl, 0));
      const fixture = { kind: 'post', z, light };
      buildLampHead(headM, fixture);
      lampHeadList.push(fixture);
      if (light) {
        const pl = new THREE.PointLight(light.color, light.intensity, 20, 2);
        pl.position.set(fixture.world.x, fixture.world.y, fixture.world.z);
        pl.castShadow = false;
        pl.userData.base = light.intensity;
        group.add(pl);
        lights.push(pl);
        lampLights.push(pl);
        stats.pointLights++;
      }
      stats.lamps++;
    };

    const addPoleLamp = (pd, light, fallbackLat, fallbackY) => {
      const side = pd.side, z = pd.z;
      const Fp = frame(z, pd.lateral, CURB_Y, side > 0 ? Math.PI : 0); // local +x toward road
      const headLat = light ? light.lateral : side * fallbackLat;
      const headY = light ? light.y : fallbackY;
      const D = POLE_LATERAL - Math.abs(headLat);
      const hl = headY - CURB_Y;
      const h = pd.height;
      const rAt = (yy) => 0.165 - (0.165 - 0.105) * (yy / h);
      const armStart = hl + 1.05;

      const armPts = sampleBezier(
        V(rAt(armStart) + 0.03, armStart, 0),
        V(D * 0.52, hl + 1.44, 0),
        V(D, hl + 0.40, 0), 12,
      );
      addTubeX(bM, armPts, 0.03, 0.022, 7, Fp);
      // mount bracket + straps
      const FpL = Fp;
      bM.add(cylGeo(rAt(armStart) + 0.028, rAt(armStart) + 0.028, 0.09, 12, true), mul(FpL, M(0, armStart, 0)));
      bM.add(GEO.box, mul(FpL, M(-side * (rAt(armStart) + 0.04), armStart - 0.02, 0, 0, 0, 0, 0.12, 0.05, 0.06)));
      const brace = sampleBezier(V(rAt(hl + 0.42) + 0.02, hl + 0.42, 0), V(D * 0.38, hl + 0.72, 0), V(D * 0.56, hl + 1.17, 0), 7);
      addTubeX(bM, brace, 0.016, 0.013, 5, Fp);

      const headM = mul(Fp, M(D, hl, 0));
      const fixture = { kind: 'pole', z, light };
      buildLampHead(headM, fixture);
      lampHeadList.push(fixture);
      if (light) {
        const pl = new THREE.PointLight(light.color, light.intensity, 20, 2);
        pl.position.copy(fixture.world);
        pl.castShadow = false;
        pl.userData.base = light.intensity;
        group.add(pl);
        lights.push(pl);
        lampLights.push(pl);
        stats.pointLights++;
      }
      stats.lamps++;
    };

    // Map the 5 light anchors to their fixtures + pR1's unlit lamp
    const lightByZ = (z) => LAMP_LIGHTS.find((l) => Math.abs(l.z - z) < 0.2) || null;
    for (const post of LAMP_POSTS) addPost(post, lightByZ(post.z));
    for (const pd of poleData) {
      if (!pd.def.lamp) continue;
      const L = lightByZ(pd.z);
      addPoleLamp(pd, L, 0.62, 4.55);
    }
    // sanity: all 5 lamp lights created
  }

  // ────────────────────────────────────────────────────────────── 4. AC UNITS
  function buildACUnits() {
    const bBody = gb(B, 'acBody');
    const bGrille = gb(B, 'acGrille');
    const bDark = gb(B, 'plastic');
    const bPipe = gb(B, 'acPipe');
    const bSteel = gb(B, 'poleSteel');
    const bCem = gb(B, 'cement');

    const cands = HOUSE_PLOTS.filter((h) => h.hasAC && h.kind === 'house' && h.z0 >= -31 && h.z1 <= 37.2 && !(h.side === -1 && h.z0 === 16.0));
    const r = mulberry32(5511);
    const chosen = [];
    for (const h of cands) { if (r() < 0.7) chosen.push(h); }
    // keep count around 10–11, spread across the alley
    while (chosen.length > 11) { chosen.splice(Math.floor(r() * chosen.length), 1); }

    let n = 0;
    for (const h of chosen) {
      const side = h.side;
      const doorZc = lerp(h.z0, h.z1, clamp(h.doorT, 0.2, 0.8));
      const zc = (h.z0 + h.z1) / 2;
      let zPos = doorZc > zc ? h.z0 + 0.78 : h.z1 - 0.78;
      zPos = clamp(zPos, h.z0 + 0.72, h.z1 - 0.72);
      if (Math.abs(zPos - doorZc) < 1.25) zPos = doorZc > zc ? clamp(doorZc - 1.5, h.z0 + 0.72, h.z1 - 0.72) : clamp(doorZc + 1.5, h.z0 + 0.72, h.z1 - 0.72);
      const wall = (n % 2 === 1);
      const baseY = wall ? 1.84 + r() * 0.2 : CURB_Y + 0.14;
      const facL = FACADE_OFFSET + h.setback;
      const latC = side * (facL - 0.155);
      const Fm = facadeFrame(zPos, latC, baseY, side);   // +z toward road, +x along facade

      // unit body (W .78, H .56, D .26)
      bBody.add(GEO.box, mul(Fm, M(0, 0.28, 0, 0, 0, 0, 0.78, 0.56, 0.26)));
      bBody.add(GEO.box, mul(Fm, M(0, 0.565, 0.0, 0, 0, 0, 0.82, 0.035, 0.30)));
      bBody.add(GEO.box, mul(Fm, M(-0.34, 0.03, 0.0, 0, 0, 0, 0.06, 0.05, 0.24)));
      bBody.add(GEO.box, mul(Fm, M(0.34, 0.03, 0.0, 0, 0, 0, 0.06, 0.05, 0.24)));
      // front grille decal
      addQuadUV(bGrille, mul(Fm, M(0, 0.285, 0.142)), 0.74, 0.505, 0, 0, 1, 1);

      // which local x side faces away from the door
      const fwdSign = side === 1 ? 1 : -1;
      const sx = (zPos > doorZc ? 1 : -1) * fwdSign;
      // side vent slats
      for (let k = 0; k < 5; k++) {
        bDark.add(GEO.box, mul(Fm, M(sx * 0.392, 0.12 + k * 0.038, 0.0, 0, 0, 0, 0.004, 0.016, 0.17)));
      }
      // refrigerant pipes (insulated) curving into the wall
      const ppts = sampleSpline([
        V(sx * 0.385, 0.36, 0.03), V(sx * 0.445, 0.38, 0.01), V(sx * 0.47, 0.43, -0.05),
        V(sx * 0.45, 0.51, -0.10), V(sx * 0.41, 0.56, -0.155), V(sx * 0.385, 0.63, -0.21),
      ], 8);
      addTubeX(bPipe, ppts, 0.019, 0.019, 6, Fm);
      const drain = sampleSpline([
        V(-sx * 0.24, 0.02, 0.04), V(-sx * 0.255, -0.05, 0.03), V(-sx * 0.265, -0.10, -0.04), V(-sx * 0.27, -0.12, -0.19),
      ], 5);
      addTubeX(bDark, drain, 0.011, 0.011, 5, Fm);

      if (wall) {
        // wall brackets: two arms + two diagonal braces
        for (const ax of [-0.25, 0.25]) {
          bSteel.add(GEO.box, mul(Fm, M(ax, -0.035, -0.015, 0, 0, 0, 0.045, 0.04, 0.34)));
          bSteel.add(GEO.box, mul(Fm, M(ax, -0.20, -0.035, 0.63, 0, 0, 0.035, 0.40, 0.035)));
        }
        groundBlocks.push({ side, z0: zPos - 0.45, z1: zPos + 0.45, wall: true });
      } else {
        // concrete blocks
        for (const ax of [-0.25, 0.25]) {
          bCem.add(GEO.box, mul(Fm, M(ax, -0.07, -0.05, 0, 0, 0, 0.17, 0.14, 0.18)));
        }
        groundBlocks.push({ side, z0: zPos - 0.55, z1: zPos + 0.55, wall: false });
      }
      stats.acUnits++;
      n++;
    }
  }

  // ────────────────────────────────────────────────────────────── 5. NAMEPLATES / MAILBOXES
  function drawNameAtlas(ctx, w, h) {
    const cols = 3, rows = 4, cw = w / cols, ch = h / rows;
    const r = mulberry32(2024);
    for (let i = 0; i < cols * rows; i++) {
      const cx = (i % cols) * cw, cy = Math.floor(i / cols) * ch;
      // wood plaque background
      const g = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
      g.addColorStop(0, '#3a2415'); g.addColorStop(0.5, '#2c1b10'); g.addColorStop(1, '#23140c');
      ctx.fillStyle = g; ctx.fillRect(cx, cy, cw, ch);
      // grain
      for (let k = 0; k < 26; k++) {
        ctx.strokeStyle = `rgba(${r() < 0.5 ? '90,58,32' : '14,8,4'},${0.1 + r() * 0.18})`;
        ctx.lineWidth = 1 + r() * 1.6;
        const gx = cx + 6 + r() * (cw - 12);
        ctx.beginPath(); ctx.moveTo(gx, cy + 4); ctx.bezierCurveTo(gx + (r() - 0.5) * 8, cy + ch * 0.35, gx + (r() - 0.5) * 8, cy + ch * 0.65, gx + (r() - 0.5) * 5, cy + ch - 4); ctx.stroke();
      }
      // weathered edge vignette
      const vg = ctx.createLinearGradient(cx, cy, cx, cy + ch);
      vg.addColorStop(0, 'rgba(0,0,0,0.28)'); vg.addColorStop(0.12, 'rgba(0,0,0,0)'); vg.addColorStop(0.88, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.35)');
      ctx.fillStyle = vg; ctx.fillRect(cx, cy, cw, ch);
      // cream border
      ctx.strokeStyle = 'rgba(228,208,166,0.7)'; ctx.lineWidth = 3;
      ctx.strokeRect(cx + 11, cy + 14, cw - 22, ch - 28);
      // surname vertical
      const name = SURNAMES[i % SURNAMES.length];
      ctx.fillStyle = '#f3e6c6';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `700 86px ${FONT_MINCHO}`;
      const chars = Array.from(name);
      const top = cy + ch * 0.27, step = ch * 0.30;
      for (let ci = 0; ci < chars.length; ci++) {
        ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 3;
        ctx.fillText(chars[ci], cx + cw / 2, top + ci * step + (chars.length === 2 ? -10 : 0));
      }
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      // small seal mark
      ctx.fillStyle = 'rgba(170,52,36,0.85)';
      ctx.fillRect(cx + cw / 2 - 13, cy + ch - 74, 26, 26);
    }
  }

  function drawAddressAtlas(ctx, w, h) {
    const cols = 3, rows = 2, cw = w / cols, ch = h / rows;
    const plates = [
      ['本町二丁目', '1-14'], ['本町二丁目', '1-6'], ['本町二丁目', '2-3'],
      ['本町二丁目', '2-11'], ['本町二丁目', '3-8'], ['本町三丁目', '1-21'],
    ];
    for (let i = 0; i < 6; i++) {
      const cx = (i % cols) * cw, cy = Math.floor(i / cols) * ch;
      const g = ctx.createLinearGradient(cx, cy, cx, cy + ch);
      g.addColorStop(0, '#1a4fa8'); g.addColorStop(0.55, '#123c89'); g.addColorStop(1, '#0d2f6e');
      ctx.fillStyle = g; ctx.fillRect(cx, cy, cw, ch);
      // enamel speckle
      const r = mulberry32(70 + i);
      for (let k = 0; k < 160; k++) {
        ctx.fillStyle = `rgba(255,255,255,${r() * 0.045})`;
        ctx.fillRect(cx + r() * cw, cy + r() * ch, 2 + r() * 3, 1 + r() * 2);
      }
      // border
      ctx.strokeStyle = 'rgba(240,244,250,0.92)'; ctx.lineWidth = 6;
      ctx.strokeRect(cx + 12, cy + 12, cw - 24, ch - 24);
      ctx.fillStyle = '#f4f6fa';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `700 56px ${FONT_MINCHO}`;
      ctx.fillText(plates[i][0], cx + cw / 2, cy + 54);
      // divider line
      ctx.fillStyle = 'rgba(240,244,250,0.75)'; ctx.fillRect(cx + 46, cy + 88, cw - 92, 4);
      ctx.font = `800 62px ${FONT_SANS}`;
      ctx.fillText(plates[i][1], cx + cw / 2, cy + 124);
    }
  }

  function buildNameplates() {
    const bWood = gb(B, 'npWood');
    const bFrame = gb(B, 'npFrame');
    const bName = gb(B, 'npName');
    const bAddr = gb(B, 'npAddr');
    const bCem = gb(B, 'cement');
    const bSteel = gb(B, 'poleSteel');
    const bRed = gb(B, 'npMailRed');
    const bMailS = gb(B, 'npMailSteel');
    const bDark = gb(B, 'plastic');
    const bLabel = gb(B, 'npLabel');

    const r = mulberry32(8123);
    let surnameIdx = 0;
    for (const h of HOUSE_PLOTS) {
      if (h.kind !== 'house' || !h.hasNameplate) continue;
      if (h.z1 < -32.5 || h.z0 > 37.8) continue;
      const side = h.side;
      const facL = FACADE_OFFSET + h.setback;
      const doorZc = lerp(h.z0, h.z1, clamp(h.doorT, 0.2, 0.8));
      const sign = doorZc <= h.zc ? 1 : -1;
      let postZ = doorZc + sign * 0.72;
      postZ = clamp(postZ, h.z0 + 0.40, h.z1 - 0.40);
      if (Math.abs(postZ - doorZc) < 0.38) {
        postZ = clamp(doorZc - sign * 0.72, h.z0 + 0.40, h.z1 - 0.40);
      }
      if (Math.abs(postZ - doorZc) < 0.36) continue; // too cramped, skip
      gatePostBlocks.push({ side, z0: postZ - 0.34, z1: postZ + 0.34 });

      const lat = side * (facL - 0.125);
      const Fp = facadeFrame(postZ, lat, CURB_Y, side);
      // gate post
      bWood.add(GEO.box, mul(Fp, M(0, 0.62, 0, 0, 0, 0, 0.115, 1.24, 0.115)));
      bWood.add(GEO.box, mul(Fp, M(0, 1.262, 0, 0, 0, 0, 0.152, 0.038, 0.152)));
      bCem.add(GEO.box, mul(Fp, M(0, 0.035, 0, 0, 0, 0, 0.215, 0.075, 0.215)));

      // nameplate frame + plaque
      bFrame.add(GEO.box, mul(Fp, M(0, 0.965, 0.066, 0, 0, 0, 0.138, 0.458, 0.03)));
      const si = surnameIdx % SURNAMES.length;
      surnameIdx = (surnameIdx + 1 + Math.floor(r() * 3)) % SURNAMES.length;
      const col = si % 3, row = Math.floor(si / 3);
      const u0 = (col + 0.035) / 3, u1 = (col + 0.965) / 3;
      const v1 = 1 - (row + 0.02) / 4, v0 = 1 - (row + 0.98) / 4;
      addQuadUV(bName, mul(Fp, M(0, 0.965, 0.0835)), 0.118, 0.432, u0, v0, u1, v1);
      stats.nameplates++;

      // blue enamel address plate below
      bSteel.add(GEO.box, mul(Fp, M(0, 0.655, 0.060, 0, 0, 0, 0.268, 0.112, 0.02)));
      const ai = Math.floor(r() * 6);
      const ac = ai % 3, ar = Math.floor(ai / 3);
      const au0 = (ac + 0.02) / 3, au1 = (ac + 0.98) / 3;
      const av1 = 1 - (ar + 0.02) / 2, av0 = 1 - (ar + 0.98) / 2;
      addQuadUV(bAddr, mul(Fp, M(0, 0.655, 0.0825)), 0.25, 0.104, au0, av0, au1, av1);
      stats.addressPlates++;

      // wall mailbox on most houses, beside the gate post on the outer side
      if (r() < 0.68) {
        let mbZ = postZ + sign * 0.32;
        if (mbZ > h.z1 - 0.22 || mbZ < h.z0 + 0.22) mbZ = postZ - sign * 0.32;
        if (mbZ <= h.z1 - 0.18 && mbZ >= h.z0 + 0.18) {
          const mbLat = side * (facL - 0.062);
          const Fm = facadeFrame(mbZ, mbLat, 1.24, side);
          const isRed = r() < 0.55;
          const bm = isRed ? bRed : bMailS;
          bm.add(GEO.box, mul(Fm, M(0, 0.165, 0.0, 0, 0, 0, 0.25, 0.33, 0.115)));
          bm.add(GEO.box, mul(Fm, M(0, 0.345, 0.012, -0.14, 0, 0, 0.27, 0.034, 0.152)));
          // slot + latch
          bDark.add(GEO.box, mul(Fm, M(0, 0.235, 0.062, 0, 0, 0, 0.155, 0.022, 0.008)));
          bLabel.add(GEO.box, mul(Fm, M(0, 0.135, 0.0605, 0, 0, 0, 0.10, 0.036, 0.005)), COL(0xe4dcc8));
          bSteel.add(GEO.box, mul(Fm, M(0.085, 0.05, 0.062, 0, 0, 0, 0.018, 0.045, 0.012)));
          gatePostBlocks.push({ side, z0: mbZ - 0.17, z1: mbZ + 0.17 });
          stats.mailboxes++;
        }
      }
    }
  }

  // ────────────────────────────────────────────────────────────── 6. POTTED PLANTS
  function buildPlants() {
    const potB = {
      terra: gb(B, 'potTerra'), glaze: gb(B, 'potGlaze'), black: gb(B, 'potBlack'), cement: gb(B, 'potCement'),
    };
    const bSoil = gb(B, 'soil');
    const bLeaf = gb(B, 'leaves', true);
    const bFlower = gb(F, 'flowers', true);
    const r = mulberry32(424242);

    // plant leaf palette (sRGB -> linear via THREE.Color)
    const GREENS = ['#4a8a3e', '#3d7f46', '#5a9440', '#357040', '#6a9a3e', '#4f8a50', '#417a4a', '#7aa646'];
    const DARK = ['#357044', '#3c7a48', '#2f663c', '#467f4e'];
    const FLOWERCOLS = ['#efe9dc', '#e08aa0', '#c8402f', '#e6c24a', '#8a6bb0', '#f2f0e4', '#d95d7a'];

    function blocked(side, z, halfW) {
      for (const b of gatePostBlocks) if (b.side === side && z + halfW > b.z0 && z - halfW < b.z1) return true;
      for (const b of groundBlocks) if (b.side === side && z + halfW > b.z0 && z - halfW < b.z1) return true;
      for (const p of POLES) if (p.side === side && Math.abs(z - p.z) < 0.34 + halfW) return true;
      for (const l of LAMP_POSTS) if (l.side === side && Math.abs(z - l.z) < 0.28 + halfW) return true;
      return false;
    }
    function blocksAt(side, z) {
      // fixed extras
      if (side === -1 && z > 16.0 && z < 17.55) return true;              // vending machine + plinth
      if (side === 1 && z > -4.5 && z < -2.3) return true;                 // bicycle
      if (side === 1 && Math.abs(z - 27.0) < 0.35) return true;            // convex mirror
      return false;
    }

    // clusters: [side, zAnchor, count]
    const clusters = [
      [-1, -22.5, 2], [-1, -17.7, 2], [-1, -12.6, 1], [-1, -5.6, 2], [-1, -3.85, 1],
      [-1, 0.4, 1], [-1, 2.25, 2], [-1, 7.6, 2], [-1, 15.5, 2], [-1, 18.85, 1],
      [-1, 22.8, 2], [-1, 26.9, 1], [-1, 29.5, 1],
      [1, -26.2, 1], [1, -23.0, 1], [1, -17.5, 2], [1, -11.4, 1], [1, -9.45, 1],
      [1, -1.9, 2], [1, 0.1, 1], [1, 3.2, 2], [1, 6.3, 1], [1, 7.55, 1],
      [1, 14.9, 2], [1, 16.6, 1], [1, 20.2, 1], [1, 22.2, 2], [1, 25.2, 1],
      [1, 30.45, 2], [1, 33.6, 1],
    ];

    const BLADE_SEG = 3;

    // add one curved leaf blade into batch; grows +Y bending toward +X in blade space,
    // rotated by yaw then transformed by parent matrix P
    function addBlade(batch, P, yaw, tilt, len, width, bend, segs, colA, colB, base = null) {
      const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw);
      const bx = base ? base.x : 0, by = base ? base.y : 0, bz = base ? base.z : 0;
      const sp = [[0, 0, 0]], wid = [0];
      let px = 0, py = 0;
      const ds = len / segs;
      for (let s = 1; s <= segs; s++) {
        const t = (s - 0.5) / segs;
        const ang = tilt + bend * t;
        px += Math.sin(ang) * ds; py += Math.cos(ang) * ds;
        sp.push([px, py]);
        const t2 = s / segs;
        wid.push(width * 0.5 * Math.sin(Math.PI * Math.pow(0.06 + 0.94 * t2, 0.62)));
      }
      wid[0] = width * 0.14;
      const pos = batch.pos, nor = batch.nor, uvs = batch.uv, col = batch.col;
      const c = new THREE.Color();
      const tmpV = V(0, 0, 0), tmpN = V(0, 0, 0);
      const emit = (s, wSign, cc) => {
        tmpV.set(sp[s][0] + bx, sp[s][1] + by, wSign * wid[s] + bz).applyQuaternion(q).applyMatrix4(P);
        const ang = tilt + bend * ((s + 0.5) / segs);
        tmpN.set(Math.cos(ang), -Math.sin(ang), 0).applyQuaternion(q).transformDirection(P);
        if (wSign < 0) tmpN.negate();
        pos.push(tmpV.x, tmpV.y, tmpV.z);
        nor.push(tmpN.x, tmpN.y, tmpN.z);
        uvs.push(0.5 + 0.5 * wSign, s / segs);
        col.push(cc.r, cc.g, cc.b);
      };
      for (let s = 0; s < segs; s++) {
        const tA = s / segs, tB = (s + 1) / segs;
        c.copy(colA).lerp(colB, (tA + tB) * 0.5);
        const quads = [[s, -1], [s, 1], [s + 1, -1], [s, 1], [s + 1, 1], [s + 1, -1]];
        for (const [ss, ws] of quads) emit(ss, ws, c);
        batch.tris += 2;
      }
      return V(px + bx, py + by, bz).applyQuaternion(q).applyMatrix4(P);
    }

    function leafColor(hex, f = 1) {
      const c = new THREE.Color(hex);
      const k = 0.82 + f * 0.36;
      c.multiplyScalar(k);
      return c;
    }

    let plantKindCounts = { leafy: 0, fern: 0, shrub: 0, flower: 0, tall: 0 };
    const potTypes = [
      ['terra', 0.4], ['glaze', 0.2], ['black', 0.2], ['cement', 0.2],
    ];
    const kindRoll = [['leafy', 0.34], ['fern', 0.24], ['shrub', 0.2], ['flower', 0.14], ['tall', 0.08]];
    const pickWeighted = (arr) => {
      let x = r(), acc = 0;
      for (const [k, w] of arr) { acc += w; if (x <= acc) return k; }
      return arr[arr.length - 1][0];
    };

    function findPlot(side, z) {
      for (const h of HOUSE_PLOTS) if (h.side === side && z >= h.z0 && z <= h.z1) return h;
      return null;
    }

    for (const [side, zA, count] of clusters) {
      for (let i = 0; i < count; i++) {
        const topR0 = 0.11 + r() * 0.072;
        let z = zA + (i - (count - 1) / 2) * (topR0 * 2 + 0.07) + (r() - 0.5) * 0.05;
        let ok = false;
        for (const dz of [0, 0.34, -0.34, 0.6, -0.6, 0.9, -0.9]) {
          const zt = z + dz;
          if (!blocksAt(side, zt) && !blocked(side, zt, topR0) && findPlotOrGapEdge(side, zt)) { z = zt; ok = true; break; }
        }
        if (!ok) continue;

        const plot = findPlot(side, z);
        const facL = plot ? FACADE_OFFSET + plot.setback : FACADE_OFFSET;
        const topR = topR0;
        const baseR = topR * (0.74 + r() * 0.1);
        const h = 0.15 + topR * (0.85 + r() * 0.55);
        let latAbs = facL - topR - 0.025;
        latAbs = Math.max(latAbs, 1.70 + topR + 0.005);
        latAbs = Math.min(latAbs, facL - topR + 0.012);
        const lateral = side * latAbs;
        const Fp = frame(z, lateral, CURB_Y, r() * Math.PI * 2);

        // pot lathe
        const profile = [
          new THREE.Vector2(baseR * 0.86, 0), new THREE.Vector2(baseR, 0.014),
          new THREE.Vector2(lerp(baseR, topR, 0.72), h * 0.80), new THREE.Vector2(topR * 0.97, h * 0.86),
          new THREE.Vector2(topR * 1.04, h * 0.875), new THREE.Vector2(topR * 1.04, h),
          new THREE.Vector2(topR * 0.9, h), new THREE.Vector2(topR * 0.87, h * 0.95),
        ];
        const pType = pickWeighted(potTypes);
        potB[pType].add(new THREE.LatheGeometry(profile, 12), Fp);
        // soil
        bSoil.add(GEO.circle12, mul(Fp, M(0, h - 0.045, 0, -Math.PI / 2, 0, 0, topR * 0.87, topR * 0.87, 1)));
        bSoil.add(GEO.ico, mul(Fp, M(0, h - 0.055, 0, 0, 0, 0, topR * 0.72, 0.035, topR * 0.72)));

        // plant
        const kind = pickWeighted(kindRoll);
        plantKindCounts[kind]++;
        const Fpl = mul(Fp, M(0, h - 0.05, 0));
        const yRot = r() * Math.PI * 2;
        const Fm = mul(Fpl, M(0, 0, 0, 0, yRot, 0));
        const sizeK = 0.82 + r() * 0.36;

        if (kind === 'leafy') {
          const n = 11 + Math.floor(r() * 5);
          const baseHex = GREENS[Math.floor(r() * GREENS.length)];
          const wide = 0.8 + r() * 0.5;      // per-plant leaf broadness
          for (let k = 0; k < n; k++) {
            const yaw = (k / n) * Math.PI * 2 + (r() - 0.5) * 0.5;
            const tilt = 0.42 + r() * 0.72;
            const len = (0.22 + r() * 0.24) * sizeK;
            const wid = (0.085 + r() * 0.05) * wide;
            const bend = 0.5 + r() * 0.75;
            const cA = leafColor(r() < 0.35 ? GREENS[Math.floor(r() * GREENS.length)] : baseHex, r());
            const cB = cA.clone().multiplyScalar(1.16);
            addBlade(bLeaf, Fm, yaw, tilt, len, wid, bend, BLADE_SEG, cA, cB);
          }
          for (let k = 0; k < 4; k++) {
            const cA = leafColor(baseHex, r());
            addBlade(bLeaf, Fm, r() * 6.28, 0.1 + r() * 0.25, (0.2 + r() * 0.14) * sizeK, 0.065 + r() * 0.03, 0.3 + r() * 0.3, BLADE_SEG, cA, cA.clone().multiplyScalar(1.2));
          }
        } else if (kind === 'fern') {
          const n = 15 + Math.floor(r() * 6);
          const baseHex = DARK[Math.floor(r() * DARK.length)];
          for (let k = 0; k < n; k++) {
            const yaw = (k / n) * Math.PI * 2 + (r() - 0.5) * 0.35;
            const tilt = 0.45 + r() * 0.75;
            const len = (0.3 + r() * 0.26) * sizeK;
            const cA = leafColor(baseHex, r());
            addBlade(bLeaf, Fm, yaw, tilt, len, 0.05 + r() * 0.022, 0.85 + r() * 0.6, 4, cA, cA.clone().multiplyScalar(1.25));
          }
        } else if (kind === 'shrub') {
          const n = 30 + Math.floor(r() * 12);
          const baseHex = GREENS[Math.floor(r() * GREENS.length)];
          for (let k = 0; k < n; k++) {
            const yaw = r() * Math.PI * 2;
            const tilt = 0.15 + r() * 1.0;
            const len = (0.13 + r() * 0.13) * sizeK;
            // tiny random stem offset in XY
            const cA = leafColor(r() < 0.3 ? GREENS[Math.floor(r() * GREENS.length)] : baseHex, r());
            addBlade(bLeaf, Fm, yaw, tilt, len, 0.05 + r() * 0.03, 0.25 + r() * 0.4, 2, cA, cA.clone().multiplyScalar(1.18), V((r() - 0.5) * topR * 0.9, r() * 0.05, (r() - 0.5) * topR * 0.9));
          }
        } else if (kind === 'tall') {
          const n = 9 + Math.floor(r() * 4);
          const baseHex = GREENS[Math.floor(r() * GREENS.length)];
          for (let k = 0; k < n; k++) {
            const yaw = (k / n) * Math.PI * 2 + (r() - 0.5) * 0.4;
            const tilt = 0.08 + r() * 0.34;
            const len = (0.5 + r() * 0.38) * sizeK;
            const cA = leafColor(baseHex, r());
            addBlade(bLeaf, Fm, yaw, tilt, len, 0.032 + r() * 0.016, 0.55 + r() * 0.5, 4, cA, cA.clone().multiplyScalar(1.22));
          }
        } else {
          // flower pot: leafy base + stems with blossoms
          const baseHex = GREENS[Math.floor(r() * GREENS.length)];
          const n = 8 + Math.floor(r() * 4);
          for (let k = 0; k < n; k++) {
            const cA = leafColor(baseHex, r());
            addBlade(bLeaf, Fm, (k / n) * 6.28 + r() * 0.5, 0.5 + r() * 0.5, (0.14 + r() * 0.1) * sizeK, 0.06 + r() * 0.03, 0.5 + r() * 0.4, 3, cA, cA.clone().multiplyScalar(1.15));
          }
          const nStems = 4 + Math.floor(r() * 4);
          const fl = FLOWERCOLS[Math.floor(r() * FLOWERCOLS.length)];
          for (let k = 0; k < nStems; k++) {
            const yaw = r() * 6.28;
            const tilt = 0.08 + r() * 0.3;
            const len = (0.22 + r() * 0.2) * sizeK;
            const stemC = leafColor('#3c6a34', 0.3);
            const tip = addBlade(bLeaf, Fm, yaw, tilt, len, 0.02, 0.25 + r() * 0.25, 3, stemC, stemC.clone().multiplyScalar(1.1));
            // blossom: cluster of 4 small petal blades + center
            const fc = new THREE.Color(fl).multiplyScalar(0.85 + r() * 0.3);
            const fBase = tip.clone().add(V(0, 0.004, 0));
            for (let p = 0; p < 5; p++) {
              const pa = (p / 5) * Math.PI * 2 + r();
              // petals as flat small blades pointing outward: tilt ~ PI/2
              const q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), pa);
              const d = V(1, 0, 0).applyQuaternion(q);
              const s = V(0, 0, 1).applyQuaternion(q);
              const w = 0.022 + r() * 0.012, l = 0.045 + r() * 0.02;
              const pt = (a, b) => { const v = fBase.clone().addScaledVector(d, a).addScaledVector(s, b); return v; };
              const yN = V(0.35, 0.9, 0).normalize();
              const push = (v, c) => { bFlower.pos.push(v.x, v.y, v.z); bFlower.nor.push(yN.x, yN.y, yN.z); bFlower.uv.push(0.5, 0.5); bFlower.col.push(c.r, c.g, c.b); };
              const a0 = pt(0, -w * 0.4), a1 = pt(0, w * 0.4), b0 = pt(l * 0.6, -w), b1 = pt(l * 0.6, w), c0 = pt(l, 0);
              push(a0, fc); push(a1, fc); push(b1, fc); push(a0, fc); push(b1, fc); push(b0, fc); push(b0, fc); push(b1, fc); push(c0, fc.clone().multiplyScalar(1.15));
              bFlower.tris += 3;
            }
            const yc = new THREE.Color('#e8b83a');
            bFlower.add(GEO.ico, M(fBase.x, fBase.y + 0.006, fBase.z, 0, 0, 0, 0.014, 0.012, 0.014), yc);
          }
        }

        stats.pots++;
        stats.plants++;
      }
    }

    // reject pots that fall inside garden gaps at their very edges (no facade there)
    function findPlotOrGapEdge(side, z) {
      const plot = findPlot(side, z);
      if (plot) return z > plot.z0 + 0.16 && z < plot.z1 - 0.16;
      // garden gap: keep 0.28 m clear of the gap's ends (stone/fence corner posts)
      for (const g of GARDEN_GAP_LIST) {
        if (g.side === side && z > g.z0 + 0.30 && z < g.z1 - 0.30) return true;
      }
      return false;
    }
  }

  // ────────────────────────────────────────────────────────────── 7. TREES
  function buildTrees() {
    const bBark = gb(B, 'bark');
    const bBroad = gb(B, 'canopyBroad', true);
    const bPine = gb(B, 'canopyPine', true);

    // unit leaf card (XY plane, 2 tris). Canopies are built from clusters of these crossed,
    // tilted cards (alpha-tested procedural leaf textures) instead of smooth blob pads.
    if (!buildTrees._card) buildTrees._card = nonIndexed(new THREE.PlaneGeometry(1, 1));
    const card = buildTrees._card;

    // One ragged cluster = 5 cards (steep / shallow alternating) around tree-local point c.
    // s = card width (m), m = linear brightness (blue-green family), flat = lower, pad-like cluster for pines.
    const cluster = (batch, Tm, c, s, m, r, flat) => {
      const yaw0 = r() * 6.2832;
      for (let i = 0; i < 5; i++) {
        const yaw = yaw0 + i * 1.2566 + (r() - 0.5) * 0.55;
        const steep = i % 2 === 0;
        const tilt = (steep
          ? (flat ? 0.5 + r() * 0.5 : 0.3 + r() * 0.45)
          : (flat ? 1.0 + r() * 0.35 : 0.85 + r() * 0.5)) * (r() < 0.5 ? 1 : -1);
        const k = 0.64 + r() * 0.46;
        const ox = (r() - 0.5) * s * 0.36, oy = (r() - 0.5) * s * (flat ? 0.14 : 0.30), oz = (r() - 0.5) * s * 0.36;
        const mm = m * (0.74 + r() * 0.52);
        // darker, slightly desaturated blue-green: blue rides near green, red well below
        const col = new THREE.Color(mm * (0.6 + r() * 0.08), mm, mm * (0.88 + r() * 0.12));
        batch.add(card, mul(Tm, M(c.x + ox, c.y + oy, c.z + oz, tilt, yaw, (r() - 0.5) * 0.5, s * k, s * k, 1)), col);
      }
    };

    let treeIdx = 0;
    for (const gap of GARDEN_GAP_LIST) {
      for (const t of gap.trees) {
        const r = mulberry32(6100 + treeIdx * 97);
        const side = gap.side;
        // local +x points toward the alley centre
        const Tm = frame(t.z, side * (FACADE_OFFSET + t.out), 0.0, side > 0 ? Math.PI : 0);
        const H = t.height, S = t.spread;

        if (t.kind === 'broadleaf') {
          const crownS = 1.0;
          const reach = S * 0.62 + 0.55;
          const forkY = 2.25 + r() * 0.5;
          const w1 = (r() - 0.5) * 0.5, w2 = (r() - 0.5) * 0.5;
          // trunk
          const spine = [
            V(0, -0.18, 0), V(reach * 0.05, 0.7, w1 * 0.4), V(reach * 0.16, 1.5, w1 * 0.8 + w2 * 0.3),
            V(reach * 0.27, forkY - 0.35, w2 * 0.8), V(reach * 0.34, forkY, w2 * 0.4),
          ];
          const spS = sampleSpline(spine, 9);
          addTube(bBark, spS.map((p) => p.clone().applyMatrix4(Tm)), 0.21, 0.145, 7, null, 3);
          // root flare
          bBark.add(cylGeo(0.17, 0.30, 0.5, 8), mul(Tm, M(0, 0.10, 0)));

          // canopy envelope (kept high enough to clear the alley visually)
          const C = V(reach * 0.94, forkY + (H - forkY) * 0.70, (r() - 0.5) * 0.3);
          const rx = S * 0.50 * crownS, ry = (H - forkY) * 0.27, rz = S * 0.52 * crownS;
          const nb = 3;
          const forkP = spine[spine.length - 1];
          const tips = [];
          for (let k = 0; k < nb; k++) {
            const th = (k / nb) * Math.PI * 2 + (r() - 0.5) * 0.4 + 0.4;
            const tipM = V(
              C.x + Math.cos(th) * rx * 0.5,
              C.y + (r() - 0.45) * ry * 0.7,
              C.z + Math.sin(th) * rz * 0.5,
            );
            const origin = forkP.clone().add(V((r() - 0.5) * 0.2, -k * 0.12, (r() - 0.5) * 0.2));
            const mid = origin.clone().lerp(tipM, 0.5);
            mid.y += 0.6 + r() * 0.4;
            mid.x += (r() - 0.5) * 0.5;
            const lp = sampleSpline([origin, mid, tipM], 6);
            addTube(bBark, lp.map((p) => p.clone().applyMatrix4(Tm)), 0.115, 0.055, 7, null, 2);
            // two secondary branches + one upward twig from the limb end
            for (let sb = 0; sb < 2; sb++) {
              const t2 = th + (sb === 0 ? 0.58 : -0.58) + (r() - 0.5) * 0.4;
              const tip = V(
                C.x + Math.cos(t2) * rx * 0.84,
                C.y + (r() - 0.4) * ry * 1.05,
                C.z + Math.sin(t2) * rz * 0.84,
              );
              const smid = tipM.clone().lerp(tip, 0.5);
              smid.y += 0.3 + r() * 0.3;
              const sp2 = sampleSpline([tipM, smid, tip], 5);
              addTube(bBark, sp2.map((p) => p.clone().applyMatrix4(Tm)), 0.055, 0.022, 5, null, 2);
              tips.push(tip);
            }
            const tipT = V(tipM.x + (r() - 0.5) * 0.9, C.y + ry * (0.45 + r() * 0.55), tipM.z + (r() - 0.5) * 0.9);
            const sp3 = sampleSpline([tipM, tipM.clone().lerp(tipT, 0.5).add(V(0, 0.2, 0)), tipT], 4);
            addTube(bBark, sp3.map((p) => p.clone().applyMatrix4(Tm)), 0.045, 0.018, 5, null, 2);
            tips.push(tipT);
          }

          // canopy: many small ragged leaf-card clusters around the limb tips + fill clusters
          const clusters = [];
          const bScale = S / 3.4;
          const topOf = (c) => clamp((c.y - (C.y - ry)) / (2 * ry), 0, 1);
          for (const tip of tips) {
            const nB = 8 + Math.floor(r() * 4);
            for (let k = 0; k < nB; k++) {
              const c = V(tip.x + (r() - 0.5) * 1.5 * crownS, tip.y + (r() - 0.5) * 1.05, tip.z + (r() - 0.5) * 1.5 * crownS);
              clusters.push({ c, s: (0.80 + r() * 0.42) * bScale, top: topOf(c) });
            }
          }
          // top fill + inner fill
          for (let k = 0; k < 16; k++) {
            const th = r() * Math.PI * 2, rr = Math.sqrt(r());
            const c = V(C.x + Math.cos(th) * rx * rr * 0.68, C.y + ry * (0.28 + r() * 0.62), C.z + Math.sin(th) * rz * rr * 0.68);
            clusters.push({ c, s: (0.82 + r() * 0.42) * bScale, top: 0.72 + r() * 0.28 });
          }
          for (let k = 0; k < 14; k++) {
            const th = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.8;
            const c = V(C.x + Math.cos(th) * rx * rr, C.y + (r() - 0.42) * ry * 0.92, C.z + Math.sin(th) * rz * rr);
            clusters.push({ c, s: (0.82 + r() * 0.42) * bScale, top: topOf(c) });
          }
          for (const cl of clusters) {
            const m = 0.25 + cl.top * 0.25 + (r() - 0.5) * 0.1;
            cluster(bBroad, Tm, cl.c, cl.s, m, r, false);
          }
        } else {
          // ── Japanese black pine: sinuous trunk + layered needle-cloud pads
          // the pine closest to the spawn (screen-right foreground, z ≈ -6.2 / -4.5): tighter, higher crown
          // so the first steps open onto the lane instead of a wall of foliage beside the camera
          const nearSpawn = side === -1 && t.z > -7.5 && t.z < -3.5;
          const crownK = nearSpawn ? 0.72 : 1.0;
          const reach = (1.15 + S * 0.42) * crownK;
          const w1 = (r() - 0.5) * 2, w2 = (r() - 0.5) * 2;
          const spine = [
            V(0, -0.18, 0),
            V(reach * 0.06, H * 0.15, 0.12 * w1),
            V(reach * 0.24, H * 0.33, -0.20 * w1),
            V(reach * 0.17, H * 0.50, 0.16 * w1 + 0.08 * w2),
            V(reach * 0.40, H * 0.66, -0.10 * w2),
            V(reach * 0.56, H * 0.82, 0.12 * w1),
            V(reach * 0.70, H * 0.945, 0.04 * w2),
          ];
          const spS = sampleSpline(spine, 16);
          addTube(bBark, spS.map((p) => p.clone().applyMatrix4(Tm)), 0.185, 0.055, 7, null, 4);
          bBark.add(cylGeo(0.15, 0.27, 0.45, 8), mul(Tm, M(0, 0.08, 0)));

          const trunkAt = (yy) => {
            // find closest point on sampled spine by y
            let best = spS[0];
            for (const p of spS) if (Math.abs(p.y - yy) < Math.abs(best.y - yy)) best = p;
            return best;
          };

          const pads = [];
          const np = S > 2.8 ? 8 : 7;
          for (let k = 0; k < np; k++) {
            const u = k / (np - 1);
            const py = lerp(H * (nearSpawn ? 0.60 : 0.44), H * 0.94, u) + (r() - 0.5) * 0.16;
            const tp = trunkAt(py);
            const sideSign = (k % 2 === 0) ? 1 : -1;
            const zOff = (k === np - 1) ? (r() - 0.5) * 0.3 : sideSign * (0.42 + 0.5 * (1 - u * 0.55)) * (0.75 + r() * 0.5) * (S / 3.0) * crownK;
            const xOff = tpx(tp) + reach * (0.22 + 0.42 * u) * (0.75 + r() * 0.5) + (k % 2 ? 0.25 : 0.05);
            const pr = (0.60 + 0.42 * (1 - u * 0.55)) * (S / 3.0) * (0.86 + r() * 0.26) * (nearSpawn ? 0.78 : 1.0);
            pads.push({ x: tp.x + xOff, y: py + 0.02, z: tp.z + zOff, pr, tp });
            // branch
            const mid = V(tp.x + xOff * 0.55, py - 0.10 + 0.14 * (r() - 0.3), tp.z + zOff * 0.5);
            const end = V(tp.x + xOff, py - 0.05, tp.z + zOff);
            const bt = sampleSpline([
              tp.clone().add(V(0, -0.16, 0)),
              V(lerp(tp.x, end.x, 0.28), py - 0.03, lerp(tp.z, end.z, 0.22) + (k % 2 ? 0.16 : -0.16)),
              V(lerp(tp.x, end.x, 0.62), py + 0.14, lerp(tp.z, end.z, 0.66) + (k % 2 ? -0.08 : 0.08)),
              end,
            ], 8);
            addTube(bBark, bt.map((p) => p.clone().applyMatrix4(Tm)), 0.052, 0.02, 5, null, 2);
          }
          // apex pad
          const topP = spine[spine.length - 1];
          pads.push({ x: topP.x + 0.12 + r() * 0.14, y: H * 0.975, z: (r() - 0.5) * 0.2, pr: 0.56 * (S / 3.0) + 0.1, tp: topP });
          function tpx(p) { return p.x; }

          // pads: ragged clusters of needle cards spread over each cloud (kept thin and layered by the trunk branches)
          for (const pad of pads) {
            const nb = 11 + Math.floor(r() * 4);
            const topness = clamp((pad.y - H * 0.4) / (H * 0.6), 0, 1);
            for (let k = 0; k < nb; k++) {
              const th = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.70;
              const c = V(
                pad.x + Math.cos(th) * pad.pr * rr,
                pad.y + (r() - 0.5) * 0.18 + (rr < 0.35 ? 0.05 : 0),
                pad.z + Math.sin(th) * pad.pr * rr * 0.88,
              );
              const m = 0.21 + topness * 0.2 + (r() - 0.5) * 0.09;
              cluster(bPine, Tm, c, pad.pr * (0.78 + r() * 0.34), m, r, true);
            }
          }
        }
        stats.trees++;
        treeIdx++;
      }
    }
  }

  // ────────────────────────────────────────────────────────────── 8. CAR
  function buildCar() {
    const body = gb(CB, 'body');
    const glass = gb(CB, 'glass');
    const black = gb(CB, 'black');
    const chrome = gb(CB, 'chrome');
    const hub = gb(CB, 'hub');
    const lampB = gb(CB, 'lamp');
    const tailB = gb(CB, 'tail');
    const amberB = gb(CB, 'amber');
    const plateB = gb(CB, 'plate');
    const steelB = gb(CB, 'steel');
    const coneB = gb(CB, 'cone');
    const glowB = gb(CB, 'glow');

    // ── body shell: rounded side profile extruded across the width
    const shape = new THREE.Shape();
    shape.moveTo(-1.56, 0.30);
    shape.lineTo(1.50, 0.30);
    shape.quadraticCurveTo(1.67, 0.30, 1.705, 0.50);
    shape.quadraticCurveTo(1.735, 0.70, 1.60, 0.82);
    shape.quadraticCurveTo(1.34, 0.93, 1.00, 0.955);
    shape.quadraticCurveTo(0.77, 0.97, 0.55, 1.35);
    shape.quadraticCurveTo(0.46, 1.50, 0.26, 1.54);
    shape.lineTo(-0.88, 1.56);
    shape.quadraticCurveTo(-1.10, 1.56, -1.26, 1.42);
    shape.quadraticCurveTo(-1.48, 1.20, -1.62, 0.90);
    shape.quadraticCurveTo(-1.70, 0.72, -1.69, 0.55);
    shape.quadraticCurveTo(-1.68, 0.34, -1.56, 0.30);
    const BEV_T = 0.07, BEV_S = 0.045;
    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 1.50 - 2 * BEV_T, bevelEnabled: true, bevelThickness: BEV_T, bevelSize: BEV_S, bevelSegments: 3,
      curveSegments: 8, steps: 1,
    });
    bodyGeo.rotateY(-Math.PI / 2);     // shape x -> car +z (front)
    bodyGeo.computeBoundingBox();
    const bb = bodyGeo.boundingBox;
    bodyGeo.translate(-(bb.min.x + bb.max.x) / 2, 0, -(bb.min.z + bb.max.z) / 2);
    bodyGeo.computeBoundingBox();
    bodyGeo.computeVertexNormals();
    const HALF_W = (bodyGeo.boundingBox.max.x - bodyGeo.boundingBox.min.x) / 2;   // ≈ 0.75
    const roofY = bodyGeo.boundingBox.max.y;                                       // ≈ 1.605
    const noseZ = bodyGeo.boundingBox.max.z;                                       // ≈ 1.78
    body.add(bodyGeo, null);

    const sideX = HALF_W + 0.004;
    // side glass polygons (u = car z, v = y)
    const sidePoly = (pts, sign, col) => {
      const arr = pts.map(([u, v]) => V(sign * sideX, v, u));
      addFan(glass, arr, col);
    };
    const frontWin = [[0.86, 0.99], [0.52, 1.42], [-0.03, 1.47], [-0.03, 0.99]];
    const rearWin = [[-0.11, 0.99], [-0.11, 1.47], [-0.84, 1.47], [-1.19, 1.27], [-1.31, 0.99]];
    for (const sgn of [-1, 1]) {
      sidePoly(frontWin, sgn);
      sidePoly(rearWin, sgn);
      // window rubber trim (thin dark strips along bottom + B-pillar)
      black.add(GEO.box, M(sgn * (sideX + 0.001), 0.975, -0.3, 0, 0, 0, 0.008, 0.045, 2.1));
      black.add(GEO.box, M(sgn * (sideX + 0.001), 1.23, -0.07, 0, 0, 0, 0.008, 0.50, 0.075));
    }
    // windshield + rear glass (proud of the bevel-expanded shell)
    const ws = [
      V(-0.60, 1.03, 1.035), V(0.60, 1.03, 1.035), V(0.555, 1.40, 0.645), V(-0.555, 1.40, 0.645),
    ];
    addFan(glass, ws);
    const rw = [
      V(-0.56, 1.445, -1.305), V(0.56, 1.445, -1.305), V(0.60, 0.975, -1.67), V(-0.60, 0.975, -1.67),
    ];
    addFan(glass, rw);

    // ── wheels
    const wheels = [[-0.685, 1.05], [0.685, 1.05], [-0.685, -1.03], [0.685, -1.03]];
    const tireGeo = cylGeo(0.285, 0.285, 0.165, 20);
    const hubGeo = cylGeo(0.165, 0.165, 0.172, 14);
    const capGeo = cylGeo(0.05, 0.05, 0.18, 10);
    for (const [wx, wz] of wheels) {
      const sgn = Math.sign(wx);
      black.add(tireGeo, M(wx, 0.285, wz, 0, 0, Math.PI / 2));
      hub.add(hubGeo, M(wx, 0.285, wz, 0, 0, Math.PI / 2));
      black.add(capGeo, M(wx, 0.285, wz, 0, 0, Math.PI / 2));
      // wheel arch shadow disc on the body side
      black.add(GEO.circle, M(sgn * (HALF_W + 0.003), 0.30, wz, 0, sgn * Math.PI / 2, 0, 0.345, 0.345, 1));
      // lug bolts
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        black.add(GEO.ico, M(wx + sgn * 0.088, 0.285 + Math.sin(a) * 0.095, wz + Math.cos(a) * 0.095, 0, 0, 0, 0.008, 0.014, 0.014));
      }
    }

    // ── bumpers, grille, trim
    black.add(GEO.box, M(0, 0.395, 1.74, 0, 0, 0, 1.45, 0.155, 0.11));
    black.add(GEO.box, M(0, 0.495, 1.745, 0, 0, 0, 1.40, 0.06, 0.085));
    black.add(GEO.box, M(0, 0.305, 1.70, 0, 0, 0, 1.40, 0.07, 0.09));
    black.add(GEO.box, M(0, 0.42, -1.715, 0, 0, 0, 1.45, 0.16, 0.105));
    black.add(GEO.box, M(0, 0.315, -1.69, 0, 0, 0, 1.4, 0.07, 0.08));
    // grille + chrome bars
    black.add(GEO.box, M(0, 0.72, noseZ - 0.015, 0, 0, 0, 0.60, 0.125, 0.05));
    for (const gy of [0.685, 0.72, 0.755]) chrome.add(GEO.box, M(0, gy, noseZ + 0.014, 0, 0, 0, 0.58, 0.011, 0.018));
    // side rub strips
    for (const sgn of [-1, 1]) {
      black.add(GEO.box, M(sgn * (HALF_W - 0.002), 0.455, 0.0, 0, 0, 0, 0.012, 0.04, 2.95));
      // door handles
      chrome.add(GEO.box, M(sgn * (HALF_W + 0.008), 0.88, 0.10, 0, 0, 0, 0.022, 0.028, 0.11));
      chrome.add(GEO.box, M(sgn * (HALF_W + 0.008), 0.88, -0.62, 0, 0, 0, 0.022, 0.028, 0.11));
      // seams (thin dark vertical strips)
      black.add(GEO.box, M(sgn * (HALF_W + 0.001), 0.62, -0.07, 0, 0, 0, 0.006, 0.5, 0.012));
      black.add(GEO.box, M(sgn * (HALF_W + 0.001), 0.62, -1.27, 0, 0, 0, 0.006, 0.38, 0.012));
    }
    // mirrors
    for (const sgn of [-1, 1]) {
      black.add(GEO.box, M(sgn * 0.835, 1.03, 0.72, 0, 0, 0, 0.085, 0.095, 0.15));
      black.add(GEO.box, M(sgn * 0.762, 0.985, 0.74, 0, 0, 0, 0.07, 0.03, 0.05));
      chrome.add(GEO.box, M(sgn * 0.835, 1.03, 0.648, 0, 0, 0, 0.07, 0.075, 0.012));
    }
    // antenna
    black.add(cylGeo(0.004, 0.007, 0.62, 5), M(0.46, roofY + 0.26, -0.82, -0.42, 0, 0));
    // wipers
    for (const sgn of [-1, 1]) {
      black.add(GEO.box, M(sgn * 0.2, 1.085, 1.01, 0.355, 0, sgn * 0.12, 0.36, 0.012, 0.016));
    }

    // ── headlights (round sealed-beam) + signals + tail lights
    const HL_X = 0.505, HL_Y = 0.72, HL_Z = noseZ - 0.03;
    const bezelGeo = new THREE.CylinderGeometry(0.128, 0.135, 0.05, 18);
    for (const sgn of [-1, 1]) {
      chrome.add(bezelGeo, M(sgn * HL_X, HL_Y, HL_Z, Math.PI / 2, 0, 0));
      lampB.add(GEO.circle, M(sgn * HL_X, HL_Y, HL_Z + 0.032, 0, 0, 0, 0.103, 0.103, 1));
      amberB.add(GEO.box, M(sgn * 0.665, 0.575, 1.70, 0, 0, 0, 0.085, 0.055, 0.06));
      // tail lights
      tailB.add(GEO.box, M(sgn * 0.60, 0.93, -1.70, 0, 0, 0, 0.085, 0.24, 0.05));
      amberB.add(GEO.box, M(sgn * 0.60, 0.80, -1.71, 0, 0, 0, 0.085, 0.055, 0.05));
    }
    // plates (front on bumper, rear on hatch)
    addQuadUV(plateB, M(0, 0.405, 1.802), 0.33, 0.165, 0, 0, 1, 1);
    plateB.add(GEO.box, M(0, 0.405, 1.795, 0, 0, 0, 0.35, 0.18, 0.012), COL(0x2a2c2e));
    addQuadUV(plateB, M(0, 0.60, -1.772, 0, Math.PI, 0), 0.33, 0.165, 0, 0, 1, 1);
    plateB.add(GEO.box, M(0, 0.60, -1.765, 0, 0, 0, 0.35, 0.18, 0.012), COL(0x2a2c2e));
    // exhaust
    steelB.add(cylGeo(0.028, 0.028, 0.16, 8), M(-0.42, 0.25, -1.70, Math.PI / 2, 0, 0));
    // rear chrome strip + badge
    chrome.add(GEO.box, M(0, 0.80, -1.72, 0, 0, 0, 0.72, 0.022, 0.03));

    // ── headlight beams (soft additive cones) + road glow + halo sprites
    for (const sgn of [-1, 1]) {
      const pts = sampleSpline([
        V(sgn * HL_X, HL_Y, HL_Z + 0.04), V(sgn * HL_X * 0.92, 0.70, 3.2), V(sgn * HL_X * 0.8, 0.64, 7.5), V(sgn * HL_X * 0.66, 0.56, 13.5),
      ], 8);
      addTube(coneB, pts, 0.065, 0.92, 12);
    }
    // soft pool on the road ahead
    const glowGeo = new THREE.PlaneGeometry(3.0, 6.4);
    glowGeo.rotateX(-Math.PI / 2);
    glowB.add(glowGeo, M(0, 0.025, 5.1));
    // halo sprites
    for (const sgn of [-1, 1]) {
      const sp = new THREE.Sprite(headHaloMat);
      sp.position.set(sgn * HL_X, HL_Y, HL_Z + 0.06);
      sp.scale.set(1.75, 1.75, 1);
      sp.userData.baseScale = 1.75;
      carGroup.add(sp);
      headHalos.push(sp);
      stats.halos++;
    }

    // ── SpotLights (warm white, toward the walker)
    const spotDefs = [
      { x: -HL_X, tx: 0.15, tz: 22.0 },
      { x: HL_X, tx: -0.15, tz: 22.0 },
    ];
    for (const sd of spotDefs) {
      const sp = new THREE.SpotLight(0xffe2b8, 1400, 70, 0.37, 0.72, 2);
      sp.position.set(sd.x, HL_Y, noseZ + 0.05);
      sp.target.position.set(sd.tx, 0.05, sd.tz);
      sp.castShadow = false;
      carGroup.add(sp);
      carGroup.add(sp.target);
      sp.userData.base = 1400;
      spotLights.push(sp);
      lights.push(sp);
      stats.spotLights++;
    }

    // ── assemble meshes into carGroup
    const addTo = (dict, name, mat, opts) => {
      const b = dict[name];
      if (!b || b.tris === 0) return null;
      const m = b.build(mat, { name: `car-${name}`, ...opts });
      carGroup.add(m);
      return m;
    };
    addTo(CB, 'body', mats.carBody, { castShadow: true });
    addTo(CB, 'glass', mats.carGlass, { castShadow: true, receiveShadow: false });
    addTo(CB, 'black', mats.carBlack, { castShadow: true });
    addTo(CB, 'chrome', mats.carChrome, { castShadow: false });
    addTo(CB, 'hub', mats.carHub, { castShadow: false });
    addTo(CB, 'lamp', mats.carLamp, { castShadow: false, receiveShadow: false });
    addTo(CB, 'tail', mats.carTail, { castShadow: false, receiveShadow: false });
    addTo(CB, 'amber', mats.carAmber, { castShadow: false, receiveShadow: false });
    addTo(CB, 'plate', mats.carPlate, { castShadow: false });
    addTo(CB, 'steel', mats.steel, { castShadow: false });
    const coneMesh = addTo(CB, 'cone', coneMat, { castShadow: false, receiveShadow: false, renderOrder: 6 });
    if (coneMesh) coneMeshes.push(coneMesh);
    const glowMesh = addTo(CB, 'glow', carGlowMat, { castShadow: false, receiveShadow: false, renderOrder: 5 });
    if (glowMesh) coneMeshes.push(glowMesh);

    // place at CAR (path space). heading π -> front faces -z (toward walker)
    const cp = pathPoint(CAR.z, CAR.lateral, 0);
    carGroup.position.set(cp.x, 0, cp.z);
    carGroup.rotation.y = pathAngle(CAR.z) + CAR.heading;
  }

  // ────────────────────────────────────────────────────────────── 9. EXTRAS
  function buildVending() {
    const bBody = gb(B, 'vendBody');
    const bWhite = gb(B, 'vendWhite');
    const bFront = gb(B, 'vendFront');
    const bCem = gb(B, 'cement');
    const bDark = gb(B, 'plastic');
    const zC = 16.76;
    const facL = FACADE_OFFSET;  // left house L7 has zero setback
    let setL = 0.0;
    for (const h of HOUSE_PLOTS) {
      if (h.side === -1 && zC >= h.z0 && zC <= h.z1) { setL = h.setback; break; }
    }
    const wallL = FACADE_OFFSET + setL;
    const W = 0.96, Hh = 1.74, D = 0.62;
    const latC = -(wallL - 0.02 - D / 2);
    const baseY = CURB_Y + 0.012;
    const Fv = facadeFrame(zC, latC, baseY, -1); // +z toward road, +x along facade
    // concrete pad bridging the gutter
    const padLatAbs = 1.74;
    bCem.add(GEO.box, mul(frame(zC, -padLatAbs, 0, 0), M(0, -0.035, 0, 0, 0, 0, 0.78, 0.21, 1.10)));
    // body
    bDark.add(GEO.box, mul(Fv, M(0, 0.035, 0, 0, 0, 0, 1.0, 0.07, 0.64)));
    bBody.add(GEO.box, mul(Fv, M(0, 0.07 + Hh / 2, 0, 0, 0, 0, W, Hh, D - 0.02)));
    bDark.add(GEO.box, mul(Fv, M(0, 0.07 + Hh + 0.02, 0, 0, 0, 0, W + 0.04, 0.04, D + 0.02)));
    // thin white side stripes
    for (const sgn of [-1, 1]) {
      bWhite.add(GEO.box, mul(Fv, M(sgn * (W / 2 + 0.002), 0.86, 0.0, 0, 0, 0, 0.006, 0.07, D * 0.80)));
      bWhite.add(GEO.box, mul(Fv, M(sgn * (W / 2 + 0.002), 1.66, 0.0, 0, 0, 0, 0.006, 0.07, D * 0.80)));
    }
    // glowing front panel
    addQuadUV(bFront, mul(Fv, M(0, 0.07 + Hh / 2 + 0.005, (D - 0.02) / 2 + 0.013)), 0.92, 1.69, 0, 0, 1, 1);
    // recycling bin / crate beside it (simple white crate with bottles? keep a small stack crate)
    // cool light (kept ~1.3 m off the front panel so the white cabinet face does not blow out)
    const lp = pathPoint(zC + 0.1, -0.92, 1.15);
    const pl = new THREE.PointLight(0xd6e6ff, 2.3, 6.5, 2);
    pl.position.set(lp.x, lp.y, lp.z);
    pl.castShadow = false;
    pl.userData.base = 2.3;
    group.add(pl);
    lights.push(pl);
    lampLights.push(pl); // included in lamp intensity loop? flagged below
    pl.userData.vend = true;
    stats.pointLights++;
    // soft cool spill on the ground in front
    const g = new THREE.PlaneGeometry(1.5, 2.0);
    g.rotateX(-Math.PI / 2);
    const fm = frame(zC + 0.05, -1.08, 0.018, 0);
    const mesh = new THREE.Mesh(g, vendGlowMat);
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(fm);
    mesh.renderOrder = 5;
    mesh.name = 'vend-glow';
    group.add(mesh);
    vendGlowMesh = mesh;
  }
  let vendGlowMesh = null;

  function buildMirror() {
    const bSteel = gb(B, 'poleSteel');
    const bOrange = gb(B, 'mirrorOrange');
    const bGlass = gb(B, 'mirrorGlass');
    const zM = 27.0, latM = 1.90;
    const Fp = frame(zM, latM, CURB_Y);
    bSteel.add(cylGeo(0.036, 0.045, 2.86, 10), mul(Fp, M(0, 1.43, 0)));
    bSteel.add(cylGeo(0.06, 0.075, 0.28, 10), mul(Fp, M(0, 0.14, 0)));
    bSteel.add(GEO.ico, mul(Fp, M(0, 2.88, 0, 0, 0, 0, 0.05, 0.04, 0.05)));

    // mirror head frame, facing down-alley toward the walker, turned slightly toward road
    const a = pathAngle(zM);
    let Fm = frame(zM, latM, CURB_Y + 2.60, a + Math.PI - 0.22);
    Fm = mul(Fm, M(0, 0, 0, 0.105, 0, 0));
    Fm = mul(Fm, M(0, 0, 0.10));
    // back plate + rim
    bOrange.add(cylGeo(0.31, 0.31, 0.05, 22), mul(Fm, M(0, 0, -0.04, Math.PI / 2, 0, 0)));
    const rimGeo = new THREE.TorusGeometry(0.30, 0.032, 8, 24);
    bOrange.add(rimGeo, mul(Fm, M(0, 0, 0.004)));
    // convex glass cap
    const capR = 0.70, capA = 0.4037;
    const capGeo = new THREE.SphereGeometry(capR, 24, 10, 0, Math.PI * 2, 0, capA);
    capGeo.rotateX(Math.PI / 2);
    bGlass.add(capGeo, mul(Fm, M(0, 0, -capR * Math.cos(capA) + 0.01)));
    // back bracket / clamp on pole
    const poleTopY = CURB_Y + 2.62;
    const bp = pathPoint(zM, latM, poleTopY);
    const FmW = mul(frame(zM, latM, CURB_Y + 2.60, a + Math.PI - 0.22), M(0, 0, 0));
    bSteel.add(GEO.box, mul(Fm, M(0, 0, -0.15, 0, 0, 0, 0.055, 0.055, 0.22)));
    bSteel.add(cylGeo(0.055, 0.055, 0.07, 10, true), mul(Fp, M(0, 2.60, 0)));
    bSteel.add(GEO.box, mul(Fm, M(0, -0.02, -0.085, 0, 0, 0, 0.04, 0.22, 0.04)));
    // small orange reflector plate under the mirror
    bOrange.add(GEO.box, mul(Fm, M(0, -0.42, -0.02, 0, 0, 0, 0.24, 0.09, 0.02)));
  }

  function buildBicycle() {
    const fr = gb(B, 'bikeFrame');
    const tire = gb(B, 'bikeTire');
    const st = gb(B, 'bikeSteel');
    const sad = gb(B, 'bikeSaddle');
    const zB = -3.35, latB = 1.92;
    let Fb = frame(zB, latB, CURB_Y, 0);
    Fb = mul(Fb, M(0, 0, 0, 0, 0, -0.15));   // lean toward wall (local +x = lateral+)

    const wz = 0.53, wy = 0.31;
    // wheels
    const tireGeo = new THREE.TorusGeometry(0.283, 0.026, 6, 20);
    const rimGeo = new THREE.TorusGeometry(0.255, 0.009, 5, 20);
    const spokeGeo = cylGeo(0.0035, 0.0035, 0.50, 4);
    for (const sgn of [-1, 1]) {
      const wzs = sgn * wz;
      tire.add(tireGeo, mul(Fb, M(0, wy, wzs, 0, Math.PI / 2, 0)));
      st.add(rimGeo, mul(Fb, M(0, wy, wzs, 0, Math.PI / 2, 0)));
      for (let k = 0; k < 6; k++) st.add(spokeGeo, mul(Fb, M(0, wy, wzs, k * Math.PI / 6, 0, 0)));
      st.add(cylGeo(0.02, 0.02, 0.09, 8), mul(Fb, M(0, wy, wzs, 0, 0, Math.PI / 2)));
      // fender arc over the top of the wheel
      const fg = new THREE.TorusGeometry(0.342, 0.02, 5, 12, Math.PI * 0.92);
      fg.rotateY(Math.PI / 2);
      fg.rotateX(0.12);
      fr.add(fg, mul(Fb, M(0, wy, wzs)));
    }
    // frame tubes
    const T = (pts, r0, r1, segs, batch = fr) => addTube(batch, sampleSpline(pts.map((p) => p.clone().applyMatrix4(Fb)), segs), r0, r1, 6);
    T([V(0, 0.27, 0.02), V(0, 0.50, -0.02), V(0, 0.86, -0.15)], 0.019, 0.019, 6);                 // seat tube
    T([V(0, 0.74, 0.36), V(0, 0.60, 0.27), V(0, 0.40, 0.14), V(0, 0.27, 0.02)], 0.021, 0.021, 7); // down tube (step-through)
    T([V(0, 0.66, 0.33), V(0, 0.56, 0.20), V(0, 0.42, 0.02)], 0.016, 0.016, 5);                    // secondary tube
    T([V(0, 0.70, 0.37), V(0, 0.52, 0.45), V(0, wy, wz)], 0.017, 0.013, 6);                        // fork
    st.add(cylGeo(0.024, 0.024, 0.22, 8), mul(Fb, M(0, 0.78, 0.345, 0.42, 0, 0)));                  // head tube
    for (const sx of [-1, 1]) {
      T([V(sx * 0.035, 0.28, 0.02), V(sx * 0.045, 0.295, -0.28), V(sx * 0.045, wy, -wz)], 0.012, 0.011, 4);
      T([V(sx * 0.02, 0.76, -0.12), V(sx * 0.045, 0.55, -0.33), V(sx * 0.045, wy, -wz)], 0.011, 0.010, 4);
    }
    // stem + handlebar
    T([V(0, 0.86, 0.335), V(0, 0.93, 0.30), V(0, 1.015, 0.25)], 0.014, 0.014, 4, st);
    T([V(-0.27, 1.035, 0.11), V(-0.21, 1.03, 0.22), V(0, 1.015, 0.265), V(0.21, 1.03, 0.22), V(0.27, 1.035, 0.11)], 0.013, 0.013, 8, st);
    tire.add(cylGeo(0.019, 0.019, 0.11, 8), mul(Fb, M(-0.30, 1.036, 0.085, Math.PI / 2, 0, 0.35)));
    tire.add(cylGeo(0.019, 0.019, 0.11, 8), mul(Fb, M(0.30, 1.036, 0.085, Math.PI / 2, 0, -0.35)));
    // saddle
    sad.add(GEO.box, mul(Fb, M(0, 0.915, -0.165, 0, 0, 0, 0.17, 0.065, 0.26)));
    sad.add(GEO.box, mul(Fb, M(0, 0.905, -0.055, 0, 0, 0, 0.06, 0.045, 0.16)));
    st.add(cylGeo(0.012, 0.012, 0.12, 6), mul(Fb, M(0, 0.87, -0.155, 0.15, 0, 0)));
    // front basket (wire frame)
    const bx = 0, by = 0.92, bz = 0.60, bw = 0.30, bh = 0.19, bd = 0.30;
    for (const yy of [by - bh / 2, by + bh / 2]) {
      st.add(GEO.box, mul(Fb, M(bx, yy, bz + bd / 2, 0, 0, 0, bw, 0.016, 0.016)));
      st.add(GEO.box, mul(Fb, M(bx, yy, bz - bd / 2, 0, 0, 0, bw, 0.016, 0.016)));
      st.add(GEO.box, mul(Fb, M(bx - bw / 2, yy, bz, 0, 0, 0, 0.016, 0.016, bd)));
      st.add(GEO.box, mul(Fb, M(bx + bw / 2, yy, bz, 0, 0, 0, 0.016, 0.016, bd)));
    }
    for (const [cx, cz] of [[-bw / 2, -bd / 2], [bw / 2, -bd / 2], [-bw / 2, bd / 2], [bw / 2, bd / 2]]) {
      st.add(GEO.box, mul(Fb, M(cx, by, bz + cz, 0, 0, 0, 0.014, bh, 0.014)));
    }
    // mid wire bands
    for (const yy of [by - 0.03, by + 0.03]) {
      st.add(GEO.box, mul(Fb, M(bx, yy, bz + bd / 2, 0, 0, 0, bw, 0.008, 0.008)));
      st.add(GEO.box, mul(Fb, M(bx, yy, bz - bd / 2, 0, 0, 0, bw, 0.008, 0.008)));
      st.add(GEO.box, mul(Fb, M(bx - bw / 2, yy, bz, 0, 0, 0, 0.008, 0.008, bd)));
      st.add(GEO.box, mul(Fb, M(bx + bw / 2, yy, bz, 0, 0, 0, 0.008, 0.008, bd)));
    }
    st.add(GEO.box, mul(Fb, M(bx, by - bh / 2 + 0.01, bz, 0, 0, 0, bw, 0.012, bd)));
    // basket stays to fork
    st.add(GEO.box, mul(Fb, M(0, 0.85, 0.44, 0.9, 0, 0, 0.016, 0.016, 0.16)));
    // rear rack
    for (const sx of [-0.075, 0.075]) {
      st.add(GEO.box, mul(Fb, M(sx, 0.70, -0.54, 0, 0, 0, 0.014, 0.014, 0.42)));
      T([V(sx, 0.70, -0.66), V(sx, wy, -wz)], 0.008, 0.008, 2, st);
    }
    for (const zz of [-0.36, -0.54, -0.72]) st.add(GEO.box, mul(Fb, M(0, 0.70, zz, 0, 0, 0, 0.16, 0.012, 0.014)));
    // chain guard + crank + pedals + kickstand
    fr.add(GEO.box, mul(Fb, M(0.062, 0.305, -0.24, 0, 0, 0, 0.014, 0.12, 0.48)));
    st.add(cylGeo(0.075, 0.075, 0.03, 12), mul(Fb, M(0.05, 0.27, 0.02, 0, 0, Math.PI / 2)));
    st.add(GEO.box, mul(Fb, M(0.085, 0.19, 0.08, 0, 0, 0, 0.016, 0.18, 0.022)));
    tire.add(GEO.box, mul(Fb, M(0.13, 0.105, 0.08, 0, 0, 0, 0.09, 0.025, 0.06)));
    tire.add(GEO.box, mul(Fb, M(-0.085, 0.35, -0.04, 0, 0, 0, 0.016, 0.18, 0.022)));
    tire.add(GEO.box, mul(Fb, M(-0.13, 0.435, -0.04, 0, 0, 0, 0.09, 0.025, 0.06)));
    T([V(0.05, 0.28, -0.42), V(0.14, 0.13, -0.50), V(0.21, 0.01, -0.52)], 0.01, 0.01, 3, st);
  }

  // ─────────────────────────────────────────────────────────────── run builders
  let insGeoBuilt = null;
  // pole insulators are needed by buildPoles only; we keep the handle for nothing else
  // (build order matters only for batches)
  buildPoles();
  buildWires();
  buildLamps();
  buildACUnits();
  buildNameplates();
  buildPlants();
  buildTrees();
  buildCar();
  buildVending();
  buildMirror();
  buildBicycle();

  // ─────────────────────────────────────────────────────────────── finalize meshes
  const meshes = [];
  let triTotal = 0;
  function finalize(dict, target, batchName, material, opts = {}) {
    const b = dict[batchName];
    if (!b || b.tris === 0) return null;
    const mesh = b.build(material, { name: `prop-${batchName}`, ...opts });
    target.add(mesh);
    meshes.push(mesh);
    triTotal += b.tris;
    return mesh;
  }
  const WB = (n, m, o) => finalize(B, group, n, m, o);
  const FB = (n, m, o) => finalize(F, fineGroup, n, m, o);

  WB('poleConcrete', mats.concrete, { castShadow: true });
  WB('poleMetal', mats.metalDark, { castShadow: true });
  WB('poleSteel', mats.steel, { castShadow: true });
  WB('polePorcelain', mats.porcelain, { castShadow: true });
  WB('poleTransformer', mats.transformer, { castShadow: true });
  WB('poleHazard', mats.hazard, { castShadow: false });
  WB('polePlate', mats.polePlate, { castShadow: false });
  WB('wires', mats.wire, { castShadow: false, receiveShadow: false });
  WB('lampEnamel', mats.enamel, { castShadow: true });
  WB('lampGlow', mats.lampInner, { castShadow: false, receiveShadow: false });
  WB('lampBulb', mats.bulb, { castShadow: false, receiveShadow: false });
  WB('acBody', mats.acBody, { castShadow: true });
  WB('acGrille', mats.acGrille, { castShadow: false });
  WB('acPipe', mats.pipe, { castShadow: false });
  WB('plastic', mats.plastic, { castShadow: false });
  WB('npWood', mats.wood, { castShadow: true });
  WB('npFrame', mats.metalDark, { castShadow: true });
  WB('npName', mats.nameAtlas, { castShadow: false });
  WB('npAddr', mats.addrAtlas, { castShadow: false });
  WB('npMailRed', mats.mailRed, { castShadow: true });
  WB('npMailSteel', mats.mailSteel, { castShadow: true });
  WB('npLabel', mats.acBody, { castShadow: false });
  WB('potTerra', mats.terracotta, { castShadow: true });
  WB('potGlaze', mats.blueGlaze, { castShadow: true });
  WB('potBlack', mats.blackPot, { castShadow: true });
  WB('potCement', mats.cement, { castShadow: true });
  WB('soil', mats.soil, { castShadow: false });
  WB('leaves', mats.leaves, { castShadow: false });
  WB('bark', mats.bark, { castShadow: true });
  WB('canopyBroad', mats.broadCanopy, { castShadow: true });
  WB('canopyPine', mats.pineCanopy, { castShadow: true });
  WB('cement', mats.cement, { castShadow: true });
  WB('vendBody', mats.vendBody, { castShadow: true });
  WB('vendWhite', mats.vendWhite, { castShadow: false });
  WB('vendFront', mats.vendFront, { castShadow: false, receiveShadow: false });
  WB('mirrorOrange', mats.mirrorOrange, { castShadow: true });
  WB('mirrorGlass', mats.mirrorGlass, { castShadow: false });

  FB('flowers', mats.flowers, { castShadow: false });
  WB('bikeFrame', mats.bikeFrame, { castShadow: true });
  WB('bikeTire', mats.bikeTire, { castShadow: true });
  WB('bikeSteel', mats.steel, { castShadow: true });
  WB('bikeSaddle', mats.saddle, { castShadow: true });

  scene.add(group);

  // ─────────────────────────────────────────────────────────────── quality & update
  let quality = qualityOpt;
  const allHalos = [...lampHalos, ...headHalos];
  function applyQuality() {
    const low = quality === 'low' || quality === 0;
    const med = quality === 'medium' || quality === 1;
    fineGroup.visible = !low;
    for (const c of coneMeshes) c.visible = !low;
    if (vendGlowMesh) vendGlowMesh.visible = !low;
    const hs = low ? 0.55 : med ? 0.82 : 1.0;
    for (const sp of allHalos) {
      const b = sp.userData.baseScale;
      sp.scale.set(b * hs, b * hs, 1);
    }
    for (const l of lights) {
      if (l.isPointLight) l.intensity = l.userData.base * (low ? 0.82 : 1);
      else if (l.isSpotLight) l.intensity = l.userData.base * (low ? 0.6 : 1);
    }
    lampHaloMat.opacity = (low ? 0.36 : 0.5);
  }

  function update(time) {
    const t = time || 0;
    // gentle living flicker on lamp halos / filament (no allocations)
    lampHaloMat.opacity = (quality === 'low' ? 0.36 : 0.5) * (0.93 + 0.045 * Math.sin(t * 11.3) + 0.028 * Math.sin(t * 5.1 + 1.3));
    headHaloMat.opacity = 0.8 * (0.96 + 0.03 * Math.sin(t * 2.3 + 0.4) + 0.012 * Math.sin(t * 17.0));
    coneMat.uniforms.uOpacity.value = 0.05 * (0.92 + 0.05 * Math.sin(t * 3.3 + 0.5));
  }

  function setQuality(q) {
    quality = q;
    applyQuality();
  }
  applyQuality();

  const tBuild1 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const drawCalls = meshes.length + allHalos.length + 2; // +2 for light-cone/glow meshes & sprites counted
  const info = {
    ...stats,
    meshes: meshes.length,
    drawCalls: group.children.reduce((acc, c) => acc + (c.isMesh || c.isSprite ? 1 : c.isGroup ? c.children.reduce((a2, c2) => a2 + (c2.isMesh || c2.isSprite ? 1 : 0), 0) : 0), 0),
    triangles: triTotal,
    buildMs: +(tBuild1 - tBuild0).toFixed(1),
    lampFixtures: lampHeadList.length,
  };

  return {
    group,
    update,
    lights,
    car: {
      group: carGroup,
      position: carGroup.position,
      rotationY: carGroup.rotation.y,
      spotlights: spotLights,
    },
    setQuality,
    info,
  };
}

// ═════════════════════════════════════════════════════════════════════════════
// 2. Procedural canvas painters (passed to textures.canvasTexture)
// ═════════════════════════════════════════════════════════════════════════════
function drawHazardWrap(ctx, w, h) {
  // tileable diagonal yellow/black hazard stripes (period divides w and h)
  ctx.fillStyle = '#16130f';
  ctx.fillRect(0, 0, w, h);
  const sw = 32, period = 64;
  for (let k = -h - period; k < w + period; k += period) {
    ctx.fillStyle = '#d6a51a';
    ctx.beginPath();
    ctx.moveTo(k, 0); ctx.lineTo(k + sw, 0); ctx.lineTo(k + sw + h, h); ctx.lineTo(k + h, h);
    ctx.closePath(); ctx.fill();
  }
  const r = mulberry32(7001);
  // scuffs, dirt and wear
  for (let i = 0; i < 340; i++) {
    ctx.fillStyle = `rgba(${22 + (r() * 34) | 0},${19 + (r() * 24) | 0},${15 + (r() * 14) | 0},${0.07 + r() * 0.3})`;
    const x = r() * w, y = r() * h, s = 2 + r() * 15;
    ctx.fillRect(x, y, s, s * (0.35 + r()));
  }
  // thin scratches
  for (let i = 0; i < 30; i++) {
    ctx.strokeStyle = `rgba(20,17,13,${0.15 + r() * 0.25})`;
    ctx.lineWidth = 1 + r();
    const x = r() * w, y = r() * h;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 26, y + 18 + r() * 50); ctx.stroke();
  }
  // grime rising from the bottom
  const g = ctx.createLinearGradient(0, h * 0.48, 0, h);
  g.addColorStop(0, 'rgba(16,13,10,0)'); g.addColorStop(1, 'rgba(16,13,10,0.78)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // damp patches
  for (let i = 0; i < 7; i++) {
    const x = r() * w, y = h * (0.4 + r() * 0.6), rr = 18 + r() * 34;
    const rg = ctx.createRadialGradient(x, y, 2, x, y, rr);
    rg.addColorStop(0, 'rgba(18,22,16,0.32)'); rg.addColorStop(1, 'rgba(18,22,16,0)');
    ctx.fillStyle = rg; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
}

function drawPolePlate(ctx, w, h) {
  ctx.fillStyle = '#e6e1d2'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#39424a'; ctx.lineWidth = 6; ctx.strokeRect(5, 5, w - 10, h - 10);
  ctx.fillStyle = '#22262a';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 34px ${FONT_MINCHO}`;
  ctx.fillText('本町二丁目', w / 2, h * 0.42);
  ctx.font = `700 20px ${FONT_SANS}`;
  ctx.fillText('電柱 No.14', w / 2, h * 0.78);
}

function drawACGrille(ctx, w, h) {
  const r = mulberry32(330);
  // aged ivory-grey plastic front panel (weathered, not white)
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#b3aea0'); g.addColorStop(0.6, '#9d988a'); g.addColorStop(1, '#7f7a6d');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // recessed bevel
  ctx.strokeStyle = 'rgba(60,58,50,0.55)'; ctx.lineWidth = 5; ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.strokeStyle = 'rgba(255,255,250,0.35)'; ctx.lineWidth = 2; ctx.strokeRect(9, 9, w - 18, h - 18);
  // fan recess (left)
  const fx = 126, fy = 148, fr = 116;
  const frg = ctx.createRadialGradient(fx - 18, fy - 22, 8, fx, fy, fr);
  frg.addColorStop(0, '#3a3f44'); frg.addColorStop(0.55, '#202327'); frg.addColorStop(1, '#0e0f11');
  ctx.fillStyle = frg;
  ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.fill();
  // fan blades hint
  ctx.save();
  ctx.beginPath(); ctx.arc(fx, fy, fr - 4, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = 'rgba(92,100,108,0.5)';
  for (let k = 0; k < 3; k++) {
    const a0 = k * (Math.PI * 2 / 3) + 0.4;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.arc(fx, fy, 100, a0, a0 + 0.72);
    ctx.quadraticCurveTo(fx + Math.cos(a0 + 0.5) * 40, fy + Math.sin(a0 + 0.5) * 40, fx, fy);
    ctx.fill();
  }
  ctx.restore();
  // fan guard rings + spokes
  ctx.strokeStyle = 'rgba(140,146,150,0.85)';
  for (const rr of [24, 46, 68, 90, 110, 116]) {
    ctx.lineWidth = rr === 116 ? 7 : 3.2;
    ctx.beginPath(); ctx.arc(fx, fy, rr, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.lineWidth = 3;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2 + 0.1;
    ctx.beginPath(); ctx.moveTo(fx + Math.cos(a) * 20, fy + Math.sin(a) * 20); ctx.lineTo(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr); ctx.stroke();
  }
  ctx.fillStyle = '#9aa1a6';
  ctx.beginPath(); ctx.arc(fx, fy, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4b5156';
  ctx.beginPath(); ctx.arc(fx, fy, 7, 0, Math.PI * 2); ctx.fill();
  // right side: vertical louver panel
  ctx.fillStyle = 'rgba(54,57,62,0.92)';
  ctx.fillRect(262, 34, 96, 176);
  ctx.fillStyle = 'rgba(160,166,170,0.75)';
  for (let k = 0; k < 9; k++) ctx.fillRect(268, 40 + k * 19, 84, 8);
  // brand strip + small label
  ctx.fillStyle = '#8b8e8c'; ctx.fillRect(264, 224, 92, 26);
  ctx.fillStyle = '#e8e6dc'; ctx.font = `700 18px ${FONT_SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('ALLEY', 310, 238);
  ctx.strokeStyle = 'rgba(70,70,66,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(248, 26); ctx.lineTo(248, h - 26); ctx.stroke();
  // dirt streaks / rust / screws
  for (let i = 0; i < 26; i++) {
    const x = r() * w;
    const sg = ctx.createLinearGradient(0, 0, 0, h);
    sg.addColorStop(0, 'rgba(80,66,48,0.0)'); sg.addColorStop(0.35, `rgba(80,66,48,${0.05 + r() * 0.14})`); sg.addColorStop(1, 'rgba(60,48,34,0.05)');
    ctx.fillStyle = sg; ctx.fillRect(x, 0, 1 + r() * 5, h);
  }
  const bgr = ctx.createLinearGradient(0, h - 46, 0, h);
  bgr.addColorStop(0, 'rgba(70,60,44,0)'); bgr.addColorStop(1, 'rgba(60,52,38,0.42)');
  ctx.fillStyle = bgr; ctx.fillRect(0, h - 46, w, 46);
  ctx.fillStyle = 'rgba(60,60,58,0.8)';
  for (const [sx, sy] of [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]]) {
    ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawVendingFront(ctx, w, h) {
  const r = mulberry32(9090);
  // warm off-white cabinet face (kept below paper-white so back-lighting does not clip it)
  const face = ctx.createLinearGradient(0, 0, 0, h);
  face.addColorStop(0, '#c2bcae'); face.addColorStop(1, '#9f998b');
  ctx.fillStyle = face; ctx.fillRect(0, 0, w, h);
  // header band
  const hg = ctx.createLinearGradient(0, 0, 0, 98);
  hg.addColorStop(0, '#a01f17'); hg.addColorStop(1, '#680f0b');
  ctx.fillStyle = hg; ctx.fillRect(0, 0, w, 98);
  ctx.fillStyle = '#fff3e2'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = `800 42px ${FONT_SANS}`;
  ctx.fillText('つめた〜い', 14, 40);
  ctx.fillStyle = '#ffd59c'; ctx.font = `800 22px ${FONT_SANS}`;
  ctx.fillText('COLD DRINKS', 18, 79);
  ctx.fillStyle = '#ffe9c4'; ctx.textAlign = 'right'; ctx.font = `800 26px ${FONT_SANS}`;
  ctx.fillText('DRINK', w - 14, 44);

  // display window
  const wx = 14, wy = 112, ww = w - 28, wh = 402;
  const bg = ctx.createLinearGradient(0, wy, 0, wy + wh);
  bg.addColorStop(0, '#8db8de'); bg.addColorStop(0.5, '#6f9dca'); bg.addColorStop(1, '#527ca8');
  ctx.fillStyle = '#22262b'; ctx.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
  ctx.fillStyle = bg; ctx.fillRect(wx, wy, ww, wh);
  // soft back-light glow
  const lg = ctx.createRadialGradient(w / 2, wy + wh * 0.4, 20, w / 2, wy + wh * 0.45, 260);
  lg.addColorStop(0, 'rgba(230,244,255,0.22)'); lg.addColorStop(1, 'rgba(230,244,255,0)');
  ctx.fillStyle = lg; ctx.fillRect(wx, wy, ww, wh);

  const CANS = [
    ['#c62a22', '#f2ecdc', '#f4c430'], ['#1f5fae', '#f0f2f4', '#e9b81c'], ['#2f8a3c', '#f0ead2', '#d23226'],
    ['#f0ece0', '#c62a22', '#1f5fae'], ['#5b3520', '#e8c98a', '#c62a22'], ['#e6ad1c', '#3a2c1a', '#e8e2d0'],
    ['#7a3b8f', '#f0e8f4', '#e2b22a'], ['#178a8a', '#eef4f0', '#e2602a'],
  ];
  const rows = 3;
  const rowH = 134;
  for (let row = 0; row < rows; row++) {
    const top = wy + 8 + row * rowH;
    const shelfH = 104;
    // shelf base shadow
    ctx.fillStyle = 'rgba(40,60,80,0.35)'; ctx.fillRect(wx + 4, top + shelfH - 6, ww - 8, 8);
    for (let k = 0; k < 6; k++) {
      const dx = wx + 14 + k * 57;
      const pal = CANS[(row * 3 + k * 2 + Math.floor(r() * 3)) % CANS.length];
      const isBottle = ((row + k) % 3 === 0);
      const dh = isBottle ? 96 : 78;
      const bw = 40;
      const dy = top + shelfH - dh - 4;
      // contact shadow
      ctx.fillStyle = 'rgba(20,30,40,0.35)'; ctx.beginPath(); ctx.ellipse(dx + bw / 2, top + shelfH - 4, bw * 0.52, 6, 0, 0, Math.PI * 2); ctx.fill();
      // body
      ctx.fillStyle = pal[0];
      _roundRect(ctx, dx, dy + (isBottle ? 22 : 0), bw, dh - (isBottle ? 22 : 0), isBottle ? 10 : 6); ctx.fill();
      if (isBottle) {
        ctx.fillStyle = pal[0]; ctx.fillRect(dx + 13, dy + 8, 14, 20);
        ctx.fillStyle = '#f4f2ea'; ctx.fillRect(dx + 11, dy, 18, 9);
        ctx.fillStyle = pal[1]; ctx.fillRect(dx, dy + 46, bw, 30);
      } else {
        // can: top rim + label band
        ctx.fillStyle = '#d9dcde'; ctx.fillRect(dx + 2, dy, bw - 4, 7);
        ctx.fillStyle = pal[1]; ctx.fillRect(dx, dy + dh * 0.34, bw, dh * 0.36);
      }
      // label emblem
      ctx.fillStyle = pal[2];
      ctx.beginPath(); ctx.ellipse(dx + bw / 2, dy + dh * 0.52, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.ellipse(dx + bw / 2 - 2, dy + dh * 0.52 - 3, 4, 5, 0, 0, Math.PI * 2); ctx.fill();
      // cylindrical shading
      const hl = ctx.createLinearGradient(dx, 0, dx + bw, 0);
      hl.addColorStop(0, 'rgba(255,255,255,0.42)'); hl.addColorStop(0.28, 'rgba(255,255,255,0.06)');
      hl.addColorStop(0.7, 'rgba(0,0,0,0.05)'); hl.addColorStop(1, 'rgba(0,0,0,0.38)');
      ctx.fillStyle = hl; _roundRect(ctx, dx, dy + (isBottle ? 22 : 0), bw, dh - (isBottle ? 22 : 0), 7); ctx.fill();
    }
    // shelf strip: hot/cold band + price buttons
    const sy = top + shelfH + 4;
    ctx.fillStyle = row === 2 ? '#b7241c' : '#1f5fb5';
    ctx.fillRect(wx + 2, sy, ww - 4, 16);
    ctx.fillStyle = '#fff3e0'; ctx.font = `700 11px ${FONT_SANS}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(row === 2 ? 'あったか〜い' : 'つめた〜い', wx + 62, sy + 8.5);
    ctx.fillStyle = '#ffd76a'; ctx.fillText('¥130', wx + 150, sy + 8.5);
    for (let k = 0; k < 6; k++) {
      const bx = wx + 34 + k * 57;
      ctx.fillStyle = '#1c2025'; ctx.fillRect(bx - 20, sy + 19, 40, 11);
      ctx.fillStyle = k % 2 ? '#ff5c4c' : '#58b9ff'; ctx.fillRect(bx - 17, sy + 22, 14, 5);
      ctx.fillStyle = 'rgba(235,235,230,0.9)'; ctx.font = `700 9px ${FONT_SANS}`;
      ctx.fillText(['130', '150', '140'][k % 3], bx + 8, sy + 25);
    }
  }

  // lower control panel
  const py = wy + wh + 16;
  ctx.fillStyle = '#7d796e'; ctx.fillRect(14, py - 3, w - 28, h - py + 3 - 14);
  ctx.fillStyle = '#b4afa1'; ctx.fillRect(18, py + 1, w - 36, h - py - 18);
  // coin / bill mechanism
  ctx.fillStyle = '#9aa0a6'; _roundRect(ctx, 30, py + 18, 112, 128, 9); ctx.fill();
  ctx.fillStyle = '#757b80'; _roundRect(ctx, 34, py + 22, 104, 30, 6); ctx.fill();
  ctx.fillStyle = '#e8e6dc'; ctx.font = `700 15px ${FONT_SANS}`; ctx.textAlign = 'center'; ctx.fillText('¥ 10 50 100', 86, py + 38);
  ctx.fillStyle = '#202327'; ctx.fillRect(56, py + 64, 60, 9);       // coin slot
  ctx.fillRect(44, py + 86, 84, 15);                                  // bill slot
  ctx.fillStyle = '#3c4044'; ctx.fillRect(78, py + 112, 24, 26);       // coin return
  ctx.fillStyle = '#79e086'; ctx.fillRect(38, py + 128, 34, 12);
  ctx.fillStyle = '#f2cf36'; ctx.fillRect(86, py + 128, 34, 12);
  // pickup flap
  ctx.fillStyle = '#22252a'; _roundRect(ctx, 164, py + 22, 186, 124, 12); ctx.fill();
  ctx.fillStyle = '#353a40'; _roundRect(ctx, 172, py + 30, 170, 108, 9); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.font = `700 20px ${FONT_SANS}`; ctx.textAlign = 'center';
  ctx.fillText('取出口', 257, py + 86);
  // small stickers
  ctx.fillStyle = '#f4f0e4'; ctx.fillRect(232, py + 152, 52, 16);
  ctx.fillStyle = '#b4241b'; ctx.fillRect(w / 2 - 46, py + 154, 92, 14);
  // bottom red band
  const bb = ctx.createLinearGradient(0, h - 20, 0, h);
  bb.addColorStop(0, '#b4241b'); bb.addColorStop(1, '#77120e');
  ctx.fillStyle = bb; ctx.fillRect(0, h - 20, w, 20);
  // grime streaks
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = `rgba(50,44,36,${0.04 + r() * 0.07})`;
    ctx.fillRect(r() * w, 100 + r() * 260, 2 + r() * 3, 50 + r() * 110);
  }
}

function _roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCarPlate(ctx, w, h) {
  // kei-car yellow plate with black lettering
  ctx.fillStyle = '#e6c021'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#15140f'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.fillStyle = '#14130e';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 30px ${FONT_SANS}`;
  ctx.fillText('和泉 580', w / 2, 34);
  ctx.font = `800 50px ${FONT_SANS}`;
  ctx.fillText('あ 12-34', w / 2, 90);
  // grime
  const g = ctx.createLinearGradient(0, h * 0.5, 0, h);
  g.addColorStop(0, 'rgba(40,34,20,0)'); g.addColorStop(1, 'rgba(40,34,20,0.28)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

function drawHalo(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0.0, 'rgba(255,252,246,0.95)');
  g.addColorStop(0.10, 'rgba(255,240,220,0.62)');
  g.addColorStop(0.26, 'rgba(255,226,192,0.30)');
  g.addColorStop(0.50, 'rgba(255,214,170,0.11)');
  g.addColorStop(0.76, 'rgba(255,204,156,0.03)');
  g.addColorStop(1.0, 'rgba(255,200,150,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

function drawLeafSprig(ctx, w, h) {
  // airy broadleaf spray for crossed-leaf cards: twigs fanning out of the centre,
  // individual leaves along them with real gaps of transparency (alpha-tested, ragged silhouette)
  ctx.clearRect(0, 0, w, h);
  const r = mulberry32(4411);
  const cx = w * 0.5, cy = h * 0.5;
  const leaf = (x, y, ang, len, wid, g) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = `rgb(${(g * 0.66) | 0},${g | 0},${(g * 0.78) | 0})`;
    ctx.beginPath();
    ctx.moveTo(-len * 0.22, 0);
    ctx.quadraticCurveTo(len * 0.3, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.3, wid, -len * 0.22, 0);
    ctx.fill();
    ctx.strokeStyle = `rgba(${Math.min(255, (g * 0.95) | 0)},${Math.min(255, (g * 1.28) | 0)},${(g * 1.0) | 0},0.5)`;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-len * 0.1, 0); ctx.lineTo(len * 0.84, 0); ctx.stroke();
    ctx.restore();
  };
  const twigs = [];
  const NB = 7;
  for (let b = 0; b < NB; b++) {
    const a = (b / NB) * Math.PI * 2 + (r() - 0.5) * 0.55 + 0.2;
    const L = 88 + r() * 30;
    const bend = (r() - 0.5) * 0.7;
    twigs.push({
      sx: cx + Math.cos(a) * (8 + r() * 10), sy: cy + Math.sin(a) * (8 + r() * 10),
      mx: cx + Math.cos(a + bend * 0.22) * L * 0.52, my: cy + Math.sin(a + bend * 0.22) * L * 0.52,
      ex: cx + Math.cos(a + bend * 0.5) * Math.min(L, 112), ey: cy + Math.sin(a + bend * 0.5) * Math.min(L, 112),
    });
  }
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgb(72,78,66)'; ctx.lineWidth = 2.6;
  for (const t of twigs) {
    ctx.beginPath(); ctx.moveTo(t.sx, t.sy); ctx.quadraticCurveTo(t.mx, t.my, t.ex, t.ey); ctx.stroke();
  }
  // leaves hang off each twig on alternating sides
  for (const t of twigs) {
    const steps = 6;
    for (let k = 1; k <= steps; k++) {
      const u = k / steps, iu = 1 - u;
      const px = iu * iu * t.sx + 2 * iu * u * t.mx + u * u * t.ex;
      const py = iu * iu * t.sy + 2 * iu * u * t.my + u * u * t.ey;
      const dir = Math.atan2(2 * iu * (t.my - t.sy) + 2 * u * (t.ey - t.my), 2 * iu * (t.mx - t.sx) + 2 * u * (t.ex - t.mx));
      const sgn = k % 2 ? 1 : -1;
      const len = 19 - u * 5 + r() * 5, wid = len * (0.42 + r() * 0.12);
      leaf(px + (r() - 0.5) * 4, py + (r() - 0.5) * 4, dir + sgn * (0.72 + r() * 0.42), len, wid, (u < 0.45 ? 84 : 100) + r() * 34);
      if (r() < 0.7) {
        const l2 = 16 - u * 4 + r() * 5;
        leaf(px, py, dir - sgn * (0.74 + r() * 0.4), l2, l2 * 0.46, (u < 0.45 ? 80 : 96) + r() * 34);
      }
    }
    for (let k = 0; k < 3; k++) leaf(t.ex + (r() - 0.5) * 9, t.ey + (r() - 0.5) * 9, r() * 6.28, 14 + r() * 5, 7.5, 104 + r() * 32);
  }
  // a few filler leaves so the heart of the card is not hollow
  for (let k = 0; k < 20; k++) {
    const a = r() * 6.28, rad = Math.pow(r(), 0.7) * 50;
    leaf(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, r() * 6.28, 15 + r() * 6, 7.5 + r() * 2, 74 + r() * 34);
  }
}

function drawPineSprig(ctx, w, h) {
  // pine needle sprays: fans of long needles radiating from scattered tuft hearts (alpha-tested, airy)
  ctx.clearRect(0, 0, w, h);
  const r = mulberry32(883);
  ctx.lineCap = 'round';
  const tuft = (cx, cy, R, n, g) => {
    const base = r() * Math.PI * 2;
    // small dark heart (kept in the blue-green family) so tufts survive alpha-test mip erosion
    ctx.fillStyle = `rgb(${(g * 0.52) | 0},${g | 0},${(g * 0.86) | 0})`;
    ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.30, R * 0.21, base, 0, Math.PI * 2); ctx.fill();
    for (let k = 0; k < n; k++) {
      const a = base + (k / n) * Math.PI * 2 + (r() - 0.5) * 0.4;
      const L = R * (0.66 + r() * 0.4);
      const gg = Math.min(255, g + (r() - 0.3) * 30);
      ctx.strokeStyle = `rgb(${(gg * 0.52) | 0},${gg | 0},${(gg * 0.88) | 0})`;
      ctx.lineWidth = 2.8 + r() * 2.4;
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + Math.cos(a) * L * 0.5 + (r() - 0.5) * 7, cy + Math.sin(a) * L * 0.5 + (r() - 0.5) * 7, cx + Math.cos(a) * L, cy + Math.sin(a) * L);
      ctx.stroke();
    }
  };
  // sprays scattered over the card like a ragged cloud
  for (let c = 0; c < 12; c++) {
    const a = r() * 6.28, rad = Math.pow(r(), 0.72) * 80;
    tuft(w / 2 + Math.cos(a) * rad, h / 2 + Math.sin(a) * rad, 28 + r() * 22, 12 + Math.floor(r() * 7), 82 + r() * 36);
  }
  for (let c = 0; c < 14; c++) {
    tuft(26 + r() * (w - 52), 26 + r() * (h - 52), 20 + r() * 16, 10 + Math.floor(r() * 6), 74 + r() * 34);
  }
}
