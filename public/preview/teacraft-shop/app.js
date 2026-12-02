/* ===== 一盏 TEACRAFT 手作茶器 ===== */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('#toastWrap').appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = '.3s'; setTimeout(() => el.remove(), 320); }, 2000);
}

/* ---------- 数据 ---------- */
/* cls: v-zisha/v-zhuni/v-duanni(紫砂壶形) v-jianzhan/v-zhegu/v-yaobian(建盏形) v-gaiwan/v-qinghua/v-ruyao(盖碗形) v-pitcher/v-yebei(公道形) v-tin v-pet */
const PRODUCTS = [
  { id: 'shipiao', name: '子冶石瓢 · 底槽清', cat: 'zisha', price: 680, was: 820, unit: '把', rating: 4.9, sold: 412, tag: '热卖', cls: 'v-zisha',
    desc: '沈师傅亲工石瓢，黄龙山四号井底槽清。壶身由全手工拍打成形，三角骨架挺括，出水如油、断水无痕。底款「敬亭手制」，附手写证书与拓片。',
    spec: ['容量 240ml', '泥料 底槽清', '全手工', '窑温 1180°C'],
    crafts: { '泥料': '黄龙山底槽清原矿', '工艺': '全手工拍打身筒', '出水': '网孔 14 眼 · 暴爽', '养护': '宜泡熟普、岩茶' } },
  { id: 'xishi', name: '西施乳壶 · 赵庄朱泥', cat: 'zisha', price: 560, was: null, unit: '把', rating: 4.8, sold: 368, tag: null, cls: 'v-zhuni',
    desc: '小煤窑朱泥的姊妹矿，收缩比大、十窑九皱，烧成后壶身泛绸缎光。壶形圆融如少女捧心，专为高香乌龙而生，聚香效果一绝。',
    spec: ['容量 180ml', '泥料 赵庄朱泥', '全手工', '窑温 1160°C'],
    crafts: { '泥料': '赵庄朱泥原矿', '工艺': '全手工 · 收缩 25%', '出水': '独孔配滤网', '养护': '宜泡铁观音、单丛' } },
  { id: 'fanggu', name: '仿古壶 · 原矿段泥', cat: 'zisha', price: 520, was: 640, unit: '把', rating: 4.7, sold: 236, tag: null, cls: 'v-duanni',
    desc: '段泥仿古，砂感分明如梨皮。器型取自清代邵大亨，扁圆饱满、口盖严密。段泥性喜清茶，养壶半年即现温润如玉的包浆。',
    spec: ['容量 220ml', '泥料 原矿段泥', '半手工精修', '窑温 1180°C'],
    crafts: { '泥料': '原矿段泥', '工艺': '半手工 · 明针三遍', '出水': '网孔 9 眼', '养护': '宜泡生普、白茶' } },
  { id: 'shukou', name: '束口盏 · 兔毫', cat: 'jianzhan', price: 380, was: null, unit: '盏', rating: 4.9, sold: 523, tag: '热卖', cls: 'v-jianzhan',
    desc: '建阳水吉镇龙窑柴烧，正统束口器型。釉面条纹如兔毫垂流，银褐相间。宋徽宗所谓「盏色贵青黑，玉毫条达者为上」，说的就是它。',
    spec: ['容量 120ml', '釉色 兔毫', '柴烧龙窑', '窑温 1300°C'],
    crafts: { '产地': '建阳水吉 · 龙窑柴烧', '工艺': '铁胎 · 正烧 13 小时', '斑纹': '银褐兔毫垂流', '养护': '宜点茶、普洱' } },
  { id: 'zhegu', name: '敛口盏 · 鹧鸪斑', cat: 'jianzhan', price: 460, was: 560, unit: '盏', rating: 4.8, sold: 287, tag: '新品', cls: 'v-zhegu',
    desc: '油滴系中的上品，斑点圆润如鹧鸪胸前羽斑，错落有致。自然窑变、每一只的斑纹分布都不重复，附窑口编号证书。',
    spec: ['容量 100ml', '釉色 鹧鸪斑', '柴烧龙窑', '窑温 1320°C'],
    crafts: { '产地': '建阳水吉', '工艺': '松柴烧制 · 落灰成釉', '斑纹': '油滴鹧鸪斑', '养护': '宜老白茶、黑茶' } },
  { id: 'yaobian', name: '敞口盏 · 窑变蓝珀', cat: 'jianzhan', price: 680, was: null, unit: '盏', rating: 5.0, sold: 96, tag: '新品', cls: 'v-yaobian',
    desc: '一窑千变，唯蓝珀难得。盏心在光下浮出蓝紫色晕彩，如深海夜光。每窑成品率不足一成，本批仅余两只。',
    spec: ['容量 110ml', '釉色 窑变蓝珀', '柴烧龙窑', '窑温 1320°C'],
    crafts: { '产地': '建阳水吉', '工艺': '窑变天成 · 无法复刻', '斑纹': '蓝紫晕彩', '养护': '宜白茶、生普' } },
  { id: 'qinghua', name: '青花缠枝莲盖碗', cat: 'gaiwan', price: 168, was: 210, unit: '套', rating: 4.7, sold: 864, tag: '热卖', cls: 'v-qinghua',
    desc: '德化高白瓷，手工绘缠枝莲纹，釉下青花发色沉稳。撇口外翻防烫，碗、盖、托三才齐备——盖为天、托为地、碗为人。',
    spec: ['容量 110ml', '瓷质 德化高白', '手绘青花', '窑温 1300°C'],
    crafts: { '瓷质': '德化高白瓷', '工艺': '釉下手绘青花', '器型': '三才盖碗 · 撇口防烫', '适配': '绿茶、白茶皆宜' } },
  { id: 'ruyao', name: '汝窑天青盖碗', cat: 'gaiwan', price: 298, was: null, unit: '套', rating: 4.9, sold: 342, tag: null, cls: 'v-ruyao',
    desc: '「雨过天青云破处」的那抹颜色。玛瑙入釉，釉面开片如蝉翼，用久了茶线渗入开片，每只碗都会长出独一无二的纹路地图。',
    spec: ['容量 120ml', '釉色 天青开片', '玛瑙入釉', '窑温 1280°C'],
    crafts: { '釉色': '天青 · 蝉翼开片', '工艺': '玛瑙入釉 · 支钉烧', '器型': '撇口宽沿', '适配': '茶汤养线，越久越美' } },
  { id: 'baijin', name: '白瓷圆融盖碗', cat: 'gaiwan', price: 98, was: 128, unit: '套', rating: 4.6, sold: 1240, tag: null, cls: 'v-gaiwan',
    desc: '入门茶友的第一只盖碗。德化白瓷素烧，无花无字，器型端正，撇口大不烫手。摔了不心疼，用顺手了却是案头最常拿的那只。',
    spec: ['容量 110ml', '瓷质 德化白瓷', '素烧无釉绘', '窑温 1280°C'],
    crafts: { '瓷质': '德化白瓷', '工艺': '素烧 · 极简无饰', '器型': '宽撇口 · 新手友好', '适配': '百搭茶类' } },
  { id: 'gongdao', name: '玉瓷公道杯 · 鹰嘴', cat: 'pitcher', price: 128, was: null, unit: '只', rating: 4.8, sold: 467, tag: null, cls: 'v-pitcher',
    desc: '鹰嘴流口经过七次改模，出汤聚拢成线、收汤一滴不挂。杯壁厚薄均匀，茶汤在里面像一块琥珀。公道杯者，均匀每一杯茶汤也。',
    spec: ['容量 200ml', '瓷质 玉瓷', '鹰嘴流口', '窑温 1300°C'],
    crafts: { '瓷质': '高温玉瓷', '工艺': '鹰嘴流 · 七次改模', '断水': '收汤不挂杯', '适配': '搭配各类主泡器' } },
  { id: 'yegongdao', name: '褐釉公道杯 · 拙器', cat: 'pitcher', price: 158, was: 198, unit: '只', rating: 4.7, sold: 203, tag: null, cls: 'v-yebei',
    desc: '粗陶褐釉，外壁保留拉坯时的指痕。拙朴的手感配上利落的水流，是老茶客偏爱的那种「不显摆」的器物。',
    spec: ['容量 180ml', '陶质 粗陶褐釉', '手拉坯', '窑温 1240°C'],
    crafts: { '陶质': '粗陶褐釉', '工艺': '手拉坯 · 留指痕', '断水': '鹰嘴断水利落', '适配': '老茶客日用之器' } },
  { id: 'tin', name: '锡盖密封茶仓', cat: 'ware', price: 218, was: null, unit: '只', rating: 4.8, sold: 356, tag: '补货', cls: 'v-tin',
    desc: '陶胎锡盖，盖口配食品级硅胶圈，倒置不漏气。半斤装岩茶刚好，放茶席上比铝箔袋体面一百倍。存茶、醒茶两相宜。',
    spec: ['容量 250g', '材质 陶胎锡盖', '硅胶密封', '高 14cm'],
    crafts: { '材质': '粗陶胎 · 纯锡盖', '工艺': '硅胶圈密封', '容量': '约半斤散茶', '用途': '存茶醒茶两宜' } },
  { id: 'pet', name: '金蟾茶宠 · 紫砂', cat: 'ware', price: 88, was: 108, unit: '只', rating: 4.6, sold: 590, tag: null, cls: 'v-pet',
    desc: '三足金蟾，口衔铜钱，紫砂粗砂手捏成形。每次喝茶用茶汤浇淋，日子久了通体油润发亮——茶席上的吉祥物，也是养心的功课。',
    spec: ['长约 9cm', '材质 紫砂粗砂', '手捏成形', '茶宠摆件'],
    crafts: { '材质': '紫砂粗砂', '工艺': '手捏 · 神态各异', '玩法': '茶汤浇淋养色', '寓意': '招财进宝' } },
  { id: 'hanwa', name: '汉瓦壶 · 老紫泥', cat: 'zisha', price: 720, was: null, unit: '把', rating: 4.9, sold: 0, tag: '售罄', soldOut: true, cls: 'v-zisha',
    desc: '上一窑的汉瓦已全部被订走。新泥正在陈腐，下一窑预计小雪前后开窑，可登记到货提醒。',
    spec: ['容量 260ml', '泥料 老紫泥', '全手工', '小雪开窑'],
    crafts: { '泥料': '陈腐三年老紫泥', '工艺': '全手工', '状态': '新窑烧制中', '预计': '小雪前后开窑' } },
];
const CAT_NAMES = { zisha: '紫砂壶', jianzhan: '建盏', gaiwan: '盖碗', pitcher: '公道杯', ware: '周边雅物' };
const FREE_SHIP = 299, SHIP_FEE = 12;
const DISCOUNTS = [{ over: 699, off: 80 }, { over: 399, off: 30 }];
const yuan = (n) => `¥${n.toFixed(n % 1 ? 2 : 0)}`;
const yuan2 = (n) => `¥${n.toFixed(2)}`;
const stars = (r) => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));

