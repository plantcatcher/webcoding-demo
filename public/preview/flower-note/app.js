/* 花叙 · 花艺工作室电商 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 花束数据 ---------- */
const flowers = [
  { id: 'f1', name: '晨光里的洋桔梗', sub: 'MORNING LISIANTHUS', scene: 'daily', tag: '今日主推', price: 168, c1: '#fbe0e8', c2: '#eda8c0', desc: '奶油粉洋桔梗配尤加利，像刚晒过太阳的早晨。适合放在餐桌或办公桌。' },
  { id: 'f2', name: '第一次心动', sub: 'FIRST HEARTBEAT', scene: 'love', tag: '告白首选', price: 228, c1: '#ffe6e8', c2: '#f2a8ab', purple: true, desc: '红粉色郁金香与白色小雏菊，附一张只写给你的一句话卡片。' },
  { id: 'f3', name: '给自己的星期二', sub: 'TUESDAY FOR ME', scene: 'daily', tag: '悦己', price: 138, c1: '#fff1dc', c2: '#f3c99c', desc: '不需要理由的小花束，向日葵与小雏菊，把平常日子点亮一点。' },
  { id: 'f4', name: '谢老师的花', sub: 'FOR MY TEACHER', scene: 'thanks', tag: '师友礼', price: 188, c1: '#f3e3fa', c2: '#c0a4de', purple: true, desc: '淡紫色绣球与满天星，附手写感谢卡，适合毕业季与教师节。' },
  { id: 'f5', name: '生日那天的粉', sub: 'BIRTHDAY PINK', scene: 'gift', tag: '生日', price: 258, c1: '#fbe0e8', c2: '#e79cb2', desc: '粉色玫瑰与洋桔梗的大束配置，配送时附一只小生日蜡烛。' },
  { id: 'f6', name: '晚风与白茶', sub: 'EVENING TEA', scene: 'gift', tag: '送礼体面', price: 218, c1: '#f3e3fa', c2: '#b9a2d9', purple: true, desc: '白玫瑰点缀淡紫勿忘我，香气清淡，送长辈与朋友都体面。' },
  { id: 'f7', name: '小小的喜欢', sub: 'A LITTLE LIKE', scene: 'love', tag: '告白', price: 128, c1: '#ffe6e8', c2: '#f2a8ab', desc: '单支红郁金香配满天星，适合试探心意，也适合刚好今天想说。' },
  { id: 'f8', name: '窗台上的春天', sub: 'SPRING ON THE SILL', scene: 'thanks', tag: '日常礼', price: 158, c1: '#fff1dc', c2: '#f3c99c', desc: '黄色小玫瑰与绿叶绿植的组合，送朋友新家入伙最合适。' },
];
function miniBloom(f, left, top, scale) {
  return `<span class="m-bloom" style="left:${left}px;top:${top}px;--c1:${f.c1};--c2:${f.c2};transform:scale(${scale})"><i></i><i></i><i></i><i></i><i></i><b></b></span>`;
}
function renderFlowers(filter) {
  const list = filter === 'all' ? flowers : flowers.filter((f) => f.scene === filter);
  $('#bouquetGrid').innerHTML = list.map((f) => `
    <article class="flower-card" data-id="${f.id}">
      <span class="badge ${f.purple ? 'purple' : ''}">${f.tag}</span>
      <div class="flower-art"><div class="mini-bouquet">
        <span class="m-wrap"></span>
        <span class="m-stem" style="height:80px;transform:rotate(-8deg)"></span>
        <span class="m-stem" style="height:95px;transform:rotate(4deg)"></span>
        <span class="m-stem" style="height:72px;transform:rotate(16deg)"></span>
        ${miniBloom(f, 20, 18, 1)}${miniBloom(f, 76, 8, 1)}${miniBloom(f, 48, 40, .82)}
      </div></div>
      <div class="flower-info">
        <h3>${f.name}</h3><span class="sub">${f.sub}</span>
        <p>${f.desc}</p>
        <div class="flower-bottom"><span class="price">¥<b>${f.price}</b><small>/束</small></span><button class="add-mini" type="button">加入花篮 +</button></div>
      </div>
    </article>`).join('');
}
$('#filters').addEventListener('click', (e) => {
  const btn = e.target.closest('.filter'); if (!btn) return;
  $$('.filter').forEach((b) => b.classList.toggle('active', b === btn));
  renderFlowers(btn.dataset.f);
});

