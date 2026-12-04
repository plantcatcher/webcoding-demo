/* ============================================================
   PIXEL PANORAMA — procedural pixel-art landscape engine
   Everything is drawn into a tiny integer buffer, then magnified
   with nearest-neighbour sampling. Zero images, zero smoothing.
   ============================================================ */
'use strict';

/* ------------------------------------------------------------
   0. utilities — seeded rng, hashing, colour mixing
   ------------------------------------------------------------ */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash01(n) {
  // deterministic pseudo-random from a single number
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function lerp(a, b, t) { return a + (b - a) * t; }

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mix(c1, c2, t) {
  const a = hexRgb(c1), b = hexRgb(c2);
  const r = Math.round(lerp(a[0], b[0], t));
  const g = Math.round(lerp(a[1], b[1], t));
  const bl = Math.round(lerp(a[2], b[2], t));
  return 'rgb(' + r + ',' + g + ',' + bl + ')';
}

function rgba(hex, alpha) {
  const c = hexRgb(hex);
  return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + alpha + ')';
}

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------
   1. palettes — four times of day plus one forbidden secret
   ------------------------------------------------------------ */

const TIMES = {
  dawn: {
    label: 'Dawn',
    hint: 'Dawn — cold stars burning out over a rose horizon.',
    sky: ['#241b4d', '#5a3d7a', '#c65b7c', '#f9b572'],
    horizon: '#ffd9a0',
    starAlpha: 0.35,
    sun: '#ffe3a3', sunGlow: '#ff9e6b', sunY: 0.62, sunX: 0.72, moonAlpha: 0.35,
    cloudTop: '#f2d7c9', cloudBot: '#8a5f8e',
    ridge: ['#6b4a7d', '#4d3563', '#37264e', '#241836'],
    waterTop: '#e8967a', waterBot: '#2c1d4e',
    flora: '#1c1030',
    snow: '#f6cbd0',
    starTint: '#ffe8d0'
  },
  day: {
    label: 'Day',
    hint: 'Day — full-bright cartridge sunshine, no apologies.',
    sky: ['#3d8fe0', '#69b8ec', '#a2ddf5', '#d8f4fb'],
    horizon: '#eafcff',
    starAlpha: 0,
    sun: '#fff4c9', sunGlow: '#ffe98a', sunY: 0.24, sunX: 0.68, moonAlpha: 0,
    cloudTop: '#ffffff', cloudBot: '#b9dcec',
    ridge: ['#7fa3c8', '#5c7fa8', '#415d85', '#2c3f60'],
    waterTop: '#7cc4e8', waterBot: '#2c5588',
    flora: '#22401f',
    snow: '#ffffff',
    starTint: '#ffffff'
  },
  dusk: {
    label: 'Dusk',
    hint: 'Dusk — the arcade golden hour.',
    sky: ['#1a0f38', '#54286b', '#c24e6d', '#ff8c5a'],
    horizon: '#ffc37a',
    starAlpha: 0.45,
    sun: '#ffd166', sunGlow: '#ff7b6b', sunY: 0.66, sunX: 0.30, moonAlpha: 0.2,
    cloudTop: '#e89ab0', cloudBot: '#5c3a70',
    ridge: ['#5a2f63', '#422350', '#2e1a40', '#1d112e'],
    waterTop: '#c9606e', waterBot: '#241444',
    flora: '#170c26',
    snow: '#e8a8c0',
    starTint: '#ffd9c9'
  },
  night: {
    label: 'Night',
    hint: 'Night — full starfield, moonlit ridges, arcade black.',
    sky: ['#030412', '#0a1030', '#131c46', '#1d2a5c'],
    horizon: '#2c3a72',
    starAlpha: 1,
    sun: '#fff4c9', sunGlow: '#8899ff', sunY: 0.3, sunX: 0.7, moonAlpha: 1,
    cloudTop: '#3d4c85', cloudBot: '#161f42',
    ridge: ['#2c3a68', '#202c52', '#16203e', '#0c1428'],
    waterTop: '#1d2c56', waterBot: '#060a1e',
    flora: '#05091a',
    snow: '#a9bce0',
    starTint: '#dfe8ff'
  },
  dmg: {
    label: 'SECRET DMG',
    hint: 'SECRET DMG — four shades of green, smuggled out of 1989.',
    sky: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
    horizon: '#c4d64f',
    starAlpha: 0.6,
    sun: '#9bbc0f', sunGlow: '#8bac0f', sunY: 0.34, sunX: 0.66, moonAlpha: 0.9,
    cloudTop: '#9bbc0f', cloudBot: '#306230',
    ridge: ['#306230', '#2a562a', '#1d421d', '#0f380f'],
    waterTop: '#8bac0f', waterBot: '#0f380f',
    flora: '#0f380f',
    snow: '#9bbc0f',
    starTint: '#c4d64f',
    secret: true
  }
};

const TIME_ORDER = ['dawn', 'day', 'dusk', 'night'];

/* ------------------------------------------------------------
   2. biomes — terrain recipes
   ------------------------------------------------------------ */

const BIOMES = {
  alps:     { label: 'ALPS',    kind: 'ridge', sharp: 1.6, amp: 1.0,  waterFrac: 0.30, snow: true,  trees: 'pine',  tint: null },
  tidepool: { label: 'COAST',   kind: 'ridge', sharp: 0.8, amp: 0.55, waterFrac: 0.46, snow: false, trees: 'none',  tint: null },
  ember:    { label: 'DESERT',  kind: 'dune',  sharp: 0.5, amp: 0.6,  waterFrac: 0.10, snow: false, trees: 'cactus', tint: '#c9853e' },
  glacier:  { label: 'GLACIER', kind: 'ridge', sharp: 1.2, amp: 0.85, waterFrac: 0.34, snow: true,  trees: 'none',  tint: '#b8cfe8' },
  canyon:   { label: 'CANYON',  kind: 'mesa',  sharp: 1.0, amp: 0.85, waterFrac: 0.12, snow: false, trees: 'none',  tint: '#a8542e' },
  skyline:  { label: 'CITY',    kind: 'city',  sharp: 1.0, amp: 0.9,  waterFrac: 0.30, snow: false, trees: 'none',  tint: null },
  greenwood:{ label: 'FOREST',  kind: 'ridge', sharp: 0.9, amp: 0.7,  waterFrac: 0.26, snow: false, trees: 'pine',  tint: '#2e5c34' },
  milkyway: { label: 'HIGHLAND',kind: 'ridge', sharp: 1.3, amp: 1.05, waterFrac: 0.22, snow: true,  trees: 'pine',  tint: '#4a3a78' }
};

/* ------------------------------------------------------------
   3. layers — toggleable sky & weather systems
   ------------------------------------------------------------ */

const LAYERS = [
  { key: 'moon',      label: 'Moon' },
  { key: 'comet',     label: 'Comet' },
  { key: 'birds',     label: 'Birds' },
  { key: 'meteors',   label: 'Meteor shower' },
  { key: 'rain',      label: 'Rain' },
  { key: 'campfire',  label: 'Campfire' },
  { key: 'aurora',    label: 'Aurora' },
  { key: 'lighthouse',label: 'Lighthouse' }
];

/* ------------------------------------------------------------
   4. curated cartridges
   ------------------------------------------------------------ */

const PRESETS = [
  { name: 'NEON ALPS',    desc: 'Violet ridges stacked like parallax memory, snowline catching the last of the light.', biome: 'alps',     time: 'dusk',  seed: 40217,  layers: { birds: true, aurora: false, campfire: true },  tags: ['16-BIT', 'PARALLAX'] },
  { name: 'TIDEPOOL BAY', desc: 'A slow violet dusk over still water — everything above the tide line doubles below it.', biome: 'tidepool', time: 'dusk',  seed: 8181,   layers: { moon: true, lighthouse: true },              tags: ['REFLECTION', 'CHILL'] },
  { name: 'EMBER DESERT', desc: 'Dunes like sine waves and a comet dragging its tail across a furnace sky.',            biome: 'ember',    time: 'dusk',  seed: 66601,  layers: { comet: true, campfire: true },               tags: ['COMET', 'HOT'] },
  { name: 'GLACIER VEIL', desc: 'Daylight on hard ice. The aurora does not care that the sun is up.',                   biome: 'glacier',  time: 'day',   seed: 90210,  layers: { aurora: true, birds: true },                 tags: ['AURORA', 'COLD'] },
  { name: 'RUST CANYON',  desc: 'Flat-top mesas quantized out of noise, sunrise bleeding through the strata.',          biome: 'canyon',   time: 'dawn',  seed: 31337,  layers: { birds: true },                                   tags: ['MESA', 'SUNRISE'] },
  { name: 'MIDNIGHT GRID',desc: 'A skyline of lit windows mirrored in harbour water. Rain never checked out.',          biome: 'skyline',  time: 'night', seed: 2048,   layers: { rain: true, moon: true, lighthouse: true },    tags: ['CITY', 'RAIN'] },
  { name: 'MOONRISE PINE',desc: 'Night forest, meteor shower overhead, one campfire refusing to go out.',               biome: 'greenwood',time: 'night', seed: 1337,   layers: { moon: true, meteors: true, campfire: true },   tags: ['METEORS', 'CAMP'] },
  { name: 'MILKY WAY PASS',desc: 'High country under a comet and the whole rotating river of the galaxy.',              biome: 'milkyway', time: 'night', seed: 55055,  layers: { comet: true, aurora: true, meteors: true },    tags: ['DEEP SKY', 'RARE'] }
];

/* ------------------------------------------------------------
   5. the renderer
   ------------------------------------------------------------ */

// deterministic value-noise-ish ridge: integer harmonics only,
// so the silhouette wraps perfectly for parallax scrolling.
function ridgeY(xu, seedOff, harmonics, sharp) {
  let v = 0, amp = 0.55, sum = 0;
  for (let k = 0; k < harmonics.length; k++) {
    const h = harmonics[k];
    v += amp * Math.sin(2 * Math.PI * h.freq * xu + h.phase);
    sum += amp;
    amp *= 0.55;
  }
  v /= sum;
  // sharpen peaks: push positive values up harder than valleys
  if (sharp !== 1) v = v >= 0 ? Math.pow(v, 1 / sharp) : -Math.pow(-v, sharp);
  return (v + 1) / 2; // 0..1
}

function makeHarmonics(rng, count, baseFreq) {
  const out = [];
  let f = baseFreq;
  for (let i = 0; i < count; i++) {
    out.push({ freq: f, phase: rng() * Math.PI * 2 });
    f += 1 + Math.floor(rng() * 2);
  }
  return out;
}

function circlePixels(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  const rr = r * r;
  for (let dy = -r; dy <= r; dy++) {
    const half = Math.floor(Math.sqrt(rr - dy * dy));
    ctx.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}

/**
 * renderFrame — the whole world, one frame.
 * ctx: 2d context of a low-res integer buffer
 * W,H: buffer dimensions
 * cfg: { seed, biome, time, grain, layers:{} }
 * t:   seconds (animation clock)
 */
function renderFrame(ctx, W, H, cfg, t) {
  const biome = BIOMES[cfg.biome] || BIOMES.alps;
  const pal = TIMES[cfg.time] || TIMES.dusk;
  const L = cfg.layers;
  const rng = mulberry32(cfg.seed * 7919 + 13);
  const timeK = TIME_ORDER.indexOf(cfg.time); // 0 dawn … 3 night, -1 for dmg
  const darkness = cfg.time === 'dmg' ? 0.7 : timeK / 3;

  /* ---- sky: quantized horizontal-band gradient ---- */
  const bands = 48;
  const bandH = Math.ceil(H / bands);
  for (let i = 0; i < bands; i++) {
    const f = i / (bands - 1);
    // walk the 4-stop sky ramp
    const seg = Math.min(2, Math.floor(f * 3));
    const segT = f * 3 - seg;
    const col = mix(pal.sky[seg], pal.sky[seg + 1], segT);
    ctx.fillStyle = col;
    ctx.fillRect(0, i * bandH, W, bandH);
  }
  // horizon glow band
  const glowY = Math.floor(H * 0.62);
  ctx.fillStyle = rgba(pal.horizon, 0.35);
  ctx.fillRect(0, glowY, W, Math.max(2, Math.floor(H * 0.06)));

  /* ---- stars ---- */
  const starAlpha = pal.starAlpha;
  if (starAlpha > 0.02) {
    const starCount = Math.floor(W * H / 260);
    const sRng = mulberry32(cfg.seed * 31 + 7);
    for (let i = 0; i < starCount; i++) {
      const sx = Math.floor(sRng() * W);
      const sy = Math.floor(sRng() * H * 0.62);
      const bright = sRng();
      const phase = sRng() * Math.PI * 2;
      const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * (1.2 + bright * 2) + phase));
      const a = starAlpha * tw * (0.35 + bright * 0.65);
      ctx.fillStyle = rgba(pal.starTint, clamp(a, 0, 1));
      ctx.fillRect(sx, sy, 1, 1);
      if (bright > 0.93) {
        // cross sparkle on the brightest few
        ctx.fillStyle = rgba(pal.starTint, clamp(a * 0.5, 0, 1));
        ctx.fillRect(sx - 1, sy, 1, 1); ctx.fillRect(sx + 1, sy, 1, 1);
        ctx.fillRect(sx, sy - 1, 1, 1); ctx.fillRect(sx, sy + 1, 1, 1);
      }
    }
  }

  /* ---- milky way band for the highland biome at night ---- */
  if (cfg.biome === 'milkyway' && darkness > 0.5) {
    ctx.save();
    ctx.globalAlpha = 0.16 * darkness;
    ctx.fillStyle = pal.starTint;
    for (let x = 0; x < W; x += 1) {
      const yc = H * 0.1 + x * 0.22 + Math.sin(x * 0.05) * H * 0.05;
      const hgt = H * 0.13 + Math.sin(x * 0.11 + 2) * 4;
      for (let y = 0; y < hgt; y += 2) {
        if (hash01(x * 3.7 + y * 91.3) > 0.45) ctx.fillRect(x, Math.floor(yc + y), 1, 1);
      }
    }
    ctx.restore();
  }

  /* ---- aurora ---- */
  if (L.aurora) {
    const strength = 0.25 + darkness * 0.55;
    const cols = ['#4fffb0', '#54c8ff', '#b06bff'];
    for (let band = 0; band < 3; band++) {
      ctx.fillStyle = rgba(cols[band], 0);
      const yBase = H * (0.1 + band * 0.075);
      for (let x = 0; x < W; x++) {
        const wob = Math.sin(x * 0.09 + t * 0.7 + band * 2.1) * 5
                  + Math.sin(x * 0.023 - t * 0.4 + band) * 8;
        const top = yBase + wob;
        const len = H * 0.16 + Math.sin(x * 0.05 + t + band * 3) * 5;
        const shimmer = 0.5 + 0.5 * Math.sin(x * 0.35 + t * 2.4 + band * 5);
        ctx.fillStyle = rgba(cols[band], strength * (0.05 + shimmer * 0.075));
        ctx.fillRect(x, Math.floor(top), 1, Math.floor(len));
      }
    }
  }

  /* ---- sun (dawn/day/dusk) or moon (night / dmg / toggled) ---- */
  const isNightish = cfg.time === 'night' || cfg.time === 'dmg';
  const showSun = !isNightish;
  const showMoonBody = isNightish || (L.moon && pal.moonAlpha > 0);

  if (showSun) {
    const sx = Math.floor(W * pal.sunX);
    const sy = Math.floor(H * pal.sunY);
    const sr = Math.max(4, Math.floor(H * 0.085));
    // glow: widening translucent squares behind the disc
    for (let g = 3; g >= 1; g--) {
      circlePixels(ctx, sx, sy, sr + g * 2, rgba(pal.sunGlow, 0.07));
    }
    circlePixels(ctx, sx, sy, sr, pal.sun);
    circlePixels(ctx, sx, sy, Math.max(1, sr - 2), mix(pal.sun, '#ffffff', 0.35));
  }

  if (showMoonBody) {
    const mx = Math.floor(W * (isNightish ? 0.72 : 0.2));
    const my = Math.floor(H * (isNightish ? 0.2 : 0.16));
    const mr = Math.max(3, Math.floor(H * 0.06));
    const mA = isNightish ? 1 : pal.moonAlpha;
    ctx.save();
    ctx.globalAlpha = mA;
    for (let g = 2; g >= 1; g--) circlePixels(ctx, mx, my, mr + g * 2, rgba('#cfd8ff', 0.06));
    circlePixels(ctx, mx, my, mr, '#e8eeff');
    // craters
    const cRng = mulberry32(99);
    for (let c = 0; c < 4; c++) {
      const cx = mx + Math.floor((cRng() - 0.5) * mr * 1.2);
      const cy = my + Math.floor((cRng() - 0.5) * mr * 1.2);
      circlePixels(ctx, cx, cy, Math.max(1, Math.floor(mr * 0.22 * cRng())), '#c3cdea');
    }
    ctx.restore();
  }

  /* ---- comet ---- */
  if (L.comet) {
    const cx0 = W * 0.22, cy0 = H * 0.14;
    const drift = (t * 1.5) % (W * 0.5);
    const cx = Math.floor(cx0 + drift), cy = Math.floor(cy0 + drift * 0.22);
    const tailLen = Math.floor(W * 0.16);
    for (let i = 0; i < tailLen; i++) {
      const a = (1 - i / tailLen);
      ctx.fillStyle = rgba(pal.starTint, a * 0.5);
      const spread = Math.floor((1 - a) * 3);
      ctx.fillRect(cx - i * 2, Math.floor(cy - i * 0.45) - spread, 2, 1 + spread);
    }
    circlePixels(ctx, cx, cy, 2, '#ffffff');
    circlePixels(ctx, cx, cy, 3, rgba(pal.starTint, 0.35));
  }

  /* ---- clouds: blobby clusters drifting with wrap ---- */
  const cRng = mulberry32(cfg.seed * 17 + 3);
  const cloudCount = 4 + Math.floor(cRng() * 3);
  for (let c = 0; c < cloudCount; c++) {
    const cw = 12 + Math.floor(cRng() * 18);
    const ch = 3 + Math.floor(cRng() * 3);
    const cyBase = Math.floor(H * (0.08 + cRng() * 0.3));
    const speed = 1.2 + cRng() * 2.4;
    const x0 = cRng() * (W + cw);
    const cx = Math.floor(((x0 + t * speed) % (W + cw)) - cw);
    const bumps = 3 + Math.floor(cRng() * 3);
    for (let b = 0; b < bumps; b++) {
      const bx = cx + Math.floor((cw / bumps) * b);
      const bw = Math.ceil(cw / bumps) + 2;
      const bh = ch + Math.floor(Math.sin(b * 1.7) * 1.5) + (b === 1 ? 1 : 0);
      ctx.fillStyle = pal.cloudBot;
      ctx.fillRect(bx, cyBase, bw, bh);
      ctx.fillStyle = pal.cloudTop;
      ctx.fillRect(bx, cyBase, bw, Math.max(1, bh - 1));
    }
  }

  /* ---- birds ---- */
  if (L.birds) {
    const bRng = mulberry32(cfg.seed * 3 + 41);
    const flock = 3 + Math.floor(bRng() * 3);
    ctx.fillStyle = pal.flora;
    for (let b = 0; b < flock; b++) {
      const bw2 = 5 + Math.floor(bRng() * 4);
      const speed = 4 + bRng() * 5;
      const x0 = bRng() * (W + 30);
      const bx = Math.floor(((x0 + t * speed) % (W + 30)) - 15);
      const by = Math.floor(H * (0.16 + bRng() * 0.22) + Math.sin(t * 1.5 + b * 2.4) * 2);
      const flap = Math.sin(t * 9 + b * 2.1) > 0 ? 1 : 0;
      // a tiny gull: two wing pixels angled up or flat
      for (let wpx = 0; wpx < bw2; wpx++) {
        const lift = flap ? Math.abs(wpx - (bw2 >> 1)) : 0;
        ctx.fillRect(bx + wpx, by - (flap ? (bw2 >> 1) - lift + 1 : 0) + (flap ? lift - 1 : 0), 1, 1);
      }
      ctx.fillRect(bx + (bw2 >> 1), by, 1, 1);
    }
  }

  /* ---- terrain: three parallax layers ---- */
  const yW = Math.floor(H * (1 - biome.waterFrac));
  const layerCount = 3;
  const layerTop = [];
  for (let li = 0; li < layerCount; li++) {
    const lRng = mulberry32(cfg.seed * 101 + li * 977);
    const harmonics = biome.kind === 'dune'
      ? makeHarmonics(lRng, 2, 1)
      : makeHarmonics(lRng, biome.kind === 'city' ? 3 : 4, 2 + li);
    const baseY = yW - Math.floor(H * 0.045) * (layerCount - li) - Math.floor(H * 0.02);
    const ampPx = H * 0.30 * biome.amp * (1 - li * 0.22);
    const ridgeCol = biome.tint
      ? mix(pal.ridge[li], biome.tint, 0.62)
      : pal.ridge[li];
    const parallax = [0.6, 1.6, 3.2][li];
    const off = t * parallax;
    const tops = new Array(W);

    for (let x = 0; x < W; x++) {
      const xu = (((x + off) % W) + W) % W / W;
      let yn;
      if (biome.kind === 'city') {
        // skyline: seeded rectangular blocks, sampled with wrap
        const blkW = 7 + li * 3;
        const blk = Math.floor((x + off) / blkW);
        const h2 = hash01(cfg.seed * 13 + blk * 7.13 + li * 51.7);
        const hFrac = 0.25 + h2 * 0.75;
        yn = baseY - Math.floor(ampPx * hFrac);
      } else {
        let f = ridgeY(xu, 0, harmonics, biome.sharp);
        if (biome.kind === 'mesa') {
          // quantize to flat strata steps
          f = Math.round(f * 4) / 4;
        }
        yn = Math.floor(baseY - f * ampPx);
      }
      tops[x] = yn;
      ctx.fillStyle = ridgeCol;
      ctx.fillRect(x, yn, 1, yW - yn + 2);
    }
    layerTop.push(tops);

    /* per-layer surface detail */
    if (biome.kind === 'city') {
      // lit windows on the two front layers
      if (li >= 1) {
        for (let x = 0; x < W; x++) {
          const top = tops[x];
          for (let y = top + 2; y < yW - 1; y += 2) {
            const hsh = hash01(x * 12.9898 + y * 78.233 + li * 5.5 + cfg.seed);
            if (hsh > 0.62) {
              const flick = hash01(x * 3.1 + y * 9.7 + Math.floor(t * 0.6)) > 0.12;
              if (flick) {
                ctx.fillStyle = hsh > 0.9 ? '#ffd166' : (hsh > 0.78 ? '#7bd8c0' : '#ffb27a');
                ctx.fillRect(x, y, 1, 1);
              }
            }
          }
        }
      }
    } else {
      // snow caps on the tallest peaks
      if (biome.snow) {
        for (let x = 0; x < W; x++) {
          const top = tops[x];
          const depth = 1 + Math.floor(hash01(x * 7.7 + li * 3.3 + cfg.seed) * 2);
          const isPeak = tops[Math.max(0, x - 1)] >= top && tops[Math.min(W - 1, x + 1)] >= top;
          if (isPeak) {
            ctx.fillStyle = pal.snow;
            ctx.fillRect(x, top, 1, depth);
          }
        }
      }
    }
  }

  /* ---- shoreline flora: pines or cacti on the nearest ridge ---- */
  const front = layerTop[layerCount - 1];
  if (biome.trees !== 'none' && biome.kind !== 'city') {
    const fRng = mulberry32(cfg.seed * 5 + 71);
    const count = biome.trees === 'pine' ? Math.floor(W / 9) : Math.floor(W / 26);
    for (let i = 0; i < count; i++) {
      const tx = Math.floor(fRng() * W);
      const ty = front[tx];
      if (ty > yW - 3) continue;
      if (fRng() < 0.35) continue;
      ctx.fillStyle = pal.flora;
      if (biome.trees === 'pine') {
        const th = 3 + Math.floor(fRng() * 4);
        for (let row = 0; row < th; row++) {
          const wRow = Math.floor((row + 1) * 0.9);
          ctx.fillRect(tx - wRow, ty - th + row, wRow * 2 + 1, 1);
        }
        ctx.fillRect(tx, ty, 1, 1);
      } else {
        // cactus: trunk plus two arms
        const th = 4 + Math.floor(fRng() * 3);
        ctx.fillRect(tx, ty - th, 1, th);
        ctx.fillRect(tx - 2, ty - th + 2, 1, 2);
        ctx.fillRect(tx - 2, ty - th + 2, 2, 1);
        ctx.fillRect(tx + 1, ty - th + 1, 1, 1);
        ctx.fillRect(tx + 1, ty - th + 1, 2, 1);
        ctx.fillRect(tx + 2, ty - th + 1, 1, 2);
      }
    }
  }

  /* ---- lighthouse: rock + tower + rotating beam ---- */
  if (L.lighthouse) {
    const lx = Math.floor(W * 0.86);
    const rockTop = yW - Math.floor(H * 0.04);
    ctx.fillStyle = pal.flora;
    ctx.fillRect(lx - 5, rockTop, 12, yW - rockTop + 2);
    ctx.fillRect(lx - 7, yW - 1, 16, 2);
    const towerH = Math.floor(H * 0.16);
    const ty = rockTop - towerH;
    ctx.fillStyle = '#e8e4da';
    ctx.fillRect(lx - 2, ty, 5, towerH);
    ctx.fillStyle = pal.emberStripe || '#d04848';
    for (let s = ty + 2; s < rockTop - 1; s += 5) ctx.fillRect(lx - 2, s, 5, 2);
    // lamp room
    ctx.fillStyle = '#2a2a3a';
    ctx.fillRect(lx - 2, ty - 3, 5, 3);
    ctx.fillStyle = '#ffe9a3';
    ctx.fillRect(lx - 1, ty - 2, 3, 1);
    // rotating beam (drawn translucently over the sky)
    const ang = t * 0.9;
    const beamLen = Math.floor(W * 0.30);
    const bx0 = lx, by0 = ty - 2;
    const dx = Math.cos(ang), dy = Math.sin(ang) * 0.35;
    const beamA = 0.1 + darkness * 0.16;
    for (let s = 4; s < beamLen; s += 2) {
      const spread = 1 + Math.floor(s / beamLen * 4);
      const bxp = Math.floor(bx0 + dx * s);
      const byp = Math.floor(by0 + dy * s);
      if (bxp < -4 || bxp > W + 4) continue;
      ctx.fillStyle = rgba('#ffe9a3', beamA * (1 - s / beamLen));
      ctx.fillRect(bxp, byp - Math.floor(spread / 2), 2, spread);
    }
    // lamp glow
    circlePixels(ctx, lx, ty - 2, 3, rgba('#ffe9a3', 0.22 + darkness * 0.2));
  }

  /* ---- campfire: stone ring, flickering flame, embers ---- */
  if (L.campfire) {
    const fx = Math.floor(W * 0.18);
    const fy = yW - 2;
    // sandbar patch so the fire has somewhere to sit
    ctx.fillStyle = pal.flora;
    ctx.fillRect(fx - 7, fy, 15, 3);
    // stones
    ctx.fillStyle = '#5a5468';
    ctx.fillRect(fx - 3, fy - 1, 1, 1);
    ctx.fillRect(fx + 3, fy - 1, 1, 1);
    ctx.fillRect(fx, fy, 1, 1);
    // warm ground glow
    const glowA = 0.1 + 0.06 * Math.sin(t * 7);
    circlePixels(ctx, fx, fy - 2, 6, rgba('#ff9c41', glowA));
    // flame: two-frame flicker shape
    const fl = Math.sin(t * 11) > 0 ? 1 : 0;
    ctx.fillStyle = '#ff5f2e';
    ctx.fillRect(fx - 1, fy - 3 - fl, 3, 3);
    ctx.fillStyle = '#ffb03a';
    ctx.fillRect(fx, fy - 4 - fl, 1, 3);
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(fx, fy - 2, 1, 1);
    // rising embers
    for (let e = 0; e < 4; e++) {
      const ey = fy - 5 - Math.floor(((t * 6 + e * 7) % 14));
      const ex = fx + Math.floor(Math.sin(t * 3 + e * 2.2) * 2);
      const ea = 1 - ((t * 6 + e * 7) % 14) / 14;
      ctx.fillStyle = rgba('#ffb03a', ea * 0.9);
      ctx.fillRect(ex, ey, 1, 1);
    }
  }

  /* ---- water: mirrored world + shimmer ---- */
  if (yW < H - 1) {
    const waterH = H - yW;
    const srcH = Math.min(yW, waterH);
    if (srcH > 1) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.translate(0, yW * 2);
      ctx.scale(1, -1);
      // self-copy is safe: the source is snapshotted before compositing
      ctx.drawImage(ctx.canvas, 0, yW - srcH, W, srcH, 0, yW - srcH, W, srcH);
      ctx.restore();
    }
    // water body tint, deepening with depth
    const wBands = 8;
    for (let i = 0; i < wBands; i++) {
      const f = i / (wBands - 1);
      ctx.fillStyle = rgba(mix(pal.waterTop, pal.waterBot, f), 0);
      ctx.fillStyle = mix(pal.waterTop, pal.waterBot, f);
      ctx.globalAlpha = 0.42 + f * 0.3;
      const y0 = yW + Math.floor((waterH / wBands) * i);
      ctx.fillRect(0, y0, W, Math.ceil(waterH / wBands) + 1);
      ctx.globalAlpha = 1;
    }
    // animated shimmer dashes drifting sideways
    const shRng = mulberry32(cfg.seed * 7 + 5);
    const rows = Math.floor(waterH / 2);
    for (let r = 0; r < rows; r++) {
      const ry = yW + 1 + r * 2;
      if (ry >= H) break;
      const n = 2 + Math.floor(shRng() * 3);
      for (let s = 0; s < n; s++) {
        const len = 2 + Math.floor(shRng() * 5);
        const spd = 2 + shRng() * 5;
        const x0 = shRng() * (W + len);
        const sx = Math.floor(((x0 + t * spd * (r % 2 ? 1 : -1)) % (W + len)) - len);
        const blink = 0.5 + 0.5 * Math.sin(t * 3 + r * 1.7 + s);
        ctx.fillStyle = rgba(pal.horizon, 0.16 + blink * 0.2);
        ctx.fillRect(sx, ry, len, 1);
      }
    }
  }

  /* ---- rain ---- */
  if (L.rain) {
    const rRng = mulberry32(cfg.seed * 11 + 23);
    const drops = Math.floor(W * 0.55);
    ctx.fillStyle = rgba('#a9c4ff', 0.4);
    for (let d = 0; d < drops; d++) {
      const x0 = rRng() * W;
      const speed = 55 + rRng() * 40;
      const y0 = rRng() * H;
      const ry = Math.floor((y0 + t * speed) % H);
      const rx = Math.floor((x0 + ry * 0.14) % W);
      ctx.fillRect(rx, ry, 1, 2);
    }
    // splash ticks along the waterline / ground
    for (let s = 0; s < Math.floor(W / 12); s++) {
      const sx = Math.floor(hash01(s * 3.3 + cfg.seed) * W);
      const ph = (t * 4 + hash01(s * 9.1)) % 1;
      if (ph < 0.3) {
        ctx.fillStyle = rgba('#cfe0ff', 0.5 * (1 - ph / 0.3));
        ctx.fillRect(sx, yW, 1, 1);
      }
    }
  }

  /* ---- meteor shower ---- */
  if (L.meteors) {
    const period = 4.2;
    const count = 3;
    for (let k = 0; k < count; k++) {
      const local = (t / period + k / count) % 1;
      const slot = Math.floor(t / period + k / count);
      const h1 = hash01(slot * 17.77 + k * 5.5 + cfg.seed);
      const h2 = hash01(slot * 7.31 + k * 3.1 + cfg.seed * 0.5);
      if (local < 0.22) {
        const p = local / 0.22;
        const mx = Math.floor((0.15 + h1 * 0.7) * W + p * W * 0.22);
        const my = Math.floor((0.05 + h2 * 0.3) * H + p * H * 0.12);
        const tl = 10;
        for (let i = 0; i < tl; i++) {
          const a = (1 - i / tl) * 0.8;
          ctx.fillStyle = rgba('#ffffff', a);
          ctx.fillRect(mx - i * 2, my - i, 1, 1);
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(mx, my, 1, 1);
      }
    }
  }

  /* ---- gentle CRT vignette inside the buffer ---- */
  ctx.fillStyle = 'rgba(0,0,0,0.10)';
  ctx.fillRect(0, 0, W, 1);
  ctx.fillRect(0, H - 1, W, 1);
}

