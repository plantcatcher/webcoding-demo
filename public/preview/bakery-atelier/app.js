const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}
function animateNum(el, end, suffix = '') {
  if (reduce) { el.textContent = end + suffix; return; }
  const start = performance.now(), dur = 1100;
  const step = t => {
    const p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(end * e) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function observeReveal() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .08 });
  $$('.product,.story-inner,.cart-card,.note').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

// 倒计时：到下一个出炉时段
const bakeTimes = [7.5, 10, 15];
function nextBake() {
  const now = new Date(), h = now.getHours() + now.getMinutes() / 60;
  const next = bakeTimes.find(t => t > h) ?? bakeTimes[0] + 24;
  const target = new Date(now); target.setHours(Math.floor(next), (next % 1) * 60, 0, 0);
  if (next >= 24) target.setDate(target.getDate() + 1);
  return target;
}
let target = nextBake();
function tickTimer() {
  let diff = Math.max(0, Math.floor((target - new Date()) / 1000));
  if (diff === 0) {
    target = nextBake();
    $$('.product').forEach(p => { const s = p.querySelector('.stock'); if (s) s.textContent = '🔥 刚出炉'; });
    $('#ovenStatus').textContent = '新鲜出炉 · 面包架上冒着热气';
    toast('叮！新一炉面包出炉了 🔥');
    diff = Math.floor((target - new Date()) / 1000);
  }
  const hh = String(Math.floor(diff / 3600)).padStart(2, '0');
  const mm = String(Math.floor(diff % 3600 / 60)).padStart(2, '0');
  const ss = String(diff % 60).padStart(2, '0');
  $('#timer').textContent = `${hh}:${mm}:${ss}`;
  $('#ovenPill').textContent = `🔥 下一炉 ${hh}:${mm}`;
}
tickTimer(); setInterval(tickTimer, 1000);
let notified = false;
$('#notifyBtn').addEventListener('click', () => {
  notified = !notified;
  $('#notifyBtn').textContent = notified ? '🔔 已提醒我 · 点击取消' : '🔔 出炉提醒我';
  toast(notified ? '好，出炉前 5 分钟会弹窗提醒你' : '已取消提醒');
});

const products = [
  { id: 'croissant', name: '黄油可颂', desc: '48 小时低温慢发，层层都是看得见的黄油香。', price: 18, shape: 'p-croissant', cat: '面包', color: '#f9e9d0' },
  { id: 'bread', name: '乡村欧包', desc: '全麦天然酵种，外脆内软，切片配橄榄油。', price: 32, shape: 'p-bread', cat: '面包', color: '#f2dfc0' },
  { id: 'cake', name: '草莓戚风', desc: '当日鲜奶油与东魁草莓，甜度刚刚好。', price: 28, shape: 'p-cake', cat: '甜点', color: '#ffe4e6' },
  { id: 'cookie', name: '海盐巧克力曲奇', desc: '法国可可粉与一点点海盐，烤到边缘微焦。', price: 22, shape: 'p-cookie', cat: '甜点', color: '#f3e0cb' },
  { id: 'roll', name: '抹茶奶酥卷', desc: '宇治抹茶混奶酥，微苦回甘，不腻。', price: 26, shape: 'p-roll', cat: '甜点', color: '#e2ecd8' },
  { id: 'scone', name: '伯爵茶司康', desc: '伯爵茶碎与葡萄干，配一球凝脂奶油。', price: 20, shape: 'p-scone', cat: '面包', color: '#f0e5cf' },
  { id: 'muffin', name: '蓝莓玛芬', desc: '颗颗爆浆的蓝莓，早餐配一杯热美式。', price: 16, shape: 'p-cake', cat: '甜点', color: '#e5e0f2' },
  { id: 'toast', name: '厚切吐司', desc: '牛奶和面，厚切 3cm，煎一下外酥里软。', price: 24, shape: 'p-bread', cat: '面包', color: '#faedcf' },
];
const filters = ['全部', '面包', '甜点'];
let active = '全部';
$('#filters').innerHTML = filters.map(f => `<button class="${f === active ? 'active' : ''}" data-f="${f}">${f}</button>`).join('');
function renderProducts() {
  $('#productGrid').innerHTML = products.map(p => `
    <article class="product ${active !== '全部' && p.cat !== active ? 'hide' : ''}">
      <span class="stock">今日现烤 · 余 ${p.id.length + 3} 份</span>
      <div class="product-visual" style="background:${p.color}"><div class="pastry ${p.shape}"></div></div>
      <div class="product-body"><h3>${p.name}</h3><p>${p.desc}</p>
        <div class="product-foot"><b>¥${p.price}</b><button class="add-btn" data-id="${p.id}">+ 加入篮子</button></div>
      </div>
    </article>`).join('');
}
renderProducts();
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  active = b.dataset.f;
  $$('#filters button').forEach(x => x.classList.toggle('active', x === b));
  renderProducts();
  observeReveal();
});

