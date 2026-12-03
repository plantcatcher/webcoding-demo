/* 零碳小铺 · 环保超市电商 */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 商品数据：包装选项联动价格与减碳 ---------- */
const tags = [
  { key: 'all', name: '全部商品', count: 8 },
  { key: 'local', name: '本地农场', count: 4 },
  { key: 'bulk', name: '散装无包装', count: 5 },
  { key: 'refill', name: '空瓶可灌装', count: 2 },
  { key: 'season', name: '当季限定', count: 3 },
];
const goods = [
  { id: 1, name: '沙地胡萝卜', unit: '500g / 份', emoji: '🥕', tags: ['local', 'season'], options: [
    { label: '常规塑料膜', price: 12.8, carbon: 0 },
    { label: '无包装散装', price: 11.5, carbon: 85 },
    { label: '自带袋 + 无包装', price: 10.8, carbon: 130 },
  ] },
  { id: 2, name: '小番茄', unit: '300g / 盒', emoji: '🍅', tags: ['local', 'season'], options: [
    { label: '一次性塑料盒', price: 16.8, carbon: 0 },
    { label: '循环周转盒', price: 16.8, carbon: 120 },
    { label: '自带容器散装', price: 15.5, carbon: 180 },
  ] },
  { id: 3, name: '有机西兰花', unit: '1 颗约 400g', emoji: '🥦', tags: ['local'], options: [
    { label: '保鲜膜包裹', price: 9.8, carbon: 0 },
    { label: '无包装裸卖', price: 8.8, carbon: 60 },
  ] },
  { id: 4, name: '五谷杂粮包', unit: '500g / 袋', emoji: '🌾', tags: ['bulk'], options: [
    { label: '预装塑料袋', price: 22, carbon: 0 },
    { label: '散装称一斤', price: 19.5, carbon: 95 },
    { label: '自带罐散装', price: 18.8, carbon: 145 },
  ] },
  { id: 5, name: '烘焙杏仁', unit: '100g / 份', emoji: '🥜', tags: ['bulk'], options: [
    { label: '独立小包装', price: 26, carbon: 0 },
    { label: '散装称取', price: 23.5, carbon: 110 },
  ] },
  { id: 6, name: '柠檬草洗洁精', unit: '500ml', emoji: '🧴', tags: ['refill', 'bulk'], options: [
    { label: '新塑料瓶', price: 32, carbon: 0 },
    { label: '自带瓶灌装', price: 29, carbon: 210 },
    { label: '空瓶回收再灌', price: 27, carbon: 280 },
  ] },
  { id: 7, name: '燕麦奶', unit: '1L', emoji: '🥛', tags: ['refill'], options: [
    { label: '利乐砖', price: 19.8, carbon: 0 },
    { label: '自带瓶灌装', price: 17.8, carbon: 190 },
  ] },
  { id: 8, name: '秋月梨', unit: '2 颗约 500g', emoji: '🍐', tags: ['season', 'local'], options: [
    { label: '泡沫网套 + 袋', price: 18.8, carbon: 0 },
    { label: '无包装散装', price: 17.2, carbon: 75 },
    { label: '自带袋 + 无包装', price: 16.5, carbon: 115 },
  ] },
];
const tagName = { local: '本地农场', bulk: '散装无包装', refill: '空瓶可灌装', season: '当季限定' };
let activeTag = 'all';
const selections = new Map(goods.map((g) => [g.id, 0]));
const cart = new Map(); // key: id-optionIndex -> {id, oi, qty}

