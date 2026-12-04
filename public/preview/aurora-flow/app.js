/* ==========================================================================
   Aurora Flow — procedural gradient wallpaper studio
   A seeded mesh-gradient engine: drifting radial color masses, additive-ish
   blending, film grain, off-screen re-render for pixel-perfect PNG export.
   ========================================================================== */

'use strict';

(function () {

  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==========================================================================
     Utilities
     ========================================================================== */

  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  // Mulberry32 — tiny deterministic PRNG so a seed always grows the same sky.
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function rgbToHex(r, g, b) {
    const c = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
    return '#' + c(r) + c(g) + c(b);
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0, s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return { h: h * 360, s, l };
  }

  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const f = (t) => {
      t = ((t % 1) + 1) % 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return { r: f(h + 1 / 3) * 255, g: f(h) * 255, b: f(h - 1 / 3) * 255 };
  }

  // Rotate a hex color around the hue wheel by `deg` degrees.
  function shiftHue(hex, deg) {
    if (!deg) return hex;
    const { r, g, b } = hexToRgb(hex);
    const hsl = rgbToHsl(r, g, b);
    const out = hslToRgb(hsl.h + deg, hsl.s, hsl.l);
    return rgbToHex(out.r, out.g, out.b);
  }

  function rgba(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  const SWATCH_ROLES = ['Base wash', 'First light', 'Heart color', 'Accent drift', 'Deep anchor'];

  /* ==========================================================================
     Curated presets — twelve skies, each a palette plus a signature seed.
     ========================================================================== */

  const PRESETS = [
    {
      id: 'peach-sorbet', name: 'Peach Sorbet', mood: 'warm',
      base: '#fff3ea',
      palette: ['#fff3ea', '#ffd9b8', '#ff9d76', '#f2708f', '#c86ba8'],
      tags: ['coral', 'cream', 'blush'],
      seed: 112358,
    },
    {
      id: 'deep-ocean', name: 'Deep Ocean', mood: 'cool',
      base: '#041e33',
      palette: ['#041e33', '#0b4f6c', '#1590a8', '#5fceba', '#b8e6d9'],
      tags: ['abyss', 'teal', 'foam'],
      seed: 771421,
    },
    {
      id: 'northern-lights', name: 'Northern Lights', mood: 'vivid',
      base: '#0a1430',
      palette: ['#0a1430', '#1d3a8f', '#5fceba', '#8be26e', '#a78bfa'],
      tags: ['aurora', 'night', 'green'],
      seed: 424242,
    },
    {
      id: 'morning-mist', name: 'Morning Mist', mood: 'soft',
      base: '#f4f5f7',
      palette: ['#f4f5f7', '#e3e8f2', '#c9d6ea', '#a8c4e0', '#dcc9e2'],
      tags: ['fog', 'pale', 'calm'],
      seed: 90210,
    },
    {
      id: 'lavender-haze', name: 'Lavender Haze', mood: 'soft',
      base: '#f6f1fb',
      palette: ['#f6f1fb', '#e4d5f6', '#c9aef0', '#a78bfa', '#7f6cd8'],
      tags: ['violet', 'lilac', 'dream'],
      seed: 612033,
    },
    {
      id: 'citrus-pop', name: 'Citrus Pop', mood: 'vivid',
      base: '#fffbe8',
      palette: ['#fffbe8', '#ffef9e', '#ffd23f', '#ff9d3c', '#ff6b6b'],
      tags: ['lemon', 'zest', 'energy'],
      seed: 314159,
    },
    {
      id: 'rose-quartz', name: 'Rose Quartz', mood: 'soft',
      base: '#fdf1f4',
      palette: ['#fdf1f4', '#f9d7e0', '#f2a5c0', '#e27ba4', '#b98ad8'],
      tags: ['pink', 'petal', 'tender'],
      seed: 271828,
    },
    {
      id: 'glacier-mint', name: 'Glacier Mint', mood: 'cool',
      base: '#effaf7',
      palette: ['#effaf7', '#cdf0e4', '#8fdfc8', '#5fceba', '#4aa8c9'],
      tags: ['mint', 'ice', 'fresh'],
      seed: 161803,
    },
    {
      id: 'ultraviolet', name: 'Ultraviolet', mood: 'vivid',
      base: '#150829',
      palette: ['#150829', '#3d1a78', '#7a3ff2', '#c14be0', '#f27ba4'],
      tags: ['neon', 'dusk', 'electric'],
      seed: 555777,
    },
    {
      id: 'sakura-drift', name: 'Sakura Drift', mood: 'warm',
      base: '#fff6f5',
      palette: ['#fff6f5', '#ffe0e3', '#ffb3c2', '#ff8fa8', '#e8a2c8'],
      tags: ['blossom', 'spring', 'airy'],
      seed: 888200,
    },
    {
      id: 'forest-deep', name: 'Forest Deep', mood: 'cool',
      base: '#0c2018',
      palette: ['#0c2018', '#16452f', '#2e7d53', '#7cc98f', '#cfe8a9'],
      tags: ['pine', 'moss', 'shade'],
      seed: 987654,
    },
    {
      id: 'ember-dusk', name: 'Ember Dusk', mood: 'warm',
      base: '#1d0f14',
      palette: ['#1d0f14', '#5c1f2e', '#a83a44', '#e8764f', '#f5b753'],
      tags: ['ember', 'wine', 'glow'],
      seed: 135790,
    },
  ];

  /* ==========================================================================
     The engine — blobs are generated deterministically from (seed, palette),
     so shuffling the seed reshapes the composition while presets keep theirs.
     ========================================================================== */

  const MAX_BLOBS = 11;

  function makeBlobs(seed) {
    const rng = mulberry32(seed);
    const blobs = [];
    for (let i = 0; i < MAX_BLOBS; i++) {
      blobs.push({
        ax: 0.06 + rng() * 0.88,          // anchor x (fraction of width)
        ay: 0.06 + rng() * 0.88,          // anchor y (fraction of height)
        radius: 0.38 + rng() * 0.42,      // base radius (fraction of min dimension)
        ampX: 0.05 + rng() * 0.15,        // horizontal drift amplitude
        ampY: 0.05 + rng() * 0.15,        // vertical drift amplitude
        speedX: 0.000055 + rng() * 0.00009,
        speedY: 0.000047 + rng() * 0.00008,
        phaseX: rng() * Math.PI * 2,
        phaseY: rng() * Math.PI * 2,
        colorIdx: 1 + Math.floor(rng() * 4),  // palette slots 1..4
        alpha: 0.72 + rng() * 0.26,
      });
    }
    return blobs;
  }

  /**
   * Render one frame of the mesh gradient.
   * cfg: { palette[], base, seed, complexity, blur, grain, hue, time }
   */
  function renderFrame(ctx, w, h, cfg, blobCache) {
    // effective palette with hue drift applied
    const pal = cfg.palette.map((c) => shiftHue(c, cfg.hue));
    const base = shiftHue(cfg.base, cfg.hue);

    // base wash
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    // soft vertical luminance sweep for depth
    const sweep = ctx.createLinearGradient(0, 0, 0, h);
    sweep.addColorStop(0, 'rgba(255,255,255,0.10)');
    sweep.addColorStop(0.5, 'rgba(255,255,255,0)');
    sweep.addColorStop(1, 'rgba(0,0,0,0.08)');
    ctx.fillStyle = sweep;
    ctx.fillRect(0, 0, w, h);

    const count = clamp(cfg.complexity, 3, MAX_BLOBS);
    const minDim = Math.min(w, h);
    // softness widens the falloff: blur 0 -> tighter cores, 100 -> pure mist
    const spread = 0.55 + (cfg.blur / 100) * 0.85;

    for (let i = 0; i < count; i++) {
      const b = blobCache[i];
      const t = cfg.time;
      const x = (b.ax + Math.cos(t * b.speedX + b.phaseX) * b.ampX) * w;
      const y = (b.ay + Math.sin(t * b.speedY + b.phaseY) * b.ampY) * h;
      const r = b.radius * spread * minDim + minDim * 0.12;

      const color = pal[b.colorIdx];
      const grad = ctx.createRadialGradient(x, y, 0, x, y, Math.max(r, 1));
      grad.addColorStop(0, rgba(color, b.alpha));
      grad.addColorStop(0.42, rgba(color, b.alpha * 0.5));
      grad.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // a faint counter-glow near the opposite corner keeps the field luminous
    const glow = ctx.createRadialGradient(w * 0.85, h * 0.12, 0, w * 0.85, h * 0.12, minDim * 0.9);
    glow.addColorStop(0, 'rgba(255,255,255,0.12)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // film grain — a pre-rendered noise tile composited at low opacity
    if (cfg.grain > 0) {
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = (cfg.grain / 100) * 0.55;
      const tile = grainTile();
      const pat = ctx.createPattern(tile, 'repeat');
      ctx.save();
      ctx.scale(w / tile.width, h / tile.height);
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, tile.width, tile.height);
      ctx.restore();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  // one shared noise tile, generated once
  let _grainTile = null;
  function grainTile() {
    if (_grainTile) return _grainTile;
    const size = 140;
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const x = c.getContext('2d');
    const img = x.createImageData(size, size);
    const rng = mulberry32(1337);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 108 + rng() * 92;
      img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v;
      img.data[i + 3] = 48 + rng() * 40;
    }
    x.putImageData(img, 0, 0);
    _grainTile = c;
    return c;
  }

  /* ==========================================================================
     Animated canvas wrapper — handles sizing, dpr, the rAF loop and
     visibility-aware rendering for a given canvas element.
     ========================================================================== */

  const liveCanvases = new Set();
  let masterLoopRunning = false;

  function attachCanvas(canvas, getConfig, opts) {
    const entry = {
      canvas,
      getConfig,
      blobs: null,
      lastSeed: null,
      visible: true,
      scale: (opts && opts.scale) || 0.5,
      fps: (opts && opts.fps) || 30,
      lastDraw: 0,
      ctx: canvas.getContext('2d'),
    };

    entry.resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2) * entry.scale;
      const w = Math.max(2, Math.round(rect.width * dpr));
      const hgt = Math.max(2, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== hgt) {
        canvas.width = w;
        canvas.height = hgt;
      }
    };

    entry.draw = (time) => {
      entry.resize();
      if (canvas.width < 2) return;
      const cfg = entry.getConfig();
      if (cfg.seed !== entry.lastSeed || !entry.blobs) {
        entry.blobs = makeBlobs(cfg.seed);
        entry.lastSeed = cfg.seed;
      }
      renderFrame(entry.ctx, canvas.width, canvas.height, {
        palette: cfg.palette,
        base: cfg.base,
        complexity: cfg.complexity,
        blur: cfg.blur,
        grain: cfg.grain,
        hue: cfg.hue,
        seed: cfg.seed,
        time,
      }, entry.blobs);
    };

    // visibility gating — off-screen canvases rest
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((items) => {
        items.forEach((it) => { entry.visible = it.isIntersecting; });
      }, { rootMargin: '80px' });
      io.observe(canvas);
    }

    entry.draw(REDUCED ? 4200 : performance.now());
    liveCanvases.add(entry);

    if (!masterLoopRunning) startMasterLoop();
    return entry;
  }

  function startMasterLoop() {
    masterLoopRunning = true;
    const frame = (now) => {
      let anyAnimating = false;
      liveCanvases.forEach((entry) => {
        const cfg = entry.getConfig();
        if (!entry.visible) return;
        if (!cfg.motion || REDUCED) {
          if (!entry.staticDrawn) { entry.draw(4200); entry.staticDrawn = true; }
          return;
        }
        entry.staticDrawn = false;
        anyAnimating = true;
        // per-canvas fps throttle
        if (now - entry.lastDraw < 1000 / entry.fps) return;
        entry.lastDraw = now;
        entry.draw(now + (cfg.timeOffset || 0));
      });
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  // invalidate static cache whenever config changes
  function invalidateStatic() {
    liveCanvases.forEach((e) => { e.staticDrawn = false; });
  }

  /* ==========================================================================
     State — persisted so your last mix greets you next visit.
     ========================================================================== */

  const STORE_KEY = 'aurora-flow-state-v1';

  const state = {
    presetIdx: 0,
    seed: PRESETS[0].seed,
    hue: 0,
    complexity: 6,
    blur: 55,
    grain: 18,
    motion: !REDUCED,
    device: 'phone',
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (typeof saved.presetIdx === 'number' && PRESETS[saved.presetIdx]) state.presetIdx = saved.presetIdx;
      if (typeof saved.seed === 'number') state.seed = saved.seed >>> 0;
      if (typeof saved.hue === 'number') state.hue = clamp(saved.hue, -180, 180);
      if (typeof saved.complexity === 'number') state.complexity = clamp(saved.complexity, 3, MAX_BLOBS);
      if (typeof saved.blur === 'number') state.blur = clamp(saved.blur, 0, 100);
      if (typeof saved.grain === 'number') state.grain = clamp(saved.grain, 0, 100);
      if (typeof saved.motion === 'boolean') state.motion = saved.motion && !REDUCED;
      if (saved.device === 'desktop' || saved.device === 'phone') state.device = saved.device;
    } catch (e) { /* corrupted storage — fall through to defaults */ }
  }

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        presetIdx: state.presetIdx,
        seed: state.seed,
        hue: state.hue,
        complexity: state.complexity,
        blur: state.blur,
        grain: state.grain,
        motion: state.motion,
        device: state.device,
      }));
    } catch (e) { /* storage may be unavailable — non-fatal */ }
  }

  function currentPreset() { return PRESETS[state.presetIdx]; }

  function currentConfig() {
    const p = currentPreset();
    return {
      palette: p.palette,
      base: p.base,
      seed: state.seed,
      hue: state.hue,
      complexity: state.complexity,
      blur: state.blur,
      grain: state.grain,
      motion: state.motion,
    };
  }

  /* ==========================================================================
     Toast
     ========================================================================== */

  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-showing');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-showing'), 2400);
  }

  function copyText(text, successMsg) {
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        toast(successMsg);
      } catch (e) {
        toast('Copy failed — select it manually');
      }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(successMsg), fallback);
    } else {
      fallback();
    }
  }

  /* ==========================================================================
     HERO — a full-bleed slowly flowing field behind the headline.
     ========================================================================== */

  const heroCanvas = document.getElementById('heroCanvas');

  // hero palette crossfades between presets on a slow 24s carousel
  function lerpColorHex(a, b, t) {
    const ca = hexToRgb(a), cb = hexToRgb(b);
    return rgbToHex(
      ca.r + (cb.r - ca.r) * t,
      ca.g + (cb.g - ca.g) * t,
      ca.b + (cb.b - ca.b) * t
    );
  }

  function heroPaletteAt(time) {
    const cycle = 24000;
    const seg = (time / cycle) % PRESETS.length;
    const i = Math.floor(seg);
    const j = (i + 1) % PRESETS.length;
    const t = seg - i;
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const pa = PRESETS[i], pb = PRESETS[j];
    // lift every color toward white so dark presets stay airy in the hero
    // and crossfades never pass through muddy mid-tones
    const lift = (hex, amt) => lerpColorHex(hex, '#ffffff', amt);
    return {
      base: lift(lerpColorHex(pa.base, pb.base, ease), 0.42),
      palette: pa.palette.map((c, k) => lift(lerpColorHex(c, pb.palette[k], ease), 0.22)),
    };
  }

  if (heroCanvas) {
    attachCanvas(heroCanvas, () => {
      const pal = heroPaletteAt(performance.now());
      return {
        palette: pal.palette,
        base: pal.base,
        seed: 20261205,
        hue: 0,
        complexity: 8,
        blur: 72,
        grain: 8,
        motion: true,
        timeOffset: 40000,
      };
    }, { scale: 0.4, fps: 30 });
  }

  /* ==========================================================================
     GALLERY — live-rendered cards, mood filter, keyboard wandering.
     ========================================================================== */

  const galleryGrid = document.getElementById('galleryGrid');
  const statPresets = document.getElementById('statPresets');
  if (statPresets) statPresets.textContent = String(PRESETS.length);

  // wallpaper of the day — deterministic from the calendar date
  const now = new Date();
  const dayKey = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  const dailyIdx = mulberry32(dayKey * 31 + 7)() * PRESETS.length | 0;

  const cards = [];

  function buildGallery() {
    PRESETS.forEach((p, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'wall-card';
      card.dataset.mood = p.mood;
      card.dataset.idx = String(idx);
      card.style.animationDelay = `${(idx % 6) * 55}ms`;
      card.setAttribute('aria-label', `Open ${p.name} in the studio`);

      const thumbWrap = document.createElement('div');
      thumbWrap.className = 'wall-thumb-wrap';

      const thumb = document.createElement('canvas');
      thumb.className = 'wall-thumb';
      thumbWrap.appendChild(thumb);

      const badge = document.createElement('span');
      badge.className = 'wall-badge' + (idx === dailyIdx ? ' wall-badge--daily' : '');
      badge.textContent = idx === dailyIdx ? 'Today' : p.mood;
      thumbWrap.appendChild(badge);

      const info = document.createElement('div');
      info.className = 'wall-info';

      const meta = document.createElement('div');
      meta.className = 'wall-meta';
      const name = document.createElement('span');
      name.className = 'wall-name';
      name.textContent = p.name;
      const tags = document.createElement('div');
      tags.className = 'wall-tags';
      tags.innerHTML = `<span class="wall-tag">${p.tags.join(' · ')}</span>`;
      meta.appendChild(name);
      meta.appendChild(tags);

      const dots = document.createElement('div');
      dots.className = 'wall-dots';
      p.palette.slice(1, 4).forEach((c) => {
        const dot = document.createElement('span');
        dot.className = 'wall-dot';
        dot.style.background = c;
        dots.appendChild(dot);
      });

      info.appendChild(meta);
      info.appendChild(dots);
      card.appendChild(thumbWrap);
      card.appendChild(info);
      galleryGrid.appendChild(card);

      // each card animates its own little sky — slow and staggered
      attachCanvas(thumb, () => ({
        palette: p.palette,
        base: p.base,
        seed: p.seed,
        hue: 0,
        complexity: 6,
        blur: 58,
        grain: 10,
        motion: true,
        timeOffset: idx * 9000,
      }), { scale: 0.32, fps: 24 });

      card.addEventListener('click', () => {
        selectPreset(idx, { keepSeed: false });
        document.getElementById('studio').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
      });

      cards.push({ el: card, idx, mood: p.mood });
    });
  }

  buildGallery();

  function markActiveCard() {
    cards.forEach((c) => {
      c.el.classList.toggle('is-active', c.idx === state.presetIdx);
    });
  }

  // mood filter chips
  let activeMood = 'all';
  document.getElementById('moodFilter').addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    activeMood = btn.dataset.mood;
    document.querySelectorAll('#moodFilter .chip').forEach((c) => {
      c.classList.toggle('is-active', c === btn);
    });
    cards.forEach((c) => {
      const show = activeMood === 'all' || c.mood === activeMood;
      c.el.classList.toggle('is-filtered-out', !show);
    });
  });

  // keyboard wandering — left/right moves across the filtered set
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const visible = cards.filter((c) => !c.el.classList.contains('is-filtered-out'));
    if (!visible.length) return;
    const pos = visible.findIndex((c) => c.idx === state.presetIdx);
    const step = e.key === 'ArrowRight' ? 1 : -1;
    const next = visible[(pos + step + visible.length) % visible.length];
    selectPreset(next.idx, { keepSeed: false });
    next.el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'nearest' });
  });

  /* ==========================================================================
     STUDIO — live preview, sliders, seeds, device frames.
     ========================================================================== */

  const studioCanvas = document.getElementById('studioCanvas');
  const deviceFrame = document.getElementById('deviceFrame');
  const seedValue = document.getElementById('seedValue');
  const hueSlider = document.getElementById('hueSlider');
  const complexitySlider = document.getElementById('complexitySlider');
  const blurSlider = document.getElementById('blurSlider');
  const grainSlider = document.getElementById('grainSlider');
  const hueOut = document.getElementById('hueOut');
  const complexityOut = document.getElementById('complexityOut');
  const blurOut = document.getElementById('blurOut');
  const grainOut = document.getElementById('grainOut');
  const motionSwitch = document.getElementById('motionSwitch');
  const presetStrip = document.getElementById('presetStrip');
  const currentPresetName = document.getElementById('currentPresetName');

  attachCanvas(studioCanvas, () => currentConfig(), { scale: 0.9, fps: 30 });

  // preset strip dots
  PRESETS.forEach((p, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'preset-dot';
    dot.title = p.name;
    dot.setAttribute('aria-label', `Load preset ${p.name}`);
    dot.style.setProperty('--dot-gradient',
      `linear-gradient(135deg, ${p.palette[1]}, ${p.palette[2]} 55%, ${p.palette[3]})`);
    dot.addEventListener('click', () => selectPreset(idx, { keepSeed: false }));
    presetStrip.appendChild(dot);
  });

  function syncStudioUI() {
    seedValue.textContent = String(state.seed);
    hueSlider.value = String(state.hue);
    complexitySlider.value = String(state.complexity);
    blurSlider.value = String(state.blur);
    grainSlider.value = String(state.grain);
    hueOut.innerHTML = `${state.hue}&deg;`;
    complexityOut.textContent = `${state.complexity} blobs`;
    blurOut.textContent = `${state.blur}%`;
    grainOut.textContent = `${state.grain}%`;
    currentPresetName.textContent = currentPreset().name;
    motionSwitch.classList.toggle('is-on', state.motion);
    motionSwitch.setAttribute('aria-checked', String(state.motion));
    deviceFrame.classList.toggle('device-frame--desktop', state.device === 'desktop');
    deviceFrame.classList.toggle('device-frame--phone', state.device !== 'desktop');
    document.querySelectorAll('.device-btn').forEach((b) => {
      const on = b.dataset.device === state.device;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    document.querySelectorAll('.preset-dot').forEach((d, i) => {
      d.classList.toggle('is-active', i === state.presetIdx);
    });
    markActiveCard();
  }

  function selectPreset(idx, opts) {
    state.presetIdx = idx;
    if (!opts || !opts.keepSeed) state.seed = PRESETS[idx].seed;
    syncStudioUI();
    renderPalette();
    invalidateStatic();
    saveState();
  }

  // slider wiring
  const sliderDebounce = { t: null };

  function slidersChanged() {
    syncStudioUI();
    renderPalette();
    invalidateStatic();
    clearTimeout(sliderDebounce.t);
    sliderDebounce.t = setTimeout(saveState, 400);
  }

  hueSlider.addEventListener('input', () => { state.hue = Number(hueSlider.value); slidersChanged(); });
  complexitySlider.addEventListener('input', () => { state.complexity = Number(complexitySlider.value); slidersChanged(); });
  blurSlider.addEventListener('input', () => { state.blur = Number(blurSlider.value); slidersChanged(); });
  grainSlider.addEventListener('input', () => { state.grain = Number(grainSlider.value); slidersChanged(); });

  motionSwitch.addEventListener('click', () => {
    state.motion = !state.motion;
    syncStudioUI();
    saveState();
    toast(state.motion ? 'Motion on — the field is drifting' : 'Frame frozen');
  });

  // device toggle
  document.querySelectorAll('.device-btn').forEach((b) => {
    b.addEventListener('click', () => {
      state.device = b.dataset.device;
      syncStudioUI();
      invalidateStatic();
      saveState();
    });
  });

  // seed controls
  document.getElementById('shuffleBtn').addEventListener('click', () => {
    state.seed = (Math.random() * 0xffffffff) >>> 0;
    syncStudioUI();
    renderPalette();
    invalidateStatic();
    saveState();
    toast(`New seed grown — ${state.seed}`);
  });

  document.getElementById('copySeedBtn').addEventListener('click', () => {
    copyText(String(state.seed), 'Seed copied to clipboard');
  });

  // fake lock-screen clock
  const uiClock = document.getElementById('uiClock');
  const uiDate = document.getElementById('uiDate');
  function tickClock() {
    const d = new Date();
    let hh = d.getHours() % 12;
    if (hh === 0) hh = 12;
    uiClock.textContent = `${hh}:${String(d.getMinutes()).padStart(2, '0')}`;
    uiDate.textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  }
  tickClock();
  setInterval(tickClock, 20000);

  /* ==========================================================================
     DAILY WALLPAPER chip in the hero
     ========================================================================== */

  const dailyChip = document.getElementById('dailyChip');
  const dailyChipName = document.getElementById('dailyChipName');
  const dailyPreset = PRESETS[dailyIdx];
  dailyChipName.textContent = `${dailyPreset.name} · seed ${dailyPreset.seed}`;
  dailyChip.addEventListener('click', () => {
    selectPreset(dailyIdx, { keepSeed: false });
    document.getElementById('studio').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
    toast(`Today's wallpaper loaded — ${dailyPreset.name}`);
  });

  /* ==========================================================================
     PALETTE extraction — five dominant tones, click to copy.
     ========================================================================== */

  const swatchesEl = document.getElementById('swatches');

  function renderPalette() {
    const p = currentPreset();
    swatchesEl.innerHTML = '';
    const colors = [p.base, ...p.palette.slice(1)].slice(0, 5).map((c) => shiftHue(c, state.hue));
    colors.forEach((hex, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.setAttribute('aria-label', `Copy ${hex}`);
      btn.innerHTML = `
        <span class="swatch-chip" style="background:${hex}"></span>
        <span class="swatch-info">
          <span class="swatch-hex">${hex.toUpperCase()}</span>
          <span class="swatch-role">${SWATCH_ROLES[i] || 'Tone'}</span>
        </span>
        <span class="swatch-copy">copy</span>`;
      btn.addEventListener('click', () => copyText(hex.toUpperCase(), `${hex.toUpperCase()} copied`));
      swatchesEl.appendChild(btn);
    });
  }

  /* ==========================================================================
     DOWNLOAD — re-render off-screen at full device resolution.
     ========================================================================== */

  function downloadPNG(w, h, label, btn) {
    btn.classList.add('is-rendering');
    const note = document.getElementById('downloadNote');
    const original = note.textContent;
    note.textContent = `Rendering ${w} × ${h} — this takes a moment on 4K…`;

    // let the note paint before the heavy synchronous render
    setTimeout(() => {
      try {
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const ctx = off.getContext('2d');
        const cfg = currentConfig();
        const blobs = makeBlobs(cfg.seed);
        renderFrame(ctx, w, h, {
          palette: cfg.palette,
          base: cfg.base,
          complexity: cfg.complexity,
          blur: cfg.blur,
          grain: cfg.grain,
          hue: cfg.hue,
          seed: cfg.seed,
          time: 4200, // frozen at the same frame as the static preview
        }, blobs);

        const fileName = `aurora-flow-${currentPreset().id}-${state.seed}-${label}.png`;
        off.toBlob((blob) => {
          if (!blob) {
            note.textContent = 'Render failed — try a smaller size.';
            btn.classList.remove('is-rendering');
            return;
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          note.textContent = original;
          btn.classList.remove('is-rendering');
          toast(`Saved ${fileName}`);
        }, 'image/png');
      } catch (err) {
        note.textContent = 'Render failed — try a smaller size.';
        btn.classList.remove('is-rendering');
      }
    }, 60);
  }

  document.querySelectorAll('.res-row').forEach((btn) => {
    btn.addEventListener('click', () => {
      downloadPNG(Number(btn.dataset.w), Number(btn.dataset.h), btn.dataset.label, btn);
    });
  });

  /* ==========================================================================
     NAV — scrolled state, burger menu.
     ========================================================================== */

  const nav = document.getElementById('nav');
  const burger = document.getElementById('navBurger');
  const navMenu = document.getElementById('navMenu');

  function onScroll() {
    nav.classList.toggle('is-scrolled', window.scrollY > 8);
    const toTop = document.getElementById('toTop');
    toTop.hidden = window.scrollY < 700;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  burger.addEventListener('click', () => {
    const open = navMenu.hidden;
    navMenu.hidden = !open;
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });

  navMenu.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      navMenu.hidden = true;
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  document.getElementById('toTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
  });

  /* ==========================================================================
     REVEAL on scroll
     ========================================================================== */

  if ('IntersectionObserver' in window && !REDUCED) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  }

  /* ==========================================================================
     Boot
     ========================================================================== */

  loadState();
  syncStudioUI();
  renderPalette();

})();