/* ---------- 购物车 ---------- */
let cart = [];
function renderCart() {
  const n = cart.reduce((a, x) => a + x.qty, 0);
  $('#cartCount').textContent = n;
  $('#drawerCount').textContent = n;
  $('#drawerTotal').textContent = '¥' + cart.reduce((a, x) => a + x.price * x.qty, 0);
  $('#drawerBody').innerHTML = cart.length ? cart.map((x, i) => `
    <div class="cart-line" style="--c1:${x.c1};--c2:${x.c2}">
      <span class="cl-ico"></span>
      <span class="cl-info"><b>${x.name}</b><small>${x.note || '当日手作 · 保鲜包装'}</small></span>
      <span class="cl-price">¥${x.price} ×${x.qty}</span>
      <button class="cl-del" data-i="${i}" aria-label="移除">×</button>
    </div>`).join('') : '<p class="drawer-empty">花篮还是空的，去挑一束吧 🌷</p>';
}
function addToCart(item, card) {
  const exist = cart.find((x) => x.name === item.name && x.note === (item.note || ''));
  if (exist) exist.qty++;
  else cart.push({ ...item, qty: 1 });
  renderCart();
  if (card) {
    card.classList.remove('adding'); void card.offsetWidth; card.classList.add('adding');
  }
  toast(`「${item.name}」已放进花篮`);
  openDrawer();
}
function openDrawer() { $('#drawerMask').hidden = false; $('#cartDrawer').classList.add('open'); }
function closeDrawer() { $('#cartDrawer').classList.remove('open'); $('#drawerMask').hidden = true; }
$('#cartBtn').addEventListener('click', () => { renderCart(); openDrawer(); });
$('#drawerClose').addEventListener('click', closeDrawer);
$('#drawerMask').addEventListener('click', closeDrawer);
$('#drawerBody').addEventListener('click', (e) => {
  const btn = e.target.closest('.cl-del'); if (!btn) return;
  cart.splice(+btn.dataset.i, 1); renderCart(); toast('已从花篮移除');
});
$('#checkoutBtn').addEventListener('click', () => {
  if (!cart.length) { toast('花篮空空的，先挑一束吧'); return; }
  toast('演示模板：结算功能已预留，共 ' + $('#drawerTotal').textContent);
});
$('#bouquetGrid').addEventListener('click', (e) => {
  const btn = e.target.closest('.add-mini'); if (!btn) return;
  const card = btn.closest('.flower-card');
  const f = flowers.find((x) => x.id === card.dataset.id);
  addToCart({ name: f.name, price: f.price, c1: f.c1, c2: f.c2 }, card);
});

