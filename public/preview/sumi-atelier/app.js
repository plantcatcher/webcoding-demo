/* ============================================================
   Sumi Atelier — generative ink-wash wallpaper engine
   Everything is drawn procedurally on canvas: layered ink
   mountains, one-breath enso circles, mist, water, plum
   branches, verses and carved vermilion seals.
   ============================================================ */
"use strict";

/* ------------------------------------------------ seeded rng */
function hashSeed(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function rngFor(seed) { return mulberry32(hashSeed(String(seed))); }

/* 1D value noise, deterministic per rng stream */
function noise1D(rng, points) {
  const vals = [];
  for (let i = 0; i <= points + 1; i++) vals.push(rng());
  return function (t) {
    const x = Math.max(0, Math.min(0.99999, t)) * points;
    const i = Math.floor(x);
    const f = x - i;
    const s = f * f * (3 - 2 * f);
    return vals[i] + (vals[i + 1] - vals[i]) * s;
  };
}

/* ------------------------------------------------ palettes */
const PAPERS = {
  kinari:  { bg: "#f3ecdd", ink: [34, 32, 27],  dark: false, label: "kinari", mist: "243,236,221" },
  hakucha: { bg: "#efe7d4", ink: [40, 36, 30],  dark: false, label: "hakucha", mist: "239,231,212" },
  ai:      { bg: "#1d2536", ink: [214, 208, 190], dark: true, label: "indigo night", mist: "38,48,68" },
  sumi:    { bg: "#17171a", ink: [226, 220, 203], dark: true, label: "reversed ink", mist: "30,30,35" },
};
const SHU = [180, 68, 44]; // vermilion

function ink(paper, alpha) {
  const c = paper.ink;
  return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
}

/* ------------------------------------------------ verses */
const VERSES = [
  "first snow — the bamboo bends without a sound",
  "mist over still water; the mountain keeps its counsel",
  "a single oar-stroke widens the whole river",
  "the moon does not hurry, yet nothing is left unlit",
  "plum petals fall upward in the dream of the branch",
  "evening bell — the valley empties itself of colour",
  "no one crosses the bridge; the bridge does not mind",
  "winter crows erase themselves against the snow",
  "the tide forgets its errand halfway up the shore",
  "between two pines, the wind finishes its sentence",
  "dawn arrives in ink too pale to read aloud",
  "a heron stands where the river runs out of words",
  "autumn deepens; the kettle is the loudest thing",
  "the old pond holds its breath and lets the frog go",
  "paper lanterns bow to the rain they cannot keep out",
  "somewhere a gate closes; everywhere the mist opens",
  "the mountain streams practise saying less",
  "moonlight mends the sleeve of the sleeping hills",
  "one leaf drifting teaches the water calligraphy",
  "the path ends; the walking does not",
  "cold rain stitches the river to the sky",
  "a boat at anchor dreams of every shore at once",
  "the cricket subtracts itself from the long night",
  "snow on the temple bell — silence, squared",
];

/* ------------------------------------------------ presets */
const PRESETS = [
  { name: "First Snow on Bamboo", season: "winter", hour: "dawn", seed: "kesto-118", inkDensity: 58, emptySpace: 68, composition: "left", paper: "kinari",
    elements: { enso: false, moon: false, birds: true, boat: false, branch: true, water: false } },
  { name: "Mist Over Still Water", season: "autumn", hour: "dusk", seed: "yuya-304", inkDensity: 44, emptySpace: 80, composition: "centre", paper: "hakucha",
    elements: { enso: false, moon: false, birds: false, boat: true, branch: false, water: true } },
  { name: "The Enso at Daybreak", season: "spring", hour: "dawn", seed: "akatsuki-7", inkDensity: 78, emptySpace: 72, composition: "centre", paper: "kinari",
    elements: { enso: true, moon: false, birds: false, boat: false, branch: false, water: false } },
  { name: "Moon Over the Inland Sea", season: "autumn", hour: "night", seed: "tsuki-451", inkDensity: 52, emptySpace: 62, composition: "right", paper: "ai",
    elements: { enso: false, moon: true, birds: false, boat: true, branch: false, water: true } },
  { name: "Plum Branch, Late Frost", season: "spring", hour: "morning", seed: "ume-209", inkDensity: 66, emptySpace: 58, composition: "right", paper: "kinari",
    elements: { enso: false, moon: false, birds: true, boat: false, branch: true, water: false } },
  { name: "Mountains After Rain", season: "summer", hour: "afternoon", seed: "sazan-88", inkDensity: 72, emptySpace: 42, composition: "centre", paper: "hakucha",
    elements: { enso: false, moon: false, birds: true, boat: false, branch: false, water: true } },
  { name: "A Boat Beneath No Stars", season: "winter", hour: "night", seed: "fune-613", inkDensity: 60, emptySpace: 74, composition: "left", paper: "sumi",
    elements: { enso: false, moon: true, birds: false, boat: true, branch: false, water: true } },
  { name: "The Circle and the Crow", season: "winter", hour: "dusk", seed: "karasu-17", inkDensity: 84, emptySpace: 66, composition: "left", paper: "kinari",
    elements: { enso: true, moon: false, birds: true, boat: false, branch: false, water: false } },
  { name: "Indigo Hour, Sleeping Hills", season: "summer", hour: "night", seed: "ai-iro-95", inkDensity: 48, emptySpace: 55, composition: "right", paper: "ai",
    elements: { enso: false, moon: true, birds: true, boat: false, branch: false, water: false } },
  { name: "River Mist, One Heron", season: "spring", hour: "dawn", seed: "sagi-140", inkDensity: 40, emptySpace: 84, composition: "centre", paper: "hakucha",
    elements: { enso: false, moon: false, birds: true, boat: true, branch: false, water: true } },
];

/* ============================================================
   THE INK ENGINE
   ============================================================ */

/* paper grain tile: fibre specks + long washi hairs, per seed */
function makeGrainTile(rng, dark) {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d");
  const img = x.createImageData(size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = rng();
    if (v > 0.82) {
      const a = 8 + rng() * 16;
      if (dark) { d[i] = 230; d[i + 1] = 224; d[i + 2] = 208; }
      else { d[i] = 70; d[i + 1] = 62; d[i + 2] = 48; }
      d[i + 3] = a;
    }
  }
  x.putImageData(img, 0, 0);
  // sparse washi fibres
  x.strokeStyle = dark ? "rgba(230,224,208,0.05)" : "rgba(90,80,60,0.05)";
  x.lineWidth = 0.6;
  for (let i = 0; i < 9; i++) {
    const x0 = rng() * size, y0 = rng() * size;
    const len = 12 + rng() * 30, a = rng() * Math.PI;
    x.beginPath();
    x.moveTo(x0, y0);
    x.quadraticCurveTo(
      x0 + Math.cos(a) * len * 0.5, y0 + Math.sin(a) * len * 0.5 + (rng() - 0.5) * 6,
      x0 + Math.cos(a) * len, y0 + Math.sin(a) * len
    );
    x.stroke();
  }
  return c;
}

/* layered mountains in graded ink */
function drawMountains(ctx, w, h, rng, cfg, paper) {
  const space = cfg.emptySpace / 100;
  const density = cfg.inkDensity / 100;
  const layers = Math.max(2, Math.round(5 - space * 3)); // 2..5
  const horizon = h * (0.42 + space * 0.3); // more space -> lower horizon
  const cx = cfg.composition === "left" ? 0.3 : cfg.composition === "right" ? 0.7 : 0.5;

  for (let li = 0; li < layers; li++) {
    const frac = li / Math.max(1, layers - 1);           // 0 far .. 1 near
    const baseY = horizon + frac * frac * h * 0.30 + rng() * h * 0.02;
    const amp = h * (0.10 + frac * 0.16) * (0.75 + rng() * 0.5);
    const alphaBase = (0.10 + frac * 0.62) * (0.35 + density * 0.65);
    const peakBias = cx + (rng() - 0.5) * 0.28;
    const rough = noise1D(rng, 9);
    const detail = noise1D(rng, 34);

    ctx.beginPath();
    ctx.moveTo(-4, h + 4);
    ctx.lineTo(-4, baseY);
    const steps = 140;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = t * w;
      // ridge rises toward the composition peak, noise roughens it
      const rise = Math.pow(1 - Math.abs(t - peakBias), 1.6);
      const y = baseY
        - rise * amp * (0.45 + rough(t) * 0.8)
        - detail(t) * amp * 0.16
        + rough(1 - t) * amp * 0.1;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w + 4, h + 4);
    ctx.closePath();

    // wash: stronger at the ridge, diluting downward
    const g = ctx.createLinearGradient(0, baseY - amp, 0, baseY + h * 0.34);
    g.addColorStop(0, ink(paper, alphaBase));
    g.addColorStop(0.45, ink(paper, alphaBase * 0.5));
    g.addColorStop(1, ink(paper, 0));
    ctx.fillStyle = g;
    ctx.fill();

    // the ridge line itself — a hair of darker ink
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = t * w;
      const rise = Math.pow(1 - Math.abs(t - peakBias), 1.6);
      const y = baseY
        - rise * amp * (0.45 + rough(t) * 0.8)
        - detail(t) * amp * 0.16
        + rough(1 - t) * amp * 0.1;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = ink(paper, Math.min(0.9, alphaBase * 0.9));
    ctx.lineWidth = Math.max(0.7, h * 0.0012);
    ctx.stroke();
  }
  return horizon;
}

