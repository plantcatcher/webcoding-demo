/* 嘎嘣盒子 · 零食盲盒订阅店 */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const setText = (sel, text) => { const el = typeof sel === 'string' ? $(sel) : sel; if (el) el.textContent = text; };

  const STORAGE_KEY = 'kaboom-box:v1';
  const SHIP_THRESHOLD = 59;
  const SHIP_FEE = 8;
  const MONTHLY_RATE = 0.2;
  const INK = '#221f1a';

  /* ---------------- 数据 ---------------- */
  const CATS = ['全部', '薯片膨化', '坚果炒货', '糖果巧克力', '肉干海味', '饼干糕点', '饮品冲调'];

  const SPECS = {
    mini: { name: '迷你盒', cap: 6, ref: 59, unit: '约 ¥9.8/格' },
    standard: { name: '标准盒', cap: 10, ref: 89, unit: '约 ¥8.9/格' },
    deluxe: { name: '豪华盒', cap: 14, ref: 129, unit: '约 ¥9.2/格' },
  };
  const SPEC_ORDER = ['mini', 'standard', 'deluxe'];

  const SNACKS = [
    { id: 'p1', name: '火山辣薯片', cat: '薯片膨化', flag: '🇨🇳', country: '中国', tags: ['重辣', '超脆', '大波浪'], price: 9, spice: 88, sweet: 12, weird: 38, shape: 'bag', c1: '#ff5a36', c2: '#ffc83d', emoji: '🌶️', tint: '#ffe1d8' },
    { id: 'p2', name: '炭烤海苔脆', cat: '薯片膨化', flag: '🇯🇵', country: '日本', tags: ['炭香', '低卡', '咸鲜'], price: 10, spice: 14, sweet: 16, weird: 44, shape: 'bag', c1: '#2f6b52', c2: '#d7f0c2', emoji: '🌿', tint: '#e2f1e6' },
    { id: 'p3', name: '蜂蜜黄油薯片', cat: '薯片膨化', flag: '🇰🇷', country: '韩国', tags: ['甜咸', '奶香', '薄切'], price: 11, spice: 0, sweet: 68, weird: 20, shape: 'bag', c1: '#ffc83d', c2: '#fff3cf', emoji: '🍯', tint: '#fff1cf' },
    { id: 'p4', name: '芝士爆浆脆角', cat: '薯片膨化', flag: '🇺🇸', country: '美国', tags: ['浓芝士', '爆浆', '咔嚓脆'], price: 12, spice: 8, sweet: 42, weird: 42, shape: 'box', c1: '#ff9f1c', c2: '#ffe08a', emoji: '🧀', tint: '#ffedd1' },
    { id: 'p5', name: '焦糖海盐腰果', cat: '坚果炒货', flag: '🇻🇳', country: '越南', tags: ['焦糖脆壳', '海盐粒', '烘烤'], price: 14, spice: 0, sweet: 58, weird: 26, shape: 'can', c1: '#c97b3c', c2: '#f6d7a8', emoji: '🥜', tint: '#fbe9d3' },
    { id: 'p6', name: '芥末青豆', cat: '坚果炒货', flag: '🇯🇵', country: '日本', tags: ['冲鼻芥末', '植物蛋白', '停不下来'], price: 8, spice: 62, sweet: 6, weird: 54, shape: 'bag', c1: '#7cc242', c2: '#e9ffcc', emoji: '🌱', tint: '#eaf6d9' },
    { id: 'p7', name: '碳烤巴旦木', cat: '坚果炒货', flag: '🇺🇸', country: '美国', tags: ['果木炭烤', '原味', '高蛋白'], price: 13, spice: 18, sweet: 12, weird: 22, shape: 'can', c1: '#8c5a3c', c2: '#e8c39e', emoji: '🥜', tint: '#f1e2d3' },
    { id: 'p8', name: '跳跳糖牛奶巧克力', cat: '糖果巧克力', flag: '🇨🇳', country: '中国', tags: ['嘴里放烟花', '牛奶巧', '回忆杀'], price: 7, spice: 0, sweet: 96, weird: 78, shape: 'box', c1: '#ff8fb1', c2: '#fff0f5', emoji: '🍫', tint: '#ffe1ea' },
    { id: 'p9', name: '酸砂彩虹软糖', cat: '糖果巧克力', flag: '🇩🇪', country: '德国', tags: ['酸到眯眼', '水果味', 'Q 弹'], price: 8, spice: 0, sweet: 90, weird: 62, shape: 'bag', c1: '#8b5cf6', c2: '#ffc83d', emoji: '🌈', tint: '#ece4ff' },
    { id: 'p10', name: '70% 黑巧方块', cat: '糖果巧克力', flag: '🇧🇪', country: '比利时', tags: ['微苦回甘', '单一产区', '0 蔗糖添加'], price: 12, spice: 0, sweet: 32, weird: 36, shape: 'box', c1: '#4a3428', c2: '#c98a5b', emoji: '🍫', tint: '#eadfd8' },
    { id: 'p11', name: '麻辣牛肉干', cat: '肉干海味', flag: '🇨🇳', country: '四川', tags: ['真牛肉', '麻辣', '越嚼越香'], price: 15, spice: 92, sweet: 22, weird: 30, shape: 'bag', c1: '#d62828', c2: '#ffd166', emoji: '🥩', tint: '#ffe0dc' },
    { id: 'p12', name: '炭烤鱿鱼丝', cat: '肉干海味', flag: '🇰🇷', country: '韩国', tags: ['炭烤香', '有嚼劲', '高蛋白'], price: 14, spice: 24, sweet: 36, weird: 46, shape: 'jar', c1: '#4f7cff', c2: '#cfe0ff', emoji: '🦑', tint: '#dfe8ff' },
    { id: 'p13', name: '海盐蛋黄鱼皮', cat: '肉干海味', flag: '🇸🇬', country: '新加坡', tags: ['咸蛋黄', '酥脆', '猎奇上头'], price: 16, spice: 12, sweet: 26, weird: 68, shape: 'bag', c1: '#4cbfa6', c2: '#fff1c1', emoji: '🐟', tint: '#dcf5ee' },
    { id: 'p14', name: '咸蛋黄饼干', cat: '饼干糕点', flag: '🇨🇳', country: '中国', tags: ['沙沙蛋黄', '酥到掉渣', '下午茶'], price: 9, spice: 0, sweet: 46, weird: 24, shape: 'box', c1: '#f4b942', c2: '#fff2c9', emoji: '🍪', tint: '#fff0d2' },
    { id: 'p15', name: '抹茶雪崩曲奇', cat: '饼干糕点', flag: '🇯🇵', country: '日本', tags: ['宇治抹茶', '爆浆白巧', '微苦'], price: 11, spice: 0, sweet: 72, weird: 30, shape: 'can', c1: '#6aa84f', c2: '#e6f4d9', emoji: '🍪', tint: '#e6f2da' },
    { id: 'p16', name: '冷萃冻干咖啡粒', cat: '饮品冲调', flag: '🇨🇴', country: '哥伦比亚', tags: ['3 秒速溶', '冷萃风味', '0 糖'], price: 10, spice: 0, sweet: 14, weird: 56, shape: 'jar', c1: '#6b4226', c2: '#e9c9a9', emoji: '☕', tint: '#ecdccd' },
    { id: 'p17', name: '白桃气泡冲泡饮', cat: '饮品冲调', flag: '🇯🇵', country: '日本', tags: ['真果汁', '气泡感', '低卡'], price: 9, spice: 0, sweet: 82, weird: 34, shape: 'bottle', c1: '#ff9fb8', c2: '#fff0f5', emoji: '🍑', tint: '#ffe4ec' },
    { id: 'p18', name: '港式奶茶浓缩液', cat: '饮品冲调', flag: '🇭🇰', country: '中国香港', tags: ['茶味浓', '加冰即饮', '丝滑'], price: 10, spice: 0, sweet: 76, weird: 18, shape: 'bottle', c1: '#c98a5b', c2: '#fff1d6', emoji: '🧋', tint: '#f6e5d3' },
  ];
  const SNACK_MAP = {};
  SNACKS.forEach((s, i) => { SNACK_MAP[s.id] = Object.assign({ order: i }, s); });

  const THEMES = {
    night: { name: '深夜加班自救', emoji: '🌙', items: ['p1', 'p11', 'p16', 'p5', 'p14', 'p2', 'p15', 'p18', 'p12', 'p10', 'p6', 'p3', 'p7', 'p8'] },
    sofa: { name: '追剧沙发伴侣', emoji: '🍿', items: ['p3', 'p9', 'p4', 'p10', 'p12', 'p5', 'p8', 'p15', 'p17', 'p14', 'p2', 'p18', 'p7', 'p1'] },
    office: { name: '办公室续命', emoji: '💻', items: ['p16', 'p15', 'p7', 'p18', 'p14', 'p6', 'p5', 'p8', 'p17', 'p3', 'p2', 'p10', 'p9', 'p4'] },
  };

  const POPULAR = [
    { id: 'p1', rank: 1, note: '辣到嘶哈嘶哈，越吃越停不下来，回购榜连续 8 周第一。' },
    { id: 'p11', rank: 2, note: '真牛肉慢烘 6 小时，办公室下午三点的救命稻草。' },
    { id: 'p5', rank: 3, note: '焦糖脆壳裹着海盐粒，甜咸党的嘴替。' },
    { id: 'p9', rank: 4, note: '酸到眯眼的彩虹软糖，开会前的醒脑神器。' },
  ];
  const POP_COLORS = ['#ff5a36', '#4f7cff', '#4cbfa6', '#8b5cf6'];

  const PLANS = {
    monthly: { name: '月度尝鲜', spec: 'standard', mode: 'monthly' },
    quarter: { name: '季度畅吃', spec: 'standard', mode: 'monthly' },
    yearly: { name: '年度铁粉', spec: 'deluxe', mode: 'monthly' },
  };

  /* ---------------- 状态与存储 ---------------- */
  function defaultState() {
    return {
      box: {
        spec: 'standard',
        mode: 'single',
        items: [],
        theme: null,
        profile: { spice: 40, sweet: 55, weird: 35 },
        sort: 'default',
        cat: '全部',
        search: '',
      },
      cart: [],
      plan: null,
    };
  }

  function clampInt(v, min, max, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.round(n)));
  }

  function normalizeBox(raw) {
    const d = defaultState().box;
    if (!raw || typeof raw !== 'object') return d;
    const spec = Object.prototype.hasOwnProperty.call(SPECS, raw.spec) ? raw.spec : d.spec;
    const cap = SPECS[spec].cap;
    const mode = raw.mode === 'monthly' ? 'monthly' : 'single';
    const items = [];
    if (Array.isArray(raw.items)) {
      for (const id of raw.items) {
        if (SNACK_MAP[id] && !items.includes(id) && items.length < cap) items.push(id);
      }
    }
    const p = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
    let theme = typeof raw.theme === 'string' && THEMES[raw.theme] ? raw.theme : null;
    if (theme) {
      const preset = THEMES[theme].items.slice(0, cap);
      if (items.join(',') !== preset.join(',')) theme = null;
    }
    const sort = ['default', 'match', 'price'].indexOf(raw.sort) >= 0 ? raw.sort : 'default';
    const cat = CATS.indexOf(raw.cat) >= 0 ? raw.cat : '全部';
    return {
      spec,
      mode,
      items,
      theme,
      profile: {
        spice: clampInt(p.spice, 0, 100, d.profile.spice),
        sweet: clampInt(p.sweet, 0, 100, d.profile.sweet),
        weird: clampInt(p.weird, 0, 100, d.profile.weird),
      },
      sort,
      cat,
      search: typeof raw.search === 'string' ? raw.search.slice(0, 30) : '',
    };
  }

  function normalizeCart(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    for (const line of raw) {
      if (!line || typeof line !== 'object') continue;
      if (!Object.prototype.hasOwnProperty.call(SPECS, line.spec)) continue;
      const spec = line.spec;
      const cap = SPECS[spec].cap;
      const items = [];
      if (Array.isArray(line.items)) {
        for (const id of line.items) {
          if (SNACK_MAP[id] && !items.includes(id) && items.length < cap) items.push(id);
        }
      }
      if (!items.length) continue;
      const mode = line.mode === 'monthly' ? 'monthly' : 'single';
      const theme = typeof line.theme === 'string' && THEMES[line.theme] ? line.theme : null;
      const title = theme ? '「' + THEMES[theme].name + '」主题盒' : '自选零食盒';
      const specName = SPECS[spec].name + ' ' + cap + ' 格';
      const key = [spec, mode, title, items.slice().sort().join(',')].join('|');
      const qty = clampInt(line.qty, 1, 99, 1);
      const exist = out.find((l) => l.key === key);
      if (exist) exist.qty = Math.min(99, exist.qty + qty);
      else out.push({ key, title, spec, specName, mode, theme, items, unitPrice: calcGoods(items, mode), qty });
    }
    return out;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return defaultState();
      return {
        box: normalizeBox(data.box),
        cart: normalizeCart(data.cart),
        plan: typeof data.plan === 'string' && PLANS[data.plan] ? data.plan : null,
      };
    } catch (err) {
      return defaultState();
    }
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) { /* 忽略隐私模式等写入失败 */ }
  }

  /* ---------------- 计价 ---------------- */
  function calcBox(items, mode) {
    const sum = items.reduce((acc, id) => acc + (SNACK_MAP[id] ? SNACK_MAP[id].price : 0), 0);
    const discount = mode === 'monthly' ? Math.round(sum * MONTHLY_RATE) : 0;
    const goods = sum - discount;
    const hasItems = items.length > 0;
    const freeShip = goods >= SHIP_THRESHOLD;
    const shipping = !hasItems ? 0 : (freeShip ? 0 : SHIP_FEE);
    return { sum, discount, goods, shipping, total: goods + shipping, hasItems, freeShip };
  }
  function calcGoods(items, mode) { return calcBox(items, mode).goods; }

  function calcCart() {
    const subtotal = state.cart.reduce((acc, l) => acc + l.unitPrice * l.qty, 0);
    const count = state.cart.reduce((acc, l) => acc + l.qty, 0);
    const has = state.cart.length > 0;
    const freeShip = subtotal >= SHIP_THRESHOLD;
    const shipping = !has ? 0 : (freeShip ? 0 : SHIP_FEE);
    return { subtotal, shipping, total: subtotal + shipping, count, has, freeShip };
  }

  /* ---------------- 匹配度 ---------------- */
  function matchOf(snack) {
    const p = state.box.profile;
    const diff = Math.abs(snack.spice - p.spice) * 0.3 + Math.abs(snack.sweet - p.sweet) * 0.3 + Math.abs(snack.weird - p.weird) * 0.4;
    return Math.max(42, Math.min(99, Math.round(100 - diff)));
  }
  const spiceWord = (v) => (v <= 15 ? '不辣' : v <= 40 ? '微辣' : v <= 70 ? '中辣' : '重辣');
  const sweetWord = (v) => (v <= 15 ? '拒糖' : v <= 40 ? '微甜' : v <= 70 ? '嗜甜' : '糖分上瘾');
  const weirdWord = (v) => (v <= 25 ? '保守派' : v <= 50 ? '小试牛刀' : v <= 75 ? '好奇宝宝' : '猎奇先锋');

  /* ---------------- 零食包装 SVG ---------------- */
  function artSVG(s) {
    const c1 = s.c1, c2 = s.c2, ink = INK, em = s.emoji;
    let body = '';
    if (s.shape === 'bag') {
      body =
        '<path d="M27 40 L73 40 L77 130 Q50 141 23 130 Z" fill="' + c1 + '" stroke="' + ink + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M27 40 L33 26 H67 L73 40 Z" fill="' + c1 + '" stroke="' + ink + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M33 30 H67" stroke="' + c2 + '" stroke-width="3.5" stroke-dasharray="4 5" stroke-linecap="round"/>' +
        '<path d="M27 40 H73" stroke="' + ink + '" stroke-width="3.5"/>' +
        '<circle cx="50" cy="82" r="21" fill="' + c2 + '" stroke="' + ink + '" stroke-width="3.5"/>' +
        '<text x="50" y="91" text-anchor="middle" font-size="22">' + em + '</text>' +
        '<path d="M33 118 Q50 125 67 118" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>';
    } else if (s.shape === 'can') {
      body =
        '<rect x="27" y="34" width="46" height="100" rx="11" fill="' + c1 + '" stroke="' + ink + '" stroke-width="4"/>' +
        '<ellipse cx="50" cy="34" rx="23" ry="8" fill="' + c2 + '" stroke="' + ink + '" stroke-width="4"/>' +
        '<rect x="27" y="64" width="46" height="40" fill="' + c2 + '" stroke="' + ink + '" stroke-width="3.5"/>' +
        '<text x="50" y="93" text-anchor="middle" font-size="22">' + em + '</text>' +
        '<path d="M36 48 V122 M64 48 V122" stroke="#fff" stroke-width="3" opacity=".32" stroke-linecap="round"/>';
    } else if (s.shape === 'box') {
      body =
        '<path d="M24 46 H76 V132 Q76 138 70 138 H30 Q24 138 24 132 Z" fill="' + c1 + '" stroke="' + ink + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M24 46 L50 28 L76 46 Z" fill="' + c2 + '" stroke="' + ink + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M24 46 H76" stroke="' + ink + '" stroke-width="3.5"/>' +
        '<rect x="33" y="66" width="34" height="40" rx="9" fill="' + c2 + '" stroke="' + ink + '" stroke-width="3.5"/>' +
        '<text x="50" y="94" text-anchor="middle" font-size="21">' + em + '</text>' +
        '<path d="M34 120 H66" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>';
    } else if (s.shape === 'jar') {
      body =
        '<rect x="26" y="44" width="48" height="90" rx="14" fill="' + c1 + '" stroke="' + ink + '" stroke-width="4"/>' +
        '<rect x="21" y="27" width="58" height="21" rx="7" fill="' + c2 + '" stroke="' + ink + '" stroke-width="4"/>' +
        '<rect x="34" y="68" width="32" height="38" rx="10" fill="#fff7e6" stroke="' + ink + '" stroke-width="3.5"/>' +
        '<text x="50" y="95" text-anchor="middle" font-size="21">' + em + '</text>';
    } else {
      body =
        '<rect x="42" y="18" width="16" height="16" rx="4" fill="' + c2 + '" stroke="' + ink + '" stroke-width="4"/>' +
        '<path d="M38 34 H62 L70 54 V122 Q70 132 60 132 H40 Q30 132 30 122 V54 Z" fill="' + c1 + '" stroke="' + ink + '" stroke-width="4" stroke-linejoin="round"/>' +
        '<rect x="37" y="66" width="26" height="36" rx="8" fill="' + c2 + '" stroke="' + ink + '" stroke-width="3.5"/>' +
        '<text x="50" y="92" text-anchor="middle" font-size="19">' + em + '</text>';
    }
    return '<svg viewBox="0 0 100 150" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  /* ---------------- 提示与数字 ---------------- */
  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
  }

  function setMoney(el, value, prefix) {
    if (!el) return;
    const pre = prefix === undefined ? '¥' : prefix;
    const target = Math.round(value);
    if (!el._hasVal) {
      el._hasVal = true;
      el._val = target;
      el.textContent = pre + target;
      return;
    }
    const from = el._val;
    el._val = target;
    if (reduceMotion || from === target) {
      cancelAnimationFrame(el._raf);
      el.textContent = pre + target;
      return;
    }
    cancelAnimationFrame(el._raf);
    const start = performance.now();
    const dur = 500;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      el.textContent = pre + Math.round(from + (target - from) * e);
      if (t < 1) el._raf = requestAnimationFrame(tick);
      else el.textContent = pre + target;
    };
    el._raf = requestAnimationFrame(tick);
  }

  function scrollToId(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------------- 状态初始化 ---------------- */
  const state = loadState();
  let pendingSnackId = null;
  let firstBoxRender = true;
  let prevSlotItems = new Set();

  /* ---------------- 渲染 ---------------- */
  function renderSpecs() {
    $$('#specRow .spec-card').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.spec === state.box.spec ? 'true' : 'false');
    });
    const spec = SPECS[state.box.spec];
    setText('#boxSpecLabel', spec.name + ' ' + spec.cap + ' 格');
  }

  function renderMode() {
    $$('#modeRow .seg-btn').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.mode === state.box.mode ? 'true' : 'false');
    });
    const monthly = calcBox(state.box.items, 'monthly');
    setText('#modeSave', '省 ¥' + monthly.discount);
  }

  function renderProfileValues() {
    const p = state.box.profile;
    setText('#spiceVal', spiceWord(p.spice));
    setText('#sweetVal', sweetWord(p.sweet));
    setText('#weirdVal', weirdWord(p.weird));
  }

  function renderProfile() {
    const p = state.box.profile;
    const rs = $('#spiceRange'); if (rs) rs.value = p.spice;
    const sw = $('#sweetRange'); if (sw) sw.value = p.sweet;
    const wd = $('#weirdRange'); if (wd) wd.value = p.weird;
    renderProfileValues();
  }

  function buildCats() {
    const row = $('#catRow');
    if (!row) return;
    row.innerHTML = CATS.map((cat) =>
      '<button type="button" class="cat-chip" data-cat="' + cat + '" aria-pressed="false">' + cat + '</button>'
    ).join('');
    renderCats();
  }

  function renderCats() {
    $$('#catRow .cat-chip').forEach((chip) => {
      const on = chip.dataset.cat === state.box.cat;
      chip.classList.toggle('active', on);
      chip.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderSortButtons() {
    $$('.sort-row .sort-btn').forEach((btn) => {
      const on = btn.dataset.sort === state.box.sort;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function getVisibleSnacks() {
    const b = state.box;
    const q = b.search.trim().toLowerCase();
    let list = SNACKS.map((s) => SNACK_MAP[s.id]);
    if (b.cat !== '全部') list = list.filter((s) => s.cat === b.cat);
    if (q) {
      list = list.filter((s) =>
        (s.name + ' ' + s.country + ' ' + s.cat + ' ' + s.tags.join(' ')).toLowerCase().indexOf(q) >= 0
      );
    }
    if (b.sort === 'match') {
      list.sort((a, c) => matchOf(SNACK_MAP[c.id]) - matchOf(SNACK_MAP[a.id]) || a.order - c.order);
    } else if (b.sort === 'price') {
      list.sort((a, c) => a.price - c.price || a.order - c.order);
    } else {
      list.sort((a, c) => a.order - c.order);
    }
    return list;
  }

  function renderShelf(focusId) {
    const grid = $('#snackGrid');
    if (!grid) return;
    const b = state.box;
    const list = getVisibleSnacks();
    grid.innerHTML = list.map((s) => {
      const idx = b.items.indexOf(s.id);
      const selected = idx >= 0;
      const m = matchOf(s);
      const tags = s.tags.map((t) => '<span>' + t + '</span>').join('');
      return (
        '<article class="snack-card' + (selected ? ' selected' : '') + '">' +
          '<button type="button" class="snack-hit" data-snack="' + s.id + '" aria-pressed="' + (selected ? 'true' : 'false') +
            '" aria-label="' + (selected ? '取出 ' : '装入 ') + s.name + '，单袋 ¥' + s.price + '，匹配度 ' + m + '%">' +
            '<span class="snack-order">已装入 #' + (idx + 1) + '</span>' +
            '<span class="snack-match' + (m >= 80 ? ' high' : '') + '">匹配 ' + m + '%</span>' +
            '<span class="snack-art" style="background:' + s.tint + '">' + artSVG(s) + '</span>' +
            '<h4 class="snack-name">' + s.name + '</h4>' +
            '<span class="snack-origin"><i aria-hidden="true">' + s.flag + '</i>' + s.country + '</span>' +
            '<span class="snack-tags">' + tags + '</span>' +
            '<span class="snack-foot"><b class="snack-price">¥' + s.price + '</b>' +
              '<span class="add-hint">' + (selected ? '点击取出' : '＋ 装入盒子') + '</span></span>' +
          '</button>' +
        '</article>'
      );
    }).join('');
    const empty = $('#shelfEmpty');
    if (empty) empty.hidden = list.length > 0;
    setText('#shelfCount', list.length + ' / ' + SNACKS.length + ' 款');
    if (focusId) {
      const btn = grid.querySelector('[data-snack="' + focusId + '"]');
      if (btn) btn.focus({ preventScroll: true });
    }
  }

  function renderBox() {
    const b = state.box;
    const spec = SPECS[b.spec];
    const calc = calcBox(b.items, b.mode);
    const cap = spec.cap;

    const slots = $('#boxSlots');
    if (slots) {
      let html = '';
      for (let i = 0; i < cap; i++) {
        const id = b.items[i];
        if (id) {
          const s = SNACK_MAP[id];
          const isNew = !prevSlotItems.has(id);
          const popCls = isNew && !reduceMotion && !firstBoxRender ? ' pop' : '';
          html +=
            '<div class="slot filled' + popCls + '" data-slot="' + i + '">' +
              '<span class="slot-no">' + (i + 1) + '</span>' +
              '<span class="slot-art">' + artSVG(s) + '</span>' +
              '<span class="slot-name">' + s.name + '</span>' +
              '<button type="button" class="slot-x" data-remove="' + id + '" aria-label="取出 ' + s.name + '">×</button>' +
            '</div>';
        } else {
          html += '<div class="slot empty"><span class="slot-plus" aria-hidden="true">＋</span><span>待装入</span></div>';
        }
      }
      slots.innerHTML = html;
    }
    prevSlotItems = new Set(b.items);
    firstBoxRender = false;

    setText('#boxProgress', '已装 ' + b.items.length + ' / ' + cap + ' 格');

    const themeChip = $('#boxThemeChip');
    if (themeChip) {
      if (b.theme && THEMES[b.theme]) {
        themeChip.hidden = false;
        themeChip.textContent = THEMES[b.theme].emoji + ' ' + THEMES[b.theme].name;
      } else {
        themeChip.hidden = true;
        themeChip.textContent = '';
      }
    }

    setMoney($('#feeSum'), calc.sum);

    const discRow = $('#feeDiscountRow');
    const discEl = $('#feeDiscount');
    if (b.mode === 'monthly') {
      if (discRow) discRow.classList.remove('off');
      setMoney(discEl, calc.discount, '-¥');
    } else {
      if (discRow) discRow.classList.add('off');
      if (discEl) {
        cancelAnimationFrame(discEl._raf);
        discEl._hasVal = false;
        discEl._val = 0;
        discEl.textContent = '未开启';
      }
    }

    const shipEl = $('#feeShip');
    if (shipEl) {
      if (!calc.hasItems) shipEl.textContent = '—';
      else if (calc.freeShip) shipEl.textContent = '包邮';
      else shipEl.textContent = '¥' + SHIP_FEE;
    }

    setMoney($('#feeTotal'), calc.total);

    // 包邮进度条
    const pctRaw = calc.hasItems ? Math.round((calc.goods / SHIP_THRESHOLD) * 100) : 0;
    const pct = Math.max(0, Math.min(100, pctRaw));
    const fill = $('#shipFill');
    if (fill) fill.style.width = (calc.hasItems ? Math.max(4, pct) : 0) + '%';
    const shipWrap = $('#shipWrap');
    if (shipWrap) shipWrap.classList.toggle('done', calc.freeShip);
    if (!calc.hasItems) setText('#shipText', '装入满 ¥' + SHIP_THRESHOLD + ' 即享包邮');
    else if (calc.freeShip) setText('#shipText', '已包邮，坐等拆箱！');
    else setText('#shipText', '再装 ¥' + (SHIP_THRESHOLD - calc.goods) + ' 即可包邮');
    setText('#shipPct', calc.freeShip ? '包邮达成' : pct + '%');

    // 加入购物袋按钮
    const addBtn = $('#addToCart');
    if (addBtn) addBtn.disabled = b.items.length === 0;
    if (b.items.length === 0) setText('#boxTip', '先挑至少 1 款零食，再把它加入购物袋');
    else if (b.items.length < cap) setText('#boxTip', '还可以再装 ' + (cap - b.items.length) + ' 格，装满更划算');
    else setText('#boxTip', '装满啦！可以加入购物袋或再调整');
  }

  function renderPopular() {
    const grid = $('#popularGrid');
    if (!grid) return;
    grid.innerHTML = POPULAR.map((p, i) => {
      const s = SNACK_MAP[p.id];
      return (
        '<article class="pop-card tilt-' + (i % 4) + '">' +
          '<span class="pop-rank" style="background:' + POP_COLORS[i % 4] + ';color:#fff">0' + p.rank + '</span>' +
          '<div class="pop-art" style="background:' + s.tint + '">' + artSVG(s) + '</div>' +
          '<h3>' + s.name + '</h3>' +
          '<p class="pop-origin"><span aria-hidden="true">' + s.flag + '</span> ' + s.country + ' · ' + s.cat + '</p>' +
          '<p class="pop-note">' + p.note + '</p>' +
          '<div class="pop-tags">' + s.tags.map((t) => '<span>' + t + '</span>').join('') + '</div>' +
          '<div class="pop-foot">' +
            '<span class="pop-price">¥' + s.price + '<small>/ 袋</small></span>' +
            '<button type="button" class="btn btn-yellow btn-sm add-pop-btn" data-add="' + s.id + '">＋ 装进我的盒子</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function renderPopularState() {
    $$('#popularGrid [data-add]').forEach((btn) => {
      const idx = state.box.items.indexOf(btn.dataset.add);
      if (idx >= 0) {
        btn.textContent = '✓ 已装入 #' + (idx + 1);
        btn.classList.add('in-box');
      } else {
        btn.textContent = '＋ 装进我的盒子';
        btn.classList.remove('in-box');
      }
    });
  }

  function renderPlans() {
    $$('#plansGrid .plan-card').forEach((card) => {
      const btn = card.querySelector('.plan-btn');
      if (!btn) return;
      const on = btn.dataset.plan === state.plan;
      card.classList.toggle('selected', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? '✓ 当前方案' : '选这个方案';
    });
  }

  function renderCart(bump) {
    const calc = calcCart();
    const badge = $('#cartCount');
    if (badge) {
      badge.textContent = String(calc.count);
      if (bump) {
        badge.classList.remove('bump');
        void badge.offsetWidth;
        badge.classList.add('bump');
      }
    }
    setText('#cartHeadCount', calc.count ? calc.count + ' 盒' : '');
    const body = $('#cartBody');
    const foot = $('#drawerFoot');
    if (!body || !foot) return;

    if (!state.cart.length) {
      body.innerHTML =
        '<div class="cart-empty">' +
          '<div class="cart-empty-art" aria-hidden="true">' +
            '<svg viewBox="0 0 120 110" width="112" height="102">' +
              '<path d="M18 44 H102 L94 100 H26 Z" fill="#ffc83d" stroke="#221f1a" stroke-width="4" stroke-linejoin="round"/>' +
              '<path d="M18 44 L8 20 L30 30 Z M102 44 L112 20 L90 30 Z" fill="#ffd766" stroke="#221f1a" stroke-width="4" stroke-linejoin="round"/>' +
              '<circle cx="60" cy="72" r="14" fill="#fff7e6" stroke="#221f1a" stroke-width="3.5"/>' +
              '<path d="M55 72 h10 M60 67 v10" stroke="#221f1a" stroke-width="3.5" stroke-linecap="round"/>' +
            '</svg>' +
          '</div>' +
          '<h4>购物袋还是空的</h4>' +
          '<p>先去装一盒喜欢的零食，快乐马上发货。</p>' +
          '<button type="button" class="btn btn-yellow" id="emptyGoBuild">去装一盒 →</button>' +
        '</div>';
      foot.hidden = true;
      const go = $('#emptyGoBuild');
      if (go) {
        go.addEventListener('click', () => {
          closeCart();
          scrollToId('builder');
        });
      }
      return;
    }

    foot.hidden = false;
    body.innerHTML = state.cart.map((line, i) => {
      const previews = line.items.slice(0, 6).map((id) => '<span class="cv-art">' + artSVG(SNACK_MAP[id]) + '</span>').join('');
      const more = line.items.length > 6 ? '<span class="cv-more">+' + (line.items.length - 6) + '</span>' : '';
      const modeText = line.mode === 'monthly' ? '月订 8 折' : '单次购';
      return (
        '<div class="cart-line" data-line="' + i + '">' +
          '<div class="cart-line-top">' +
            '<div class="cart-line-title"><b>' + line.title + '</b>' +
              '<span class="cart-meta">' + line.specName + ' · ' + modeText + '</span></div>' +
            '<button type="button" class="cart-del" data-del="' + i + '" aria-label="删除 ' + line.title + '">×</button>' +
          '</div>' +
          '<div class="cart-preview">' + previews + more + '</div>' +
          '<div class="cart-line-bottom">' +
            '<div class="qty" role="group" aria-label="数量">' +
              '<button type="button" data-dec="' + i + '" aria-label="减少一盒">−</button>' +
              '<span>' + line.qty + '</span>' +
              '<button type="button" data-inc="' + i + '" aria-label="增加一盒">＋</button>' +
            '</div>' +
            '<span class="cart-price">¥' + (line.unitPrice * line.qty) + '</span>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    setMoney($('#cartSubtotal'), calc.subtotal);
    setMoney($('#cartTotal'), calc.total);
    setText('#cartShip', calc.shipping === 0 ? '包邮' : '¥' + calc.shipping);
    setText('#cartShipHint', calc.freeShip ? '已满 ¥59，包邮到家 🎉' : '再买 ¥' + (SHIP_THRESHOLD - calc.subtotal) + ' 即可包邮');
  }

  function renderAll(opts) {
    const o = opts || {};
    renderSpecs();
    renderMode();
    renderProfile();
    renderCats();
    renderSortButtons();
    renderShelf(o.focusSnackId);
    renderBox();
    renderCart(false);
    renderPopularState();
    renderPlans();
  }

  function commit(opts) {
    save();
    renderAll(opts);
  }

  /* ---------------- 弹窗与滚动锁 ---------------- */
  function syncScrollLock() {
    const anyModal = $$('.modal-overlay').some((m) => !m.hidden);
    const drawer = $('#cartDrawer');
    const drawerOpen = drawer && drawer.classList.contains('open');
    document.body.classList.toggle('no-scroll', anyModal || !!drawerOpen);
  }
  function openModal(el) {
    if (!el) return;
    el.hidden = false;
    syncScrollLock();
  }
  function closeModal(el) {
    if (!el) return;
    el.hidden = true;
    syncScrollLock();
  }

  /* ---------------- 购物袋抽屉 ---------------- */
  function openCart() {
    const drawer = $('#cartDrawer');
    const overlay = $('#cartOverlay');
    if (!drawer) return;
    renderCart(false);
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
    if (overlay) overlay.hidden = false;
    syncScrollLock();
    const closeBtn = $('#cartClose');
    if (closeBtn) setTimeout(() => closeBtn.focus(), 60);
  }
  function closeCart() {
    const drawer = $('#cartDrawer');
    const overlay = $('#cartOverlay');
    if (!drawer) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    if (overlay) overlay.hidden = true;
    syncScrollLock();
  }

  /* ---------------- 装盒逻辑 ---------------- */
  function openFullModal(id) {
    const b = state.box;
    const spec = SPECS[b.spec];
    const s = SNACK_MAP[id];
    const firstId = b.items[0];
    const first = SNACK_MAP[firstId];
    const nextKey = SPEC_ORDER[SPEC_ORDER.indexOf(b.spec) + 1];
    pendingSnackId = id;

    setText('#fullTitle', '盒子满啦！还想装「' + s.name + '」');
    const desc = spec.name + ' ' + spec.cap + ' 格已经装得满满当当。你可以替换掉最早装入的「' + (first ? first.name : '') + '」';
    setText('#fullDesc', nextKey
      ? desc + '，或者升级到' + SPECS[nextKey].name + '（多 ' + (SPECS[nextKey].cap - spec.cap) + ' 格）。'
      : desc + '。');

    const rep = $('#fullReplace');
    if (rep) {
      rep.hidden = !first;
      rep.textContent = '替换最早装入的「' + (first ? first.name : '') + '」';
    }
    const up = $('#fullUpgrade');
    if (up) {
      if (nextKey) {
        up.hidden = false;
        up.textContent = '升级到' + SPECS[nextKey].name + ' ' + SPECS[nextKey].cap + ' 格（多 ' + (SPECS[nextKey].cap - spec.cap) + ' 格）';
      } else {
        up.hidden = true;
      }
    }
    openModal($('#fullModal'));
    if (rep && first && !rep.hidden) setTimeout(() => rep.focus(), 60);
  }

  function handleSnackToggle(id) {
    const b = state.box;
    const s = SNACK_MAP[id];
    if (!s) return;
    const cap = SPECS[b.spec].cap;
    const idx = b.items.indexOf(id);
    if (idx >= 0) {
      b.items.splice(idx, 1);
      b.theme = null;
      commit({ focusSnackId: id });
      return;
    }
    if (b.items.length >= cap) {
      openFullModal(id);
      return;
    }
    b.items.push(id);
    b.theme = null;
    commit({ focusSnackId: id });
  }

  function removeFromBox(id) {
    const b = state.box;
    const idx = b.items.indexOf(id);
    if (idx < 0) return;
    b.items.splice(idx, 1);
    b.theme = null;
    commit();
    toast('已取出「' + SNACK_MAP[id].name + '」');
  }

  function lazyFill() {
    const b = state.box;
    const cap = SPECS[b.spec].cap;
    const free = cap - b.items.length;
    if (free <= 0) {
      toast('盒子已经装满啦，可以替换最早装入的或升级规格');
      return;
    }
    const picks = SNACKS
      .filter((s) => b.items.indexOf(s.id) < 0)
      .sort((a, c) => matchOf(SNACK_MAP[c.id]) - matchOf(SNACK_MAP[a.id]) || a.order - c.order)
      .slice(0, free);
    if (!picks.length) {
      toast('货架上已经没有别的零食啦');
      return;
    }
    picks.forEach((s) => b.items.push(s.id));
    b.theme = null;
    commit();
    toast('已按口味匹配度补满 ' + picks.length + ' 格');
  }

  function clearBox() {
    const b = state.box;
    if (!b.items.length) {
      toast('盒子本来就是空的');
      return;
    }
    b.items = [];
    b.theme = null;
    commit();
    toast('盒子已清空，重新挑吧');
  }

  function addToCart() {
    const b = state.box;
    if (!b.items.length) {
      toast('盒子还是空的，先挑至少 1 款零食吧');
      return;
    }
    const cap = SPECS[b.spec].cap;
    const calc = calcBox(b.items, b.mode);
    const theme = b.theme && THEMES[b.theme] ? b.theme : null;
    const title = theme ? '「' + THEMES[theme].name + '」主题盒' : '自选零食盒';
    const specName = SPECS[b.spec].name + ' ' + cap + ' 格';
    const key = [b.spec, b.mode, title, b.items.slice().sort().join(',')].join('|');
    const exist = state.cart.find((l) => l.key === key);
    if (exist) exist.qty = Math.min(99, exist.qty + 1);
    else {
      state.cart.push({
        key, title, spec: b.spec, specName, mode: b.mode, theme,
        items: b.items.slice(), unitPrice: calc.goods, qty: 1,
      });
    }
    save();
    renderCart(true);
    const free = cap - b.items.length;
    if (free > 0) toast('已加入购物袋，还可以再装 ' + free + ' 格哦');
    else toast('已加入购物袋！');
  }

  function setSpec(key) {
    const b = state.box;
    if (!SPECS[key] || b.spec === key) return;
    b.spec = key;
    const cap = SPECS[key].cap;
    let trimmed = 0;
    if (b.items.length > cap) {
      trimmed = b.items.length - cap;
      b.items = b.items.slice(0, cap);
    }
    if (b.theme) {
      const preset = THEMES[b.theme].items.slice(0, cap);
      if (b.items.join(',') !== preset.join(',')) b.theme = null;
    }
    commit();
    if (trimmed > 0) toast('换成' + SPECS[key].name + '后超出容量，已放回 ' + trimmed + ' 款零食');
  }

  function setMode(mode) {
    if (mode !== 'single' && mode !== 'monthly') return;
    if (state.box.mode === mode) return;
    state.box.mode = mode;
    commit();
    toast(mode === 'monthly' ? '已切换月订：每盒 8 折，每月 15 日发货' : '已切换单次购');
  }

  function applyTheme(key) {
    const t = THEMES[key];
    if (!t) return;
    const b = state.box;
    const cap = SPECS[b.spec].cap;
    b.items = t.items.slice(0, cap);
    b.theme = key;
    commit();
    scrollToId('builder');
    toast('已装满「' + t.name + '」主题盒（' + b.items.length + ' 格），可继续调整');
  }

  function addFromPopular(id) {
    const b = state.box;
    const s = SNACK_MAP[id];
    if (!s) return;
    if (b.items.indexOf(id) >= 0) {
      toast('这款已经在你的盒子里啦');
      scrollToId('builder');
      return;
    }
    const cap = SPECS[b.spec].cap;
    if (b.items.length >= cap) {
      openFullModal(id);
      return;
    }
    b.items.push(id);
    b.theme = null;
    commit();
    scrollToId('builder');
    toast('已把「' + s.name + '」装进盒子');
  }

  function applyPlan(id) {
    const plan = PLANS[id];
    if (!plan) return;
    const b = state.box;
    b.spec = plan.spec;
    b.mode = plan.mode;
    const cap = SPECS[b.spec].cap;
    if (b.items.length > cap) b.items = b.items.slice(0, cap);
    if (b.theme) {
      const preset = THEMES[b.theme].items.slice(0, cap);
      if (b.items.join(',') !== preset.join(',')) b.theme = null;
    }
    state.plan = id;
    commit();
    scrollToId('builder');
    toast('已应用「' + plan.name + '」：' + SPECS[b.spec].name + ' + 月订 8 折');
  }

  /* ---------------- 结算 ---------------- */
  function openCheckout() {
    const calc = calcCart();
    if (!state.cart.length) {
      toast('购物袋还是空的，先装一盒吧');
      return;
    }
    closeCart();
    const list = $('#orderList');
    if (list) {
      list.innerHTML = state.cart.map((l) =>
        '<li class="order-line"><span>' + l.title + '<small>' + l.specName + ' × ' + l.qty + '</small></span><b>¥' + (l.unitPrice * l.qty) + '</b></li>'
      ).join('');
    }
    setText('#orderTotal', '¥' + calc.total);
    setText('#orderBtnTotal', '¥' + calc.total);

    const view = $('#checkoutView');
    const success = $('#successView');
    if (view) view.hidden = false;
    if (success) success.hidden = true;
    const form = $('#checkoutForm');
    if (form) {
      form.reset();
      $$('.field-err', form).forEach((e) => { e.textContent = ''; e.classList.remove('show'); });
      $$('input', form).forEach((i) => i.classList.remove('err'));
    }
    openModal($('#checkoutModal'));
    setTimeout(() => {
      const first = form ? form.elements.name : null;
      if (first) first.focus();
    }, 80);
  }

  function handleCheckoutSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget || $('#checkoutForm');
    if (!form) return;
    const name = String(form.elements.name.value || '').trim();
    const phone = String(form.elements.phone.value || '').trim();
    const address = String(form.elements.address.value || '').trim();
    const errors = {};
    if (name.length < 2) errors.name = '请填写收货人姓名（至少 2 个字）';
    if (!/^1[3-9]\d{9}$/.test(phone)) errors.phone = '请填写正确的 11 位手机号';
    if (address.length < 5) errors.address = '请填写完整收货地址（省市区 + 门牌号）';

    let firstBad = null;
    ['name', 'phone', 'address'].forEach((key) => {
      const input = form.elements[key];
      const errEl = form.querySelector('[data-err="' + key + '"]');
      const msg = errors[key] || '';
      if (errEl) { errEl.textContent = msg; errEl.classList.toggle('show', !!msg); }
      if (input) {
        input.classList.remove('err');
        if (msg) {
          void input.offsetWidth;
          input.classList.add('err');
          if (!firstBad) firstBad = input;
        }
      }
    });
    if (firstBad) {
      firstBad.focus();
      return;
    }

    const totalPaid = calcCart().total;
    const d = new Date();
    const ymd = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    const rnd = String(Math.floor(1000 + Math.random() * 9000));
    setText('#orderNo', 'KB' + ymd + '-' + rnd);
    setText('#successName', name);
    setText('#successTotal', '¥' + totalPaid);

    state.cart = [];
    save();
    renderCart(false);

    const view = $('#checkoutView');
    const success = $('#successView');
    if (view) view.hidden = true;
    if (success) success.hidden = false;
    const okBtn = $('#successClose');
    if (okBtn) setTimeout(() => okBtn.focus(), 60);
  }

  /* ---------------- 初始化与事件 ---------------- */
  function init() {
    renderPopular();
    buildCats();

    const searchInput = $('#shelfSearch');
    if (searchInput) searchInput.value = state.box.search;

    renderAll();

    // 导航：滚动阴影
    const header = $('#siteHeader');
    if (header) {
      const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    // 汉堡菜单
    const hamburger = $('#hamburger');
    const mobileMenu = $('#mobileMenu');
    function closeMenu() {
      if (!hamburger || !mobileMenu) return;
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
      mobileMenu.hidden = true;
    }
    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', () => {
        const open = mobileMenu.hidden;
        mobileMenu.hidden = !open;
        hamburger.classList.toggle('open', open);
        hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      mobileMenu.addEventListener('click', (e) => {
        if (e.target.closest('a')) closeMenu();
      });
    }

    // 规格
    const specRow = $('#specRow');
    if (specRow) {
      specRow.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-spec]');
        if (btn) setSpec(btn.dataset.spec);
      });
    }

    // 购买方式
    const modeRow = $('#modeRow');
    if (modeRow) {
      modeRow.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-mode]');
        if (btn) setMode(btn.dataset.mode);
      });
    }

    // 口味滑杆
    [['spiceRange', 'spice'], ['sweetRange', 'sweet'], ['weirdRange', 'weird']].forEach(([id, key]) => {
      const el = $('#' + id);
      if (!el) return;
      el.addEventListener('input', () => {
        state.box.profile[key] = clampInt(el.value, 0, 100, 50);
        save();
        renderProfileValues();
        renderShelf();
      });
    });

    // 搜索
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.box.search = searchInput.value.slice(0, 30);
        save();
        renderShelf();
      });
    }

    // 排序
    const sortRow = $('.sort-row');
    if (sortRow) {
      sortRow.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-sort]');
        if (!btn) return;
        state.box.sort = btn.dataset.sort;
        save();
        renderSortButtons();
        renderShelf();
      });
    }

    // 分类
    const catRow = $('#catRow');
    if (catRow) {
      catRow.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-cat]');
        if (!chip) return;
        state.box.cat = chip.dataset.cat;
        save();
        renderCats();
        renderShelf();
      });
    }

    // 零食卡片点击
    const snackGrid = $('#snackGrid');
    if (snackGrid) {
      snackGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-snack]');
        if (btn) handleSnackToggle(btn.dataset.snack);
      });
    }

    // 清空筛选
    const clearFilters = $('#clearFilters');
    if (clearFilters) {
      clearFilters.addEventListener('click', () => {
        state.box.cat = '全部';
        state.box.search = '';
        if (searchInput) searchInput.value = '';
        save();
        renderAll();
      });
    }

    // 我的盒子：取出 / 一键装盒 / 清空 / 加入购物袋
    const boxSlots = $('#boxSlots');
    if (boxSlots) {
      boxSlots.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-remove]');
        if (btn) removeFromBox(btn.dataset.remove);
      });
    }
    const lazyFillBtn = $('#lazyFill');
    if (lazyFillBtn) lazyFillBtn.addEventListener('click', lazyFill);
    const clearBoxBtn = $('#clearBox');
    if (clearBoxBtn) clearBoxBtn.addEventListener('click', clearBox);
    const addToCartBtn = $('#addToCart');
    if (addToCartBtn) addToCartBtn.addEventListener('click', addToCart);

    // 主题快捷装盒
    $$('.theme-card').forEach((card) => {
      card.addEventListener('click', () => applyTheme(card.dataset.theme));
    });

    // 人气榜加购
    const popularGrid = $('#popularGrid');
    if (popularGrid) {
      popularGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-add]');
        if (btn) addFromPopular(btn.dataset.add);
      });
    }

    // 订阅方案
    const plansGrid = $('#plansGrid');
    if (plansGrid) {
      plansGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-plan]');
        if (btn) applyPlan(btn.dataset.plan);
      });
    }

    // FAQ 手风琴
    $$('.faq-q').forEach((q) => {
      q.addEventListener('click', () => {
        const item = q.closest('.faq-item');
        if (!item) return;
        const willOpen = !item.classList.contains('open');
        $$('.faq-item').forEach((it) => {
          it.classList.remove('open');
          const b = it.querySelector('.faq-q');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          item.classList.add('open');
          q.setAttribute('aria-expanded', 'true');
        }
      });
    });

    // 购物袋抽屉
    const cartToggle = $('#cartToggle');
    if (cartToggle) cartToggle.addEventListener('click', openCart);
    const cartClose = $('#cartClose');
    if (cartClose) cartClose.addEventListener('click', closeCart);
    const cartOverlay = $('#cartOverlay');
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
    const cartBody = $('#cartBody');
    if (cartBody) {
      cartBody.addEventListener('click', (e) => {
        const inc = e.target.closest('[data-inc]');
        const dec = e.target.closest('[data-dec]');
        const del = e.target.closest('[data-del]');
        if (inc) {
          const line = state.cart[Number(inc.dataset.inc)];
          if (line) { line.qty = Math.min(99, line.qty + 1); save(); renderCart(true); }
          return;
        }
        if (dec) {
          const i = Number(dec.dataset.dec);
          const line = state.cart[i];
          if (!line) return;
          if (line.qty <= 1) state.cart.splice(i, 1);
          else line.qty -= 1;
          save();
          renderCart(false);
          return;
        }
        if (del) {
          const i = Number(del.dataset.del);
          if (state.cart[i]) state.cart.splice(i, 1);
          save();
          renderCart(false);
          toast('已从购物袋移除');
        }
      });
    }
    const goCheckout = $('#goCheckout');
    if (goCheckout) goCheckout.addEventListener('click', openCheckout);

    // 盒子满啦弹窗
    const fullModal = $('#fullModal');
    const fullReplace = $('#fullReplace');
    if (fullReplace) {
      fullReplace.addEventListener('click', () => {
        const b = state.box;
        if (!pendingSnackId) { closeModal(fullModal); return; }
        const id = pendingSnackId;
        pendingSnackId = null;
        const oldId = b.items.shift();
        b.items.push(id);
        b.theme = null;
        closeModal(fullModal);
        commit();
        toast('已用「' + SNACK_MAP[id].name + '」替换「' + (oldId ? SNACK_MAP[oldId].name : '') + '」');
      });
    }
    const fullUpgrade = $('#fullUpgrade');
    if (fullUpgrade) {
      fullUpgrade.addEventListener('click', () => {
        const b = state.box;
        if (!pendingSnackId) { closeModal(fullModal); return; }
        const nextKey = SPEC_ORDER[SPEC_ORDER.indexOf(b.spec) + 1];
        if (!nextKey) { closeModal(fullModal); return; }
        const id = pendingSnackId;
        pendingSnackId = null;
        b.spec = nextKey;
        b.theme = null;
        b.items.push(id);
        closeModal(fullModal);
        commit();
        toast('已升级到' + SPECS[nextKey].name + '，并装入「' + SNACK_MAP[id].name + '」');
      });
    }
    function dismissFull() {
      pendingSnackId = null;
      closeModal(fullModal);
    }
    const fullCancel = $('#fullCancel');
    if (fullCancel) fullCancel.addEventListener('click', dismissFull);
    const fullDismiss = $('#fullDismiss');
    if (fullDismiss) fullDismiss.addEventListener('click', dismissFull);
    if (fullModal) {
      fullModal.addEventListener('click', (e) => {
        if (e.target === fullModal) dismissFull();
      });
    }

    // 结算弹窗
    const checkoutModal = $('#checkoutModal');
    const checkoutClose = $('#checkoutClose');
    if (checkoutClose) checkoutClose.addEventListener('click', () => closeModal(checkoutModal));
    if (checkoutModal) {
      checkoutModal.addEventListener('click', (e) => {
        if (e.target === checkoutModal) closeModal(checkoutModal);
      });
    }
    const checkoutForm = $('#checkoutForm');
    if (checkoutForm) {
      checkoutForm.addEventListener('submit', handleCheckoutSubmit);
      checkoutForm.addEventListener('input', (e) => {
        const input = e.target;
        if (input && input.classList) {
          input.classList.remove('err');
          const name = input.getAttribute('name');
          const errEl = name ? checkoutForm.querySelector('[data-err="' + name + '"]') : null;
          if (errEl) { errEl.textContent = ''; errEl.classList.remove('show'); }
        }
      });
    }
    const successClose = $('#successClose');
    if (successClose) {
      successClose.addEventListener('click', () => {
        closeModal(checkoutModal);
        scrollToId('builder');
      });
    }

    // Esc 关闭浮层
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const openModals = $$('.modal-overlay').filter((m) => !m.hidden);
      if (openModals.length) {
        const top = openModals[openModals.length - 1];
        if (top.id === 'fullModal') pendingSnackId = null;
        closeModal(top);
        return;
      }
      const drawer = $('#cartDrawer');
      if (drawer && drawer.classList.contains('open')) {
        closeCart();
        return;
      }
      closeMenu();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