/* ------------------------------------------------------------
   6. live canvas rig — one buffer per canvas, one shared clock
   ------------------------------------------------------------ */

const liveCanvases = [];

function createLiveCanvas(canvas, cfg, grainOverride) {
  const rig = {
    canvas,
    cfg,
    buffer: document.createElement('canvas'),
    bctx: null,
    ctx: canvas.getContext('2d'),
    playing: !REDUCED,
    t: Math.random() * 40,
    grainOverride: grainOverride || 0,
    visible: true
  };
  rig.bctx = rig.buffer.getContext('2d');
  sizeRig(rig);
  liveCanvases.push(rig);
  return rig;
}

function sizeRig(rig) {
  const rect = rig.canvas.getBoundingClientRect();
  const cssW = Math.max(80, Math.floor(rect.width) || 320);
  const cssH = Math.max(60, Math.floor(rect.height) || 200);
  rig.canvas.width = cssW;
  rig.canvas.height = cssH;
  const grain = rig.grainOverride || rig.cfg.grain || 4;
  rig.buffer.width = Math.max(60, Math.round(cssW / grain));
  rig.buffer.height = Math.max(40, Math.round(cssH / grain));
  rig.ctx.imageSmoothingEnabled = false;
}

function paintRig(rig) {
  renderFrame(rig.bctx, rig.buffer.width, rig.buffer.height, rig.cfg, rig.t);
  rig.ctx.imageSmoothingEnabled = false;
  rig.ctx.clearRect(0, 0, rig.canvas.width, rig.canvas.height);
  rig.ctx.drawImage(rig.buffer, 0, 0, rig.canvas.width, rig.canvas.height);
}

