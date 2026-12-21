/* 春联工坊 · 2027 手写春联生成器 */
(() => {
  'use strict';

  /* ---------------- 数据 ---------------- */
  const THEMES = [
    { key: 'all', label: '全部' },
    { key: 'fortune', label: '招财纳福' },
    { key: 'peace', label: '平安顺遂' },
    { key: 'career', label: '事业学业' },
    { key: 'home', label: '家宅兴旺' },
    { key: 'goat', label: '羊年吉语' },
    { key: 'fun', label: '趣味' },
  ];

  // 上联末字仄声（三/四声），下联末字平声（一/二声）；横批四字
  const COUPLETS = [
    { id: 7, up: '天增岁月人增寿', down: '春满乾坤福满门', cross: '四季长安', theme: 'peace' },
    { id: 1, up: '生意兴隆通四海', down: '财源广进达三江', cross: '招财进宝', theme: 'fortune' },
    { id: 2, up: '门迎百福福星照', down: '户纳千祥祥云开', cross: '吉星高照', theme: 'fortune' },
    { id: 3, up: '金玉满堂家兴旺', down: '福寿双全人安康', cross: '富贵平安', theme: 'fortune' },
    { id: 4, up: '财源滚滚随春到', down: '喜气洋洋伴福来', cross: '招财纳福', theme: 'fortune' },
    { id: 5, up: '五湖四海皆春色', down: '万水千山尽得辉', cross: '万象更新', theme: 'fortune' },
    { id: 6, up: '门盈喜气迎新岁', down: '户纳财源接福星', cross: '开门见喜', theme: 'fortune' },

    { id: 8, up: '一年四季行好运', down: '八方财宝进家门', cross: '家和万事兴', theme: 'peace' },
    { id: 9, up: '福旺财旺运气旺', down: '家兴人兴事业兴', cross: '喜气盈门', theme: 'peace' },
    { id: 10, up: '岁岁平安如意到', down: '年年顺遂福音来', cross: '吉星高照', theme: 'peace' },
    { id: 11, up: '春风万里通和气', down: '瑞雪千山兆丰年', cross: '风调雨顺', theme: 'peace' },
    { id: 12, up: '竹报平安家宅旺', down: '花开富贵福泽长', cross: '平安喜乐', theme: 'peace' },

    { id: 13, up: '一帆风顺年年好', down: '万事如意步步高', cross: '吉星高照', theme: 'career' },
    { id: 14, up: '书山有路勤为径', down: '学海无涯苦作舟', cross: '学无止境', theme: 'career' },
    { id: 15, up: '鹏程万里宏图展', down: '鸿运当头事业兴', cross: '大展宏图', theme: 'career' },
    { id: 16, up: '且把勤劳铺锦路', down: '敢将智慧写华章', cross: '天道酬勤', theme: 'career' },
    { id: 17, up: '勤耕不辍千秋业', down: '苦读能攀万仞山', cross: '功到自然成', theme: 'career' },
    { id: 18, up: '春风得意前程广', down: '旭日东升事业兴', cross: '前程似锦', theme: 'career' },

    { id: 19, up: '喜居宝地千年旺', down: '福照家门万事兴', cross: '喜迎新春', theme: 'home' },
    { id: 20, up: '人和家顺百业旺', down: '福寿安康万年长', cross: '家宅兴旺', theme: 'home' },
    { id: 21, up: '家添富贵人增寿', down: '岁报平安喜满堂', cross: '五福临门', theme: 'home' },
    { id: 22, up: '花开富贵人增寿', down: '竹报平安岁有余', cross: '满堂吉庆', theme: 'home' },
    { id: 23, up: '合家欢乐迎新岁', down: '满院祥和接福来', cross: '阖家幸福', theme: 'home' },
    { id: 24, up: '室雅人和春意暖', down: '花香鸟语岁华新', cross: '春风满堂', theme: 'home' },

    { id: 25, up: '三阳开泰千门喜', down: '九域呈祥万户春', cross: '羊年大吉', theme: 'goat' },
    { id: 26, up: '喜气洋洋辞旧岁', down: '春风浩浩启新程', cross: '羊年如意', theme: 'goat' },
    { id: 27, up: '灵羊献瑞家家乐', down: '紫燕迎春岁岁安', cross: '万象更新', theme: 'goat' },
    { id: 28, up: '羊毫书写平安岁', down: '燕剪裁成锦绣春', cross: '羊年吉祥', theme: 'goat' },

    { id: 29, up: '多吃不胖身体好', down: '少愁常乐日子甜', cross: '吃好喝好', theme: 'fun' },
    { id: 30, up: '钱包鼓鼓春常在', down: '日子甜甜福自来', cross: '心想事成', theme: 'fun' },
    { id: 31, up: '抢到红包手气旺', down: '吃光饺子福气长', cross: '好运连连', theme: 'fun' },
    { id: 32, up: '假期余额翻倍涨', down: '幸福指数节节高', cross: '快乐加倍', theme: 'fun' },
  ];

  const FONTS = [
    { key: 'kai', label: '楷书', cls: 'glyph-kai', sample: '福' },
    { key: 'xing', label: '行书', cls: 'glyph-xing', sample: '福' },
    { key: 'li', label: '隶书', cls: 'glyph-li', sample: '福' },
  ];
  const PAPERS = [
    { key: 'gold', label: '朱红洒金', cls: 'sw-gold' },
    { key: 'deep', label: '绛红暗纹', cls: 'sw-deep' },
    { key: 'red', label: '万年红', cls: 'sw-red' },
  ];
  const INKS = [
    { key: 'gold', label: '鎏金', cls: 'ink-gold', sample: '金' },
    { key: 'ink', label: '墨黑', cls: 'ink-black', sample: '墨' },
  ];
  const FU_CHARS = ['福', '春', '羊'];
  const CN_LEN = { 5: '五', 6: '六', 7: '七', 8: '八', 9: '九', 10: '十', 11: '十一' };

  const STORE_KEY = 'chunlian-studio:v1';
  const FESTIVAL_EVE = new Date(2027, 1, 5, 0, 0, 0);
  const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------- 状态 ---------------- */
  const DEFAULT_LIB_ID = 7;
  const state = {
    theme: 'all',
    libraryId: DEFAULT_LIB_ID,
    isCustom: false,
    custom: { up: '', down: '', cross: '' },
    font: 'xing',
    paper: 'gold',
    ink: 'gold',
    fuOn: true,
    fuChar: '福',
    fuInvert: false,
    signOn: true,
    mode: 'door',
    favs: [],
  };

  const $ = (id) => document.getElementById(id);
  const el = {
    body: document.body,
    todayText: $('todayText'),
    stageCanvas: $('stageCanvas'),
    stageMeta: $('stageMeta'),
    artDoor: document.querySelector('.art-door'),
    artPlain: document.querySelector('.art-plain'),
    themeTabs: $('themeTabs'),
    coupletList: $('coupletList'),
    listCount: $('listCount'),
    shuffleBtn: $('shuffleBtn'),
    inUp: $('inUp'),
    inDown: $('inDown'),
    inCross: $('inCross'),
    countUp: $('countUp'),
    countDown: $('countDown'),
    countCross: $('countCross'),
    fieldUp: $('fieldUp'),
    fieldDown: $('fieldDown'),
    fieldCross: $('fieldCross'),
    errUp: $('errUp'),
    errDown: $('errDown'),
    errCross: $('errCross'),
    customGrid: $('customGrid'),
    applyCustomBtn: $('applyCustomBtn'),
    resetCustomBtn: $('resetCustomBtn'),
    customState: $('customState'),
    fontGroup: $('fontGroup'),
    paperGroup: $('paperGroup'),
    inkGroup: $('inkGroup'),
    fuToggle: $('fuToggle'),
    fuInvert: $('fuInvert'),
    signToggle: $('signToggle'),
    fuCharGroup: $('fuCharGroup'),
    exportBtn: $('exportBtn'),
    exportLabel: $('exportLabel'),
    copyBtn: $('copyBtn'),
    favBtn: $('favBtn'),
    favLabel: $('favLabel'),
    favCount: $('favCount'),
    favList: $('favList'),
    toast: $('toast'),
  };

  /* ---------------- 小工具 ---------------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const norm = (s) => String(s || '').replace(/\s+/g, '');
  const charLen = (s) => [...norm(s)].length;
  const clone = (c) => ({ up: c.up, down: c.down, cross: c.cross });

  let toastTimer = 0;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('is-show'), 2100);
  }

  function isMobile() { return window.matchMedia('(max-width: 960px)').matches; }
  function maybeScrollStage() {
    if (isMobile()) el.stageCanvas.scrollIntoView({ behavior: reduceMq.matches ? 'auto' : 'smooth', block: 'center' });
  }

  function getLibrary() {
    return COUPLETS.find((c) => c.id === state.libraryId) || COUPLETS.find((c) => c.id === DEFAULT_LIB_ID);
  }
  function currentCouplet() {
    return state.isCustom ? clone(state.custom) : clone(getLibrary());
  }
  function favKey(c) { return `${c.up}|${c.down}|${c.cross}`; }

  /* ---------------- 持久化 ---------------- */
  function persist() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        favs: state.favs,
        settings: {
          font: state.font, paper: state.paper, ink: state.ink,
          fuOn: state.fuOn, fuChar: state.fuChar, fuInvert: state.fuInvert,
          signOn: state.signOn, mode: state.mode,
        },
      }));
    } catch (e) { /* file:// 或隐私模式下忽略 */ }
  }

  function validCouplet(f) {
    return f && typeof f.up === 'string' && typeof f.down === 'string' && typeof f.cross === 'string'
      && charLen(f.up) >= 5 && charLen(f.up) <= 11
      && charLen(f.down) >= 5 && charLen(f.down) <= 11
      && charLen(f.cross) === 4;
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && Array.isArray(data.favs)) {
        state.favs = data.favs.filter(validCouplet).slice(0, 30).map((f) => ({ up: norm(f.up), down: norm(f.down), cross: norm(f.cross) }));
      }
      const s = (data && data.settings) || {};
      if (FONTS.some((f) => f.key === s.font)) state.font = s.font;
      if (PAPERS.some((p) => p.key === s.paper)) state.paper = s.paper;
      if (INKS.some((i) => i.key === s.ink)) state.ink = s.ink;
      if (typeof s.fuOn === 'boolean') state.fuOn = s.fuOn;
      if (FU_CHARS.includes(s.fuChar)) state.fuChar = s.fuChar;
      if (typeof s.fuInvert === 'boolean') state.fuInvert = s.fuInvert;
      if (typeof s.signOn === 'boolean') state.signOn = s.signOn;
      if (s.mode === 'door' || s.mode === 'plain') state.mode = s.mode;
    } catch (e) { /* ignore */ }
  }

  /* ---------------- 渲染 ---------------- */
  function renderThemeTabs() {
    el.themeTabs.innerHTML = THEMES.map((t) =>
      `<button type="button" role="tab" class="theme-tab${state.theme === t.key ? ' is-active' : ''}" aria-selected="${state.theme === t.key}" data-theme="${t.key}">${t.label}</button>`
    ).join('');
  }

  function renderCoupletList() {
    const list = state.theme === 'all' ? COUPLETS : COUPLETS.filter((c) => c.theme === state.theme);
    const themeLabel = (THEMES.find((t) => t.key === state.theme) || THEMES[0]).label;
    el.listCount.textContent = state.theme === 'all' ? `共 ${list.length} 副` : `「${themeLabel}」共 ${list.length} 副`;
    if (!list.length) {
      el.coupletList.innerHTML = '<div class="list-empty">这个主题暂时没有春联，换一个主题看看。</div>';
      return;
    }
    el.coupletList.innerHTML = list.map((c) => {
      const sel = !state.isCustom && c.id === state.libraryId;
      return `<button type="button" class="couplet-item${sel ? ' is-selected' : ''}" role="option" aria-selected="${sel}" data-id="${c.id}">
        <span class="ci-line"><span>上</span>${esc(c.up)}</span>
        <span class="ci-line"><span>下</span>${esc(c.down)}</span>
        <span class="ci-cross">横批 · ${esc(c.cross)}</span>
        <span class="ci-check" aria-hidden="true"><svg viewBox="0 0 24 24" width="11" height="11"><path d="M5 12.5l4.4 4.4L19 7.6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      </button>`;
    }).join('');
  }

  function renderOptions() {
    el.fontGroup.innerHTML = FONTS.map((f) =>
      `<button type="button" class="opt-swatch${state.font === f.key ? ' is-active' : ''}" role="radio" aria-checked="${state.font === f.key}" data-font="${f.key}"><span class="glyph-chip ${f.cls}">${f.sample}</span><span>${f.label}</span></button>`
    ).join('');
    el.paperGroup.innerHTML = PAPERS.map((p) =>
      `<button type="button" class="opt-swatch${state.paper === p.key ? ' is-active' : ''}" role="radio" aria-checked="${state.paper === p.key}" data-paper="${p.key}"><span class="paper-chip ${p.cls}"></span><span>${p.label}</span></button>`
    ).join('');
    el.inkGroup.innerHTML = INKS.map((i) =>
      `<button type="button" class="opt-swatch${state.ink === i.key ? ' is-active' : ''}" role="radio" aria-checked="${state.ink === i.key}" data-ink="${i.key}"><span class="ink-chip ${i.cls}">${i.sample}</span><span>${i.label}</span></button>`
    ).join('');
    el.fuCharGroup.innerHTML = FU_CHARS.map((ch) =>
      `<button type="button" class="mini-pill${state.fuChar === ch ? ' is-active' : ''}" role="radio" aria-checked="${state.fuChar === ch}" data-fu-char="${ch}">${ch}</button>`
    ).join('');
    el.fuCharGroup.classList.toggle('is-disabled', !state.fuOn);
  }

  function renderFavs() {
    el.favCount.textContent = `${state.favs.length} 副`;
    if (!state.favs.length) {
      el.favList.innerHTML = '<div class="fav-empty">还没有收藏的春联，点上方「收藏」把喜欢的留下来。</div>';
      return;
    }
    el.favList.innerHTML = state.favs.map((f, i) =>
      `<div class="fav-item">
        <button type="button" class="fav-restore" data-fav-index="${i}" title="点击恢复这副春联">
          <span class="fi-main">${esc(f.up)} / ${esc(f.down)}</span>
          <span class="fi-sub">横批 · ${esc(f.cross)}</span>
        </button>
        <button type="button" class="fav-del" data-fav-del="${i}" aria-label="移除收藏 ${esc(f.cross)}">×</button>
      </div>`
    ).join('');
  }

  function renderFavBtn() {
    const on = state.favs.some((f) => favKey(f) === favKey(currentCouplet()));
    el.favBtn.classList.toggle('is-fav', on);
    el.favBtn.setAttribute('aria-pressed', String(on));
    el.favLabel.textContent = on ? '已收藏' : '收藏';
  }

  /* ---------------- 应用到预览 ---------------- */
  function updateFontVars(c) {
    const factor = state.font === 'xing' ? 0.96 : state.font === 'kai' ? 0.93 : 1;
    const lu = Math.max([...c.up].length, 1);
    const lb = Math.max([...c.cross].length, 1);
    const cfs = Math.min(42, 336 / lu / 1.12) * factor;
    const bfs = Math.min(30, 180 / lb / 1.12) * factor;
    el.stageCanvas.style.setProperty('--cfs', cfs.toFixed(2) + 'px');
    el.stageCanvas.style.setProperty('--bfs', bfs.toFixed(2) + 'px');
  }

  function applyCurrent() {
    const c = currentCouplet();
    document.querySelectorAll('.js-up').forEach((n) => { n.textContent = c.up; });
    document.querySelectorAll('.js-down').forEach((n) => { n.textContent = c.down; });
    document.querySelectorAll('.js-cross').forEach((n) => { n.textContent = c.cross; });
    document.querySelectorAll('.js-fu').forEach((n) => { n.textContent = state.fuChar; });

    const b = el.body.dataset;
    b.font = state.font;
    b.paper = state.paper;
    b.ink = state.ink;
    b.fu = state.fuOn ? 'on' : 'off';
    b.fuInvert = state.fuInvert ? 'yes' : 'no';
    b.sign = state.signOn ? 'on' : 'off';
    b.mode = state.mode;

    // 预览模式
    el.artDoor.classList.toggle('is-hidden', state.mode !== 'door');
    el.artPlain.classList.toggle('is-hidden', state.mode !== 'plain');
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      const on = btn.dataset.mode === state.mode;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });

    // 开关
    el.fuToggle.checked = state.fuOn;
    el.fuInvert.checked = state.fuInvert;
    el.fuInvert.disabled = !state.fuOn;
    el.signToggle.checked = state.signOn;

    updateFontVars(c);
    updateMeta(c);
    renderFavBtn();
  }

  function updateMeta(c) {
    const len = charLen(c.up);
    const word = CN_LEN[len] ? `${CN_LEN[len]}言` : `${len} 字联`;
    const fontLabel = (FONTS.find((f) => f.key === state.font) || FONTS[1]).label;
    const paperLabel = (PAPERS.find((p) => p.key === state.paper) || PAPERS[0]).label;
    el.stageMeta.textContent = `${word} · ${fontLabel} · ${paperLabel}`;
    el.customState.innerHTML = state.isCustom ? '当前：<strong>自定义</strong>' : '当前：<strong>名联库</strong>';
  }

  /* ---------------- 表单同步与校验 ---------------- */
  function setCount(node, len, ok, range) {
    node.textContent = `${len} / ${range} 字`;
    node.classList.toggle('is-ok', len > 0 && ok);
    node.classList.toggle('is-bad', len > 0 && !ok);
  }

  function updateCounts() {
    const lu = charLen(el.inUp.value);
    const ld = charLen(el.inDown.value);
    const lc = charLen(el.inCross.value);
    setCount(el.countUp, lu, lu >= 5 && lu <= 11, '5–11');
    setCount(el.countDown, ld, ld >= 5 && ld <= 11, '5–11');
    setCount(el.countCross, lc, lc === 4, '4');
  }

  function clearFieldError(field, errNode) {
    field.classList.remove('is-invalid');
    errNode.textContent = '';
  }

  function clearAllErrors() {
    clearFieldError(el.fieldUp, el.errUp);
    clearFieldError(el.fieldDown, el.errDown);
    clearFieldError(el.fieldCross, el.errCross);
  }

  function syncInputs(c) {
    el.inUp.value = c.up;
    el.inDown.value = c.down;
    el.inCross.value = c.cross;
    updateCounts();
  }

  function setFieldError(field, errNode, msg) {
    field.classList.add('is-invalid');
    errNode.textContent = msg;
  }

  /* ---------------- 交互：挑联 ---------------- */
  function pickLibrary(id, opts = {}) {
    const c = COUPLETS.find((x) => x.id === id);
    if (!c) return;
    state.libraryId = c.id;
    state.isCustom = false;
    state.custom = clone(c);
    clearAllErrors();
    syncInputs(state.custom);
    applyCurrent();
    renderCoupletList();
    if (opts.toast) showToast(opts.toast);
  }

  function shuffleCouplet() {
    const pool = state.theme === 'all' ? COUPLETS : COUPLETS.filter((c) => c.theme === state.theme);
    let candidates = pool.length > 1 ? pool : COUPLETS;
    const others = candidates.filter((c) => c.id !== state.libraryId);
    if (others.length) candidates = others;
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    pickLibrary(next.id, { toast: `换上一副「${next.cross}」` });
    const selected = el.coupletList.querySelector('.is-selected');
    if (selected) selected.scrollIntoView({ block: 'nearest' });
    if (!reduceMq.matches) {
      el.stageCanvas.classList.remove('shuffle');
      void el.stageCanvas.offsetWidth;
      el.stageCanvas.classList.add('shuffle');
      setTimeout(() => el.stageCanvas.classList.remove('shuffle'), 560);
    }
  }

  /* ---------------- 交互：自定义 ---------------- */
  function applyCustom() {
    const up = norm(el.inUp.value);
    const down = norm(el.inDown.value);
    const cross = norm(el.inCross.value);
    const lu = [...up].length, ld = [...down].length, lc = [...cross].length;
    let ok = true;
    clearAllErrors();
    if (lu === 0) { setFieldError(el.fieldUp, el.errUp, '请填写上联（5–11 个字）'); ok = false; }
    else if (lu < 5 || lu > 11) { setFieldError(el.fieldUp, el.errUp, `上联需为 5–11 个字，当前 ${lu} 字`); ok = false; }
    if (ld === 0) { setFieldError(el.fieldDown, el.errDown, '请填写下联（5–11 个字）'); ok = false; }
    else if (ld < 5 || ld > 11) { setFieldError(el.fieldDown, el.errDown, `下联需为 5–11 个字，当前 ${ld} 字`); ok = false; }
    if (lc === 0) { setFieldError(el.fieldCross, el.errCross, '请填写横批（4 个字）'); ok = false; }
    else if (lc !== 4) { setFieldError(el.fieldCross, el.errCross, `横批需为 4 个字，当前 ${lc} 字`); ok = false; }

    if (!ok) {
      el.customGrid.classList.remove('shake');
      void el.customGrid.offsetWidth;
      el.customGrid.classList.add('shake');
      setTimeout(() => el.customGrid.classList.remove('shake'), 420);
      showToast('请先修正标红的字数提示');
      return;
    }

    state.custom = { up, down, cross };
    state.isCustom = true;
    el.inUp.value = up; el.inDown.value = down; el.inCross.value = cross;
    updateCounts();
    applyCurrent();
    renderCoupletList();
    showToast('已应用到预览');
    maybeScrollStage();
  }

  function resetCustom() {
    const lib = getLibrary();
    state.isCustom = false;
    state.custom = clone(lib);
    clearAllErrors();
    syncInputs(state.custom);
    applyCurrent();
    renderCoupletList();
    showToast('已恢复所选春联原文');
  }

  /* ---------------- 交互：样式 ---------------- */
  function setStyle(key, value) {
    if (state[key] === value) return;
    state[key] = value;
    renderOptions();
    applyCurrent();
    persist();
  }

  /* ---------------- 交互：收藏 ---------------- */
  function toggleFav() {
    const c = currentCouplet();
    const k = favKey(c);
    const idx = state.favs.findIndex((f) => favKey(f) === k);
    if (idx >= 0) {
      state.favs.splice(idx, 1);
      showToast('已取消收藏');
    } else {
      state.favs.unshift(clone(c));
      if (state.favs.length > 30) state.favs.length = 30;
      showToast('已收藏这副春联');
    }
    persist();
    renderFavs();
    renderFavBtn();
  }

  function restoreFav(index) {
    const f = state.favs[index];
    if (!f) return;
    const match = COUPLETS.find((c) => c.up === f.up && c.down === f.down && c.cross === f.cross);
    if (match) {
      state.libraryId = match.id;
      state.isCustom = false;
    } else {
      state.isCustom = true;
    }
    state.custom = clone(f);
    clearAllErrors();
    syncInputs(state.custom);
    applyCurrent();
    renderCoupletList();
    showToast('已恢复收藏的春联');
    maybeScrollStage();
  }

  function removeFav(index) {
    if (index < 0 || index >= state.favs.length) return;
    state.favs.splice(index, 1);
    persist();
    renderFavs();
    renderFavBtn();
    showToast('已移除收藏');
  }

  /* ---------------- 复制 ---------------- */
  async function copyCurrent() {
    const c = currentCouplet();
    const text = `上联：${c.up}\n下联：${c.down}\n横批：${c.cross}`;
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        ok = true;
      }
    } catch (e) { ok = false; }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.top = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        ok = document.execCommand('copy');
        ta.remove();
      } catch (e) { ok = false; }
    }
    showToast(ok ? '已复制春联文本' : '复制失败，请手动选中文案复制');
  }

  /* ---------------- 导出 PNG（Canvas 2D 手绘） ---------------- */
  const FONT_STACKS = {
    kai: '"Noto Serif SC", "Songti SC", "STSong", serif',
    xing: '"Ma Shan Zheng", "KaiTi", "STKaiti", cursive',
    li: '"ZCOOL XiaoWei", "Noto Serif SC", "Songti SC", serif',
  };
  const FONT_WEIGHTS = { kai: 900, xing: 400, li: 400 };
  const PAPER_COLORS = { gold: '#c0261f', deep: '#8f161b', red: '#b81f24' };
  const INK_COLORS = { gold: '#f6d98b', ink: '#201512' };

  function canvasFont(key, sizePx) {
    return `${FONT_WEIGHTS[key]} ${sizePx}px ${FONT_STACKS[key]}`;
  }
  function seeded(seed) {
    let s = seed >>> 0;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function sanitizeName(s) {
    return String(s).replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 20) || '作品';
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const sample = '福春羊天增岁月人增寿四季长安丁未年新春';
    const jobs = [
      document.fonts.load('400 40px "Ma Shan Zheng"', sample),
      document.fonts.load('900 40px "Noto Serif SC"', sample),
      document.fonts.load('400 40px "ZCOOL XiaoWei"', sample),
      document.fonts.load('500 24px "Noto Sans SC"', '丁未羊年新春大吉春联工坊'),
    ].map((p) => p.catch(() => []));
    try {
      await Promise.race([
        Promise.all(jobs).then(() => document.fonts.ready),
        new Promise((r) => setTimeout(r, 2600)),
      ]);
    } catch (e) { /* 字体加载失败时由系统字体兜底 */ }
  }

  function drawRedPaper(ctx, x, y, w, h, style, rnd) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = PAPER_COLORS[style] || PAPER_COLORS.gold;
    ctx.fillRect(x, y, w, h);
    if (style === 'gold') {
      const count = Math.round((w * h) / 300);
      for (let i = 0; i < count; i++) {
        ctx.fillStyle = `rgba(246, 217, 139, ${0.22 + rnd() * 0.58})`;
        ctx.beginPath();
        ctx.arc(x + rnd() * w, y + rnd() * h, 0.9 + rnd() * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      const sheen = ctx.createLinearGradient(x, y, x + w, y + h);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
      sheen.addColorStop(0.42, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(x, y, w, h);
    } else if (style === 'deep') {
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(246, 217, 139, 0.12)';
      for (let d = -h; d < w + h; d += 24) {
        ctx.beginPath(); ctx.moveTo(x + d, y); ctx.lineTo(x + d - h, y + h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + d, y); ctx.lineTo(x + d + h, y + h); ctx.stroke();
      }
      const sheen = ctx.createLinearGradient(x, y, x + w, y + h);
      sheen.addColorStop(0, 'rgba(255, 200, 160, 0.1)');
      sheen.addColorStop(0.5, 'rgba(255, 200, 160, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(x, y, w, h);
    } else {
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
      g.addColorStop(0.34, 'rgba(255, 255, 255, 0)');
      g.addColorStop(1, 'rgba(50, 0, 0, 0.2)');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      const glow = ctx.createRadialGradient(x + w * 0.3, y + h * 0.18, 4, x + w * 0.3, y + h * 0.18, Math.max(w, h) * 0.6);
      glow.addColorStop(0, 'rgba(246, 217, 139, 0.16)');
      glow.addColorStop(1, 'rgba(246, 217, 139, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(246, 217, 139, 0.72)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
    ctx.strokeStyle = 'rgba(80, 10, 8, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5);
    ctx.restore();
  }

  function drawVerticalText(ctx, text, cx, top, bottom, color, fontKey, maxSize) {
    const chars = [...text];
    const n = Math.max(chars.length, 1);
    const usable = bottom - top;
    const factor = fontKey === 'xing' ? 0.96 : fontKey === 'kai' ? 0.92 : 1;
    const size = Math.min(maxSize, (usable / n) * 0.84) * factor;
    const step = usable / n;
    ctx.save();
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = canvasFont(fontKey, size);
    chars.forEach((ch, i) => ctx.fillText(ch, cx, top + step * (i + 0.5)));
    ctx.restore();
  }

  function drawHorizontalText(ctx, text, x, y, w, h, color, fontKey, maxSize) {
    const chars = [...text];
    const n = Math.max(chars.length, 1);
    const factor = fontKey === 'xing' ? 0.96 : fontKey === 'kai' ? 0.92 : 1;
    const size = Math.min(maxSize, (w / n) * 0.84) * factor;
    const step = w / n;
    ctx.save();
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = canvasFont(fontKey, size);
    chars.forEach((ch, i) => ctx.fillText(ch, x + step * (i + 0.5), y + h / 2 + size * 0.03));
    ctx.restore();
  }

  function drawSpaced(ctx, text, cx, y, spacing) {
    const chars = [...text];
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
    let x = cx - total / 2;
    ctx.textAlign = 'left';
    chars.forEach((ch, i) => {
      ctx.fillText(ch, x, y);
      x += widths[i] + spacing;
    });
    ctx.textAlign = 'center';
  }

  function drawCornerOrnaments(ctx) {
    const corners = [
      [74, 74, 1, 1], [1126, 74, -1, 1],
      [74, 1526, 1, -1], [1126, 1526, -1, -1],
    ];
    ctx.save();
    ctx.strokeStyle = 'rgba(201, 150, 58, 0.9)';
    ctx.lineWidth = 3;
    for (const [x, y, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(x + 38 * sx, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + 38 * sy);
      ctx.stroke();
      ctx.fillStyle = 'rgba(201, 150, 58, 0.85)';
      ctx.beginPath();
      ctx.arc(x + 14 * sx, y + 14 * sy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBlossom(ctx, x, y, r) {
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
      ctx.fillStyle = 'rgba(226, 102, 90, 0.92)';
      ctx.beginPath();
      ctx.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.52, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#e3b34a';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlum(ctx) {
    ctx.save();
    ctx.strokeStyle = '#5a3323';
    ctx.lineCap = 'round';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(72, 258);
    ctx.bezierCurveTo(112, 226, 132, 164, 212, 98);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(114, 214); ctx.bezierCurveTo(122, 186, 118, 174, 106, 152); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(154, 160); ctx.bezierCurveTo(174, 154, 192, 154, 210, 162); ctx.stroke();
    const blossoms = [[124, 208, 17], [106, 150, 14], [170, 138, 19], [210, 98, 15], [208, 162, 13], [146, 118, 11]];
    for (const [bx, by, r] of blossoms) drawBlossom(ctx, bx, by, r);
    ctx.restore();
  }

  function drawArtwork(ctx, c, s) {
    const W = 1200, H = 1600;
    const rnd = seeded(20270205);

    // 宣纸底
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#fbf3e2');
    bg.addColorStop(0.55, '#f6ecd9');
    bg.addColorStop(1, '#efdfc4');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 1500; i++) {
      ctx.fillStyle = `rgba(122, 101, 85, ${0.03 + rnd() * 0.045})`;
      ctx.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2.6, 1 + rnd() * 1.6);
    }

    // 红色双线边框 + 四角回纹 + 左上梅枝
    ctx.strokeStyle = '#8f161b';
    ctx.lineWidth = 6;
    ctx.strokeRect(38, 38, W - 76, H - 76);
    ctx.strokeStyle = '#c9963a';
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 54, W - 108, H - 108);
    drawCornerOrnaments(ctx);
    drawPlum(ctx);

    // 顶部小字
    ctx.save();
    ctx.fillStyle = 'rgba(143, 22, 27, 0.78)';
    ctx.font = '500 28px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawSpaced(ctx, '丁未羊年 · 新春大吉', 600, 118, 12);
    ctx.restore();

    const paper = s.paper;
    const inkColor = INK_COLORS[s.ink] || INK_COLORS.gold;

    // 横批
    const bx = 360, by = 168, bw = 480, bh = 136;
    drawRedPaper(ctx, bx, by, bw, bh, paper, rnd);
    drawHorizontalText(ctx, c.cross, bx + 36, by, bw - 72, bh, inkColor, s.font, 100);

    // 上下联：上联在右，下联在左
    const scrollTop = 376, scrollH = 1040, scrollW = 204;
    const leftX = 198, rightX = 798;
    drawRedPaper(ctx, rightX, scrollTop, scrollW, scrollH, paper, rnd);
    drawVerticalText(ctx, c.up, rightX + scrollW / 2, scrollTop + 84, scrollTop + scrollH - 84, inkColor, s.font, 154);
    drawRedPaper(ctx, leftX, scrollTop, scrollW, scrollH, paper, rnd);
    drawVerticalText(ctx, c.down, leftX + scrollW / 2, scrollTop + 84, scrollTop + scrollH - 84, inkColor, s.font, 154);

    // 福字菱形
    if (s.fuOn) {
      const fx = 600, fy = 860, half = 100;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(Math.PI / 4);
      drawRedPaper(ctx, -half, -half, half * 2, half * 2, paper, rnd);
      ctx.restore();
      ctx.save();
      ctx.translate(fx, fy);
      if (s.fuInvert) ctx.rotate(Math.PI);
      ctx.fillStyle = inkColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const fFactor = s.font === 'xing' ? 0.96 : s.font === 'kai' ? 0.9 : 1;
      ctx.font = canvasFont(s.font, 132 * fFactor);
      ctx.fillText(s.fuChar, 0, 6);
      ctx.restore();
    }

    // 落款 + 印章
    if (s.signOn) {
      drawVerticalText(ctx, '丁未年新春', 1064, 900, 1290, '#3d2b24', 'kai', 50);
      ctx.save();
      ctx.translate(1033, 1322);
      ctx.fillStyle = '#c0261f';
      roundRect(ctx, 0, 0, 62, 62, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(246, 217, 139, 0.78)';
      ctx.lineWidth = 2.4;
      roundRect(ctx, 5, 5, 52, 52, 4);
      ctx.stroke();
      ctx.fillStyle = '#f6d98b';
      ctx.font = '400 40px "Ma Shan Zheng", "KaiTi", cursive';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('春', 31, 35);
      ctx.restore();
    }

    // 底部署名
    ctx.save();
    ctx.fillStyle = 'rgba(143, 22, 27, 0.55)';
    ctx.font = '500 24px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawSpaced(ctx, '春 联 工 坊 · 2 0 2 7', 600, 1526, 4);
    ctx.restore();
  }

  let exporting = false;
  async function exportPng() {
    if (exporting) return;
    exporting = true;
    el.exportBtn.disabled = true;
    el.exportLabel.textContent = '正在绘制…';
    try {
      const c = currentCouplet();
      await ensureFonts();
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 1600;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 不可用');
      drawArtwork(ctx, c, {
        font: state.font, paper: state.paper, ink: state.ink,
        fuOn: state.fuOn, fuChar: state.fuChar, fuInvert: state.fuInvert, signOn: state.signOn,
      });
      const blob = await new Promise((resolve, reject) => {
        try {
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob 返回空'))), 'image/png');
        } catch (err) { reject(err); }
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `春联-${sanitizeName(c.cross || '作品')}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      showToast(`已导出：春联-${sanitizeName(c.cross || '作品')}.png`);
    } catch (err) {
      console.warn('[chunlian-studio] 导出失败', err);
      showToast('导出失败，请再试一次');
    } finally {
      exporting = false;
      el.exportBtn.disabled = false;
      el.exportLabel.textContent = '导出 PNG';
    }
  }

  /* ---------------- 倒计时 ---------------- */
  function updateCountdown() {
    const now = new Date();
    const diff = FESTIVAL_EVE - now;
    if (diff <= 0) {
      el.todayText.innerHTML = '2027 丁未羊年 · <strong>新春大吉</strong>，万事顺遂';
      return;
    }
    const days = Math.ceil(diff / 86400000);
    el.todayText.innerHTML = `2027 丁未羊年 · 除夕 2 月 5 日 · 距除夕还有 <strong>${days}</strong> 天`;
  }

  /* ---------------- 舞台缩放 ---------------- */
  function refreshStageScale() {
    const w = el.stageCanvas.clientWidth;
    if (!w) return;
    el.stageCanvas.style.setProperty('--stage-scale', (w / 520).toFixed(4));
  }

  /* ---------------- 事件绑定 ---------------- */
  function bindEvents() {
    // 主题切换
    el.themeTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme]');
      if (!btn) return;
      state.theme = btn.dataset.theme;
      renderThemeTabs();
      renderCoupletList();
    });

    // 选择名联
    el.coupletList.addEventListener('click', (e) => {
      const item = e.target.closest('.couplet-item');
      if (!item) return;
      pickLibrary(Number(item.dataset.id));
    });

    el.shuffleBtn.addEventListener('click', shuffleCouplet);

    // 自定义输入计数 / 清除错误
    const bindInput = (input, field, errNode) => {
      input.addEventListener('input', () => {
        updateCounts();
        clearFieldError(field, errNode);
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); applyCustom(); }
      });
    };
    bindInput(el.inUp, el.fieldUp, el.errUp);
    bindInput(el.inDown, el.fieldDown, el.errDown);
    bindInput(el.inCross, el.fieldCross, el.errCross);
    el.applyCustomBtn.addEventListener('click', applyCustom);
    el.resetCustomBtn.addEventListener('click', resetCustom);

    // 书体 / 纸样 / 字色
    el.fontGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-font]');
      if (btn) setStyle('font', btn.dataset.font);
    });
    el.paperGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-paper]');
      if (btn) setStyle('paper', btn.dataset.paper);
    });
    el.inkGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ink]');
      if (btn) setStyle('ink', btn.dataset.ink);
    });
    el.fuCharGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fu-char]');
      if (btn) setStyle('fuChar', btn.dataset.fuChar);
    });

    // 开关
    el.fuToggle.addEventListener('change', () => {
      state.fuOn = el.fuToggle.checked;
      renderOptions();
      applyCurrent();
      persist();
    });
    el.fuInvert.addEventListener('change', () => {
      state.fuInvert = el.fuInvert.checked;
      applyCurrent();
      persist();
    });
    el.signToggle.addEventListener('change', () => {
      state.signOn = el.signToggle.checked;
      applyCurrent();
      persist();
    });

    // 预览背景模式
    document.querySelectorAll('.mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.mode = btn.dataset.mode;
        applyCurrent();
        persist();
      });
    });

    // 导出 / 复制 / 收藏
    el.exportBtn.addEventListener('click', exportPng);
    el.copyBtn.addEventListener('click', copyCurrent);
    el.favBtn.addEventListener('click', toggleFav);
    el.favList.addEventListener('click', (e) => {
      const del = e.target.closest('[data-fav-del]');
      if (del) {
        removeFav(Number(del.dataset.favDel));
        return;
      }
      const restore = e.target.closest('[data-fav-index]');
      if (restore) restoreFav(Number(restore.dataset.favIndex));
    });

    window.addEventListener('resize', refreshStageScale);
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(refreshStageScale).observe(el.stageCanvas);
    }
    // 字体到位后重算竖排字号（避免字体回退导致溢出纸张）
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { updateFontVars(currentCouplet()); refreshStageScale(); }).catch(() => {});
    }
  }

  /* ---------------- 初始化 ---------------- */
  function init() {
    loadStore();
    const lib = getLibrary();
    state.custom = clone(lib);
    renderThemeTabs();
    renderOptions();
    renderCoupletList();
    renderFavs();
    syncInputs(state.custom);
    updateCounts();
    applyCurrent();
    refreshStageScale();
    updateCountdown();
    setInterval(updateCountdown, 30000);
    bindEvents();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
