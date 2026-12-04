/* ============================================================
   NEON GRID — procedural synthwave wallpaper engine
   Zero dependencies. Everything on screen is drawn in code.
   ============================================================ */
'use strict';

/* ---------------- utilities ---------------- */

const TAU = Math.PI * 2;
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashN(a, b, c) {
  let h = (a * 374761393 + b * 668265263 + (c || 0) * 2246822519) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

function hexRgb(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function rgba(hex, a) {
  const c = hexRgb(hex);
  return `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}

/* ---------------- palettes ---------------- */

const PALETTES = {
  miami: {
    label: 'Miami',
    skyTop: '#150032', skyMid: '#3d0a58', horizon: '#ff2975',
    sunTop: '#ffd319', sunMid: '#ff7a3d', sunBot: '#ff2975',
    gridLine: '#00e5ff', horizonLine: '#ff2975',
    groundTop: '#1c0436', groundBot: '#05010d',
    accent: '#00e5ff', star: '#ffe9f6', glowColor: '#ff2975',
    bolt: '#b6f6ff', ridgeBack: '#31135c', ridgeFront: '#1a0736',
    silhouette: '#0d0220', winWarm: '#ffd319', winCool: '#00e5ff',
  },
  outrun: {
    label: 'Outrun',
    skyTop: '#03001c', skyMid: '#1e0350', horizon: '#8c1eff',
    sunTop: '#fff3b0', sunMid: '#ffb300', sunBot: '#ff006e',
    gridLine: '#ff71ce', horizonLine: '#fffb96',
    groundTop: '#12022e', groundBot: '#02000c',
    accent: '#fffb96', star: '#e8e4ff', glowColor: '#8c1eff',
    bolt: '#fdfdff', ridgeBack: '#2a0f52', ridgeFront: '#150535',
    silhouette: '#0a0118', winWarm: '#fffb96', winCool: '#ff71ce',
  },
  midnight: {
    label: 'Midnight',
    skyTop: '#010614', skyMid: '#041f3d', horizon: '#00b4d8',
    sunTop: '#caf0f8', sunMid: '#48cae4', sunBot: '#0077b6',
    gridLine: '#00e5ff', horizonLine: '#90e0ef',
    groundTop: '#03132a', groundBot: '#00040c',
    accent: '#90e0ef', star: '#dff6ff', glowColor: '#00b4d8',
    bolt: '#ffffff', ridgeBack: '#0a2a4a', ridgeFront: '#051a30',
    silhouette: '#020912', winWarm: '#ffd319', winCool: '#90e0ef',
  },
  vapor: {
    label: 'Vapor',
    skyTop: '#1b0338', skyMid: '#4d1a6e', horizon: '#ff71ce',
    sunTop: '#fff0f5', sunMid: '#ffb1e6', sunBot: '#ff71ce',
    gridLine: '#01cdfe', horizonLine: '#01cdfe',
    groundTop: '#1e0a44', groundBot: '#070114',
    accent: '#01cdfe', star: '#ffe4f5', glowColor: '#ff71ce',
    bolt: '#d8fbff', ridgeBack: '#3a1470', ridgeFront: '#20083f',
    silhouette: '#10031f', winWarm: '#fffb96', winCool: '#01cdfe',
  },
  toxic: {
    label: 'Toxic',
    skyTop: '#051005', skyMid: '#0e2f14', horizon: '#39ff14',
    sunTop: '#f4ffbe', sunMid: '#b6ff3d', sunBot: '#39ff14',
    gridLine: '#b6ff3d', horizonLine: '#cc44ff',
    groundTop: '#071d0a', groundBot: '#010802',
    accent: '#cc44ff', star: '#eaffe0', glowColor: '#39ff14',
    bolt: '#eaffe0', ridgeBack: '#123a18', ridgeFront: '#081f0c',
    silhouette: '#031006', winWarm: '#f4ffbe', winCool: '#cc44ff',
  },
};

const PALETTE_ORDER = ['miami', 'outrun', 'midnight', 'vapor', 'toxic'];

/* ---------------- state ---------------- */

const DEFAULTS = {
  palette: 'miami',
  seed: 1986,
  sunSize: 1.0,
  sunY: 62,          // percent slider: higher = lower in sky (inverted on read)
  gridSpeed: 1.0,
  gridDensity: 1.0,
  glow: 60,          // 0..100
  mountains: true,
  city: true,
  palms: true,
  comet: true,
  lightning: false,
  vhs: false,
  badgeOn: true,
  badgeText: 'NEON DRIVE',
};

const state = Object.assign({}, DEFAULTS);

/* ---------------- seed data ----------------
   Element layout is fully determined by the seed and stored in
   normalized coordinates so any export resolution reproduces
   the exact same composition. */

function buildSeedData(seed) {
  const rnd = mulberry32(seed);
  const data = {};

  // stars
  const stars = [];
  const nStars = 130 + Math.floor(rnd() * 60);
  for (let i = 0; i < nStars; i++) {
    stars.push({
      x: rnd(),
      y: rnd() * 0.62,                 // normalized against sky height
      r: 0.4 + rnd() * 1.3,            // px at unit scale (scaled by w/1000)
      tw: rnd() * TAU,                 // twinkle phase
      twSpeed: 0.5 + rnd() * 1.6,
      warm: rnd() < 0.18,
    });
  }
  data.stars = stars;

  // mountains: two ridges of angular peaks
  data.ridges = [];
  for (let layer = 0; layer < 2; layer++) {
    const pts = [];
    const n = 7 + Math.floor(rnd() * 3);
    const base = 0.05 + layer * 0.055;
    const amp = (0.16 - layer * 0.05) * (0.75 + rnd() * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = i / n;
      const peak = base + rnd() * amp;
      pts.push({ x, h: i === 0 || i === n ? base * 0.5 : peak });
    }
    data.ridges.push(pts);
  }

  // city skyline
  const buildings = [];
  let cx = -0.02 + rnd() * 0.05;
  while (cx < 1.05) {
    const bw = 0.028 + rnd() * 0.055;
    const bh = 0.06 + rnd() * 0.22;
    buildings.push({
      x: cx, w: bw, h: bh,
      antenna: rnd() < 0.3 ? 0.02 + rnd() * 0.05 : 0,
      cap: rnd() < 0.25,                 // stepped roofline
      seed: Math.floor(rnd() * 100000),
    });
    cx += bw + 0.004 + rnd() * 0.018;
  }
  data.buildings = buildings;

  // palms: a few at the foreground edges
  const palms = [];
  const nPalms = 2 + Math.floor(rnd() * 3);
  for (let i = 0; i < nPalms; i++) {
    const leftSide = rnd() < 0.5;
    palms.push({
      x: leftSide ? 0.03 + rnd() * 0.22 : 0.75 + rnd() * 0.22,
      scale: 0.55 + rnd() * 0.75,
      lean: (rnd() - 0.5) * 0.9,
      fronds: 7 + Math.floor(rnd() * 3),
      seed: Math.floor(rnd() * 100000),
    });
  }
  data.palms = palms;

  // comet trajectory
  data.comet = {
    sx: 0.55 + rnd() * 0.4,
    sy: 0.04 + rnd() * 0.2,
    angle: Math.PI * (0.72 + rnd() * 0.2), // down-left
    period: 6.5 + rnd() * 4,
    offset: rnd(),
    len: 0.10 + rnd() * 0.1,
  };

  // lightning bolt: jagged normalized polyline from sky to horizon
  const boltPts = [];
  const bx = 0.15 + rnd() * 0.7;
  const segs = 9 + Math.floor(rnd() * 4);
  let lx = bx;
  for (let i = 0; i <= segs; i++) {
    boltPts.push({ x: lx, y: i / segs });
    lx += (rnd() - 0.5) * 0.09;
  }
  data.bolt = { pts: boltPts, period: 6 + rnd() * 4, offset: rnd() };

  return data;
}

const seedCache = new Map();
function getSeedData(seed) {
  if (!seedCache.has(seed)) {
    if (seedCache.size > 24) seedCache.delete(seedCache.keys().next().value);
    seedCache.set(seed, buildSeedData(seed));
  }
  return seedCache.get(seed);
}

/* ---------------- sun sprite cache ---------------- */

const sunCache = new Map();

function sunSprite(radius, pal) {
  const r = Math.round(radius);
  const key = `${r}|${pal.sunTop}|${pal.sunBot}`;
  if (sunCache.has(key)) return sunCache.get(key);

  const pad = Math.ceil(r * 0.06) + 2;
  const size = (r + pad) * 2;
  const cv = document.createElement('canvas');
  cv.width = size; cv.height = size;
  const c = cv.getContext('2d');
  const cx = size / 2, cy = size / 2;

  const g = c.createLinearGradient(0, cy - r, 0, cy + r);
  g.addColorStop(0, pal.sunTop);
  g.addColorStop(0.5, pal.sunMid);
  g.addColorStop(1, pal.sunBot);
  c.fillStyle = g;
  c.beginPath();
  c.arc(cx, cy, r, 0, TAU);
  c.fill();

  // horizontal blinds: thin gaps near the middle widening downward
  c.globalCompositeOperation = 'destination-out';
  let y = cy + r * 0.02;
  let thick = r * 0.016;
  let gap = r * 0.115;
  while (y < cy + r) {
    c.fillRect(0, y, size, thick);
    y += thick + gap;
    thick *= 1.32;
    gap *= 0.88;
  }

  if (sunCache.size > 40) sunCache.delete(sunCache.keys().next().value);
  sunCache.set(key, cv);
  return cv;
}

/* ---------------- shared noise tile ---------------- */

const noiseTile = document.createElement('canvas');
noiseTile.width = 96; noiseTile.height = 96;
const noiseCtx = noiseTile.getContext('2d');

function regenNoise() {
  const img = noiseCtx.createImageData(96, 96);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = Math.floor(Math.random() * 255);
    d[i] = v; d[i + 1] = v; d[i + 2] = v;
    d[i + 3] = Math.random() < 0.5 ? 0 : 26;
  }
  noiseCtx.putImageData(img, 0, 0);
}
regenNoise();

/* ---------------- the scene renderer ----------------
   drawScene(ctx, w, h, pal, params, frame)
   frame = { t, phase, drive, sway, frozen }
   All coordinates derive from w/h so the composition is
   resolution-independent. */

function drawScene(ctx, w, h, pal, p, frame) {
  const t = frame.t;
  const data = getSeedData(p.seed);
  const horizonY = h * 0.62;
  const glow = p.glow / 100;
  const sway = frame.drive ? Math.sin(t * 0.8) * w * 0.006 : 0;
  const vpx = w * 0.5 + sway;

  /* sky */
  const skyG = ctx.createLinearGradient(0, 0, 0, horizonY);
  skyG.addColorStop(0, pal.skyTop);
  skyG.addColorStop(0.62, pal.skyMid);
  skyG.addColorStop(1, pal.horizon);
  ctx.fillStyle = skyG;
  ctx.fillRect(0, 0, w, horizonY + 1);

  /* stars */
  const starScale = Math.max(0.7, w / 1400);
  for (const s of data.stars) {
    const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.twSpeed + s.tw));
    const sx = s.x * w;
    const sy = s.y * horizonY;
    ctx.globalAlpha = tw * 0.9;
    ctx.fillStyle = s.warm ? '#ffd9a8' : pal.star;
    ctx.fillRect(sx, sy, s.r * starScale, s.r * starScale);
  }
  ctx.globalAlpha = 1;

  /* comet */
  if (p.comet) {
    const cm = data.comet;
    const prog = ((t / cm.period) + cm.offset) % 1;
    const visLen = 0.30;
    if (prog < visLen) {
      const k = prog / visLen;                     // 0..1 across its flight
      // head travels down-left across the sky
      const hx = (cm.sx - k * 1.3) * w;
      const hy = cm.sy * horizonY + k * 0.5 * horizonY;
      const tailLen = cm.len * w;
      const tex = hx + tailLen * 0.9;              // tail trails up-right
      const tey = hy - tailLen * 0.38;
      const grad = ctx.createLinearGradient(hx, hy, tex, tey);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.25, rgba(pal.accent, 0.85));
      grad.addColorStop(1, rgba(pal.accent, 0));
      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(1.5, w / 900);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(tex, tey);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hx, hy, Math.max(1.4, w / 1100), 0, TAU);
      ctx.fill();
    }
  }

  /* sun */
  const sunR = h * 0.215 * p.sunSize;
  const sunX = w * 0.5 + sway * 0.4;
  // slider: 0 = high in sky, 100 = kissing the horizon
  const sunY = horizonY - sunR * (1.75 - (p.sunY / 100) * 1.45);

  if (glow > 0.01) {
    const gr = sunR * (1.9 + glow * 0.9);
    const pulse = 1 + Math.sin(t * 1.4) * 0.05 * glow;
    const gg = ctx.createRadialGradient(sunX, sunY, sunR * 0.4, sunX, sunY, gr * pulse);
    gg.addColorStop(0, rgba(pal.glowColor, 0.42 * glow));
    gg.addColorStop(0.55, rgba(pal.glowColor, 0.14 * glow));
    gg.addColorStop(1, rgba(pal.glowColor, 0));
    ctx.fillStyle = gg;
    ctx.fillRect(sunX - gr * pulse, sunY - gr * pulse, gr * pulse * 2, gr * pulse * 2);
  }
  const sprite = sunSprite(sunR, pal);
  ctx.drawImage(sprite, sunX - sprite.width / 2, sunY - sprite.height / 2);

  /* lightning */
  if (p.lightning) {
    const b = data.bolt;
    const cyc = ((t / b.period) + b.offset) % 1;
    if (cyc < 0.07) {
      const flick = Math.sin(t * 127) > -0.35 ? 1 : 0.25;
      ctx.globalAlpha = flick;
      // sky flash
      ctx.fillStyle = rgba(pal.bolt, 0.05);
      ctx.fillRect(0, 0, w, horizonY);
      // bolt
      ctx.strokeStyle = pal.bolt;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = pal.bolt;
      ctx.shadowBlur = 14 * glow + 6;
      ctx.lineWidth = Math.max(1.6, w / 800);
      ctx.beginPath();
      b.pts.forEach((pt, i) => {
        const px = pt.x * w;
        const py = pt.y * horizonY * 0.94;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.lineWidth = Math.max(0.8, w / 2000);
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  /* mountains */
  if (p.mountains) {
    data.ridges.forEach((pts, layer) => {
      ctx.fillStyle = layer === 0 ? pal.ridgeBack : pal.ridgeFront;
      ctx.beginPath();
      ctx.moveTo(-4, horizonY + 2);
      for (const pt of pts) ctx.lineTo(pt.x * w, horizonY - pt.h * h);
      ctx.lineTo(w + 4, horizonY + 2);
      ctx.closePath();
      ctx.fill();
      // neon rim light along the peaks
      ctx.strokeStyle = rgba(layer === 0 ? pal.accent : pal.gridLine, layer === 0 ? 0.35 : 0.6);
      ctx.lineWidth = Math.max(1, w / 1300);
      ctx.beginPath();
      pts.forEach((pt, i) => {
        const px = pt.x * w, py = horizonY - pt.h * h;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
    });
  }

  /* city skyline */
  if (p.city) {
    ctx.fillStyle = pal.silhouette;
    for (const b of data.buildings) {
      const bx = b.x * w;
      const bw = b.w * w;
      const bh = b.h * h;
      ctx.fillRect(bx, horizonY - bh, bw, bh + 2);
      if (b.cap) ctx.fillRect(bx + bw * 0.2, horizonY - bh - bh * 0.14, bw * 0.6, bh * 0.14);
      if (b.antenna) {
        ctx.fillRect(bx + bw / 2 - Math.max(0.5, w / 3000), horizonY - bh - b.antenna * h, Math.max(1, w / 1500), b.antenna * h);
        ctx.fillStyle = '#ff3355';
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2.4 + b.seed);
        ctx.fillRect(bx + bw / 2 - Math.max(0.8, w / 1800), horizonY - bh - b.antenna * h - Math.max(1, w / 1200), Math.max(1.6, w / 900), Math.max(1.6, w / 900));
        ctx.globalAlpha = 1;
        ctx.fillStyle = pal.silhouette;
      }
      // windows: deterministic per building
      const cols = Math.max(2, Math.floor(bw / (w / 110)));
      const rows = Math.max(3, Math.floor(bh / (h / 60)));
      const ww = bw / cols;
      const wh = bh / rows;
      for (let ri = 0; ri < rows; ri++) {
        for (let ci = 0; ci < cols; ci++) {
          if (hashN(b.seed, ri, ci) < 0.42) {
            ctx.fillStyle = hashN(b.seed, ri * 7 + 1, ci) < 0.5 ? rgba(pal.winWarm, 0.75) : rgba(pal.winCool, 0.7);
            ctx.fillRect(bx + ci * ww + ww * 0.25, horizonY - bh + ri * wh + wh * 0.25, ww * 0.5, wh * 0.42);
          }
        }
      }
      ctx.fillStyle = pal.silhouette;
    }
  }

  /* ground base */
  const gndG = ctx.createLinearGradient(0, horizonY, 0, h);
  gndG.addColorStop(0, pal.groundTop);
  gndG.addColorStop(1, pal.groundBot);
  ctx.fillStyle = gndG;
  ctx.fillRect(0, horizonY, w, h - horizonY);

  // sun reflection shimmer on the ground
  if (glow > 0.01) {
    const ref = ctx.createRadialGradient(sunX, horizonY, 0, sunX, horizonY, sunR * 2.6);
    ref.addColorStop(0, rgba(pal.glowColor, 0.16 * glow));
    ref.addColorStop(1, rgba(pal.glowColor, 0));
    ctx.fillStyle = ref;
    ctx.fillRect(0, horizonY, w, h - horizonY);
  }

  /* perspective grid */
  const gh = h - horizonY;
  const density = clamp(p.gridDensity, 0.4, 2.2);
  const vSpacing = (w / 26) / density;

  // glow pass then core pass
  for (let pass = 0; pass < 2; pass++) {
    const isGlowPass = pass === 0;
    if (isGlowPass && glow < 0.03) continue;
    ctx.strokeStyle = isGlowPass ? rgba(pal.gridLine, 0.16 * glow) : rgba(pal.gridLine, 0.85);
    ctx.lineWidth = isGlowPass ? Math.max(3, w / 260) : Math.max(0.8, w / 1100);

    // fan lines from the vanishing point
    ctx.beginPath();
    const half = Math.ceil(w / vSpacing) + 2;
    for (let i = -half; i <= half; i++) {
      const xBot = w * 0.5 + i * vSpacing * 3.2 + sway * 2;
      ctx.moveTo(vpx, horizonY);
      ctx.lineTo(xBot, h + 4);
    }
    ctx.stroke();

    // horizontal lines rushing toward the viewer
    ctx.beginPath();
    const rows = Math.round(14 * density);
    for (let i = 1; i <= rows; i++) {
      let z = ((i / rows) + frame.phase) % 1;
      if (z < 0) z += 1;
      const y = horizonY + Math.pow(z, 2.7) * gh;
      if (y < horizonY + 1.5) continue;
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  }

  /* horizon line */
  ctx.save();
  if (glow > 0.02) {
    ctx.shadowColor = pal.horizonLine;
    ctx.shadowBlur = 18 * glow;
  }
  ctx.strokeStyle = pal.horizonLine;
  ctx.lineWidth = Math.max(1.2, w / 900);
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.lineTo(w, horizonY);
  ctx.stroke();
  ctx.restore();

  /* palms in the foreground */
  if (p.palms) {
    for (const pm of data.palms) {
      drawPalm(ctx, pm.x * w + sway * 1.6, h, pm.scale * (h / 900), pm.lean, pm.fronds, pm.seed, pal);
    }
  }

  /* chrome badge */
  if (p.badgeOn && p.badgeText && p.badgeText.trim()) {
    drawBadge(ctx, w, h, p.badgeText.trim().toUpperCase(), pal, glow);
  }

  /* baked scanlines */
  const period = Math.max(3, Math.round(h / 480) * 3);
  const thick = Math.max(1, Math.round(period * 0.28));
  ctx.fillStyle = 'rgba(3,0,8,0.16)';
  for (let y = 0; y < h; y += period) ctx.fillRect(0, y, w, thick);

  /* VHS damage layer */
  if (p.vhs) drawVhs(ctx, w, h, pal, t);
}

/* ---------------- palm drawing ---------------- */

function drawPalm(ctx, baseX, baseY, scale, lean, fronds, seed, pal) {
  const trunkH = 300 * scale;
  const topX = baseX + lean * 90 * scale;
  const topY = baseY - trunkH;
  const col = pal.silhouette;

  ctx.strokeStyle = col;
  ctx.lineCap = 'round';
  // trunk in tapered segments with a curve
  const segsN = 5;
  let px = baseX, py = baseY;
  for (let i = 1; i <= segsN; i++) {
    const f = i / segsN;
    const nx = baseX + (topX - baseX) * f * f;      // accelerating curve
    const ny = baseY - trunkH * f;
    ctx.lineWidth = (16 - f * 11) * scale;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(nx, ny);
    ctx.stroke();
    px = nx; py = ny;
  }

  // fronds: tapered leaf shapes arcing out from the crown
  ctx.fillStyle = col;
  for (let i = 0; i < fronds; i++) {
    const spread = (i / (fronds - 1) - 0.5) * Math.PI * 1.5;
    const jitter = (hashN(seed, i, 1) - 0.5) * 0.35;
    const ang = -Math.PI / 2 + spread + jitter + lean * 0.3;
    const len = (95 + hashN(seed, i, 2) * 55) * scale;
    const droop = 0.35 + hashN(seed, i, 3) * 0.5;
    const ex = topX + Math.cos(ang) * len;
    const ey = topY + Math.sin(ang) * len * 0.55 + len * droop * 0.5;
    const mx = topX + Math.cos(ang) * len * 0.55;
    const my = topY + Math.sin(ang) * len * 0.3 - len * 0.12;
    const wd = 7 * scale;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(mx, my - wd, ex, ey);
    ctx.quadraticCurveTo(mx, my + wd * 0.6, topX, topY + wd * 0.5);
    ctx.closePath();
    ctx.fill();
  }

  // coconuts
  ctx.beginPath();
  ctx.arc(topX - 5 * scale, topY + 4 * scale, 5 * scale, 0, TAU);
  ctx.arc(topX + 5 * scale, topY + 5 * scale, 4.5 * scale, 0, TAU);
  ctx.fill();
}

/* ---------------- chrome badge ---------------- */

function drawBadge(ctx, w, h, text, pal, glow) {
  ctx.save();
  let fs = Math.min(w / (text.length * 0.72 + 2), h * 0.11);
  fs = Math.max(14, fs);
  ctx.font = `italic 900 ${fs}px Orbitron, sans-serif`;
  try { ctx.letterSpacing = `${Math.round(fs * 0.06)}px`; } catch (e) { /* older engines */ }
  const metrics = ctx.measureText(text);
  if (metrics.width > w * 0.88) {
    fs *= (w * 0.88) / metrics.width;
    ctx.font = `italic 900 ${fs}px Orbitron, sans-serif`;
  }
  const cx = w / 2;
  const baseY = h * 0.4;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  // italic slant
  ctx.translate(cx, baseY);
  ctx.transform(1, 0, -0.16, 1, 0, 0);

  // neon halo behind the chrome
  if (glow > 0.02) {
    ctx.shadowColor = pal.glowColor;
    ctx.shadowBlur = fs * 0.55 * glow;
    ctx.fillStyle = rgba(pal.glowColor, 0.5);
    ctx.fillText(text, 0, 0);
    ctx.shadowBlur = 0;
  }

  // dark offset base for depth
  ctx.fillStyle = '#0a0218';
  ctx.fillText(text, fs * 0.03, fs * 0.05);

  // chrome fill: silver-blue upper half, hot pink lower half
  const g = ctx.createLinearGradient(0, -fs, 0, fs * 0.25);
  g.addColorStop(0, '#f2faff');
  g.addColorStop(0.28, '#aecdec');
  g.addColorStop(0.44, '#5f7fb8');
  g.addColorStop(0.5, '#1c2450');
  g.addColorStop(0.55, '#ff7ad9');
  g.addColorStop(0.72, '#ffb1e6');
  g.addColorStop(1, '#8a4fae');
  ctx.fillStyle = g;
  ctx.fillText(text, 0, 0);

  // crisp outline
  ctx.strokeStyle = rgba('#0a0218', 0.85);
  ctx.lineWidth = Math.max(1, fs * 0.022);
  ctx.strokeText(text, 0, 0);

  // floor reflection
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.scale(1, -1);
  ctx.translate(0, fs * 0.16);
  ctx.fillStyle = g;
  ctx.fillText(text, 0, 0);
  ctx.restore();

  ctx.restore();
}

/* ---------------- VHS damage ---------------- */

function drawVhs(ctx, w, h, pal, t) {
  // tracking band: a displaced horizontal strip that slowly drifts down
  const bandH = Math.max(4, h * 0.02);
  const bandY = ((t * 0.11) % 1.3) * h;
  if (bandY < h) {
    const shift = w * 0.012 + Math.sin(t * 31) * w * 0.004;
    try {
      ctx.drawImage(ctx.canvas, 0, bandY, w, bandH, shift, bandY, w, bandH);
    } catch (e) { /* self-copy unsupported: skip displacement */ }
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(0, bandY, w, 1.5);
  }

  // chromatic ghosting at the edges
  const cg = ctx.createLinearGradient(0, 0, w, 0);
  cg.addColorStop(0, rgba(pal.glowColor, 0.05));
  cg.addColorStop(0.12, 'rgba(0,0,0,0)');
  cg.addColorStop(0.88, 'rgba(0,0,0,0)');
  cg.addColorStop(1, rgba(pal.accent, 0.05));
  ctx.fillStyle = cg;
  ctx.fillRect(0, 0, w, h);

  // noise sparkle
  const pat = ctx.createPattern(noiseTile, 'repeat');
  if (pat) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

/* ---------------- animator ---------------- */

const animators = [];

class Animator {
  constructor(canvas, params, opts) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.params = params;
    this.fps = (opts && opts.fps) || 30;
    this.dprCap = (opts && opts.dprCap) || 1.5;
    this.phase = Math.random();
    this.paused = false;
    this.frozenT = 10;
    this.drive = false;
    this.visible = true;
    this.lastDraw = 0;
    this.w = 0;
    this.h = 0;
    this.resize();
    animators.push(this);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(2, Math.round(rect.width));
    const h = Math.max(2, Math.round(rect.height));
    if (w === this.cssW && h === this.cssH) return;
    this.cssW = w; this.cssH = h;
    const dpr = Math.min(window.devicePixelRatio || 1, this.dprCap);
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.w = this.canvas.width;
    this.h = this.canvas.height;
    this.renderNow();
  }

  frame(t) {
    return {
      t: this.paused ? this.frozenT : t,
      phase: this.phase,
      drive: this.drive,
    };
  }

  renderFrame(t) {
    if (!this.w) return;
    drawScene(this.ctx, this.w, this.h, PALETTES[this.params.palette], this.params, this.frame(t));
  }

  renderNow() {
    this.renderFrame(this.paused ? this.frozenT : (performance.now() / 1000) % 10000);
  }
}

/* master loop: one rAF driving every canvas */
let masterT0 = performance.now();
function masterLoop(nowMs) {
  const now = nowMs / 1000;
  let anyVhs = false;
  for (const a of animators) {
    if (!a.visible) continue;
    if (a.paused) continue;
    const interval = 1 / a.fps;
    if (now - a.lastDraw < interval - 0.004) continue;
    a.lastDraw = now;
    const t = (nowMs - masterT0) / 1000;
    // integrate grid flow continuously so speed changes never jump
    const speed = (a.params.gridSpeed || 0) * (a.drive ? 5 : 1);
    a.phase = (a.phase + speed * 0.09 * interval) % 1;
    a.renderFrame(t % 10000);
    if (a.params.vhs) anyVhs = true;
  }
  if (anyVhs) regenNoise();
  requestAnimationFrame(masterLoop);
}

/* ---------------- gallery presets ---------------- */

const PRESETS = [
  { name: 'Miami Vice', seed: 1986, palette: 'miami', sunY: 58, badgeText: 'MIAMI' },
  { name: 'Outrun 86', seed: 8606, palette: 'outrun', sunY: 66, badgeText: 'OUTRUN' },
  { name: 'Midnight Run', seed: 4242, palette: 'midnight', sunY: 50, badgeText: 'MIDNIGHT' },
  { name: 'Vapor Trail', seed: 7777, palette: 'vapor', sunY: 70, badgeText: 'VAPOR' },
  { name: 'Toxic Dawn', seed: 1313, palette: 'toxic', sunY: 55, badgeText: 'TOXIC' },
  { name: 'Neon Palms', seed: 5150, palette: 'miami', sunY: 74, lightning: true, badgeText: 'PALMS' },
  { name: 'Grid Runner', seed: 2049, palette: 'outrun', sunY: 44, gridSpeed: 1.8, badgeText: 'RUNNER' },
  { name: 'Laser City', seed: 9999, palette: 'midnight', sunY: 62, mountains: false, badgeText: 'CITY' },
];

/* ---------------- DOM wiring ---------------- */

const $ = (id) => document.getElementById(id);

const heroCanvas = $('heroCanvas');
const previewCanvas = $('previewCanvas');

let heroAnim = null;
let previewAnim = null;
const thumbAnims = [];

function syncOutputs() {
  $('outSunSize').textContent = `${Number(state.sunSize).toFixed(2)}×`;
  $('outSunY').textContent = `${Math.round(state.sunY)}%`;
  $('outGridSpeed').textContent = `${Number(state.gridSpeed).toFixed(1)}×`;
  $('outGridDensity').textContent = `${Number(state.gridDensity).toFixed(1)}×`;
  $('outGlow').textContent = `${Math.round(state.glow)}%`;
}

function applyStateToControls() {
  $('ctlSunSize').value = state.sunSize;
  $('ctlSunY').value = state.sunY;
  $('ctlGridSpeed').value = state.gridSpeed;
  $('ctlGridDensity').value = state.gridDensity;
  $('ctlGlow').value = state.glow;
  $('ctlMountains').checked = !!state.mountains;
  $('ctlCity').checked = !!state.city;
  $('ctlPalms').checked = !!state.palms;
  $('ctlComet').checked = !!state.comet;
  $('ctlLightning').checked = !!state.lightning;
  $('ctlVhs').checked = !!state.vhs;
  $('ctlBadgeOn').checked = !!state.badgeOn;
  $('ctlBadgeText').value = state.badgeText;
  document.querySelectorAll('.pal-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.pal === state.palette);
    b.setAttribute('aria-checked', b.dataset.pal === state.palette ? 'true' : 'false');
  });
  syncOutputs();
}

function refreshScenes() {
  if (heroAnim) heroAnim.renderNow();
  if (previewAnim) previewAnim.renderNow();
}

function update(param, value) {
  state[param] = value;
  syncOutputs();
  refreshScenes();
}

/* toast */
let toastTimer = 0;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

/* randomize */
function randomizeSeed() {
  const seed = Math.floor(Math.random() * 90000) + 1000;
  update('seed', seed);
  toast(`New seed · #${seed}`);
  markActivePreset();
}

/* share link */
function shareParams() {
  return {
    p: state.palette, s: state.seed, ss: state.sunSize, sy: state.sunY,
    gs: state.gridSpeed, gd: state.gridDensity, gl: state.glow,
    m: state.mountains ? 1 : 0, c: state.city ? 1 : 0, pm: state.palms ? 1 : 0,
    cm: state.comet ? 1 : 0, lt: state.lightning ? 1 : 0, vh: state.vhs ? 1 : 0,
    bo: state.badgeOn ? 1 : 0, bt: state.badgeText,
  };
}

function copyShareLink() {
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(shareParams()))));
  const url = `${location.origin}${location.pathname}#s=${encoded}`;
  const done = () => toast('Share link copied to clipboard');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(url).then(done, () => fallbackCopy(url, done));
  } else {
    fallbackCopy(url, done);
  }
  history.replaceState(null, '', `#s=${encoded}`);
}