// visibility gating so offscreen rigs cost nothing
const visObserver = ('IntersectionObserver' in window)
  ? new IntersectionObserver((entries) => {
      for (const e of entries) {
        const rig = liveCanvases.find((r) => r.canvas === e.target);
        if (rig) rig.visible = e.isIntersecting;
      }
    }, { rootMargin: '80px' })
  : null;

function watchRig(rig) { if (visObserver) visObserver.observe(rig.canvas); }

let lastNow = performance.now();
function tick(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  for (const rig of liveCanvases) {
    if (!rig.visible) continue;
    if (rig.playing) rig.t += dt;
    paintRig(rig);
  }
  requestAnimationFrame(tick);
}

// pause-aware repaint when settings change on a paused rig
function refreshRig(rig) { paintRig(rig); }

/* ------------------------------------------------------------
   7. state — the mixer's current recipe
   ------------------------------------------------------------ */

const state = {
  seed: 40217,
  biome: 'alps',
  time: 'dusk',
  grain: 4,
  layers: { moon: false, comet: false, birds: true, meteors: false, rain: false, campfire: true, aurora: false, lighthouse: false },
  secretUnlocked: false,
  rerolls: 0
};

function padSeed(n) { return String(Math.abs(Math.floor(n)) % 1000000).padStart(6, '0'); }

