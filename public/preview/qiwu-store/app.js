/* ===== 栖物 QIWU · 电商独立站 ===== */
'use strict';

/* ---------- 商品数据 ---------- */
const FREE_SHIP = 299; // 满 ¥299 包邮

const PRODUCTS = [
  { id: 'candle-1',   name: '白桃乌龙香氛蜡烛', cat: 'aroma',   price: 89,  was: 109, rating: 4.9, sold: 1240, tag: '热卖',   seed: 'candle-peach',   desc: '大豆蜡基 + 纯棉烛芯，可燃烧约 45 小时。白桃的甜感收得很干净，尾调是淡淡的乌龙茶香。' },
  { id: 'candle-2',   name: '雪松木质调蜡烛',   cat: 'aroma',   price: 99,  was: null, rating: 4.8, sold: 860,  tag: null,    seed: 'candle-cedar',   desc: '雪松、岩兰草与一点点檀木。适合书房和睡前，点上是干燥的木调，不闷不甜。' },
  { id: 'candle-3',   name: '无花果室内香氛喷雾', cat: 'aroma', price: 69,  was: null, rating: 4.7, sold: 530,  tag: '新品',  seed: 'fig-spray',      desc: '喷在窗帘、沙发和床品上，无花果叶的青绿调，持香约 3–4 小时。' },
  { id: 'ceramic-1',  name: '粗陶咖啡杯 320ml', cat: 'ceramic', price: 68,  was: 88,  rating: 4.9, sold: 2340, tag: '热卖',  seed: 'ceramic-cup',    desc: '手拉坯粗陶，杯壁保留了指纹肌理。磨砂釉面，装拿铁刚刚好。' },
  { id: 'ceramic-2',  name: '素烧小花瓶',       cat: 'ceramic', price: 79,  was: null, rating: 4.8, sold: 670,  tag: null,    seed: 'vase-plain',     desc: '不上釉的素烧陶，插一支枯枝或两三支洋桔梗都很好看。' },
  { id: 'ceramic-3',  name: '窑变釉餐盘 8寸',   cat: 'ceramic', price: 118, was: null, rating: 4.9, sold: 410,  tag: '补货',  seed: 'plate-glaze',    desc: '窑变釉每只纹路都不同，边缘做了微收，装汤汁菜也不容易洒。' },
  { id: 'textile-1',  name: '亚麻盖毯 130×170', cat: 'textile', price: 169, was: 199, rating: 4.8, sold: 1580, tag: '热卖',  seed: 'linen-throw',    desc: '法国进口亚麻纱，越洗越软。春秋天盖腿、冬天叠在沙发上都合适。' },
  { id: 'textile-2',  name: '条纹棉质抱枕套',   cat: 'textile', price: 59,  was: null, rating: 4.6, sold: 920,  tag: null,    seed: 'pillow-stripe',  desc: '40 支新疆棉，隐形拉链。燕麦色配浅咖条纹，百搭不挑沙发。' },
  { id: 'textile-3',  name: '双面针织羊毛围巾', cat: 'textile', price: 129, was: null, rating: 4.9, sold: 640,  tag: '新品',  seed: 'wool-scarf',     desc: '羊毛混纺双面织，一面燕麦一面雾霾蓝，一条当两条用。' },
  { id: 'decor-1',    name: '原木托盘 30cm',    cat: 'decor',   price: 85,  was: null, rating: 4.7, sold: 780,  tag: null,    seed: 'wood-tray',      desc: '整木樱桃木托盘，表面食品级木蜡油。放香薰、首饰或早餐都行。' },
  { id: 'decor-2',    name: '黄铜烛台三件套',   cat: 'decor',   price: 149, was: 179, rating: 4.8, sold: 350,  tag: null,    seed: 'brass-holder',   desc: '实心黄铜拉丝，三个高度错落。会随着时间氧化出温润的包浆。' },
  { id: 'decor-2s',   name: '干花花束 · 晚秋',  cat: 'decor',   price: 96,  was: null, rating: 4.9, sold: 1020, tag: '售罄',  soldOut: true, seed: 'dried-flower', desc: '兔尾草、情人草和尤加利叶，自然风干，不需要水也能放一年。' },
];

const CAT_NAMES = { aroma: '香氛', ceramic: '陶瓷', textile: '织物', decor: '家饰' };
const IMG = (seed, w = 640, h = 800) => `https://picsum.photos/seed/qiwu-${seed}/${w}/${h}`;
const PLACEHOLDER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="800"><rect width="100%" height="100%" fill="#e8e1d5"/><text x="50%" y="50%" fill="#b8ab99" font-family="Georgia" font-size="28" text-anchor="middle">QIWU</text></svg>');
const yuan = (n) => `¥${n.toLocaleString('zh-CN')}`;
const stars = (r) => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));

/* ---------- 状态 ---------- */
const state = {
  cat: 'all',
  sort: 'featured',
  cart: loadCart(), // { [id]: qty }
};

