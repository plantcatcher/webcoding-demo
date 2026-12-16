// ─────────────────────────────────────────────────────────────────────────────
// 雨晴横丁 / AMEBARE ALLEY — main orchestrator
// Builds the procedural alley, wires up the HDR pipeline & first-person controls,
// and runs the render loop. Three.js r170, no external assets.
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import {
  SUN_DIR, PLAYER_START_Z, PLAYER_MIN_Z, PLAYER_MAX_Z, clamp, lerp, pathPoint, centerX,
} from './layout.js';
import { Walker } from './player.js';
import { createTextureLibrary } from './textures.js';
import { createSky } from './sky.js';
import { createPostPipeline } from './post.js';
import { createWorld } from './world.js';
import { createProps } from './props.js';

const QUALITY_ORDER = ['high', 'medium', 'low'];
const QUALITY = {
  high: { label: '高', dprCap: 1.4, shadow: 2048, refl: 0.5, msaa: 4 },
  medium: { label: '中', dprCap: 1.1, shadow: 1024, refl: 0.38, msaa: 2 },
  low: { label: '低', dprCap: 0.85, shadow: 1024, refl: 0.3, msaa: 0 },
};

const $ = (id) => document.getElementById(id);
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function isCoarsePointer() {
  return (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || (navigator.maxTouchPoints > 0 && window.innerWidth < 900);
}

function showFallback() {
  document.body.classList.remove('is-loading');
  const fb = $('fallback');
  if (fb) fb.hidden = false;
  const loader = $('loader');
  if (loader) loader.style.display = 'none';
}

async function boot() {
  const canvas = $('alley-canvas');
  const loaderFill = $('loader-fill');
  const loaderStatus = $('loader-status');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = isCoarsePointer();
  if (coarse) document.body.classList.add('is-touch');

  const setProgress = (pct, text) => {
    if (loaderFill) loaderFill.style.width = `${pct}%`;
    if (text && loaderStatus) loaderStatus.textContent = text;
  };

  // ── Renderer ─────────────────────────────────────────────────────────────
  let renderer;
  try {
    const testGL = document.createElement('canvas').getContext('webgl2');
    if (!testGL) throw new Error('WebGL2 unavailable');
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      depth: true,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
  } catch (err) {
    console.warn('[amebare] WebGL2 not available:', err?.message || err);
    showFallback();
    return;
  }

  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(0x05070d, 1);

  const scene = new THREE.Scene();
  // Dusk haze: kept thin and slightly violet so distance reads as air, not milk.
  scene.fog = new THREE.FogExp2(0x2b2d52, 0.0058);

  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / Math.max(1, window.innerHeight), 0.06, 900);
  camera.rotation.order = 'YXZ';

  // Quality: desktop defaults high, touch devices default medium.
  let qualityKey = coarse ? 'medium' : 'high';
  let dprCap = QUALITY[qualityKey].dprCap;
  let viewW = window.innerWidth, viewH = window.innerHeight;
  let pixelRatio = Math.min(window.devicePixelRatio || 1, dprCap);

  // ── Progressive build ────────────────────────────────────────────────────
  setProgress(6, '正在校准黄昏的色温…');
  await nextFrame(); await wait(60);

  let textures, sky, post, world, props;
  const errors = [];
  try {
    textures = createTextureLibrary({ anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) });
    setProgress(24, '正在生成湿沥青、屋瓦与风化墙面的纹理…');
    await nextFrame();

    sky = createSky(scene, renderer, { quality: qualityKey });
    setProgress(46, '正在堆起被夕阳照亮的入道云…');
    await nextFrame();

    world = createWorld(scene, textures, { quality: qualityKey });
    setProgress(68, '正在砌起木造住宅、瓦屋顶与 U 形排水沟…');
    await nextFrame();

    props = createProps(scene, textures, { quality: qualityKey });
    setProgress(86, '正在架设电线杆、入户线，点亮路灯与车灯…');
    await nextFrame();
  } catch (err) {
    console.warn('[amebare] world build failed:', err);
    errors.push(err);
    showFallback();
    return;
  }

  // ── Sun key light (warm, low, from the far end of the alley) ─────────────
  const sun = new THREE.DirectionalLight(0xffb27c, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(QUALITY[qualityKey].shadow, QUALITY[qualityKey].shadow);
  const sc = sun.shadow.camera;
  sc.left = -16; sc.right = 16; sc.top = 18; sc.bottom = -12;
  sc.near = 4; sc.far = 130;
  sc.updateProjectionMatrix();
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 2.2;
  scene.add(sun);
  scene.add(sun.target);
  const sunVec = new THREE.Vector3(SUN_DIR.x, SUN_DIR.y, SUN_DIR.z).normalize();
  if (sky && sky.sunDir) sunVec.copy(sky.sunDir).normalize();

  // a whisper of warm-cool bounce fill so shadowed facades never crush to black
  const fill = new THREE.HemisphereLight(0x8fa2d8, 0x4a3326, 0.32);
  scene.add(fill);

  // ── Post pipeline ─────────────────────────────────────────────────────────
  try {
    post = createPostPipeline(renderer, scene, camera, {
      quality: qualityKey,
      width: viewW, height: viewH, pixelRatio,
      // Exposure, bloom and lens defaults live in post.js, tuned for this alley:
      // expose for the lane's mid-tones, let only the sun clip, bloom as halo not fog.
      autoExposure: true,
    });
  } catch (err) {
    console.warn('[amebare] post pipeline failed:', err);
    showFallback();
    return;
  }

  // ── Walker & camera framing ───────────────────────────────────────────────
  const ui = setupUI({ reducedMotion });

  const walker = new Walker(camera, canvas, {
    reducedMotion,
    onAutoChange: ui.onAutoChange,
    onFirstMove: ui.onFirstMove,
  });
  walker.reset();

  let elapsed = 0;
  let baseFov = 58;

  function computeBaseFov(aspect) {
    if (aspect < 0.85) return 70 + (0.85 - aspect) * 14;
    if (aspect > 1.95) {
      const targetH = 96 * Math.PI / 180;
      return (2 * Math.atan(Math.tan(targetH / 2) / aspect)) * 180 / Math.PI;
    }
    return 58;
  }

  let lastW = 0, lastH = 0, lastPr = 0, lastReflKey = '';
  function applySize(force = false) {
    viewW = Math.max(1, window.innerWidth);
    viewH = Math.max(1, window.innerHeight);
    pixelRatio = Math.min(window.devicePixelRatio || 1, dprCap);
    if (!force && viewW === lastW && viewH === lastH && pixelRatio === lastPr) return;
    lastW = viewW; lastH = viewH; lastPr = pixelRatio;

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(viewW, viewH, false);
    const aspect = viewW / viewH;
    camera.aspect = aspect;
    baseFov = computeBaseFov(aspect);
    camera.fov = baseFov + walker.runFactor * 2.2;
    camera.updateProjectionMatrix();

    post.setSize(viewW, viewH, pixelRatio);
    const rw = Math.max(2, Math.floor(viewW * pixelRatio * QUALITY[qualityKey].refl));
    const rh = Math.max(2, Math.floor(viewH * pixelRatio * QUALITY[qualityKey].refl));
    const key = `${rw}x${rh}`;
    if (world.setReflectionSize && (key !== lastReflKey || force)) {
      world.setReflectionSize(rw, rh);
      lastReflKey = key;
    }
  }

  function applyQuality(key, announce = true) {
    qualityKey = key;
    dprCap = QUALITY[key].dprCap;
    const shadowSize = QUALITY[key].shadow;
    if (sun.shadow.mapSize.x !== shadowSize) {
      sun.shadow.mapSize.set(shadowSize, shadowSize);
      if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    }
    try { post.setQuality(key); } catch { /* non-fatal */ }
    try { world.setQuality?.(key); } catch { /* non-fatal */ }
    try { props.setQuality?.(key); } catch { /* non-fatal */ }
    try { sky.setQuality?.(key); } catch { /* non-fatal */ }
    lastReflKey = '';
    applySize(true);
    ui.onQualityChange(key, QUALITY[key].label);
    if (announce) ui.toast(`画质已切换为「${QUALITY[key].label}」`);
  }

  ui.bind({
    walker,
    onPhoto: capturePhoto,
    onReset: () => { walker.reset(); ui.toast('已回到巷口 · 雨后的风刚好吹过'); },
    onQualityCycle: () => {
      const i = QUALITY_ORDER.indexOf(qualityKey);
      applyQuality(QUALITY_ORDER[(i + 1) % QUALITY_ORDER.length]);
    },
    getQualityLabel: () => QUALITY[qualityKey].label,
  });
  applyQuality(qualityKey, false);
  window.addEventListener('resize', () => applySize(false));
  window.addEventListener('orientationchange', () => setTimeout(() => applySize(true), 220));

  // ── Photo capture (F) ─────────────────────────────────────────────────────
  let capturing = false;
  async function capturePhoto() {
    if (capturing) return;
    capturing = true;
    try {
      renderFrame(0.016, true);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('toBlob failed');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const d = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      a.href = url;
      a.download = `amebare-alley-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      ui.toast('照片已保存 · 当前画面 PNG');
    } catch (err) {
      console.warn('[amebare] photo failed', err);
      ui.toast('拍照失败，请重试');
    } finally {
      capturing = false;
    }
  }

  // ── Shadow following ─────────────────────────────────────────────────────
  let shadowAnchor = null;
  function updateSun() {
    const st = walker.getState();
    // snap the shadow frustum to a 2 m grid to avoid texel swimming
    const tx = Math.round((centerX(st.z) + 0.5) / 2) * 2;
    const tz = Math.round((st.z + 4) / 2) * 2;
    if (shadowAnchor && shadowAnchor.x === tx && shadowAnchor.z === tz) return;
    shadowAnchor = { x: tx, z: tz };
    sun.target.position.set(tx, 0, tz);
    sun.position.set(tx + sunVec.x * 64, sunVec.y * 64, tz + sunVec.z * 64);
    sun.target.updateMatrixWorld();
    sun.updateMatrixWorld();
  }
  updateSun();

  // ── Resize / warm-up / first frame ──────────────────────────────────────
  applySize(true);
  sky.update(0, camera);
  walker.update(0.016, 0);

  setProgress(93, '正在等待云隙里的最后一缕天光…');
  await nextFrame();
  try {
    if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
  } catch { /* some drivers reject parallel compile — fine */ }
  setProgress(98, '显影中…');
  await nextFrame();

  function renderFrame(dt, quiet = false) {
    elapsed += dt;
    walker.update(dt, elapsed);

    // gentle FOV kick when jogging
    const targetFov = baseFov + walker.runFactor * 2.2;
    if (Math.abs(camera.fov - targetFov) > 0.015) {
      camera.fov = lerp(camera.fov, targetFov, 1 - Math.exp(-dt * 6));
      camera.updateProjectionMatrix();
    }

    sky.update(elapsed, camera);
    world.update?.(elapsed, camera, dt);
    props.update?.(elapsed, camera, dt);
    updateSun();

    // shadows are refreshed once per frame (in the reflection pass) and reused
    renderer.shadowMap.needsUpdate = true;
    if (world.renderReflection) world.renderReflection(renderer, camera);
    renderer.setRenderTarget(null);
    post.render(dt, elapsed);
    if (!quiet) ui.updateTelemetry(dt, walker, post, elapsed);
  }

  renderFrame(0.016, true);
  await nextFrame();
  renderFrame(0.016, true);

  // reveal
  document.body.classList.remove('is-loading');
  setProgress(100, '雨晴横丁');
  window.__ALLEY_READY__ = true;

  // debug / capture hooks (used by the gallery cover generator & tests)
  window.__ALLEY = {
    THREE, scene, camera, renderer, walker, world, props, sky, post, sun,
    setPose(pose) { walker.setPose(pose); renderFrame(0.016, true); },
    renderOnce() { renderFrame(0.016, true); },
    getExposure: () => (post.getExposure ? post.getExposure() : 1),
    applyQuality,
  };

  let lastT = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0.0001, (now - lastT) / 1000));
    lastT = now;
    renderFrame(dt, false);
  }
  requestAnimationFrame(loop);

  // context loss guard
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    ui.toast('图形上下文暂时丢失，正在恢复…');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lastReflKey = '';
    applySize(true);
    ui.toast('画面已恢复');
  });

  // expose errors array for diagnostics
  window.__ALLEY_BUILD_ERRORS__ = errors;

  // ── Telemetry & UI glue ──────────────────────────────────────────────────
  let toastTimer = 0;
  function uiBusy() {}
  // setupUI returns helpers before renderFrame is defined; finish wiring here.
  ui.attachTelemetry({
    timecode: $('timecode'),
    ae: $('ae-readout'),
    pos: $('pos-readout'),
    posBar: $('pos-bar'),
  });

  // ── UI factory ───────────────────────────────────────────────────────────
  function setupUI({ reducedMotion: rm }) {
    const state = {
      hudOff: false,
      hintTimer: 0,
      lookTimer: 0,
      telemetryTimer: 0,
      ae: '1.00×',
      timecode: '00:00:00',
      posText: '00 m',
      posPct: 0,
      els: null,
      walkerRef: null,
    };
    const toastEl = $('toast');
    const btnAuto = $('btn-auto');
    const btnPhoto = $('btn-photo');
    const btnQuality = $('btn-quality');
    const btnReset = $('btn-reset');
    const btnRestore = $('btn-restore');
    const hintEl = $('hint');
    const lookHint = $('look-hint');
    const qualityLabel = $('quality-label');
    let toastT = 0;

    function toast(msg, ms = 2400) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add('is-show');
      clearTimeout(toastT);
      toastT = setTimeout(() => toastEl.classList.remove('is-show'), ms);
    }

    function setHud(off, announce = true) {
      state.hudOff = off;
      document.body.classList.toggle('hud-off', off);
      if (btnRestore) btnRestore.hidden = !off;
      if (announce) toast(off ? '界面已隐藏 · 按 H 或点击右上角恢复' : '界面已显示', 1800);
    }

    function onAutoChange(on) {
      if (!btnAuto) return;
      btnAuto.setAttribute('aria-pressed', on ? 'true' : 'false');
      const label = btnAuto.querySelector('span');
      if (label) label.textContent = on ? '停止漫步' : '自动漫步';
    }

    function onFirstMove() {
      if (state.hintTimer) return;
      state.hintTimer = setTimeout(() => hintEl?.classList.add('is-quiet'), 9000);
      if (state.lookTimer) return;
      state.lookTimer = setTimeout(() => lookHint?.classList.add('is-quiet'), 5000);
    }

    function onQualityChange(key, label) {
      if (qualityLabel) qualityLabel.textContent = label;
    }

    // button wiring (guarded: onPhoto/onReset are assigned by bind)
    let handlers = {};
    btnAuto?.addEventListener('click', () => {
      const w = state.walkerRef;
      if (!w) return;
      w.setAuto(!w.auto);
      if (w.auto) toast('自动漫步中 · 按空格或拖动画面接管', 2200);
    });
    btnPhoto?.addEventListener('click', async () => {
      btnPhoto.classList.add('is-busy');
      btnPhoto.disabled = true;
      try { await handlers.onPhoto?.(); } finally {
        btnPhoto.classList.remove('is-busy');
        btnPhoto.disabled = false;
      }
    });
    btnQuality?.addEventListener('click', () => handlers.onQualityCycle?.());
    btnReset?.addEventListener('click', () => handlers.onReset?.());
    btnRestore?.addEventListener('click', () => setHud(false));

    window.addEventListener('keydown', (e) => {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
      if (e.code === 'KeyH') { e.preventDefault(); setHud(!state.hudOff); }
      else if (e.code === 'KeyF') { e.preventDefault(); btnPhoto?.click(); }
      else if (e.code === 'KeyR') { e.preventDefault(); handlers.onReset?.(); }
      else if (e.code === 'Space') {
        e.preventDefault();
        if (e.repeat) return;
        btnAuto?.click();
      } else if (e.code === 'Escape' && state.hudOff) {
        setHud(false);
      }
    });

    // ── touch joystick ────────────────────────────────────────────────────
    const joy = $('joystick');
    const knob = $('joystick-knob');
    let joyId = null;
    const JOY_R = 36;
    function updateJoy(e) {
      const rect = joy.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = (e.clientX - cx) / JOY_R;
      let dy = (e.clientY - cy) / JOY_R;
      const len = Math.hypot(dx, dy);
      if (len > 1) { dx /= len; dy /= len; }
      if (knob) knob.style.transform = `translate(${(dx * JOY_R).toFixed(1)}px, ${(dy * JOY_R).toFixed(1)}px)`;
      const w = state.walkerRef;
      if (w) {
        w.touchMove.x = Math.abs(dx) < 0.08 ? 0 : dx;
        w.touchMove.y = Math.abs(dy) < 0.08 ? 0 : -dy;
        w.touchRun = Math.hypot(dx, dy) > 0.86;
        if (Math.hypot(dx, dy) > 0.15) { w.cancelAuto(); onFirstMove(); }
      }
    }
    function endJoy(e) {
      if (e.pointerId !== joyId) return;
      joyId = null;
      if (knob) knob.style.transform = 'translate(0px, 0px)';
      const w = state.walkerRef;
      if (w) { w.touchMove.x = 0; w.touchMove.y = 0; w.touchRun = false; }
    }
    if (joy) {
      joy.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        joyId = e.pointerId;
        try { joy.setPointerCapture(e.pointerId); } catch { /* noop */ }
        updateJoy(e);
      });
      joy.addEventListener('pointermove', (e) => {
        if (e.pointerId !== joyId) return;
        e.preventDefault();
        updateJoy(e);
      });
      joy.addEventListener('pointerup', endJoy);
      joy.addEventListener('pointercancel', endJoy);
    }

    // hint timers start on load
    setTimeout(() => hintEl?.classList.add('is-quiet'), 22000);

    return {
      toast, setHud, onAutoChange, onFirstMove, onQualityChange,
      bind({ walker, onPhoto, onReset, onQualityCycle }) {
        handlers = { onPhoto, onReset, onQualityCycle };
        state.walkerRef = walker;
        if (coarse) setTimeout(() => lookHint?.classList.add('is-quiet'), 9000);
      },
      attachTelemetry(els) {
        state.els = els;
      },
      updateTelemetry(dt, walker, post, t) {
        state.telemetryTimer += dt;
        if (state.telemetryTimer < 0.12) return;
        state.telemetryTimer = 0;
        const els = state.els || {};
        if (els.ae && post.getExposure) {
          const ex = post.getExposure();
          if (Number.isFinite(ex)) els.ae.textContent = `${ex.toFixed(2)}×`;
        }
        if (els.timecode) {
          const s = Math.floor(t);
          const hh = String(Math.floor(s / 3600)).padStart(2, '0');
          const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
          const ss = String(s % 60).padStart(2, '0');
          els.timecode.textContent = `${hh}:${mm}:${ss}`;
        }
        const st = walker.getState();
        const dist = Math.max(0, st.z - PLAYER_START_Z);
        if (els.pos) els.pos.textContent = `${String(Math.round(dist)).padStart(2, '0')} m`;
        if (els.posBar) {
          const pct = clamp((st.z - PLAYER_MIN_Z) / (PLAYER_MAX_Z - PLAYER_MIN_Z), 0, 1) * 100;
          els.posBar.style.width = `${pct.toFixed(1)}%`;
        }
      },
    };
  }
}

window.addEventListener('DOMContentLoaded', () => {
  boot().catch((err) => {
    console.warn('[amebare] fatal init error', err);
    showFallback();
  });
});