/* ------------------------------------------------------------
   8. boot sequence
   ------------------------------------------------------------ */

const BOOT_LINES = [
  'PIXEL PANORAMA BIOS v1.4',
  'CHECKING RIDGELINE RAM ......... <span class="ok">OK</span>',
  'SEEDING CONSTELLATIONS ......... <span class="ok">OK</span>',
  'CALIBRATING PARALLAX ........... <span class="ok">OK</span>',
  'WARMING UP CRT ................. <span class="ok">OK</span>'
];

function runBoot() {
  const boot = document.getElementById('boot');
  const lines = document.getElementById('bootLines');
  const fill = document.getElementById('bootBarFill');
  const press = document.getElementById('bootPress');
  boot.classList.remove('done');
  boot.style.display = '';
  lines.innerHTML = '';
  fill.style.width = '0%';
  press.style.visibility = 'hidden';

  if (REDUCED) {
    boot.classList.add('done');
    setTimeout(() => { boot.style.display = 'none'; }, 100);
    return;
  }

  let i = 0;
  const stepMs = 260;
  function step() {
    if (i < BOOT_LINES.length) {
      const div = document.createElement('div');
      div.innerHTML = BOOT_LINES[i];
      lines.appendChild(div);
      fill.style.width = Math.round(((i + 1) / BOOT_LINES.length) * 100) + '%';
      i++;
      setTimeout(step, stepMs);
    } else {
      press.style.visibility = 'visible';
      setTimeout(() => {
        boot.classList.add('done');
        setTimeout(() => { boot.style.display = 'none'; }, 500);
      }, 900);
    }
  }
  setTimeout(step, 300);
}