const cart = new Map();
function renderCart() {
  const entries = [...cart.entries()];
  const total = entries.reduce((s, [id, q]) => s + products.find(p => p.id === id).price * q, 0);
  const count = entries.reduce((s, [, q]) => s + q, 0);
  $('#cartCount').textContent = count;
  $('#cartTotal').textContent = '¥' + total;
  $('#drawerTotal').textContent = '¥' + total;
  const html = entries.length ? entries.map(([id, q]) => {
    const p = products.find(x => x.id === id);
    return `<div class="cart-item"><span>${p.name}</span><span class="qty"><button data-act="minus" data-id="${id}">−</button>${q}<button data-act="plus" data-id="${id}">+</button></span><b>¥${p.price * q}</b></div>`;
  }).join('') : '<p class="empty">篮子还是空的，去挑几个刚出炉的吧 🥐</p>';
  $('#cartItems').innerHTML = html; $('#drawerItems').innerHTML = html;
}
renderCart();
function addToCart(id) {
  cart.set(id, (cart.get(id) || 0) + 1); renderCart();
  toast(`「${products.find(p => p.id === id).name}」已放进篮子`);
}
$('#productGrid').addEventListener('click', e => {
  const b = e.target.closest('.add-btn'); if (b) addToCart(b.dataset.id);
});
function handleQty(e) {
  const b = e.target.closest('button[data-act]'); if (!b) return;
  const id = b.dataset.id, q = (cart.get(id) || 0) + (b.dataset.act === 'plus' ? 1 : -1);
  if (q <= 0) cart.delete(id); else cart.set(id, q);
  renderCart();
}
$('#cartItems').addEventListener('click', handleQty);
$('#drawerItems').addEventListener('click', handleQty);
function toggleDrawer(open) {
  $('#drawer').classList.toggle('open', open); $('#overlay').classList.toggle('show', open);
}
$('#cartBtn').addEventListener('click', () => toggleDrawer(true));
$('#closeDrawer').addEventListener('click', () => toggleDrawer(false));
$('#overlay').addEventListener('click', () => toggleDrawer(false));
function checkout() {
  if (!cart.size) { toast('篮子还是空的，先挑几个面包吧'); return; }
  toggleDrawer(false);
  toast(`订单已提交 · 编号 MB${Math.floor(100000 + Math.random() * 900000)}，当日送达`);
  cart.clear(); renderCart();
}
$('#checkoutBtn').addEventListener('click', checkout);
$('#drawerCheckout').addEventListener('click', checkout);

$('#storyBtn').addEventListener('click', () => {
  const ex = $('#storyExtra'); ex.classList.toggle('show');
  $('#storyBtn').textContent = ex.classList.contains('show') ? '收起故事 ↑' : '读完整故事 →';
});

const notes = [
  { b: '「第一次买可颂，加热后满屋都是黄油味。」', s: '—— 小满 · 滨江' },
  { b: '「老板真的记得我所以要少糖！」', s: '—— 阿哲 · 拱墅' },
  { b: '「周日早上排队 20 分钟，值。」', s: '—— 林林 · 西湖' },
  { b: '「司康配奶油，是我一周的动力。」', s: '—— 小周 · 余杭' },
];
$('#notes').innerHTML = notes.map(n => `<div class="note"><b>${n.b}</b>${n.s}</div>`).join('');

addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#menu').addEventListener('click', () => $('#links').classList.toggle('open'));
$('#links').addEventListener('click', e => { if (e.target.tagName === 'A') $('#links').classList.remove('open'); });
$$('[data-count]').forEach(el => {
  const io = new IntersectionObserver(es => {
    if (es[0].isIntersecting) { animateNum(el, +el.dataset.count, '+'); io.disconnect(); }
  }, { threshold: .5 });
  io.observe(el);
});
observeReveal();
