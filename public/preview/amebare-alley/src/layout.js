// ─────────────────────────────────────────────────────────────────────────────
// 雨晴横丁 — shared world layout contract
// Plain JS, no Three.js import, usable by every module.
// World axes: +z = walking direction (toward sunset & parked car), +x = right.
// "lateral" is the signed perpendicular offset from the alley centreline
// (negative = left / shuttered side, positive = right).
// ─────────────────────────────────────────────────────────────────────────────

export const PATH_START = -36;
export const PATH_END = 48;

/** Where the walker spawns and how far they may roam. */
export const PLAYER_START_Z = -12.5;
export const PLAYER_MIN_Z = -29.5;
export const PLAYER_MAX_Z = 27.4;

/** Cross-section, left to right (metres). Total wall-to-wall ≈ 4.24 m. */
export const ROAD_HALF = 1.62;      // asphalt half width
export const GUTTER_W = 0.34;       // concrete U-gutter each side
export const CURB_W = 0.16;         // narrow concrete lip before facades
export const FACADE_OFFSET = ROAD_HALF + GUTTER_W + CURB_W; // 2.12
export const WALK_HALF = 1.06;      // collision clamp for the player
export const EYE_HEIGHT = 1.58;
export const CURB_Y = 0.06;          // top of the concrete lip beside the road
export const GUTTER_BOTTOM_Y = -0.10; // bottom of the U-gutter channel

/** Low sun direction (pointing FROM the scene TOWARD the sun). */
export const SUN_DIR = { x: -0.15, y: 0.135, z: 0.978 };

/** Parked kei-car at the far bend, lights on, facing the walker. */
export const CAR = { z: 32.6, lateral: 0.12, heading: Math.PI }; // heading in path space

/** Alley centreline: almost straight near the spawn, bending gently right at the far end. */
export function centerX(z) {
  const t = Math.max(0, z + 30);
  return 0.0011 * t * t + 0.18 * Math.sin(t * 0.12);
}

/** Angle (radians) whose local +z axis follows the alley tangent at z. */
export function pathAngle(z) {
  const t = Math.max(0, z + 30);
  const dx = 0.0022 * t + 0.0216 * Math.cos(t * 0.12);
  return Math.atan2(dx, 1);
}

/** Convert path coordinates (z, lateral, y) into world x/z/y. */
export function pathPoint(z, lateral = 0, y = 0) {
  const a = pathAngle(z);
  return {
    x: centerX(z) + lateral * Math.cos(a),
    y,
    z: z - lateral * Math.sin(a),
  };
}

/** Lateral coordinate for a point `out` metres behind the facade line on a side. */
export function facadeLateral(side, out = 0) {
  return side * (FACADE_OFFSET + out);
}

// ── Deterministic helpers ────────────────────────────────────────────────────
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// ── Utility poles & lamps (must match props.js placements) ───────────────────
// side: -1 left, +1 right. Lateral is always ROAD_HALF + 0.36 (on the curb).
export const POLE_LATERAL = ROAD_HALF + 0.36;
export const POLES = [
  { id: 'pL0', side: -1, z: -27.0, height: 8.7, transformer: true,  lamp: false, crossArms: 2 },
  { id: 'pR1', side:  1, z: -16.2, height: 8.5, transformer: true,  lamp: true,  crossArms: 2 },
  { id: 'pL2', side: -1, z:  -1.6, height: 8.8, transformer: false, lamp: false, crossArms: 2 },
  { id: 'pR3', side:  1, z:   8.8, height: 8.5, transformer: true,  lamp: true,  crossArms: 2 },
  { id: 'pL4', side: -1, z:  19.4, height: 8.8, transformer: false, lamp: true,  crossArms: 2 },
  { id: 'pR5', side:  1, z:  29.8, height: 8.4, transformer: true,  lamp: false, crossArms: 1 },
];