/* ------------------------------------------------------------
   9. hero world
   ------------------------------------------------------------ */

let heroRig = null;

function initHero() {
  const canvas = document.getElementById('heroCanvas');
  const cfg = {
    seed: 777001,
    biome: 'alps',
    time: 'dusk',
    grain: 5,
    layers: { moon: true, comet: true, birds: true, meteors: true, rain: false, campfire: true, aurora: true, lighthouse: false }
  };
  heroRig = createLiveCanvas(canvas, cfg, 0);
  watchRig(heroRig);

  const btn = document.getElementById('heroPlay');
  const label = document.getElementById('heroPlayLabel');
  function syncHeroBtn() {
    label.textContent = heroRig.playing ? 'PAUSE WORLD' : 'RESUME WORLD';
    btn.classList.toggle('paused', !heroRig.playing);
  }
  btn.addEventListener('click', () => {
    heroRig.playing = !heroRig.playing;
    if (!heroRig.playing) paintRig(heroRig);
    syncHeroBtn();
    toast(heroRig.playing ? 'World resumed — the clouds never noticed.' : 'World paused. Time is a construct anyway.');
  });
  syncHeroBtn();

  // slow palette rotation: the hero sky drifts through the day
  if (!REDUCED) {
    const cycle = ['dusk', 'night', 'dawn', 'day'];
    let ci = 0;
    setInterval(() => {
      ci = (ci + 1) % cycle.length;
      heroRig.cfg.time = cycle[ci];
    }, 16000);
  }
}