/* bands of mist — the empty centre held in paper colour */
function drawMist(ctx, w, h, rng, horizon, paper) {
  const bands = 1 + Math.floor(rng() * 2);
  for (let b = 0; b < bands; b++) {
    const bandY = horizon + (rng() - 0.3) * h * 0.12;
    const bandH = h * (0.05 + rng() * 0.07);
    const g = ctx.createLinearGradient(0, bandY - bandH, 0, bandY + bandH);
    const mistCol = paper.mist;
    g.addColorStop(0, `rgba(${mistCol},0)`);
    g.addColorStop(0.5, `rgba(${mistCol},${0.5 + rng() * 0.35})`);
    g.addColorStop(1, `rgba(${mistCol},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, bandY - bandH, w, bandH * 2);
  }
}

/* still water: long horizontal ripples */
function drawWater(ctx, w, h, rng, cfg, paper, horizon) {
  const density = cfg.inkDensity / 100;
  const top = horizon + h * 0.16;
  const lines = 14 + Math.floor(rng() * 10);
  for (let i = 0; i < lines; i++) {
    const t = i / lines;
    const y = top + t * (h - top) * 0.94 + rng() * h * 0.006;
    const x0 = rng() * w * 0.5;
    const len = w * (0.1 + rng() * 0.42) * (0.4 + t * 0.6);
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.bezierCurveTo(x0 + len * 0.3, y + (rng() - 0.5) * 2.5, x0 + len * 0.7, y + (rng() - 0.5) * 2.5, x0 + len, y);
    ctx.strokeStyle = ink(paper, (0.06 + rng() * 0.14) * (0.4 + density * 0.6));
    ctx.lineWidth = Math.max(0.6, h * 0.0009) * (0.6 + rng());
    ctx.stroke();
  }
}

/* the moon — pale disc with an uneven halo */
function drawMoon(ctx, w, h, rng, cfg, paper) {
  const cx = cfg.composition === "left" ? w * 0.28 : cfg.composition === "right" ? w * 0.72 : w * 0.5;
  const cy = h * (0.14 + rng() * 0.1);
  const r = Math.min(w, h) * (0.045 + rng() * 0.02);
  const halo = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 3.4);
  const mc = paper.dark ? "235,228,205" : "250,244,226";
  halo.addColorStop(0, `rgba(${mc},${paper.dark ? 0.5 : 0.65})`);
  halo.addColorStop(0.35, `rgba(${mc},0.18)`);
  halo.addColorStop(1, `rgba(${mc},0)`);
  ctx.fillStyle = halo;
  ctx.fillRect(cx - r * 3.5, cy - r * 3.5, r * 7, r * 7);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(${mc},${paper.dark ? 0.9 : 0.95})`;
  ctx.fill();
  // faint ink occlusion at one limb — the moon is never perfect
  ctx.beginPath();
  ctx.arc(cx + r * 0.3, cy - r * 0.2, r * 0.92, 0, Math.PI * 2);
  ctx.fillStyle = ink(paper, paper.dark ? 0.10 : 0.07);
  ctx.fill();
}

/* distant birds — pairs of pressed brush strokes */
function drawBirds(ctx, w, h, rng, cfg, paper) {
  const density = cfg.inkDensity / 100;
  const n = 2 + Math.floor(rng() * 4);
  const cx = cfg.composition === "left" ? 0.62 : cfg.composition === "right" ? 0.38 : 0.5;
  for (let i = 0; i < n; i++) {
    const bx = w * cx + (rng() - 0.5) * w * 0.3;
    const by = h * (0.1 + rng() * 0.2);
    const s = Math.min(w, h) * (0.008 + rng() * 0.008);
    ctx.strokeStyle = ink(paper, 0.5 + density * 0.4);
    ctx.lineWidth = Math.max(1, s * 0.24);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bx - s, by);
    ctx.quadraticCurveTo(bx - s * 0.4, by - s * 0.75, bx, by);
    ctx.quadraticCurveTo(bx + s * 0.4, by - s * 0.75, bx + s, by);
    ctx.stroke();
  }
}

/* a lone boat */
function drawBoat(ctx, w, h, rng, cfg, paper, horizon) {
  const density = cfg.inkDensity / 100;
  const cx = cfg.composition === "left" ? 0.66 : cfg.composition === "right" ? 0.34 : 0.5;
  const bx = w * (cx + (rng() - 0.5) * 0.1);
  const by = Math.min(h * 0.9, horizon + h * (0.28 + rng() * 0.12));
  const s = Math.min(w, h) * 0.035;
  ctx.strokeStyle = ink(paper, 0.55 + density * 0.35);
  ctx.fillStyle = ink(paper, 0.55 + density * 0.35);
  ctx.lineWidth = Math.max(1, s * 0.09);
  ctx.lineCap = "round";
  // hull: a single sweeping curve, lifted at both ends
  ctx.beginPath();
  ctx.moveTo(bx - s, by - s * 0.16);
  ctx.quadraticCurveTo(bx, by + s * 0.42, bx + s, by - s * 0.2);
  ctx.stroke();
  // the boatman: one vertical stroke, one small horizontal
  ctx.beginPath();
  ctx.moveTo(bx + s * 0.1, by - s * 0.62);
  ctx.lineTo(bx + s * 0.06, by - s * 0.05);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(bx + s * 0.09, by - s * 0.72, s * 0.1, 0, Math.PI * 2);
  ctx.fill();
  // reflection: two broken strokes below
  ctx.strokeStyle = ink(paper, 0.16);
  ctx.beginPath();
  ctx.moveTo(bx - s * 0.7, by + s * 0.34);
  ctx.lineTo(bx + s * 0.7, by + s * 0.34);
  ctx.moveTo(bx - s * 0.4, by + s * 0.5);
  ctx.lineTo(bx + s * 0.42, by + s * 0.5);
  ctx.stroke();
}

/* the enso — a circle drawn in one breath, pressure rising and falling */
function drawEnso(ctx, w, h, rng, cfg, paper) {
  const density = cfg.inkDensity / 100;
  const cx = cfg.composition === "left" ? w * 0.34 : cfg.composition === "right" ? w * 0.66 : w * 0.5;
  const cy = h * (0.3 + rng() * 0.12);
  const r = Math.min(w, h) * (0.16 + rng() * 0.05);
  const maxW = r * (0.09 + density * 0.07);
  const startA = -Math.PI / 2 + (rng() - 0.5) * 0.8;
  const sweep = Math.PI * 2 * (0.86 + rng() * 0.09); // the opening at the end
  const wobble = noise1D(rng, 9);
  const steps = 260;

  ctx.lineCap = "round";
  let px = null, py = null;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = startA + t * sweep;
    // pressure: enters thin, swells through the middle, releases at the end
    const env = Math.pow(Math.sin(Math.min(1, t * 1.06) * Math.PI), 0.7);
    const pressure = 0.12 + env * (0.55 + wobble(t) * 0.55);
    const rr = r * (1 + (wobble(1 - t) - 0.5) * 0.045);
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (px !== null) {
      // flying white: the brush runs dry in brief skips mid-stroke
      const dry = t > 0.25 && t < 0.85 && wobble(t * 0.97 + 0.3) > 0.86;
      if (!dry) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(x, y);
        ctx.strokeStyle = ink(paper, (0.55 + wobble(t) * 0.4) * (0.45 + density * 0.55));
        ctx.lineWidth = Math.max(0.8, maxW * pressure);
        ctx.stroke();
      }
    }
    px = x; py = y;
  }
}