function renderTags() {
  $('#tagFilters').innerHTML = tags.map((t) => `<button type="button" data-v="${t.key}" class="${t.key === activeTag ? 'active' : ''}">${t.name} <span>${t.count}</span></button>`).join('');
}
function renderGoods() {
  const list = goods.filter((g) => activeTag === 'all' || g.tags.includes(activeTag));
  $('#goodsCount').textContent = `共 ${list.length} 件好物`;
  $('#goodsEmpty').hidden = list.length > 0;
  $('#goodsGrid').innerHTML = list.map((g, i) => `
    <article class="goods-card" data-id="${g.id}" style="animation-delay:${REDUCED ? 0 : i * 45}ms">
      <div class="goods-art"><div class="goods-tags">${g.tags.map((t) => `<span>${tagName[t]}</span>`).join('')}</div><span class="big-emoji">${g.emoji}</span></div>
      <div class="goods-info"><h3>${g.name}</h3><span class="unit">${g.unit}</span>
        <div class="package-opts" data-id="${g.id}">
          ${g.options.map((o, oi) => `<button type="button" data-oi="${oi}" class="${selections.get(g.id) === oi ? 'active' : ''}">${o.label}<b>¥${o.price.toFixed(1)} · ${o.carbon ? '减碳 ' + o.carbon + 'g' : '常规包装'}</b></button>`).join('')}
        </div>
        <div class="goods-foot"><span class="goods-price">¥<i>${g.options[selections.get(g.id)].price.toFixed(1)}</i> <small>/ ${g.unit.split(' / ')[1] || '份'}</small></span><button class="add-btn" type="button">加入购物袋 +</button></div>
      </div>
    </article>`).join('');
  $$('.package-opts').forEach((box) => box.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const id = +box.dataset.id, oi = +b.dataset.oi;
    selections.set(id, oi);
    renderGoods(); updateCarbon();
    toast(`已切换包装方案：${goods.find((g) => g.id === id).options[oi].label}`);
  }));
  $$('.add-btn').forEach((b) => b.addEventListener('click', () => {
    const card = b.closest('.goods-card');
    addToCart(+card.dataset.id, selections.get(+card.dataset.id));
  }));
}
function allSelectedCarbon() {
  return [...goods].reduce((sum, g) => sum + g.options[selections.get(g.id)].carbon, 0);
}
function updateCarbon() {
  const total = allSelectedCarbon();
  $('#sideCarbon').textContent = total + ' g';
  $('#carbonBar').style.width = Math.min(100, total / 2000 * 100) + '%';
}

/* ---------- 购物袋抽屉 ---------- */
function addToCart(id, oi) {
  const key = id + '-' + oi;
  const line = cart.get(key);
  if (line) line.qty += 1;
  else cart.set(key, { id, oi, qty: 1 });
  renderCart();
  const btn = $('#cartBtn');
  btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
  const g = goods.find((x) => x.id === id);
  toast(`「${g.name}」已放进购物袋 · ${g.options[oi].label}`);
}
function renderCart() {
  const lines = [...cart.values()];
  const count = lines.reduce((n, l) => n + l.qty, 0);
  $('#cartCount').textContent = count;
  $('#drawerCount').textContent = count + ' 件';
  if (!lines.length) {
    $('#cartItems').innerHTML = '<p class="cart-empty">购物袋还是空的，去挑几样散装好物吧 🌱</p>';
  } else {
    $('#cartItems').innerHTML = lines.map((l) => {
      const g = goods.find((x) => x.id === l.id), o = g.options[l.oi];
      return `<div class="cart-line"><span class="emoji">${g.emoji}</span><div><b>${g.name} × ${l.qty}</b><small>${o.label} · 减碳 ${o.carbon * l.qty}g</small><button class="rm" type="button" data-key="${l.id}-${l.oi}">移除</button></div><span class="price">¥${(o.price * l.qty).toFixed(1)}</span></div>`;
    }).join('');
    $$('.rm').forEach((b) => b.addEventListener('click', () => { cart.delete(b.dataset.key); renderCart(); toast('已从购物袋移除'); }));
  }
  const total = lines.reduce((s, l) => s + goods.find((g) => g.id === l.id).options[l.oi].price * l.qty, 0);
  const carbon = lines.reduce((s, l) => s + goods.find((g) => g.id === l.id).options[l.oi].carbon * l.qty, 0);
  $('#cartTotal').textContent = '¥' + total.toFixed(1);
  $('#cartCarbon').textContent = carbon + ' g';
  $('#cartTip').textContent = carbon >= 2000 ? '太棒了！这次购物减碳超过 2kg，相当于少开车 8 公里。' : `再减碳 ${2000 - carbon}g 就能达成单次购物目标，试试散装选项吧。`;
}
function openCart(open) {
  $('#cartDrawer').classList.toggle('open', open);
  $('#cartDrawer').setAttribute('aria-hidden', String(!open));
  $('#drawerMask').hidden = !open;
}
function initCart() {
  renderCart();
  $('#cartBtn').addEventListener('click', () => openCart(true));
  $('#cartClose').addEventListener('click', () => openCart(false));
  $('#drawerMask').addEventListener('click', () => openCart(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#cartDrawer').classList.contains('open')) openCart(false); });
  $('#checkout').addEventListener('click', () => {
    if (!cart.size) { toast('购物袋还是空的哦'); return; }
    const count = [...cart.values()].reduce((n, l) => n + l.qty, 0);
    openCart(false);
    setTimeout(() => {
      $('#successText').innerHTML = `共 <b>${count} 件</b>好物，合计 <b>¥${$('#cartTotal').textContent.slice(1)}</b><br>预计减碳 <b>${$('#cartCarbon').textContent}</b>，明早 9 点门店见`;
      $('#successCode').textContent = 'ZM' + String(Math.floor(100000 + Math.random() * 900000));
      $('#successMask').hidden = false;
      cart.clear(); renderCart();
    }, 400);
  });
  $('#successClose').addEventListener('click', () => { $('#successMask').hidden = true; toast('谢谢你选择少一点包装'); });
  $('#successMask').addEventListener('click', (e) => { if (e.target === e.currentTarget) $('#successMask').hidden = true; });
}

/* ---------- 减碳柱状图 ---------- */
function initChart() {
  const data = [820, 960, 1140, 1380, 1520, 1780];
  const months = ['1月', '2月', '3月', '4月', '5月', '6月'];
  $('#impactBars').innerHTML = data.map((v, i) => `<div class="bar-col"><div class="bar" data-h="${v / 2000 * 100}"><span>${v}</span></div><small>${months[i]}</small></div>`).join('');
  const fill = () => $$('#impactBars .bar').forEach((b, i) => {
    setTimeout(() => { b.style.height = REDUCED ? b.dataset.h + '%' : b.dataset.h + '%'; }, REDUCED ? 0 : i * 90);
  });
  if (REDUCED) { fill(); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { fill(); io.disconnect(); } });
  }, { threshold: 0.3 });
  io.observe($('#impactBars'));
}