/* ------------------------------------------------------------
   10. cartridge gallery
   ------------------------------------------------------------ */

function initGallery() {
  const grid = document.getElementById('cartGrid');
  PRESETS.forEach((p, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cart reveal';
    btn.setAttribute('aria-label', 'Load cartridge ' + p.name);
    btn.innerHTML =
      '<div class="cart-shell">' +
        '<div class="cart-label"><canvas></canvas><div class="cart-scan"></div></div>' +
        '<span class="cart-notch">ROM-' + String(idx + 1).padStart(2, '0') + '</span>' +
      '</div>' +
      '<div class="cart-meta">' +
        '<div class="cart-name">' + p.name + '</div>' +
        '<div class="cart-desc">' + p.desc + '</div>' +
        '<div class="cart-tags">' +
          p.tags.map((t, i) => '<span class="cart-tag' + (i === 0 ? ' hot' : '') + '">' + t + '</span>').join('') +
          '<span class="cart-tag">' + (TIMES[p.time].label).toUpperCase() + '</span>' +
        '</div>' +
      '</div>';
    grid.appendChild(btn);

    const cvs = btn.querySelector('canvas');
    const layers = {};
    LAYERS.forEach((l) => { layers[l.key] = !!(p.layers && p.layers[l.key]); });
    const cfg = { seed: p.seed, biome: p.biome, time: p.time, grain: 4, layers };
    const rig = createLiveCanvas(cvs, cfg, 0);
    rig.t = idx * 7.3;
    watchRig(rig);

    btn.addEventListener('click', () => {
      applyPreset(p);
      document.getElementById('mixer').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
      toast('Cartridge “' + p.name + '” slotted into the mixer.');
    });
  });
}

function applyPreset(p) {
  state.seed = p.seed;
  state.biome = p.biome;
  state.time = (p.time === 'dmg' && !state.secretUnlocked) ? 'dusk' : p.time;
  LAYERS.forEach((l) => { state.layers[l.key] = !!(p.layers && p.layers[l.key]); });
  syncMixerUI();
  syncMixerConfig();
}

/* ------------------------------------------------------------
   11. mixer — control deck wiring
   ------------------------------------------------------------ */

let mixerRig = null;