/* plum branch with faint dawn-red blossoms */
function drawBranch(ctx, w, h, rng, cfg, paper) {
  const density = cfg.inkDensity / 100;
  const fromLeft = cfg.composition !== "left";
  const ox = fromLeft ? -w * 0.06 : w * 1.06;
  const oy = h * (0.12 + rng() * 0.16);
  const dir = fromLeft ? 1 : -1;
  const baseAngle = (fromLeft ? 0.12 : Math.PI - 0.12) + (rng() - 0.5) * 0.3;
  const inkA = 0.55 + density * 0.4;

  function limb(x, y, angle, len, width, depth) {
    if (depth <= 0 || len < 4) return;
    const seg = 3 + Math.floor(rng() * 2);
    let cx0 = x, cy0 = y, a = angle;
    for (let s = 0; s < seg; s++) {
      const l = len / seg;
      const nx = cx0 + Math.cos(a) * l;
      const ny = cy0 + Math.sin(a) * l;
      ctx.beginPath();
      ctx.moveTo(cx0, cy0);
      const mx = (cx0 + nx) / 2 + (rng() - 0.5) * l * 0.3;
      const my = (cy0 + ny) / 2 + (rng() - 0.5) * l * 0.3;
      ctx.quadraticCurveTo(mx, my, nx, ny);
      ctx.strokeStyle = ink(paper, inkA * (0.5 + depth * 0.16));
      ctx.lineWidth = Math.max(0.6, width * (0.65 + rng() * 0.35));
      ctx.lineCap = "round";
      ctx.stroke();
      cx0 = nx; cy0 = ny;
      a += (rng() - 0.5) * 0.55;
      // occasional offshoot
      if (depth > 1 && rng() < 0.4) {
        limb(cx0, cy0, a + (rng() < 0.5 ? 0.7 : -0.7) * dir, len * 0.55, width * 0.55, depth - 1);
      }
    }
    // blossom cluster at the tip
    if (depth <= 2) {
      const bl = 2 + Math.floor(rng() * 3);
      for (let i = 0; i < bl; i++) {
        const bx = cx0 + (rng() - 0.5) * len * 0.5;
        const by = cy0 + (rng() - 0.5) * len * 0.5;
        const br = Math.min(w, h) * (0.004 + rng() * 0.005);
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${SHU[0]},${SHU[1] + 30},${SHU[2] + 40},${paper.dark ? 0.34 : 0.3})`;
        ctx.fill();
      }
    }
  }
  limb(ox, oy, baseAngle, Math.min(w, h) * 0.34, Math.min(w, h) * 0.012, 4);
}

/* faint colour wash — dawn red or ultramarine, barely there */
function drawColourWash(ctx, w, h, rng, paper) {
  const kind = rng();
  if (kind < 0.45) return; // often, no colour at all
  const warm = kind < 0.72;
  const cx = w * (0.2 + rng() * 0.6);
  const cy = h * (0.15 + rng() * 0.4);
  const r = Math.min(w, h) * (0.5 + rng() * 0.4);
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  const col = warm ? "198,110,80" : "70,96,140";
  const alpha = paper.dark ? 0.10 : 0.08;
  g.addColorStop(0, `rgba(${col},${alpha})`);
  g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/* verse typeset into the empty space — kept clear of branch, enso and moon */
function drawVerse(ctx, w, h, cfg, paper, verse) {
  if (!verse) return;
  let cx, y;
  if (cfg.composition === "left") {
    cx = w * 0.62; y = h * 0.2;
  } else if (cfg.composition === "right") {
    cx = w * 0.38; y = h * 0.2;
  } else {
    cx = w * 0.5; y = h * 0.13;
  }
  if (cfg.elements.moon) {
    // the moon owns the upper sky — the verse slips lower, still on the quiet side
    y = h * 0.52;
    cx = cfg.composition === "left" ? w * 0.66 : cfg.composition === "right" ? w * 0.34 : w * 0.5;
  }
  const size = Math.min(w, h) * 0.024;
  ctx.font = `italic 300 ${size}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = "center";
  ctx.fillStyle = ink(paper, 0.62);
  ctx.fillText(verse, cx, y, w * 0.56);
}

/* carved vermilion seal — a negative-cut lattice glyph */
function drawSealGlyph(x, size, rng) {
  const inner = size * 0.72;
  const pad = (size - inner) / 2;
  x.save();
  x.translate(pad, pad);
  x.strokeStyle = "rgba(248,238,222,0.92)";
  x.lineCap = "square";
  // carve 5-9 strokes: horizontals, verticals, hooks — abstract seal script
  const strokes = 5 + Math.floor(rng() * 5);
  const grid = 3;
  const cell = inner / grid;
  for (let i = 0; i < strokes; i++) {
    const horizontal = rng() < 0.5;
    const lane = Math.floor(rng() * grid);
    const t0 = rng() * 0.4;
    const t1 = 0.6 + rng() * 0.4;
    x.lineWidth = inner * (0.05 + rng() * 0.05);
    x.beginPath();
    if (horizontal) {
      const yy = cell * (lane + 0.5) + (rng() - 0.5) * cell * 0.3;
      x.moveTo(inner * t0, yy);
      x.lineTo(inner * t1, yy);
    } else {
      const xx = cell * (lane + 0.5) + (rng() - 0.5) * cell * 0.3;
      x.moveTo(xx, inner * t0);
      x.lineTo(xx, inner * t1);
    }
    x.stroke();
  }
  // sometimes a small solid square — the carver's mark
  if (rng() < 0.5) {
    const ss = inner * 0.16;
    x.fillStyle = "rgba(248,238,222,0.92)";
    x.fillRect(inner * rng() * 0.7, inner * rng() * 0.7, ss, ss);
  }
  x.restore();
}

function renderSeal(canvas, seed) {
  const x = canvas.getContext("2d");
  const size = canvas.width;
  const rng = rngFor("seal:" + seed);
  x.clearRect(0, 0, size, size);
  // vermilion body with slight edge irregularity
  x.fillStyle = `rgb(${SHU[0]},${SHU[1]},${SHU[2]})`;
  x.fillRect(0, 0, size, size);
  // uneven ink coverage — dry spots
  for (let i = 0; i < 130; i++) {
    const sx = rng() * size, sy = rng() * size, sr = rng() * size * 0.03;
    x.beginPath();
    x.arc(sx, sy, sr, 0, Math.PI * 2);
    x.fillStyle = `rgba(151,55,31,${rng() * 0.3})`;
    x.fill();
  }
  // carved border
  x.strokeStyle = "rgba(248,238,222,0.95)";
  x.lineWidth = size * 0.045;
  x.strokeRect(size * 0.07, size * 0.07, size * 0.86, size * 0.86);
  drawSealGlyph(x, size, rng);
}

/* ------------------------------------------------ master render */
function renderInk(canvas, cfg, verseText) {
  const w = canvas.width, h = canvas.height;
  const ctx = canvas.getContext("2d");
  const rng = rngFor(cfg.seed + ":" + JSON.stringify([
    cfg.elements.enso, cfg.elements.moon, cfg.elements.birds,
    cfg.elements.boat, cfg.elements.branch, cfg.elements.water,
  ]));
  const paper = PAPERS[cfg.paper];

  // paper ground
  ctx.fillStyle = paper.bg;
  ctx.fillRect(0, 0, w, h);

  // faint colour wash beneath everything
  drawColourWash(ctx, w, h, rng, paper);

  // moon behind the mountains
  if (cfg.elements.moon) drawMoon(ctx, w, h, rng, cfg, paper);

  // mountains and the mist that divides them
  const horizon = drawMountains(ctx, w, h, rng, cfg, paper);
  drawMist(ctx, w, h, rng, horizon, paper);

  // water fills the lower silence
  if (cfg.elements.water) drawWater(ctx, w, h, rng, cfg, paper, horizon);

  // inhabitants of the empty space
  if (cfg.elements.birds) drawBirds(ctx, w, h, rng, cfg, paper);
  if (cfg.elements.boat) drawBoat(ctx, w, h, rng, cfg, paper, horizon);
  if (cfg.elements.enso) drawEnso(ctx, w, h, rng, cfg, paper);
  if (cfg.elements.branch) drawBranch(ctx, w, h, rng, cfg, paper);

  // the verse, letterpress-quiet
  if (cfg.verseEnabled !== false) drawVerse(ctx, w, h, cfg, paper, verseText);

  // the seal, pressed low on the quiet side
  {
    const ss = Math.min(w, h) * 0.052;
    const sx = (cfg.composition === "left" ? w * 0.86 : w * 0.08) + (w % 7);
    const sy = h * 0.86;
    const sealC = document.createElement("canvas");
    sealC.width = sealC.height = 220;
    renderSeal(sealC, cfg.seed);
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.drawImage(sealC, sx, sy, ss, ss);
    ctx.restore();
  }

  // paper grain over everything — fibres sit on top of ink
  {
    const grainRng = rngFor("grain:" + cfg.seed);
    const tile = makeGrainTile(grainRng, paper.dark);
    const pat = ctx.createPattern(tile, "repeat");
    ctx.save();
    ctx.globalAlpha = paper.dark ? 0.5 : 0.65;
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    // long fibres, a few per sheet
    ctx.strokeStyle = paper.dark ? "rgba(232,226,210,0.05)" : "rgba(96,86,66,0.06)";
    for (let i = 0; i < Math.round(w / 34); i++) {
      const fx = rng() * w, fy = rng() * h;
      const fl = Math.min(w, h) * (0.02 + rng() * 0.05);
      const fa = rng() * Math.PI;
      ctx.lineWidth = Math.max(0.5, h * 0.0006);
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + Math.cos(fa) * fl, fy + Math.sin(fa) * fl);
      ctx.stroke();
    }
  }
}

/* ============================================================
   APPLICATION STATE + UI
   ============================================================ */

const state = {
  seed: "mori-2026",
  inkDensity: 62,
  emptySpace: 55,
  composition: "centre",
  paper: "kinari",
  elements: { enso: true, moon: false, birds: true, boat: false, branch: true, water: false },
  verseEnabled: true,
  verseIndex: 0,
  verseSalt: 0,
  name: "Unnamed composition",
};

function currentVerse() {
  if (!state.verseEnabled) return "";
  const rng = rngFor("verse:" + state.seed + ":" + state.verseSalt);
  return VERSES[Math.floor(rng() * VERSES.length)];
}

/* ---- element handles */
const $ = (id) => document.getElementById(id);
const mainCanvas = $("mainCanvas");
const heroCanvas = $("heroCanvas");
const sealCanvas = $("sealCanvas");
const toastEl = $("toast");

let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
}