const SHAPE_OF = {
  'v-zisha': 'v-zisha', 'v-zhuni': 'v-zisha', 'v-duanni': 'v-zisha',
  'v-jianzhan': 'v-jianzhan', 'v-zhegu': 'v-jianzhan', 'v-yaobian': 'v-jianzhan',
  'v-gaiwan': 'v-gaiwan', 'v-qinghua': 'v-gaiwan', 'v-ruyao': 'v-gaiwan',
  'v-pitcher': 'v-pitcher', 'v-yebei': 'v-pitcher',
  'v-tin': 'v-tin', 'v-pet': 'v-pet',
};
function vesselHTML(cls) {
  const shape = SHAPE_OF[cls] || cls;
  const variant = shape === cls ? '' : ` ${cls}`;
  return `<div class="vessel ${shape}${variant}"><i class="knob"></i><i class="lid"></i><i class="rim"></i><i class="spout"></i><i class="handle"></i><i class="body"></i><i class="foot"></i></div>`;
}

/* ---------- 状态 ---------- */
const state = { cat: 'all', sort: 'featured', search: '', cart: loadCart() };
function loadCart() {
  try { return JSON.parse(localStorage.getItem('teacraft-cart') || '{}'); }
  catch { return {}; }
}
function saveCart() {
  try { localStorage.setItem('teacraft-cart', JSON.stringify(state.cart)); } catch {}
}