function loadCart() {
  try { return JSON.parse(localStorage.getItem('qiwu-cart') || '{}'); }
  catch { return {}; }
}
function saveCart() {
  try { localStorage.setItem('qiwu-cart', JSON.stringify(state.cart)); } catch {}
}

/* ---------- DOM ---------- */
const $ = (s) => document.querySelector(s);
const grid = $('#productGrid');
const emptyState = $('#emptyState');
const chips = $('#catChips');
const sortSelect = $('#sortSelect');
const cartBtn = $('#cartBtn');
const cartBadge = $('#cartBadge');
const cartDrawer = $('#cartDrawer');
const cartClose = $('#cartClose');
const cartItems = $('#cartItems');
const cartFoot = $('#cartFoot');
const cartTotal = $('#cartTotal');
const cartCount = $('#cartCount');
const shipMsg = $('#shipMsg');
const shipFill = $('#shipFill');
const overlay = $('#overlay');
const quickView = $('#quickView');
const toastWrap = $('#toastWrap');

let qvProduct = null;
let qvQty = 1;

/* ---------- 商品渲染 ---------- */
function visibleProducts() {
  let list = PRODUCTS.filter((p) => state.cat === 'all' || p.cat === state.cat);
  const by = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'sales': (a, b) => b.sold - a.sold,
  }[state.sort];
  if (by) list = [...list].sort(by);
  return list;
}

function renderGrid() {
  const list = visibleProducts();
  emptyState.hidden = list.length > 0;
  grid.innerHTML = list.map((p) => `
    <article class="card" data-id="${p.id}">
      <div class="card-media">
        <img src="${IMG(p.seed)}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='${PLACEHOLDER}'">
        ${p.tag ? `<span class="card-tag${p.soldOut ? ' soldout-tag' : ''}">${p.tag}</span>` : ''}
        <div class="card-actions">
          <button class="quick" data-act="view" data-id="${p.id}">快速查看</button>
          <button class="add" data-act="add" data-id="${p.id}" ${p.soldOut ? 'disabled' : ''}>${p.soldOut ? '已售罄' : '加入购物车'}</button>
        </div>
      </div>
      <h3 class="card-name">${p.name}</h3>
      <p class="card-meta"><span class="stars">${stars(p.rating)}</span> ${p.rating} · 已售 ${p.sold.toLocaleString()}</p>
      <p class="card-price">${yuan(p.price)}${p.was ? `<s>${yuan(p.was)}</s>` : ''}</p>
    </article>
  `).join('');
}

/* ---------- 筛选 / 排序 ---------- */
chips.addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  chips.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
  chip.classList.add('active');
  state.cat = chip.dataset.cat;
  renderGrid();
});
sortSelect.addEventListener('change', () => {
  state.sort = sortSelect.value;
  renderGrid();
});

/* 网格内点击：快速查看 / 加入购物车 / 点卡片开快速查看 */
grid.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-act]');
  if (btn) {
    const p = PRODUCTS.find((x) => x.id === btn.dataset.id);
    if (!p) return;
    if (btn.dataset.act === 'add' && !p.soldOut) addToCart(p.id, 1);
    if (btn.dataset.act === 'view') openQuickView(p);
    return;
  }
  const card = e.target.closest('.card');
  if (card) {
    const p = PRODUCTS.find((x) => x.id === card.dataset.id);
    if (p) openQuickView(p);
  }
});

/* ---------- 快速查看 ---------- */
function openQuickView(p) {
  qvProduct = p;
  qvQty = 1;
  $('#qvImg').src = IMG(p.seed, 720, 900);
  $('#qvImg').alt = p.name;
  $('#qvImg').onerror = function () { this.onerror = null; this.src = PLACEHOLDER; };
  $('#qvCat').textContent = CAT_NAMES[p.cat];
  $('#qvName').textContent = p.name;
  $('#qvStars').textContent = stars(p.rating);
  $('#qvSold').textContent = `${p.rating} · 已售 ${p.sold.toLocaleString()}`;
  $('#qvPrice').innerHTML = yuan(p.price) + (p.was ? `<s>${yuan(p.was)}</s>` : '');
  $('#qvDesc').textContent = p.desc;
  $('#qvQty').textContent = qvQty;
  const addBtn = $('#qvAdd');
  addBtn.disabled = !!p.soldOut;
  addBtn.textContent = p.soldOut ? '已售罄' : '加入购物车';
  showLayer(quickView);
}
$('#qvClose').addEventListener('click', hideLayers);
$('#qvMinus').addEventListener('click', () => { qvQty = Math.max(1, qvQty - 1); $('#qvQty').textContent = qvQty; });
$('#qvPlus').addEventListener('click', () => { qvQty = Math.min(99, qvQty + 1); $('#qvQty').textContent = qvQty; });
$('#qvAdd').addEventListener('click', () => {
  if (!qvProduct || qvProduct.soldOut) return;
  addToCart(qvProduct.id, qvQty);
  hideLayers();
  openCart();
});