/* ---- main render pipeline */
function renderMain() {
  const verse = currentVerse();
  renderInk(mainCanvas, state, verse);
  $("seedOut").textContent = state.seed;
  $("compositionName").textContent = state.name;
  $("versePreview").textContent = state.verseEnabled ? "“" + verse + "”" : "";
  renderSeal(sealCanvas, state.seed);
}

/* debounce for slider drags */
let renderTimer = null;
function scheduleRender() {
  clearTimeout(renderTimer);
  renderTimer = setTimeout(renderMain, 60);
}

/* ---- range slider paint */
function paintRange(input) {
  const min = +input.min, max = +input.max, v = +input.value;
  const pct = ((v - min) / (max - min)) * 100;
  input.style.setProperty("--fill", pct + "%");
}

/* ---- controls wiring */
function initControls() {
  const inkInput = $("inkDensity");
  const spaceInput = $("emptySpace");

  inkInput.addEventListener("input", () => {
    state.inkDensity = +inkInput.value;
    $("inkOut").textContent = inkInput.value + "%";
    paintRange(inkInput);
    scheduleRender();
  });
  spaceInput.addEventListener("input", () => {
    state.emptySpace = +spaceInput.value;
    $("spaceOut").textContent = spaceInput.value + "%";
    paintRange(spaceInput);
    scheduleRender();
  });
  paintRange(inkInput);
  paintRange(spaceInput);

  // composition segmented
  $("compSeg").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-comp]");
    if (!btn) return;
    $("compSeg").querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
    state.composition = btn.dataset.comp;
    scheduleRender();
  });

  // paper swatches
  $("paperRow").addEventListener("click", (e) => {
    const btn = e.target.closest(".paper-swatch");
    if (!btn) return;
    $("paperRow").querySelectorAll(".paper-swatch").forEach((b) => {
      const on = b === btn;
      b.classList.toggle("active", on);
      b.setAttribute("aria-checked", on ? "true" : "false");
    });
    state.paper = btn.dataset.paper;
    scheduleRender();
  });

  // element checkboxes
  $("elementGrid").addEventListener("change", (e) => {
    const input = e.target.closest("input[data-el]");
    if (!input) return;
    state.elements[input.dataset.el] = input.checked;
    scheduleRender();
  });

  // seed input + dice
  const seedInput = $("seedInput");
  seedInput.value = state.seed;
  let seedTimer = null;
  seedInput.addEventListener("input", () => {
    clearTimeout(seedTimer);
    seedTimer = setTimeout(() => {
      state.seed = seedInput.value.trim() || "empty";
      state.name = "Unnamed composition";
      renderMain();
    }, 260);
  });

  $("seedDice").addEventListener("click", () => {
    const words = ["mori", "kawa", "yama", "tsuki", "kaze", "yuki", "hoshi", "umi", "sora", "kumo"];
    const w = words[Math.floor(Math.random() * words.length)];
    state.seed = w + "-" + Math.floor(Math.random() * 900 + 100);
    state.name = "Unnamed composition";
    seedInput.value = state.seed;
    renderMain();
    toast("A new seed has been cast");
  });

  // verse dice
  $("verseDice").addEventListener("click", () => {
    state.verseSalt++;
    renderMain();
  });

  // preview toggles
  $("toggleBreath").addEventListener("change", (e) => {
    $("previewFrame").classList.toggle("breathing", e.target.checked);
  });
  $("previewFrame").classList.add("breathing");
  $("toggleHaiku").addEventListener("change", (e) => {
    state.verseEnabled = e.target.checked;
    renderMain();
  });

  // seal regen
  $("sealRegen").addEventListener("click", () => {
    state.seed = state.seed.replace(/(-carved\d*)?$/, "") + "-carved" + Math.floor(Math.random() * 90 + 10);
    seedInput.value = state.seed;
    renderMain();
    toast("The seal has been carved anew");
  });
}

