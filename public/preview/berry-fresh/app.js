/* ===== 果然鲜 BERRYFRESH ===== */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('#toastWrap').appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = '.3s'; setTimeout(() => el.remove(), 320); }, 1900);
}

/* ---------- 数据 ---------- */
const PRODUCTS = [
  { id: 'strawberry', name: '丹东九九草莓 500g', cat: 'berry', price: 29.9, was: 39.9, unit: '盒', rating: 4.9, sold: 3240, tag: '热卖', cls: 'f-strawberry', seed: '🍓', desc: '丹东东港核心产区，凌晨带露采摘。果型饱满、九甜一酸，开箱能闻到奶油香。', spec: ['糖度 12°+', '单果 25g+', '产地辽宁丹东', '冷藏 3 天'] },
  { id: 'mandarin', name: '广西武鸣沃柑 5斤装', cat: 'citrus', price: 26.8, was: null, unit: '箱', rating: 4.8, sold: 5680, tag: '热卖', cls: 'f-mandarin', seed: '🍊', desc: '皮薄好剥不粘手，汁水多到要就着水槽吃。老树果，甜里带一点点活泼的酸。', spec: ['糖度 14°+', '果径 65-75mm', '产地广西武鸣', '常温 7 天'] },
  { id: 'blueberry', name: '云南玉溪蓝莓 125g×4盒', cat: 'berry', price: 45.9, was: 55, unit: '组', rating: 4.9, sold: 1890, tag: '新品', cls: 'f-blueberry', seed: '🫐', desc: '高原昼夜温差养出来的脆甜蓝莓，果粉完整。直接吃、拌酸奶、冻起来当冰球都行。', spec: ['果径 14mm+', '果粉完整', '产地云南玉溪', '冷藏 5 天'] },
  { id: 'kiwi', name: '翠香猕猴桃 12枚', cat: 'season', price: 22.5, was: null, unit: '盒', rating: 4.7, sold: 2410, tag: null, cls: 'f-kiwi', seed: '🥝', desc: '陕西周至翠香，硬果发货，放软后纯甜无酸。和苹果装一个袋子，两天就能吃。', spec: ['单果 90g+', '硬果发货', '产地陕西周至', '催熟 2-3 天'] },
  { id: 'mango', name: '海南贵妃芒 5斤装', cat: 'tropic', price: 33.9, was: 42, unit: '箱', rating: 4.8, sold: 3120, tag: '热卖', cls: 'f-mango', seed: '🥭', desc: '树上熟的贵妃芒，核薄如纸。收到还有点硬的话放两天，按下去微微弹手就是最好吃的时候。', spec: ['糖度 16°+', '单果 150g+', '产地海南三亚', '催熟 1-2 天'] },
  { id: 'apple', name: '烟台红富士 8枚礼盒', cat: 'season', price: 28.8, was: null, unit: '盒', rating: 4.7, sold: 1950, tag: null, cls: 'f-apple', seed: '🍎', desc: '霜降后摘的烟台富士，冰糖心率七成以上。脆、甜、多汁，是小时候苹果的味道。', spec: ['果径 80mm+', '冰糖心', '产地山东烟台', '冷藏 14 天'] },
  { id: 'watermelon', name: '麒麟西瓜 1个（6-7斤）', cat: 'season', price: 36.5, was: null, unit: '个', rating: 4.8, sold: 980, tag: '新品', cls: 'f-watermelon', seed: '🍉', desc: '头茬麒麟瓜，皮薄瓤沙，中心糖度 13+。拍一拍是清脆的「咚咚」声才装箱。', spec: ['单瓜 6-7 斤', '中心糖度 13°+', '产地江苏东台', '即食'] },
  { id: 'avocado', name: '墨西哥牛油果 4枚', cat: 'tropic', price: 24.9, was: 29.9, unit: '组', rating: 4.6, sold: 1560, tag: null, cls: 'f-avocado', seed: '🥑', desc: '哈斯品种，按成熟度分装并标注建议食用日期，不用猜不用赌。做奶昔、抹面包都绵密。', spec: ['单果 160g+', '标注熟度', '产地墨西哥', '常温催熟'] },
  { id: 'peach', name: '阳山水蜜桃 6枚', cat: 'season', price: 49.9, was: 59.9, unit: '盒', rating: 4.9, sold: 870, tag: '补货', cls: 'f-peach', seed: '🍑', desc: '无锡阳山核心产区，软了可以插吸管喝的那种。每个单独网套 + 纸托，娇嫩得像个宝。', spec: ['单果 200g+', '软溶质', '产地江苏无锡', '冷藏 2 天'] },
  { id: 'grape', name: '云南夏黑葡萄 2斤', cat: 'berry', price: 31.8, was: null, unit: '盒', rating: 4.7, sold: 1340, tag: null, cls: 'f-grape', seed: '🍇', desc: '无籽夏黑，皮脆肉紧，带一点淡淡的草莓香。整串套袋生长，清水冲冲就能吃。', spec: ['糖度 17°+', '无籽', '产地云南宾川', '冷藏 4 天'] },
  { id: 'dragon', name: '红心火龙果 5斤装', cat: 'tropic', price: 27.9, was: 34.9, unit: '箱', rating: 4.6, sold: 1620, tag: null, cls: 'f-dragon', seed: '🐉', desc: '广西金都一号，红心深艳，甜度高热量低。切半勺挖着吃，是最朴实的快乐。', spec: ['糖度 15°+', '单果 400g+', '产地广西南宁', '常温 5 天'] },
  { id: 'lemon', name: '安岳黄柠檬 2斤', cat: 'citrus', price: 12.9, was: null, unit: '袋', rating: 4.7, sold: 2890, tag: null, cls: 'f-lemon', seed: '🍋', desc: '四川安岳一级果，汁多籽少。切片泡水、做柠檬蜜、挤进冬阴功，厨房常备。', spec: ['单果 100g+', '汁多籽少', '产地四川安岳', '冷藏 14 天'] },
  { id: 'orange', name: '赣南脐橙 5斤装', cat: 'citrus', price: 29.9, was: null, unit: '箱', rating: 4.8, sold: 0, tag: '售罄', soldOut: true, cls: 'f-oranges', seed: '🍊', desc: '今年的脐橙季刚过，下一季 11 月开采。点个到货提醒，到时候第一时间通知你。', spec: ['糖度 13°+', '果径 70mm+', '产地江西赣州', '11 月开采'] },
];
const FLASH_IDS = ['strawberry', 'mango', 'peach', 'avocado'];
const FLASH_STOCK = { strawberry: 76, mango: 62, peach: 84, avocado: 45 };
const CAT_NAMES = { season: '时令鲜果', citrus: '柑橘家族', berry: '浆果莓类', tropic: '热带风情' };
const FREE_SHIP = 39;
const DISCOUNTS = [{ over: 99, off: 25 }, { over: 59, off: 10 }]; // 从高到低匹配
const yuan = (n) => `¥${n.toFixed(n % 1 ? 2 : 0)}`;
const yuan2 = (n) => `¥${n.toFixed(2)}`;
const stars = (r) => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));