/** Free-standing retro lamp posts (warm enamel shades). */
export const LAMP_POSTS = [
  { id: 'lR0', side:  1, z:   0.9, height: 4.35, lateral: ROAD_HALF + 0.32 },
  { id: 'lL1', side: -1, z:  13.1, height: 4.45, lateral: ROAD_HALF + 0.32 },
  { id: 'lR2', side:  1, z:  24.6, height: 4.35, lateral: ROAD_HALF + 0.32 },
];

/** Warm real light anchors (props.js should create PointLights at about these spots). */
export const LAMP_LIGHTS = [
  { z:   0.9, lateral:  0.55, y: 4.05, intensity: 26, color: 0xffb46a },
  { z:   8.8, lateral:  0.35, y: 4.45, intensity: 30, color: 0xffb46a },
  { z:  13.1, lateral: -0.55, y: 4.10, intensity: 24, color: 0xffb066 },
  { z:  19.4, lateral: -0.35, y: 4.45, intensity: 26, color: 0xffb46a },
  { z:  24.6, lateral:  0.55, y: 4.05, intensity: 22, color: 0xffad62 },
];

// ── Garden gaps & house plots ────────────────────────────────────────────────
const GARDEN_GAPS = {
  left: [
    { z0: -24.0, z1: -19.0, wall: 'fence',  trees: [{ kind: 'broadleaf', z: -21.4, out: 2.35, height: 7.8, spread: 3.4 }] },
    { z0:  -8.5, z1:  -3.5, wall: 'stone',  trees: [{ kind: 'pine', z: -6.2, out: 1.95, height: 6.6, spread: 3.0 }, { kind: 'pine', z: -4.5, out: 3.4, height: 5.2, spread: 2.2 }] },
    { z0:  11.0, z1:  16.0, wall: 'fence',  trees: [{ kind: 'broadleaf', z: 13.4, out: 2.45, height: 8.6, spread: 3.8 }] },
    { z0:  28.0, z1:  33.5, wall: 'stone',  trees: [{ kind: 'pine', z: 30.6, out: 2.05, height: 6.4, spread: 3.0 }] },
  ],
  right: [
    { z0: -28.0, z1: -22.5, wall: 'stone',  trees: [{ kind: 'broadleaf', z: -25.0, out: 2.45, height: 8.2, spread: 3.5 }] },
    { z0: -14.0, z1: -10.0, wall: 'fence',  trees: [{ kind: 'broadleaf', z: -12.0, out: 2.25, height: 7.4, spread: 3.1 }] },
    { z0:   2.0, z1:   7.0, wall: 'stone',  trees: [{ kind: 'pine', z: 4.4, out: 2.0, height: 6.9, spread: 3.1 }] },
    { z0:  21.0, z1:  26.0, wall: 'fence',  trees: [{ kind: 'broadleaf', z: 23.5, out: 2.5, height: 8.2, spread: 3.6 }] },
  ],
};

export const GARDEN_GAP_LIST = [
  ...GARDEN_GAPS.left.map((g) => ({ ...g, side: -1, trees: g.trees.map((t) => ({ ...t, kind: t.kind })) })),
  ...GARDEN_GAPS.right.map((g) => ({ ...g, side: 1, trees: g.trees.map((t) => ({ ...t, kind: t.kind })) })),
];

// Style palettes — world.js may pick from these or define its own, keep the old-Japanese feel.
const WALL_PAINT = [
  { wall: 'stucco',   tint: 0xd9cfba, upperWall: 'woodDark',  upperTint: 0x514136, roof: 0x2c3138 },
  { wall: 'woodDark', tint: 0x5c4637, upperWall: 'stucco',    upperTint: 0xcfc4ad, roof: 0x30353d },
  { wall: 'stucco',   tint: 0xbfb8a8, upperWall: 'woodGrey',  upperTint: 0x7b7061, roof: 0x272c33 },
  { wall: 'woodGrey', tint: 0x786b5b, upperWall: 'stucco',    upperTint: 0xd6ccb9, roof: 0x2e333b },
  { wall: 'stucco',   tint: 0xcabfa8, upperWall: 'stucco',    upperTint: 0xb8ad96, roof: 0x2b3037 },
  { wall: 'metal',    tint: 0x8d877c, upperWall: 'woodDark',  upperTint: 0x4a3a2f, roof: 0x2f343c },
  { wall: 'woodDark', tint: 0x4a382c, upperWall: 'woodDark',  upperTint: 0x443329, roof: 0x242930 },
];