/* ---- apply a preset from the collection */
function applyPreset(preset) {
  state.seed = preset.seed;
  state.inkDensity = preset.inkDensity;
  state.emptySpace = preset.emptySpace;
  state.composition = preset.composition;
  state.paper = preset.paper;
  state.elements = { ...preset.elements };
  state.name = preset.name;
  state.verseSalt = 0;

  // reflect into controls
  $("inkDensity").value = preset.inkDensity;
  $("emptySpace").value = preset.emptySpace;
  $("inkOut").textContent = preset.inkDensity + "%";
  $("spaceOut").textContent = preset.emptySpace + "%";
  paintRange($("inkDensity"));
  paintRange($("emptySpace"));
  $("compSeg").querySelectorAll("button").forEach((b) =>
    b.classList.toggle("active", b.dataset.comp === preset.composition));
  $("paperRow").querySelectorAll(".paper-swatch").forEach((b) => {
    const on = b.dataset.paper === preset.paper;
    b.classList.toggle("active", on);
    b.setAttribute("aria-checked", on ? "true" : "false");
  });
  $("elementGrid").querySelectorAll("input[data-el]").forEach((input) => {
    input.checked = !!preset.elements[input.dataset.el];
  });
  $("seedInput").value = preset.seed;

  renderMain();
}