function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); done(); } catch (e) { toast('Copy failed — link is in the address bar'); }
  document.body.removeChild(ta);
}

function loadFromHash() {
  const m = location.hash.match(/#s=([A-Za-z0-9+/=]+)/);
  if (!m) return false;
  try {
    const q = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    if (PALETTES[q.p]) state.palette = q.p;
    if (Number.isFinite(q.s)) state.seed = q.s;
    if (Number.isFinite(q.ss)) state.sunSize = clamp(q.ss, 0.5, 1.6);
    if (Number.isFinite(q.sy)) state.sunY = clamp(q.sy, 0, 100);
    if (Number.isFinite(q.gs)) state.gridSpeed = clamp(q.gs, 0, 3);
    if (Number.isFinite(q.gd)) state.gridDensity = clamp(q.gd, 0.5, 2);
    if (Number.isFinite(q.gl)) state.glow = clamp(q.gl, 0, 100);
    state.mountains = !!q.m; state.city = !!q.c; state.palms = !!q.pm;
    state.comet = !!q.cm; state.lightning = !!q.lt; state.vhs = !!q.vh;
    state.badgeOn = !!q.bo;
    if (typeof q.bt === 'string') state.badgeText = q.bt.slice(0, 18);
    return true;
  } catch (e) {
    return false;
  }
}

/* gallery */
function markActivePreset() {
  document.querySelectorAll('.preset-card').forEach((card) => {
    const pr = PRESETS[Number(card.dataset.idx)];
    card.classList.toggle('active', pr.seed === state.seed && pr.palette === state.palette);
  });
}

function loadPreset(pr) {
  state.palette = pr.palette;
  state.seed = pr.seed;
  state.sunY = pr.sunY != null ? pr.sunY : state.sunY;
  state.lightning = !!pr.lightning;
  state.mountains = pr.mountains !== false;
  if (pr.gridSpeed) state.gridSpeed = pr.gridSpeed;
  state.badgeText = pr.badgeText || state.badgeText;
  state.badgeOn = true;
  applyStateToControls();
  refreshScenes();
  markActivePreset();
  toast(`Loaded preset · ${pr.name}`);
  document.getElementById('synth').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
}

function buildGallery() {
  const grid = $('galleryGrid');
  PRESETS.forEach((pr, idx) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'preset-card';
    card.dataset.idx = idx;
    card.setAttribute('aria-label', `Load preset ${pr.name}`);

    const thumb = document.createElement('span');
    thumb.className = 'preset-thumb';
    const cv = document.createElement('canvas');
    thumb.appendChild(cv);

    const meta = document.createElement('span');
    meta.className = 'preset-meta';
    const left = document.createElement('span');
    const nm = document.createElement('span');
    nm.className = 'preset-name';
    nm.textContent = pr.name;
    const sd = document.createElement('span');
    sd.className = 'preset-seed';
    sd.textContent = `#${pr.seed}`;
    left.appendChild(nm);
    left.appendChild(document.createElement('br'));
    left.appendChild(sd);
    left.style.display = 'flex';
    left.style.flexDirection = 'column';
    left.style.gap = '2px';
    const load = document.createElement('span');
    load.className = 'preset-load';
    load.textContent = 'Load →';
    meta.appendChild(left);
    meta.appendChild(load);

    card.appendChild(thumb);
    card.appendChild(meta);
    grid.appendChild(card);

    const params = Object.assign({}, DEFAULTS, {
      palette: pr.palette,
      seed: pr.seed,
      sunY: pr.sunY != null ? pr.sunY : 62,
      lightning: !!pr.lightning,
      mountains: pr.mountains !== false,
      gridSpeed: pr.gridSpeed || 1,
      badgeText: pr.badgeText || 'NEON',
      badgeOn: true,
    });
    const anim = new Animator(cv, params, { fps: REDUCED ? 0 : 12, dprCap: 1 });
    thumbAnims.push(anim);

    card.addEventListener('click', () => loadPreset(pr));
  });

  // only animate thumbnails while visible
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const idx = Array.prototype.indexOf.call(grid.children, en.target);
      if (thumbAnims[idx]) thumbAnims[idx].visible = en.isIntersecting;
    }
  }, { rootMargin: '80px' });
  Array.prototype.forEach.call(grid.children, (c) => io.observe(c));
}