function fruitHTML(cls, extra = '') {
  return `<div class="fruit ${cls} ${extra}"><i class="stem"></i><i class="leaf"></i><i class="body"></i></div>`;
}

/* ---------- 状态 ---------- */
const state = {
  cat: 'all',
  sort: 'featured',
  search: '',
  cart: loadCart(),
};
function loadCart() {
  try { return JSON.parse(localStorage.getItem('berry-cart') || '{}'); }
  catch { return {}; }
}
function saveCart() {
  try { localStorage.setItem('berry-cart', JSON.stringify(state.cart)); } catch {}
}

/* ---------- DOM ---------- */
const grid = $('#productGrid');
const overlay = $('#overlay');
const cartDrawer = $('#cartDrawer');
const quickView = $('#quickView');
const checkoutModal = $('#checkoutModal');

/* ---------- 秒杀 ---------- */
function renderFlash() {
  $('#flashGrid').innerHTML = FLASH_IDS.map((id) => {
    const p = PRODUCTS.find((x) => x.id === id);
    const pct = FLASH_STOCK[id];
    return `
    <div class="flash-card" data-id="${p.id}">
      <span class="fc-off">限时 ${(p.price / p.was * 10).toFixed(1)} 折</span>
      <div class="fc-media">${fruitHTML(p.cls)}</div>
      <h4>${p.name}</h4>
      <div class="fc-price">${yuan(p.price)}<s>${yuan(p.was)}</s></div>
      <div class="fc-stockbar"><i style="width:${pct}%"></i></div>
      <div class="fc-stockmsg">已抢 ${pct}%${pct > 70 ? ' · 手慢无' : ''}</div>
      <button class="fc-add" data-id="${p.id}" aria-label="加入购物篮">+</button>
    </div>`;
  }).join('');
}
$('#flashGrid').addEventListener('click', (e) => {
  const add = e.target.closest('.fc-add');
  if (add) {
    addToCart(add.dataset.id, 1, add);
    return;
  }
  const card = e.target.closest('.flash-card');
  if (card) {
    const p = PRODUCTS.find((x) => x.id === card.dataset.id);
    if (p) openQuickView(p);
  }
});