/* ---- gallery */
function buildGallery() {
  const gallery = $("gallery");
  const seasonKana = { spring: "はる", summer: "なつ", autumn: "あき", winter: "ふゆ" };
  PRESETS.forEach((preset, i) => {
    const no = "No." + String(i + 1).padStart(2, "0");
    const card = document.createElement("button");
    card.type = "button";
    card.className = "piece";
    card.setAttribute("role", "listitem");
    card.setAttribute("aria-label", `Open ${preset.name} in the atelier`);

    const canvas = document.createElement("canvas");
    canvas.width = 360;
    canvas.height = 450;

    const noTag = document.createElement("span");
    noTag.className = "piece-no";
    noTag.textContent = no;

    const seasonTag = document.createElement("span");
    seasonTag.className = "piece-season";
    seasonTag.textContent = seasonKana[preset.season] || "";

    const body = document.createElement("div");
    body.className = "piece-body";
    const name = document.createElement("h3");
    name.className = "piece-name";
    name.textContent = preset.name;
    const sub = document.createElement("p");
    sub.className = "piece-sub";
    sub.textContent = `${preset.season} · ${preset.hour} · ${PAPERS[preset.paper].label}`;
    const open = document.createElement("span");
    open.className = "piece-open";
    open.textContent = "Open in the atelier →";

    body.append(name, sub, open);
    card.append(canvas, noTag, seasonTag, body);
    gallery.appendChild(card);

    // render the thumbnail with a verse but no UI coupling
    const thumbCfg = { ...preset, verseEnabled: false, elements: { ...preset.elements } };
    renderInk(canvas, thumbCfg, "");

    card.addEventListener("click", () => {
      applyPreset(preset);
      document.getElementById("atelier").scrollIntoView({ behavior: "smooth", block: "start" });
      toast(`${no} — ${preset.name} is on the table`);
    });

    // staggered entrance
    setTimeout(() => card.classList.add("in"), 60 * i + 80);
  });
}