function initMixer() {
  const canvas = document.getElementById('mixerCanvas');
  mixerRig = createLiveCanvas(canvas, state, 0);
  watchRig(mixerRig);

  buildBiomeSegs();
  buildTimeSegs();
  buildSwitches();

  // grain slider
  const grainSlider = document.getElementById('grainSlider');
  grainSlider.value = state.grain;
  grainSlider.addEventListener('input', () => {
    state.grain = parseInt(grainSlider.value, 10);
    document.getElementById('grainReadout').textContent = state.grain + ' px';
    sizeRig(mixerRig);
    refreshRig(mixerRig);
  });

  // seed input + dice
  const seedInput = document.getElementById('seedInput');
  seedInput.value = padSeed(state.seed);
  seedInput.addEventListener('change', () => {
    const n = parseInt(seedInput.value.replace(/\D/g, ''), 10);
    state.seed = isNaN(n) ? 0 : n % 1000000;
    seedInput.value = padSeed(state.seed);
    syncMixerConfig();
    toast('Seed locked to ' + padSeed(state.seed) + '.');
  });
  document.getElementById('seedDice').addEventListener('click', rerollSeedOnly);

  // play / pause
  const playBtn = document.getElementById('mixerPlay');
  const playLabel = document.getElementById('mixerPlayLabel');
  function syncPlay() {
    playLabel.textContent = mixerRig.playing ? 'PAUSE' : 'PLAY';
    playBtn.classList.toggle('paused', !mixerRig.playing);
  }
  playBtn.addEventListener('click', () => {
    mixerRig.playing = !mixerRig.playing;
    if (!mixerRig.playing) paintRig(mixerRig);
    syncPlay();
  });
  syncPlay();
  if (REDUCED) { mixerRig.playing = false; syncPlay(); paintRig(mixerRig); }

  // reroll everything
  document.getElementById('mixerRandom').addEventListener('click', () => rerollWorld(true));

  // quick snap: export the exact displayed frame at screen size
  document.getElementById('mixerScreenshot').addEventListener('click', () => {
    mixerRig.canvas.toBlob((blob) => {
      if (!blob) return;
      saveBlob(blob, 'pixel-panorama-snap-seed' + padSeed(state.seed) + '.png');
      toast('Snapshot saved — exactly the frame you were looking at.');
    }, 'image/png');
  });

  syncMixerUI();
}

function buildBiomeSegs() {
  const wrap = document.getElementById('segBiome');
  wrap.innerHTML = '';
  Object.keys(BIOMES).forEach((key) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'seg';
    b.textContent = BIOMES[key].label;
    b.dataset.biome = key;
    b.addEventListener('click', () => {
      state.biome = key;
      syncMixerUI();
      syncMixerConfig();
    });
    wrap.appendChild(b);
  });
}

function buildTimeSegs() {
  const wrap = document.getElementById('segTime');
  wrap.innerHTML = '';
  TIME_ORDER.forEach((key) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'seg';
    b.textContent = TIMES[key].label;
    b.dataset.timekey = key;
    b.addEventListener('click', () => {
      state.time = key;
      syncMixerUI();
      syncMixerConfig();
    });
    wrap.appendChild(b);
  });
  if (state.secretUnlocked) addSecretSeg();
}

function addSecretSeg() {
  const wrap = document.getElementById('segTime');
  if (wrap.querySelector('[data-timekey="dmg"]')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'seg seg-secret';
  b.textContent = 'DMG';
  b.dataset.timekey = 'dmg';
  b.title = 'Secret palette — four shades of green';
  b.addEventListener('click', () => {
    state.time = 'dmg';
    syncMixerUI();
    syncMixerConfig();
  });
  wrap.appendChild(b);
}

function buildSwitches() {
  const wrap = document.getElementById('switchGrid');
  wrap.innerHTML = '';
  LAYERS.forEach((l) => {
    const lab = document.createElement('label');
    lab.className = 'dip';
    lab.innerHTML =
      '<input type="checkbox" data-layer="' + l.key + '"' + (state.layers[l.key] ? ' checked' : '') + '>' +
      '<span class="dip-slot"><span class="dip-nub"></span></span>' +
      '<span class="dip-name">' + l.label + '</span>';
    const input = lab.querySelector('input');
    input.addEventListener('change', () => {
      state.layers[l.key] = input.checked;
      syncMixerConfig();
    });
    wrap.appendChild(lab);
  });
}

function syncMixerUI() {
  // segmented buttons
  document.querySelectorAll('#segBiome .seg').forEach((b) => {
    b.classList.toggle('on', b.dataset.biome === state.biome);
  });
  document.querySelectorAll('#segTime .seg').forEach((b) => {
    b.classList.toggle('on', b.dataset.timekey === state.time);
  });
  // switches
  document.querySelectorAll('#switchGrid input').forEach((inp) => {
    inp.checked = !!state.layers[inp.dataset.layer];
  });
  // readouts
  document.getElementById('grainReadout').textContent = state.grain + ' px';
  document.getElementById('grainSlider').value = state.grain;
  document.getElementById('seedReadout').textContent = padSeed(state.seed);
  document.getElementById('seedInput').value = padSeed(state.seed);
  // hud
  document.getElementById('hudScene').textContent = BIOMES[state.biome].label;
  document.getElementById('hudTime').textContent = TIMES[state.time].label.toUpperCase();
  document.getElementById('hudSeed').textContent = 'SEED ' + padSeed(state.seed);
  // palette strip
  const pal = TIMES[state.time];
  const strip = document.getElementById('paletteStrip');
  strip.innerHTML = '';
  const cols = pal.sky.concat([pal.horizon], pal.ridge.slice(0, 3), [pal.waterBot]);
  cols.forEach((c) => {
    const s = document.createElement('span');
    s.style.background = c;
    strip.appendChild(s);
  });
  document.getElementById('paletteHint').textContent = pal.hint;
}

function syncMixerConfig() {
  if (!mixerRig) return;
  mixerRig.cfg.seed = state.seed;
  mixerRig.cfg.biome = state.biome;
  mixerRig.cfg.time = state.time;
  mixerRig.cfg.grain = state.grain;
  LAYERS.forEach((l) => { mixerRig.cfg.layers[l.key] = state.layers[l.key]; });
  // HUD follows even mid-animation
  document.getElementById('hudScene').textContent = BIOMES[state.biome].label;
  document.getElementById('hudTime').textContent = TIMES[state.time].label.toUpperCase();
  document.getElementById('hudSeed').textContent = 'SEED ' + padSeed(state.seed);
  document.getElementById('seedReadout').textContent = padSeed(state.seed);
  refreshRig(mixerRig);
}

function rerollSeedOnly() {
  state.seed = Math.floor(Math.random() * 1000000);
  state.rerolls++;
  bumpCredits();
  syncMixerUI();
  syncMixerConfig();
  toast('New world grown from seed ' + padSeed(state.seed) + '.');
}

function rerollWorld(full) {
  state.seed = Math.floor(Math.random() * 1000000);
  if (full) {
    const bKeys = Object.keys(BIOMES);
    state.biome = bKeys[Math.floor(Math.random() * bKeys.length)];
    const pool = state.secretUnlocked ? TIME_ORDER.concat(['dmg']) : TIME_ORDER;
    state.time = pool[Math.floor(Math.random() * pool.length)];
    LAYERS.forEach((l) => { state.layers[l.key] = Math.random() < 0.3; });
  }
  state.rerolls++;
  bumpCredits();
  syncMixerUI();
  syncMixerConfig();
  toast('World rerolled — seed ' + padSeed(state.seed) + '.');
  const statEl = document.getElementById('statSeeds');
  statEl.textContent = String(state.rerolls);
  const hi = document.getElementById('hiscoreYou');
  hi.textContent = padSeed(state.rerolls * 1370);
}

function bumpCredits() {
  const el = document.getElementById('coinCredit');
  const cur = parseInt(el.textContent.replace(/\D/g, ''), 10) || 0;
  el.textContent = 'CREDIT ' + String(Math.min(99, cur + 1)).padStart(2, '0');
}

/* ------------------------------------------------------------
   12. wallpaper export
   ------------------------------------------------------------ */

const RESOLUTIONS = {
  phone:     { w: 1080, h: 1920, label: 'PHONE 1080x1920' },
  desktop:   { w: 2560, h: 1440, label: 'DESKTOP 2560x1440' },
  ultrawide: { w: 3440, h: 1440, label: 'ULTRAWIDE 3440x1440' },
  uhd:       { w: 3840, h: 2160, label: '4K UHD 3840x2160' }
};

function exportWallpaper(resKey) {
  const res = RESOLUTIONS[resKey];
  if (!res) return;
  const status = document.getElementById('dlStatus');
  const statusText = document.getElementById('dlStatusText');
  status.hidden = false;
  statusText.textContent = 'Rendering ' + res.label + ' — growing your world at full size…';

  // let the status paint before the heavy synchronous render
  setTimeout(() => {
    const grain = clamp(state.grain, 2, 5);
    const bw = Math.round(res.w / grain);
    const bh = Math.round(res.h / grain);
    const buffer = document.createElement('canvas');
    buffer.width = bw;
    buffer.height = bh;
    const bctx = buffer.getContext('2d');

    const cfg = {
      seed: state.seed,
      biome: state.biome,
      time: state.time,
      grain,
      layers: Object.assign({}, state.layers)
    };
    // freeze the exact moment the user is looking at
    const freezeT = mixerRig ? mixerRig.t : 12;
    renderFrame(bctx, bw, bh, cfg, freezeT);

    const out = document.createElement('canvas');
    out.width = res.w;
    out.height = res.h;
    const octx = out.getContext('2d');
    octx.imageSmoothingEnabled = false;
    // cover-fit the buffer into the frame so the aspect never distorts
    const scale = Math.max(res.w / bw, res.h / bh);
    const dw = Math.ceil(bw * scale), dh = Math.ceil(bh * scale);
    const dx = Math.floor((res.w - dw) / 2), dy = Math.floor((res.h - dh) / 2);
    octx.fillStyle = '#060310';
    octx.fillRect(0, 0, res.w, res.h);
    octx.drawImage(buffer, 0, 0, bw, bh, dx, dy, dw, dh);

    out.toBlob((blob) => {
      if (!blob) {
        statusText.textContent = 'Export failed — the printer jammed. Try again.';
        return;
      }
      const name = 'pixel-panorama-' + resKey + '-' + res.w + 'x' + res.h + '-seed' + padSeed(state.seed) + '.png';
      saveBlob(blob, name);
      statusText.textContent = res.label + ' exported — seed ' + padSeed(state.seed) + ', frame frozen at t=' + freezeT.toFixed(1) + 's.';
      toast('Wallpaper exported: ' + res.w + ' × ' + res.h + '. Pixels: crisp.');
      setTimeout(() => { status.hidden = true; }, 6000);
    }, 'image/png');
  }, 60);
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function initDownload() {
  document.querySelectorAll('.dl-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.disabled = true;
      exportWallpaper(btn.dataset.res);
      setTimeout(() => { btn.disabled = false; }, 1400);
    });
  });
}