/* 倒计时：到今天 24:00 */
function tickCountdown() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  let diff = Math.max(0, Math.floor((end - now) / 1000));
  const h = Math.floor(diff / 3600), m = Math.floor((diff % 3600) / 60), s = diff % 60;
  $('#cdH').textContent = String(h).padStart(2, '0');
  $('#cdM').textContent = String(m).padStart(2, '0');
  $('#cdS').textContent = String(s).padStart(2, '0');
}
tickCountdown();
setInterval(tickCountdown, 1000);

/* ---------- 商品网格 ---------- */
function visibleProducts() {
  let list = PRODUCTS.filter((p) => state.cat === 'all' || p.cat === state.cat);
  if (state.search) {
    const q = state.search.toLowerCase();
    list = list.filter((p) => p.name.toLowerCase().includes(q) || p.desc.includes(q) || CAT_NAMES[p.cat].includes(q));
  }
  const by = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    'sales': (a, b) => b.sold - a.sold,
  }[state.sort];
  if (by) list = [...list].sort(by);
  return list;
}
function tagClass(tag) {
  return { '热卖': 'tag-hot', '新品': 'tag-new', '补货': 'tag-back', '售罄': 'tag-out' }[tag] || 'tag-new';
}
function renderGrid() {
  const list = visibleProducts();
  $('#emptyState').hidden = list.length > 0;
  const hint = $('#searchHint');
  if (state.search) {
    hint.hidden = false;
    hint.innerHTML = `搜索「<b>${state.search}</b>」找到 <b>${list.length}</b> 件商品 <button class="chip" id="clearSearch" style="margin-left:8px;padding:4px 10px;font-size:11px">清除 ×</button>`;
  } else hint.hidden = true;
  grid.innerHTML = list.map((p) => `
    <article class="card" data-id="${p.id}">
      <div class="card-media cm-${p.cat}">
        ${p.tag ? `<span class="card-tag ${tagClass(p.tag)}">${p.tag}</span>` : ''}
        ${fruitHTML(p.cls)}
      </div>
      <div class="card-body">
        <h3 class="card-name">${p.name}</h3>
        <p class="card-meta"><span class="stars">${stars(p.rating)}</span> ${p.rating} · 已售 ${p.sold ? p.sold.toLocaleString() : '—'}</p>
        <div class="card-foot">
          <p class="card-price">${yuan(p.price)}${p.was ? `<s>${yuan(p.was)}</s>` : ''}<small> /${p.unit}</small></p>
          <button class="add-btn" data-id="${p.id}" aria-label="加入购物篮" ${p.soldOut ? 'disabled' : ''}>${p.soldOut ? '✕' : '+'}</button>
        </div>
      </div>
    </article>`).join('');
}
$('#catChips').addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  $$('#catChips .chip').forEach((c) => c.classList.toggle('active', c === chip));
  state.cat = chip.dataset.cat;
  renderGrid();
});
$('#sortSelect').addEventListener('change', () => { state.sort = $('#sortSelect').value; renderGrid(); });

let searchTimer;
$('#searchInput').addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.search = e.target.value.trim();
    renderGrid();
  }, 220);
});
grid.addEventListener('click', (e) => {
  const clear = e.target.closest('#clearSearch');
  if (clear) return;
  const add = e.target.closest('.add-btn');
  if (add) {
    if (!add.disabled) addToCart(add.dataset.id, 1, add);
    else toast('这个暂时售罄，点详情可设置到货提醒');
    return;
  }
  const card = e.target.closest('.card');
  if (card) {
    const p = PRODUCTS.find((x) => x.id === card.dataset.id);
    if (p) openQuickView(p);
  }
});
$('#searchHint').addEventListener('click', (e) => {
  if (e.target.closest('#clearSearch')) {
    state.search = '';
    $('#searchInput').value = '';
    renderGrid();
  }
});