/* ---------- 花束搭配器 ---------- */
const materials = [
  { key: 'rose', name: '粉色玫瑰', sub: '¥22 / 枝', price: 22, c1: '#ffe6e8', c2: '#f2a8ab' },
  { key: 'lisianthus', name: '洋桔梗', sub: '¥18 / 枝', price: 18, c1: '#fbe0e8', c2: '#eda8c0' },
  { key: 'tulip', name: '郁金香', sub: '¥20 / 枝', price: 20, c1: '#fff1dc', c2: '#f3c99c' },
  { key: 'hydrangea', name: '淡紫绣球', sub: '¥28 / 枝', price: 28, c1: '#f3e3fa', c2: '#c0a4de' },
  { key: 'daisy', name: '白色小雏菊', sub: '¥12 / 枝', price: 12, c1: '#ffffff', c2: '#e8dce2' },
  { key: 'forget', name: '勿忘我', sub: '¥14 / 枝', price: 14, c1: '#e9e4fb', c2: '#a99bd8' },
];
const picked = new Set();
let wrapFee = 0;
function renderPicks() {
  $('#flowerPicks').innerHTML = materials.map((m) => `
    <button type="button" class="pick ${picked.has(m.key) ? 'active' : ''}" data-key="${m.key}">
      <span class="pick-dot" style="--c1:${m.c1};--c2:${m.c2}"></span>
      <span><b>${m.name}</b><small>${m.sub}</small></span>
    </button>`).join('');
}
function renderBuilder() {
  const chosen = materials.filter((m) => picked.has(m.key));
  const total = chosen.reduce((a, m) => a + m.price, 0) + wrapFee + 20;
  const out = $('#buildPrice');
  const target = picked.size ? total : 0;
  if (REDUCED) out.textContent = target;
  else {
    const from = parseInt(out.textContent, 10) || 0;
    const t0 = performance.now(), dur = 380;
    (function step(t) {
      const p = Math.min(1, (t - t0) / dur);
      out.textContent = Math.round(from + (target - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  $('#pickCount').textContent = `已选 ${picked.size} / 5`;
  $('#buildDetail').textContent = picked.size ? `${chosen.map((m) => m.name).join(' + ')}${wrapFee ? ' · 含包装' : ''} · 含手作费 ¥20` : '先选花材吧';
  $('#addBuild').disabled = picked.size < 2;
  $('#previewTip').textContent = picked.size >= 2 ? '这束搭配很好看，可以继续加花材' : '点击左侧花材，花束会慢慢长出来';
  $('#builderPreview').innerHTML = chosen.map((m, i) => {
    const angle = (i / Math.max(2, chosen.length)) * 360;
    const rad = angle * Math.PI / 180;
    const x = 85 + Math.cos(rad) * 42 - 24;
    const y = 85 + Math.sin(rad) * 42 - 24;
    return `<span class="preview-flower" style="left:${x}px;top:${y}px;--c1:${m.c1};--c2:${m.c2};animation-delay:${i * 70}ms"><i></i><i></i><i></i><i></i><i></i><b></b></span>`;
  }).join('');
}
$('#flowerPicks').addEventListener('click', (e) => {
  const btn = e.target.closest('.pick'); if (!btn) return;
  const k = btn.dataset.key;
  if (picked.has(k)) picked.delete(k);
  else if (picked.size >= 5) { toast('一束最多选 5 种花材哦'); return; }
  else picked.add(k);
  renderPicks(); renderBuilder();
});
$('#wrapSeg').addEventListener('click', (e) => {
  const btn = e.target.closest('button'); if (!btn) return;
  $$('#wrapSeg button').forEach((b) => b.classList.toggle('active', b === btn));
  wrapFee = btn.dataset.v === '奶油白' ? 0 : (+btn.dataset.v.match(/\d+/)[0]);
  renderBuilder();
});
$('#addBuild').addEventListener('click', () => {
  if (picked.size < 2) return;
  const chosen = materials.filter((m) => picked.has(m.key));
  const text = $('#cardText').value.trim();
  addToCart({
    name: '定制花束 · ' + chosen.map((m) => m.name.slice(0, 2)).join(''),
    price: parseInt($('#buildPrice').textContent, 10) || 0,
    c1: chosen[0].c1, c2: chosen[chosen.length - 1].c2,
    note: text ? `卡片：${text}` : `${chosen.length} 种花材手作搭配`,
  });
});

/* ---------- 滚动数字 ---------- */
$$('[data-count]').forEach((el) => {
  const target = parseFloat(el.dataset.count);
  if (REDUCED) { el.textContent = target >= 1000 ? target.toLocaleString() + '+' : target; return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      io.unobserve(el);
      const t0 = performance.now(), dur = 1200;
      (function step(t) {
        const p = Math.min(1, (t - t0) / dur);
        const v = target * (1 - Math.pow(1 - p, 3));
        el.textContent = target % 1 ? v.toFixed(1) : Math.round(v) + (target >= 1000 ? '+' : '');
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: .4 });
  io.observe(el);
});

/* ---------- 全局 ---------- */
const onScroll = () => $('#top').classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));
$$('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));

renderFlowers('all');
renderPicks();
renderBuilder();
renderCart();