/* ---- hero painting */
function renderHero(seedOverride) {
  const heroCfg = {
    seed: seedOverride || "hero-nozero",
    inkDensity: 66,
    emptySpace: 58,
    composition: "centre",
    paper: "kinari",
    elements: { enso: true, moon: false, birds: true, boat: false, branch: true, water: true },
    verseEnabled: false,
  };
  renderInk(heroCanvas, heroCfg, "");
}

function initHero() {
  renderHero();
  const caption = $("heroCaption");
  const capPool = [
    "Ink studies, drawn as you watch",
    "A circle that never quite closes",
    "The mountain, remembering rain",
    "One breath, pressed into paper",
    "Where the mist keeps its own hours",
  ];
  let capIndex = 0;
  $("heroSeal").addEventListener("click", () => {
    const seed = "hero-" + Math.floor(Math.random() * 9000 + 1000);
    renderHero(seed);
    capIndex = (capIndex + 1) % capPool.length;
    caption.textContent = capPool[capIndex];
  });
}

/* ---- downloads */
const DL_SIZES = {
  phone: { w: 1290, h: 2796, label: "Phone 1290×2796" },
  desktop: { w: 2560, h: 1440, label: "Desktop 2560×1440" },
  fourk: { w: 3840, h: 2160, label: "4K 3840×2160" },
};