/* ------------------------------------------------------------
   13. konami easter egg — the forbidden palette
   ------------------------------------------------------------ */

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiPos = 0;

function initKonami() {
  window.addEventListener('keydown', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === KONAMI[konamiPos]) {
      konamiPos++;
      if (konamiPos === KONAMI.length) {
        konamiPos = 0;
        unlockSecret();
      }
    } else {
      konamiPos = key === KONAMI[0] ? 1 : 0;
    }
  });
}

function unlockSecret() {
  if (state.secretUnlocked) {
    toast('DMG palette already in the deck. You remember the code.');
    return;
  }
  state.secretUnlocked = true;
  addSecretSeg();
  state.time = 'dmg';
  syncMixerUI();
  syncMixerConfig();
  toast('CHEAT ACCEPTED — secret DMG palette unlocked. Four shades of green, zero regrets.');
  // brief flash on the CRT frame
  const crt = document.querySelector('.crt');
  if (crt && !REDUCED) {
    crt.style.boxShadow = '0 0 0 3px #7bff9e, 0 0 44px rgba(123,255,158,.6)';
    setTimeout(() => { crt.style.boxShadow = ''; }, 1400);
  }
}

/* ------------------------------------------------------------
   14. chrome — nav, toast, reveal, marquee, footer flavour
   ------------------------------------------------------------ */

let toastTimer = 0;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function initChrome() {
  // nav scroll shade
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });

  // burger
  const burger = document.getElementById('burger');
  const mobile = document.getElementById('navMobile');
  burger.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    mobile.hidden = open;
  });
  mobile.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      burger.setAttribute('aria-expanded', 'false');
      mobile.hidden = true;
    });
  });

  // randomize buttons
  const goRandom = () => {
    rerollWorld(true);
    document.getElementById('mixer').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  };
  document.getElementById('navRandom').addEventListener('click', goRandom);
  document.getElementById('navRandomMobile').addEventListener('click', () => {
    burger.setAttribute('aria-expanded', 'false');
    mobile.hidden = true;
    goRandom();
  });

  // footer flavour links
  document.getElementById('footReroll').addEventListener('click', (e) => {
    e.preventDefault();
    goRandom();
  });
  document.getElementById('footBoot').addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'auto' });
    runBoot();
  });

  // reveal on scroll
  const revealEls = document.querySelectorAll('.reveal');
  if (REDUCED || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.1 });
    revealEls.forEach((el) => io.observe(el));
  }
}

/* ------------------------------------------------------------
   15. resize handling — rebuild buffers, debounced
   ------------------------------------------------------------ */

function initResize() {
  let timer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      for (const rig of liveCanvases) {
        sizeRig(rig);
        paintRig(rig);
      }
    }, 160);
  });
}

/* ------------------------------------------------------------
   16. ignition
   ------------------------------------------------------------ */

function init() {
  initChrome();
  initHero();
  initGallery();
  initMixer();
  initDownload();
  initKonami();
  initResize();
  runBoot();
  document.getElementById('statSeeds').textContent = '0';
  document.getElementById('hiscoreYou').textContent = '000000';
  requestAnimationFrame((n) => { lastNow = n; requestAnimationFrame(tick); });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