/* ---------- FAQ 手风琴 ---------- */
const faqs = [
  { q: '散装商品怎么计价？干净吗？', a: '全部按实际称重量计价，电子秤放在你面前称。散装容器每天清洗消毒，用夹子取货，不直接上手。' },
  { q: '自带瓶灌装需要提前准备什么？', a: '带一个空瓶就行，瓶口能伸进灌装龙头即可。第一次来我们免费提供消毒和标签贴，灌完写上品名和日期。' },
  { q: '空瓶回收抵现怎么算？', a: '洗净的洗护空瓶每个抵 1 元，食品罐每个抵 0.5 元。回收的瓶子交给合作再生厂，不流入二次食品包装。' },
  { q: '“预计减碳”是怎么算出来的？', a: '按每种包装材质的生命周期数据估算，比较常规包装与所选方案的塑料用量差，再折算成克数。口径和明细贴在店里，可随时查阅。' },
  { q: '可以线上下单、到店自提吗？', a: '本页是演示，实际门店支持微信下单、次日到店自提。生鲜当天卖完即下架，不隔夜卖。' },
];
function initFaq() {
  $('#faqList').innerHTML = faqs.map((f, i) => `<div class="faq-item" data-i="${i}"><button class="faq-q" type="button"><span>${f.q}</span><span>＋</span></button><div class="faq-a">${f.a}</div></div>`).join('');
  $('#faqList').addEventListener('click', (e) => {
    const q = e.target.closest('.faq-q'); if (!q) return;
    const item = q.closest('.faq-item');
    const wasOpen = item.classList.contains('open');
    $$('.faq-item').forEach((n) => n.classList.remove('open'));
    if (!wasOpen) item.classList.add('open');
  });
}

/* ---------- 全局 ---------- */
function countUp() {
  $$('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    if (REDUCED) { el.textContent = target; return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(el);
        const t0 = performance.now();
        (function step(t) {
          const p = Math.min(1, (t - t0) / 1400);
          const v = target * (1 - Math.pow(1 - p, 3));
          el.textContent = target % 1 ? v.toFixed(1) : v >= 1000 ? Math.round(v).toLocaleString() + '+' : Math.round(v);
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.4 });
    io.observe(el);
  });
}
function initGlobal() {
  const onScroll = () => $('#top').classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));
  $('#tagFilters').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    activeTag = b.dataset.v;
    renderTags(); renderGoods();
  });
  if (!REDUCED) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$('.sec-head, .about-card, .goods-card, .shop-side, .impact-chart, .faq-item').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }
}
renderTags();
renderGoods();
updateCarbon();
initCart();
initChart();
initFaq();
countUp();
initGlobal();