/* ---------- 购物车 ---------- */
function cartEntries() {
  return Object.entries(state.cart)
    .map(([id, qty]) => ({ p: PRODUCTS.find((x) => x.id === id), qty }))
    .filter((x) => x.p);
}
function cartSum() {
  return cartEntries().reduce((s, { p, qty }) => s + p.price * qty, 0);
}
function cartSize() {
  return cartEntries().reduce((s, { qty }) => s + qty, 0);
}

function addToCart(id, qty) {
  state.cart[id] = (state.cart[id] || 0) + qty;
  saveCart();
  renderCart();
  toast('已加入购物车');
}

function renderCart() {
  const entries = cartEntries();
  const size = cartSize();
  const sum = cartSum();

  cartBadge.hidden = size === 0;
  cartBadge.textContent = size > 99 ? '99+' : size;
  cartCount.textContent = size ? `(${size} 件)` : '';

  // 包邮进度
  const left = FREE_SHIP - sum;
  shipFill.style.width = Math.min(100, (sum / FREE_SHIP) * 100) + '%';
  shipMsg.innerHTML = left > 0
    ? `再买 <strong>${yuan(left)}</strong> 即可包邮`
    : `🎉 已享 <strong>包邮</strong>`;

  if (!entries.length) {
    cartItems.innerHTML = `<div class="cart-empty"><span class="icon">🧺</span>购物车还是空的<br><small>去挑几件喜欢的东西吧</small></div>`;
    cartFoot.style.display = 'none';
    return;
  }
  cartFoot.style.display = '';
  cartItems.innerHTML = entries.map(({ p, qty }) => `
    <div class="cart-item" data-id="${p.id}">
      <img src="${IMG(p.seed, 144, 168)}" alt="${p.name}" onerror="this.onerror=null;this.src='${PLACEHOLDER}'">
      <div>
        <p class="ci-name">${p.name}</p>
        <p class="ci-price">${yuan(p.price)} / 件</p>
        <button class="ci-remove" data-act="remove">移除</button>
      </div>
      <div class="ci-right">
        <span class="ci-total">${yuan(p.price * qty)}</span>
        <div class="qty">
          <button data-act="minus" aria-label="减少">−</button>
          <span>${qty}</span>
          <button data-act="plus" aria-label="增加">+</button>
        </div>
      </div>
    </div>
  `).join('');
  cartTotal.textContent = yuan(sum);
}

cartItems.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-act]');
  const item = e.target.closest('.cart-item');
  if (!btn || !item) return;
  const id = item.dataset.id;
  if (btn.dataset.act === 'plus') state.cart[id] += 1;
  if (btn.dataset.act === 'minus') state.cart[id] -= 1;
  if (btn.dataset.act === 'remove' || state.cart[id] <= 0) delete state.cart[id];
  saveCart();
  renderCart();
});

$('#checkoutBtn').addEventListener('click', () => {
  toast('演示店铺 · 结算功能待接入');
});

function openCart() {
  renderCart();
  cartDrawer.classList.add('open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  showOverlay();
  document.body.classList.add('locked');
}
function closeCart() {
  cartDrawer.classList.remove('open');
  cartDrawer.setAttribute('aria-hidden', 'true');
}
cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', hideLayers);

/* ---------- 遮罩 / 弹层管理 ---------- */
function showOverlay() {
  overlay.hidden = false;
  requestAnimationFrame(() => overlay.classList.add('show'));
}
function hideOverlay() {
  overlay.classList.remove('show');
  setTimeout(() => { overlay.hidden = true; }, 300);
}
function showLayer(layer) {
  layer.hidden = false;
  showOverlay();
  document.body.classList.add('locked');
}
function hideLayers() {
  closeCart();
  quickView.hidden = true;
  hideOverlay();
  document.body.classList.remove('locked');
}
overlay.addEventListener('click', hideLayers);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') hideLayers();
});

/* ---------- Toast ---------- */
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  toastWrap.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 320);
  }, 1800);
}

/* ---------- 订阅表单 ---------- */
$('#newsletterForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('#newsletterEmail');
  const msg = $('#newsletterMsg');
  const val = input.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    msg.textContent = '请输入有效的邮箱地址';
    msg.style.color = '#b53a3a';
    return;
  }
  msg.textContent = '订阅成功，欢迎常来看看 ✉︎';
  msg.style.color = '';
  input.value = '';
  toast('订阅成功');
});

/* ---------- 滚动显现 + 数字滚动 ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('visible');
    io.unobserve(en.target);
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target;
    countIO.unobserve(el);
    const target = Number(el.dataset.count);
    if (reduced) { el.textContent = target.toLocaleString(); return; }
    const t0 = performance.now();
    (function tick(t) {
      const k = Math.min(1, (t - t0) / 1200);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString();
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-count]').forEach((el) => countIO.observe(el));

/* ---------- 初始化 ---------- */
renderGrid();
renderCart();