function splitRange(z0, z1, rng, target = 5.6) {
  const len = z1 - z0;
  const n = Math.max(1, Math.round(len / target));
  const cuts = [z0];
  let acc = 0;
  const raw = Array.from({ length: n }, () => 0.82 + rng() * 0.36);
  const sum = raw.reduce((a, b) => a + b, 0);
  for (let i = 0; i < n; i++) {
    acc += (len * raw[i]) / sum;
    cuts.push(i === n - 1 ? z1 : +(z0 + acc).toFixed(2));
  }
  return cuts;
}

function buildPlots() {
  const rng = mulberry32(20261216);
  const plots = [];
  for (const side of [-1, 1]) {
    const gaps = side < 0 ? GARDEN_GAPS.left : GARDEN_GAPS.right;
    const sorted = [...gaps].sort((a, b) => a.z0 - b.z0);
    let cursor = PATH_START;
    const segments = [];
    for (const g of sorted) {
      if (g.z0 > cursor + 0.1) segments.push([cursor, g.z0]);
      cursor = g.z1;
    }
    if (cursor < PATH_END - 0.1) segments.push([cursor, PATH_END]);
    let idx = 0;
    const sideName = side < 0 ? 'L' : 'R';
    for (const [a, b] of segments) {
      const cuts = splitRange(a, b, rng);
      for (let i = 0; i < cuts.length - 1; i++) {
        const z0 = cuts[i], z1 = cuts[i + 1];
        const w = z1 - z0;
        const pal = WALL_PAINT[Math.floor(rng() * WALL_PAINT.length)];
        const floors = w < 4.6 && rng() < 0.45 ? 1 : 2;
        const groundH = floors === 1 ? 2.85 + rng() * 0.2 : 2.62 + rng() * 0.22;
        plots.push({
          kind: 'house', id: `${sideName}${idx++}`, side,
          z0, z1, zc: (z0 + z1) / 2, width: w,
          depth: 6.2 + rng() * 1.8,
          floors, groundH,
          upperH: 2.2 + rng() * 0.25,
          roofH: 1.25 + rng() * 0.45,
          setback: rng() < 0.22 ? 0.14 + rng() * 0.22 : 0,
          seed: Math.floor(rng() * 1e9),
          ...pal,
          upperTint: pal.upperTint,
          roofType: rng() < 0.14 ? 'flat' : 'kawara',
          balcony: floors === 2 && rng() < 0.42,
          pentRoof: rng() < 0.65,
          doorT: 0.22 + rng() * 0.56,
          litUp: rng() < 0.72,
          litDown: rng() < 0.55,
          hasNameplate: rng() < 0.8,
          hasAC: rng() < 0.75,
          hasDownspout: true,
        });
      }
    }
    for (const g of sorted) {
      plots.push({ kind: 'gap', id: `${sideName}-gap-${g.z0}`, side, z0: g.z0, z1: g.z1, zc: (g.z0 + g.z1) / 2, width: g.z1 - g.z0, wall: g.wall, trees: g.trees });
    }
  }
  return plots.sort((a, b) => a.z0 - b.z0);
}

export const ALLEY_PLOTS = buildPlots();
export const HOUSE_PLOTS = ALLEY_PLOTS.filter((p) => p.kind === 'house');

/** Candidate Japanese family names for door plates / mailboxes. */
export const SURNAMES = ['山田', '佐藤', '鈴木', '高橋', '田中', '伊藤', '渡辺', '小林', '中村', '加藤', '吉田', '松本'];