function initDownloads() {
  const status = $("dlStatus");
  document.querySelectorAll("[data-dl]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const spec = DL_SIZES[btn.dataset.dl];
      if (!spec) return;
      status.textContent = `Grinding ink for ${spec.label}…`;
      btn.disabled = true;
      // let the status paint before the heavy render
      setTimeout(() => {
        try {
          const off = document.createElement("canvas");
          off.width = spec.w;
          off.height = spec.h;
          const verse = currentVerse();
          renderInk(off, state, verse);
          off.toBlob((blob) => {
            btn.disabled = false;
            if (!blob) {
              status.textContent = "The ink would not dry — please try again.";
              return;
            }
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `sumi-atelier-${state.seed}-${spec.w}x${spec.h}.png`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 4000);
            status.textContent = `${spec.label} — pressed, sealed and saved.`;
            toast("Your wallpaper has been saved");
          }, "image/png");
        } catch (err) {
          btn.disabled = false;
          status.textContent = "The ink would not dry — please try again.";
        }
      }, 40);
    });
  });
}

/* ---- nav, burger, reveal */
function initChrome() {
  const nav = $("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const burger = $("burger");
  const menu = $("mobileMenu");
  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") === "true";
    burger.setAttribute("aria-expanded", open ? "false" : "true");
    burger.setAttribute("aria-label", open ? "Open menu" : "Close menu");
    menu.hidden = open;
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      burger.setAttribute("aria-expanded", "false");
      menu.hidden = true;
    }
  });

  // section reveals
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealEls = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("visible"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  }
}

/* ---- boot */
function boot() {
  initChrome();
  initControls();
  buildGallery();
  initHero();
  initDownloads();
  // wait for the serif face so the verse is letterpressed correctly
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => renderMain());
    renderMain();
  } else {
    renderMain();
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