/* palette buttons */
function buildPaletteRow() {
  const row = $('paletteRow');
  PALETTE_ORDER.forEach((key) => {
    const pal = PALETTES[key];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pal-btn';
    b.dataset.pal = key;
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-label', `${pal.label} palette`);
    const swatch = `linear-gradient(180deg, ${pal.skyTop} 0%, ${pal.horizon} 45%, ${pal.sunTop} 46%, ${pal.sunBot} 70%, ${pal.groundBot} 71%, ${pal.groundBot} 100%)`;
    b.style.setProperty('--swatch', swatch);
    b.style.setProperty('--swatch-glow', rgba(pal.glowColor, 0.6));
    const lbl = document.createElement('span');
    lbl.textContent = pal.label;
    b.appendChild(lbl);
    b.addEventListener('click', () => {
      update('palette', key);
      document.querySelectorAll('.pal-btn').forEach((x) => {
        x.classList.toggle('active', x.dataset.pal === key);
        x.setAttribute('aria-checked', x.dataset.pal === key ? 'true' : 'false');
      });
      markActivePreset();
    });
    row.appendChild(b);
  });
}

/* export */
function exportPNG(w, h, btn) {
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Rendering…';
  // let the button paint before the heavy sync render
  setTimeout(() => {
    try {
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const ctx = cv.getContext('2d');
      const t = previewAnim ? previewAnim.frame(performance.now() / 1000).t : 8;
      drawScene(ctx, w, h, PALETTES[state.palette], state, {
        t,
        phase: previewAnim ? previewAnim.phase : 0.4,
        drive: false,
      });
      cv.toBlob((blob) => {
        if (!blob) { toast('Export failed in this browser'); return; }
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `neon-grid-${state.palette}-${w}x${h}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast(`Exported ${w} × ${h} PNG`);
      }, 'image/png');
    } catch (err) {
      toast('Export failed in this browser');
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  }, 40);
}

/* drive mode & pause */
function setDrive(on) {
  if (!previewAnim) return;
  previewAnim.drive = on;
  $('driveBadge').hidden = !on;
  const btn = $('btnDrive');
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.querySelector('span').textContent = on ? 'Cruising…' : 'Drive Mode';
  if (on) toast('Drive mode engaged — hold on');
}

function setPaused(on) {
  if (!previewAnim) return;
  previewAnim.paused = on;
  if (on) previewAnim.frozenT = ((performance.now() - masterT0) / 1000) % 10000;
  const btn = $('btnPause');
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.querySelector('span').textContent = on ? 'Resume' : 'Pause frame';
  if (on) toast('Frame frozen — exports capture exactly this');
}

/* ---------------- boot ---------------- */

function boot() {
  loadFromHash();

  // preload the display face so canvas text is correct on first paint
  if (document.fonts && document.fonts.load) {
    document.fonts.load('italic 900 80px Orbitron');
    document.fonts.load('400 60px Monoton');
  }

  buildPaletteRow();
  buildGallery();
  applyStateToControls();

  heroAnim = new Animator(heroCanvas, state, { fps: REDUCED ? 0 : 30, dprCap: 1.5 });
  previewAnim = new Animator(previewCanvas, state, { fps: REDUCED ? 0 : 30, dprCap: 2 });

  if (REDUCED) {
    // draw one static frame; no animation loop at all
    heroAnim.renderNow();
    previewAnim.renderNow();
  } else {
    requestAnimationFrame(masterLoop);
  }

  markActivePreset();

  /* controls */
  $('ctlSunSize').addEventListener('input', (e) => update('sunSize', Number(e.target.value)));
  $('ctlSunY').addEventListener('input', (e) => update('sunY', Number(e.target.value)));
  $('ctlGridSpeed').addEventListener('input', (e) => update('gridSpeed', Number(e.target.value)));
  $('ctlGridDensity').addEventListener('input', (e) => update('gridDensity', Number(e.target.value)));
  $('ctlGlow').addEventListener('input', (e) => update('glow', Number(e.target.value)));
  $('ctlMountains').addEventListener('change', (e) => update('mountains', e.target.checked));
  $('ctlCity').addEventListener('change', (e) => update('city', e.target.checked));
  $('ctlPalms').addEventListener('change', (e) => update('palms', e.target.checked));
  $('ctlComet').addEventListener('change', (e) => update('comet', e.target.checked));
  $('ctlLightning').addEventListener('change', (e) => update('lightning', e.target.checked));
  $('ctlVhs').addEventListener('change', (e) => update('vhs', e.target.checked));
  $('ctlBadgeOn').addEventListener('change', (e) => update('badgeOn', e.target.checked));
  $('ctlBadgeText').addEventListener('input', (e) => update('badgeText', e.target.value.slice(0, 18)));

  $('btnReseed').addEventListener('click', randomizeSeed);
  $('heroRandom').addEventListener('click', randomizeSeed);
  $('navRandom').addEventListener('click', randomizeSeed);
  $('footRandom').addEventListener('click', randomizeSeed);
  $('btnShare').addEventListener('click', copyShareLink);
  $('footShare').addEventListener('click', copyShareLink);

  $('btnDrive').addEventListener('click', () => setDrive(!(previewAnim && previewAnim.drive)));
  $('btnPause').addEventListener('click', () => setPaused(!(previewAnim && previewAnim.paused)));

  // drive speed readout flavor
  if (!REDUCED) {
    setInterval(() => {
      if (previewAnim && previewAnim.drive && !previewAnim.paused) {
        $('driveSpeed').textContent = String(86 + Math.floor(Math.random() * 5));
      }
    }, 700);
  }

  document.querySelectorAll('.dl').forEach((btn) => {
    btn.addEventListener('click', () => exportPNG(Number(btn.dataset.w), Number(btn.dataset.h), btn));
  });

  /* nav */
  const nav = $('topnav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 8);
    $('toTop').hidden = window.scrollY < 700;
  }, { passive: true });

  const burger = $('burger');
  const menu = $('navMenu');
  burger.addEventListener('click', () => {
    const open = menu.hidden;
    menu.hidden = !open;
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    menu.hidden = true;
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }));

  $('toTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
  });

  /* reveal on scroll */
  const revealIO = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        revealIO.unobserve(en.target);
      }
    }
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach((el) => {
    if (REDUCED) el.classList.add('in');
    else revealIO.observe(el);
  });

  /* resize */
  let rzTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rzTimer);
    rzTimer = setTimeout(() => {
      for (const a of animators) a.resize();
    }, 150);
  });
}

boot();