const grid = $('#productGrid');
const overlay = $('#overlay');
const cartDrawer = $('#cartDrawer');
const quickView = $('#quickView');

/* ---------- 商品网格 ---------- */
function visibleProducts() {
  let list = PRODUCTS.filter((p) => state.cat === 'all' || p.cat === state.cat);
  if (state.search) {
    const q = state.search.toLowerCase();
    list = list.filter((p) => p.name.toLowerCase().includes(q) || p.desc.includes(q) || CAT_NAMES[p.cat].includes(q) || p.spec.join('').includes(q));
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
    hint.innerHTML = `搜索「<b>${state.search}</b>」找到 <b>${list.length}</b> 件器物 <button class="chip" id="clearSearch" style="margin-left:8px;padding:4px 10px;font-size:11px">清除 ×</button>`;
  } else hint.hidden = true;
  grid.innerHTML = list.map((p) => `
    <article class="card" data-id="${p.id}">
      <div class="card-media cm-${p.cat}">
        ${p.tag ? `<span class="card-tag ${tagClass(p.tag)}">${p.tag}</span>` : ''}
        ${vesselHTML(p.cls)}
      </div>
      <div class="card-body">
        <h3 class="card-name">${p.name}</h3>
        <p class="card-meta"><span class="stars">${stars(p.rating)}</span> ${p.rating} · ${p.sold ? `${p.sold} 位茶友已入手` : '待开窑'}</p>
        <div class="card-foot">
          <p class="card-price">${yuan(p.price)}${p.was ? `<s>${yuan(p.was)}</s>` : ''}<small> /${p.unit}</small></p>
          <button class="add-btn" data-id="${p.id}" aria-label="放入茶篮" ${p.soldOut ? 'disabled' : ''}>${p.soldOut ? '✕' : '+'}</button>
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
  const add = e.target.closest('.add-btn');
  if (add) {
    if (!add.disabled) addToCart(add.dataset.id, 1, add);
    else toast('此器售罄，可在详情中登记到货提醒');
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

/* ---------- 器物详情 ---------- */
let qvProduct = null, qvQty = 1;
function openQuickView(p) {
  qvProduct = p;
  qvQty = 1;
  $('#qvMedia').innerHTML = vesselHTML(p.cls);
  $('#qvCat').textContent = CAT_NAMES[p.cat];
  $('#qvName').textContent = p.name;
  $('#qvStars').textContent = stars(p.rating);
  $('#qvSold').textContent = ` ${p.rating} · ${p.sold ? `${p.sold} 位茶友已入手` : '待开窑'}`;
  $('#qvPrice').innerHTML = yuan(p.price) + (p.was ? `<s>${yuan(p.was)}</s>` : '') + `<small> /${p.unit}</small>`;
  $('#qvDesc').textContent = p.desc;
  $('#qvSpec').innerHTML = p.spec.map((s) => `<span>${s}</span>`).join('');
  $('#qvCrafts').innerHTML = Object.entries(p.crafts).map(([k, v]) => `<div><b>${k}</b>${v}</div>`).join('');
  $('#qvQty').textContent = qvQty;
  const addBtn = $('#qvAdd');
  addBtn.disabled = !!p.soldOut;
  addBtn.textContent = p.soldOut ? '已售罄 · 登记到货提醒' : '放入茶篮';
  showLayer(quickView);
}
$('#qvClose').addEventListener('click', hideLayers);
$('#qvMinus').addEventListener('click', () => { qvQty = Math.max(1, qvQty - 1); $('#qvQty').textContent = qvQty; });
$('#qvPlus').addEventListener('click', () => { qvQty = Math.min(9, qvQty + 1); $('#qvQty').textContent = qvQty; });
$('#qvAdd').addEventListener('click', () => {
  if (!qvProduct) return;
  if (qvProduct.soldOut) { toast('已登记到货提醒，开窑第一时间告知（演示）'); hideLayers(); return; }
  addToCart(qvProduct.id, qvQty, $('#qvAdd'));
  hideLayers();
  openCart();
});

/* ---------- 茶篮 ---------- */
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
function shipFor(sum) { return sum >= FREE_SHIP || sum <= 0 ? 0 : SHIP_FEE; }

function addToCart(id, qty, fromEl) {
  state.cart[id] = (state.cart[id] || 0) + qty;
  saveCart();
  renderCart();
  if (fromEl && !reduced) flyToCart(fromEl);
  bumpBadge();
  toast(`已放入茶篮：${PRODUCTS.find((p) => p.id === id).name.split(' ·')[0]}`);
}
function flyToCart(fromEl) {
  const from = fromEl.getBoundingClientRect();
  const to = $('#cartBtn').getBoundingClientRect();
  const fly = document.createElement('div');
  fly.className = 'fly-tea';
  fly.textContent = '🍵';
  fly.style.left = (from.left + from.width / 2 - 13) + 'px';
  fly.style.top = (from.top + from.height / 2 - 13) + 'px';
  document.body.appendChild(fly);
  requestAnimationFrame(() => {
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    fly.style.transform = `translate(${dx}px, ${dy}px) scale(.2) rotate(280deg)`;
    fly.style.opacity = '.15';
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
  const ship = shipFor(sum);

  const badge = $('#cartBadge');
  badge.hidden = size === 0;
  badge.textContent = size > 99 ? '99+' : size;
  $('#cartCount').textContent = size ? `(${size} 件)` : '';

  const left = FREE_SHIP - sum;
  $('#shipFill').style.width = Math.min(100, (sum / FREE_SHIP) * 100) + '%';
  $('#shipMsg').innerHTML = sum <= 0 ? '🍵 满 ¥299 顺丰包邮 · 满 ¥399 减 30 · 满 ¥699 减 80'
    : left > 0 ? `再入 <strong>${yuan(left)}</strong> 即可包邮` : '🎉 已享 <strong>顺丰包邮</strong>';
  const next = [...DISCOUNTS].reverse().find((d) => sum < d.over);
  $('#discountMsg').innerHTML = discount > 0
    ? `已享满减 <strong>-¥${discount}</strong>${next ? `，再买 ${yuan(next.over - sum)} 可减 ¥${next.off}` : ' · 已是最高档优惠'}`
    : next ? `再买 <strong>${yuan(next.over - sum)}</strong> 可减 ¥${next.off}` : '';

  const items = $('#cartItems');
  const foot = $('#cartFoot');
  if (!entries.length) {
    items.innerHTML = `<div class="cart-empty"><span class="icon">🫖</span>茶篮还空着<br><small>好器配好茶，去架上看看</small></div>`;
    foot.style.display = 'none';
    return;
  }
  foot.style.display = '';
  items.innerHTML = entries.map(({ p, qty }) => `
    <div class="cart-item" data-id="${p.id}">
      <div class="ci-media">${vesselHTML(p.cls)}</div>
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
  $('#cartShip').textContent = ship === 0 ? '免运费 🎉' : yuan2(ship);
  $('#cartTotal').textContent = yuan2(Math.max(0, sum - discount + ship));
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
  if (!cartSize()) { toast('茶篮已经是空的'); return; }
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
  toast('茶篮已清空');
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
$('#checkoutBtn').addEventListener('click', () => {
  if (!cartSize()) { toast('茶篮是空的，先去挑件器物'); return; }
  toast('演示站点 · 结算流程从略，感谢赏识');
});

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
  [quickView].forEach((m) => { m.classList.remove('open'); setTimeout(() => { m.hidden = true; }, 280); });
  hideOverlay();
  document.body.classList.remove('locked');
}
overlay.addEventListener('click', hideLayers);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideLayers(); });

/* ---------- 养护手风琴 ---------- */
$$('#accordion .acc-head').forEach((head) => {
  head.addEventListener('click', () => {
    const item = head.closest('.acc-item');
    const isOpen = item.classList.contains('open');
    $$('#accordion .acc-item').forEach((it) => {
      it.classList.remove('open');
      it.querySelector('.acc-head').setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      item.classList.add('open');
      head.setAttribute('aria-expanded', 'true');
    }
  });
});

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
renderGrid();
renderCart();