/* ---------- 快速查看 ---------- */
let qvProduct = null, qvQty = 1;
function openQuickView(p) {
  qvProduct = p;
  qvQty = 1;
  $('#qvMedia').innerHTML = fruitHTML(p.cls);
  $('#qvMedia').className = `qv-media cm-${p.cat}`;
  $('#qvCat').textContent = CAT_NAMES[p.cat];
  $('#qvName').textContent = p.name;
  $('#qvStars').textContent = stars(p.rating);
  $('#qvSold').textContent = `${p.rating} · 已售 ${p.sold ? p.sold.toLocaleString() : '—'}`;
  $('#qvPrice').innerHTML = yuan(p.price) + (p.was ? `<s>${yuan(p.was)}</s>` : '') + `<small> /${p.unit}</small>`;
  $('#qvDesc').textContent = p.desc;
  $('#qvSpec').innerHTML = p.spec.map((s) => `<span>${s}</span>`).join('');
  $('#qvQty').textContent = qvQty;
  const addBtn = $('#qvAdd');
  addBtn.disabled = !!p.soldOut;
  addBtn.textContent = p.soldOut ? '已售罄 · 到货提醒' : '加入购物篮';
  showLayer(quickView);
}
$('#qvClose').addEventListener('click', hideLayers);
$('#qvMinus').addEventListener('click', () => { qvQty = Math.max(1, qvQty - 1); $('#qvQty').textContent = qvQty; });
$('#qvPlus').addEventListener('click', () => { qvQty = Math.min(99, qvQty + 1); $('#qvQty').textContent = qvQty; });
$('#qvAdd').addEventListener('click', () => {
  if (!qvProduct) return;
  if (qvProduct.soldOut) { toast('已登记到货提醒（演示）'); hideLayers(); return; }
  addToCart(qvProduct.id, qvQty, $('#qvAdd'));
  hideLayers();
  openCart();
});

/* ---------- 购物车 ---------- */
function cartEntries() {
  return Object.entries(state.cart)
    .map(([id, qty]) => ({ p: PRODUCTS.find((x) => x.id === id), qty }))
    .filter((x) => x.p);
}
function cartSum() { return cartEntries().reduce((s, { p, qty }) => s + p.price * qty, 0); }
function cartSize() { return cartEntries().reduce((s, { qty }) => s + qty, 0); }
function discountFor(sum) {
  const hit = DISCOUNTS.find((d) => sum >= d.over);
  return hit ? hit.off : 0;
}

function addToCart(id, qty, fromEl) {
  state.cart[id] = (state.cart[id] || 0) + qty;
  saveCart();
  renderCart();
  if (fromEl && !reduced) flyToCart(fromEl, PRODUCTS.find((p) => p.id === id));
  bumpBadge();
  toast(`已加入购物篮：${PRODUCTS.find((p) => p.id === id).name.split(' ')[0]}`);
}
function flyToCart(fromEl, product) {
  const from = fromEl.getBoundingClientRect();
  const to = $('#cartBtn').getBoundingClientRect();
  const fly = document.createElement('div');
  fly.className = 'fly-fruit';
  fly.textContent = product.seed;
  fly.style.left = (from.left + from.width / 2 - 13) + 'px';
  fly.style.top = (from.top + from.height / 2 - 13) + 'px';
  document.body.appendChild(fly);
  requestAnimationFrame(() => {
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    fly.style.transform = `translate(${dx}px, ${dy}px) scale(.25) rotate(300deg)`;
    fly.style.opacity = '.2';
  });
  setTimeout(() => fly.remove(), 750);
}
function bumpBadge() {
  const badge = $('#cartBadge');
  badge.classList.remove('bump');
  void badge.offsetWidth;
  badge.classList.add('bump');
}

