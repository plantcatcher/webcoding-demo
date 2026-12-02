/* 野 cups · 咖啡馆点单页 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const dishes = [
  { id: 1, name: '拿铁', cat: 'espresso', catName: 'ESPRESSO', emoji: '☕', price: 28, desc: '双份浓缩 + 丝滑牛奶，坚果与焦糖的温柔收尾。', tag: '招牌' },
  { id: 2, name: '澳白', cat: 'espresso', catName: 'ESPRESSO', emoji: '🥛', price: 30, desc: '短笛杯型，奶泡更薄，咖啡味更集中。', tag: '' },
  { id: 3, name: '美式', cat: 'espresso', catName: 'ESPRESSO', emoji: '🖤', price: 24, desc: '双份浓缩加热水，干净直接的一杯。', tag: '' },
  { id: 4, name: '卡布奇诺', cat: 'espresso', catName: 'ESPRESSO', emoji: '☕', price: 28, desc: '厚厚一层绵密奶泡，撒上可可粉。', tag: '' },
  { id: 5, name: '耶加雪菲 手冲', cat: 'filter', catName: 'FILTER', emoji: '🫗', price: 32, desc: '水洗批次，茉莉花香、柑橘与红茶尾韵。', tag: '今日豆' },
  { id: 6, name: '哥伦比亚 手冲', cat: 'filter', catName: 'FILTER', emoji: '🫖', price: 30, desc: '中深烘焙，黑巧、杏仁与淡淡果酸。', tag: '' },
  { id: 7, name: '冷萃', cat: 'filter', catName: 'FILTER', emoji: '🧊', price: 30, desc: '12 小时低温慢萃，甜感高、酸度低。', tag: '夏日限定' },
  { id: 8, name: '抹茶拿铁', cat: 'non', catName: 'NON-COFFEE', emoji: '🍵', price: 32, desc: '宇治抹茶 + 鲜奶，微苦回甘。', tag: '' },
  { id: 9, name: '热可可', cat: 'non', catName: 'NON-COFFEE', emoji: '🍫', price: 28, desc: '70% 黑巧克力，冬天最适合捧在手里。', tag: '' },
  { id: 10, name: '气泡柠檬水', cat: 'non', catName: 'NON-COFFEE', emoji: '🍋', price: 22, desc: '自制糖渍柠檬 + 气泡水，清爽解腻。', tag: '' },
  { id: 11, name: '可颂', cat: 'food', catName: 'BAKERY', emoji: '🥐', price: 18, desc: '每日现烤，层次分明，配咖啡刚刚好。', tag: '现烤' },
  { id: 12, name: '巴斯克芝士蛋糕', cat: 'food', catName: 'BAKERY', emoji: '🍰', price: 26, desc: '焦香表面，内里绵密，甜度克制。', tag: '' },
];
let cart = [];
let current = null;
let qty = 1;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(el.timer); el.timer = setTimeout(() => el.classList.remove('show'), 1900);
}
function renderMenu(cat = 'all') {
  const list = dishes.filter((d) => cat === 'all' || d.cat === cat);
  $('#menuGrid').innerHTML = list.map((d) => `<article class="dish" data-id="${d.id}">
    <div class="dish-ico">${d.emoji}</div>
    <div class="dish-info"><b>${d.name}${d.tag ? `<span class="dish-tag">${d.tag}</span>` : ''}</b><small>${d.desc}</small><strong>¥ ${d.price}</strong></div>
  </article>`).join('');
  $$('.dish', $('#menuGrid')).forEach((el) => el.addEventListener('click', () => openSheet(+el.dataset.id)));
}
function price() { return current.price + (selectedMilk === 1 ? 4 : 0); }
let selectedTemp = 0, selectedMilk = 0;
function updateTotal() { $('#addTotal').textContent = (price() * qty).toFixed(0); }
function openSheet(id) {
  current = dishes.find((d) => d.id === id); qty = 1; selectedTemp = 0; selectedMilk = 0;
  $('#dishEmoji').textContent = current.emoji; $('#dishCat').textContent = current.catName;
  $('#dishName').textContent = current.name; $('#dishDesc').textContent = current.desc;
  $('#dishPrice').textContent = current.price; $('#qty').textContent = qty;
  $$('#tempOpts button').forEach((b, i) => b.classList.toggle('active', i === 0));
  $$('#milkOpts button').forEach((b, i) => b.classList.toggle('active', i === 0));
  updateTotal(); $('#sheet').classList.add('open'); $('#sheet').setAttribute('aria-hidden', 'false'); $('#mask').hidden = false;
}
function closeSheet() { $('#sheet').classList.remove('open'); $('#sheet').setAttribute('aria-hidden', 'true'); $('#mask').hidden = true; }
function closeCart() { $('#cart').classList.remove('open'); $('#cart').setAttribute('aria-hidden', 'true'); }
function renderCart() {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  $('#cartBody').innerHTML = cart.length ? cart.map((i, idx) => `<div class="cart-item">
    <span class="dish-ico">${i.emoji}</span><div><b>${i.name}</b><small>${i.temp} · ${i.milk} · ×${i.qty}</small></div><strong>¥ ${i.price * i.qty}</strong>
    <button data-idx="${idx}" aria-label="移除" style="background:none;border:0;color:var(--muted);font-size:17px">×</button></div>`).join('') : '<p class="cart-empty">还没有点单。<br>挑一杯喜欢的吧 ☕</p>';
  $$('#cartBody button').forEach((b) => b.addEventListener('click', () => { cart.splice(+b.dataset.idx, 1); renderCart(); }));
  $('#cartTotal').textContent = '¥ ' + total;
}
function flyCoffee(x, y) {
  const el = $('#coffeeFloat'); el.style.left = x + 'px'; el.style.top = y + 'px';
  el.animate([{ opacity: 0, transform: 'translateY(0) scale(.6)' }, { opacity: 1, transform: 'translateY(-30px) scale(1.2)', offset: .3 }, { opacity: 0, transform: 'translateY(-80px) scale(.8)' }], { duration: 900, easing: 'ease-out' });
}
function init() {
  renderMenu(); renderCart();
  $('#ticker').innerHTML += $('#ticker').innerHTML;
  $('#tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    $$('#tabs button').forEach((b) => b.classList.toggle('active', b === btn));
    renderMenu(btn.dataset.cat);
  });
  $('#tempOpts').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    selectedTemp = $$('#tempOpts button').indexOf(btn);
    $$('#tempOpts button').forEach((b) => b.classList.toggle('active', b === btn));
  });
  $('#milkOpts').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    selectedMilk = $$('#milkOpts button').indexOf(btn);
    $$('#milkOpts button').forEach((b) => b.classList.toggle('active', b === btn)); updateTotal();
  });
  $('#minus').addEventListener('click', () => { qty = Math.max(1, qty - 1); $('#qty').textContent = qty; updateTotal(); });
  $('#plus').addEventListener('click', () => { qty = Math.min(20, qty + 1); $('#qty').textContent = qty; updateTotal(); });
  $('#addBtn').addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect(); flyCoffee(r.left + r.width / 2, r.top);
    cart.push({ name: current.name, emoji: current.emoji, price: price(), qty, temp: $$('#tempOpts button')[selectedTemp].textContent, milk: $$('#milkOpts button')[selectedMilk].textContent });
    const name = current.name;
  renderCart(); closeSheet(); toast(`已加入 ${qty} 份 ${name}`);
  });
  $('#sheetX').addEventListener('click', closeSheet);
  $('#mask').addEventListener('click', closeSheet);
  $('#cartX').addEventListener('click', closeCart);
  $('.order-btn').addEventListener('click', (e) => { e.preventDefault(); closeSheet(); $('#cart').classList.add('open'); $('#cart').setAttribute('aria-hidden', 'false'); });
  $('#checkout').addEventListener('click', () => {
    if (!cart.length) return toast('先挑一杯再结账吧');
    toast('演示页面：订单已提交（模拟）'); cart = []; renderCart(); closeCart();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeSheet(); closeCart(); } });
}
init();