function renderCart() {
  const entries = cartEntries();
  const size = cartSize();
  const sum = cartSum();
  const discount = discountFor(sum);

  const badge = $('#cartBadge');
  badge.hidden = size === 0;
  badge.textContent = size > 99 ? '99+' : size;
  $('#cartCount').textContent = size ? `(${size} 件)` : '';

  // 包邮进度
  const left = FREE_SHIP - sum;
  $('#shipFill').style.width = Math.min(100, (sum / FREE_SHIP) * 100) + '%';
  $('#shipMsg').innerHTML = sum <= 0 ? '🚚 满 ¥39 包邮 · 满 ¥59 减 10 · 满 ¥99 减 25'
    : left > 0 ? `再买 <strong>${yuan(left)}</strong> 即可包邮` : '🎉 已享 <strong>包邮</strong>';
  // 满减提示
  const next = [...DISCOUNTS].reverse().find((d) => sum < d.over);
  $('#discountMsg').innerHTML = discount > 0
    ? `已享满减 <strong>-¥${discount}</strong>${next ? `，再买 ${yuan(next.over - sum)} 可减 ¥${next.off}` : ' · 已是最高档优惠'}`
    : next ? `再买 <strong>${yuan(next.over - sum)}</strong> 可减 ¥${next.off}` : '';

  const items = $('#cartItems');
  const foot = $('#cartFoot');
  if (!entries.length) {
    items.innerHTML = `<div class="cart-empty"><span class="icon">🧺</span>购物篮还是空的<br><small>今天的草莓和沃柑都很新鲜</small></div>`;
    foot.style.display = 'none';
    return;
  }
  foot.style.display = '';
  items.innerHTML = entries.map(({ p, qty }) => `
    <div class="cart-item" data-id="${p.id}">
      <div class="ci-media">${fruitHTML(p.cls)}</div>
      <div>
        <p class="ci-name">${p.name}</p>
        <p class="ci-price">${yuan(p.price)} / ${p.unit}</p>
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
    </div>`).join('');
  $('#cartSubtotal').textContent = yuan2(sum);
  $('#discountRow').hidden = discount <= 0;
  $('#cartDiscount').textContent = `-¥${discount}`;
  $('#cartTotal').textContent = yuan2(Math.max(0, sum - discount));
}
$('#cartItems').addEventListener('click', (e) => {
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
let clearArmed = false;
$('#cartClear').addEventListener('click', () => {
  if (!cartSize()) { toast('购物篮已经是空的'); return; }
  if (!clearArmed) {
    clearArmed = true;
    toast('再点一次 🗑 确认清空');
    setTimeout(() => { clearArmed = false; }, 2600);
    return;
  }
  state.cart = {};
  clearArmed = false;
  saveCart();
  renderCart();
  toast('购物篮已清空');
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
$('#cartBtn').addEventListener('click', openCart);
$('#cartClose').addEventListener('click', hideLayers);

/* ---------- 弹层管理 ---------- */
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
  requestAnimationFrame(() => layer.classList.add('open'));
  showOverlay();
  document.body.classList.add('locked');
}
function hideLayers() {
  closeCart();
  [quickView, checkoutModal].forEach((m) => { m.classList.remove('open'); setTimeout(() => { m.hidden = true; }, 280); });
  hideOverlay();
  document.body.classList.remove('locked');
}
overlay.addEventListener('click', hideLayers);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideLayers(); });

/* ---------- 结算流程 ---------- */
let coStep = 1;
$('#checkoutBtn').addEventListener('click', () => {
  if (!cartSize()) { toast('购物篮是空的，先去挑点水果'); return; }
  coStep = 1;
  closeCart();
  renderCheckout();
  showLayer(checkoutModal);
});
$('#coClose').addEventListener('click', hideLayers);

function setCoSteps() {
  $$('.co-step').forEach((s) => {
    const n = +s.dataset.step;
    s.classList.toggle('active', n === coStep);
    s.classList.toggle('done', n < coStep);
  });
}
function renderCheckout() {
  setCoSteps();
  const body = $('#coBody');
  if (coStep === 1) {
    const entries = cartEntries();
    const sum = cartSum();
    const discount = discountFor(sum);
    body.innerHTML = `
      <div class="co-list">
        ${entries.map(({ p, qty }) => `<div class="co-line"><span><span class="n">${p.name}</span><small>× ${qty}</small></span><span class="p">${yuan(p.price * qty)}</span></div>`).join('')}
      </div>
      <div class="co-sum">
        <div class="cf-row"><span>商品小计</span><span>${yuan2(sum)}</span></div>
        ${discount ? `<div class="cf-row discount"><span>满减优惠</span><span style="color:var(--red);font-weight:700">-¥${discount}</span></div>` : ''}
        <div class="cf-row"><span>运费</span><span>${sum >= FREE_SHIP ? '免运费 🎉' : '¥6.00'}</span></div>
        <div class="cf-row total"><span>应付合计</span><strong>${yuan2(Math.max(0, sum - discount) + (sum >= FREE_SHIP ? 0 : 6))}</strong></div>
      </div>
      <div class="co-nav"><button class="btn btn-primary btn-lg" id="coNext1">下一步 · 填写配送</button></div>`;
    $('#coNext1').addEventListener('click', () => { coStep = 2; renderCheckout(); });
  } else if (coStep === 2) {
    body.innerHTML = `
      <div class="co-field"><label for="coName">收货人</label><input id="coName" placeholder="如：桃桃妈妈"><p class="co-err" id="errCoName"></p></div>
      <div class="co-field"><label for="coPhone">手机号</label><input id="coPhone" maxlength="11" placeholder="冷链配送前会电话联系"><p class="co-err" id="errCoPhone"></p></div>
      <div class="co-field"><label for="coAddr">收货地址</label><textarea id="coAddr" rows="2" placeholder="小区 / 楼栋 / 门牌号，放驿站或门口请备注"></textarea><p class="co-err" id="errCoAddr"></p></div>
      <div class="co-nav">
        <button class="btn btn-line" id="coBack">上一步</button>
        <button class="btn btn-primary btn-lg" id="coPay">提交订单</button>
      </div>`;
    $('#coBack').addEventListener('click', () => { coStep = 1; renderCheckout(); });
    $('#coPay').addEventListener('click', submitOrder);
  } else {
    const orderId = 'BF' + Date.now().toString().slice(-8);
    const eta = new Date(Date.now() + 36 * 3600 * 1000);
    body.innerHTML = `
      <div class="co-success">
        <div class="co-check">✓</div>
        <h3>下单成功！</h3>
        <p>果农已经在分拣你的水果了。<br>预计 <b style="color:var(--green-d)">${eta.getMonth() + 1}月${eta.getDate()}日 ${eta.getHours()}:00</b> 前冷链送达。</p>
        <div class="co-orderid">订单号 ${orderId}</div>
        <div class="co-nav"><button class="btn btn-primary btn-lg" id="coDone">继续逛 →</button></div>
      </div>`;
    $('#coDone').addEventListener('click', hideLayers);
  }
}
function submitOrder() {
  const name = $('#coName'), phone = $('#coPhone'), addr = $('#coAddr');
  let ok = true;
  const check = (input, errEl, valid, msg) => {
    errEl.textContent = valid ? '' : msg;
    input.closest('.co-field').classList.toggle('invalid', !valid);
    if (!valid) ok = false;
  };
  check(name, $('#errCoName'), name.value.trim().length >= 2, '请填写收货人称呼');
  check(phone, $('#errCoPhone'), /^1[3-9]\d{9}$/.test(phone.value.trim()), '请填写正确的 11 位手机号');
  check(addr, $('#errCoAddr'), addr.value.trim().length >= 6, '地址再写详细一点（至少 6 个字）');
  if (!ok) return;
  const btn = $('#coPay');
  btn.disabled = true;
  btn.textContent = '提交中…';
  setTimeout(() => {
    state.cart = {};
    saveCart();
    renderCart();
    coStep = 3;
    renderCheckout();
  }, 1100);
}

/* ---------- 数字滚动 ---------- */
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    countIO.unobserve(en.target);
    const el = en.target, target = +el.dataset.count;
    if (reduced) { el.textContent = target; return; }
    const t0 = performance.now();
    (function tick(t) {
      const k = Math.min(1, (t - t0) / 1300);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  });
}, { threshold: .5 });
$$('[data-count]').forEach((el) => countIO.observe(el));

/* ---------- 导航 / 滚动显现 ---------- */
addEventListener('scroll', () => $('#siteHeader').classList.toggle('scrolled', scrollY > 8), { passive: true });
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('visible');
    io.unobserve(en.target);
  });
}, { threshold: .12 });
$$('.reveal').forEach((el) => io.observe(el));

/* ---------- 初始化 ---------- */
renderFlash();
renderGrid();
renderCart();
