/* 茶浪 TEA WAVE · 新中式茶饮落地页 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 爆款菜单 & 茶杯换装 ---------- */
const drinks = [
  {
    key: 'wulong', name: '云盖乌龙', tag: '镇店爆款', price: 19, hot: '月售 4.6 万杯',
    desc: '高山乌龙现萃作底，水牛乳芝士奶盖厚铺三厘米，先喝奶盖再喝茶。',
    capDesc: '芝士奶盖 × 高山乌龙',
    tea: 'linear-gradient(180deg,#e5b46e 0%,#c98f45 55%,#a5712f 100%)',
    foam: 'linear-gradient(180deg,#fffdf6,#f5eedd)', foamH: '24%', bottomH: '0%', pearls: false, ice: false,
  },
  {
    key: 'boba', name: '琥珀珍珠鲜奶茶', tag: '经典回归', price: 17, hot: '月售 3.8 万杯',
    desc: '黑糖现熬珍珠挂壁，滇红茶汤冲撞水牛乳，焦糖色的挂壁纹路每杯都不同。',
    capDesc: '黑糖珍珠 × 滇红鲜奶',
    tea: 'linear-gradient(180deg,#d9a05e 0%,#b87a3c 60%,#8f5a28 100%)',
    foam: 'linear-gradient(180deg,rgba(255,253,246,.85),rgba(245,238,221,.7))', foamH: '9%', bottomH: '0%', pearls: true, ice: true,
  },
  {
    key: 'matcha', name: '雪顶观音', tag: '冬至新品', price: 22, hot: '上市 7 天售罄 2 次',
    desc: '安溪铁观音冷萃，覆一层手打抹茶云顶，竹青渐层像雪落进山谷。',
    capDesc: '抹茶云顶 × 铁观音冷萃',
    tea: 'linear-gradient(180deg,#cfe0b8 0%,#a4c68a 45%,#6f9c5f 100%)',
    foam: 'linear-gradient(180deg,#f4f9ee,#dcebc9)', foamH: '20%', bottomH: '0%', pearls: false, ice: true,
  },
  {
    key: 'taro', name: '芋泥啵啵厚乳', tag: '秋冬限定', price: 21, hot: '月售 2.1 万杯',
    desc: '荔浦芋头每日现蒸现捣，厚芋泥挂壁配脆啵啵，一口下去是紫色的温柔。',
    capDesc: '现蒸芋泥 × 厚乳脆啵啵',
    tea: 'linear-gradient(180deg,#e6d9ee 0%,#c3a8d6 55%,#9c7ab5 100%)',
    foam: 'linear-gradient(180deg,rgba(255,253,246,.9),rgba(243,236,248,.75))', foamH: '12%', bottomH: '16%', bottom: 'linear-gradient(180deg,#8a68a5,#6e4f8a)', pearls: false, ice: false,
  },
  {
    key: 'greentea', name: '雨前龙井冷萃', tag: '纯茶主义', price: 15, hot: '老客回购率第一',
    desc: '明前群体种冷泡六小时，不加糖也够回甘。懂茶的人进门只点这杯。',
    capDesc: '明前龙井 · 六小时冷泡',
    tea: 'linear-gradient(180deg,#e8e6b8 0%,#cfd392 60%,#a8b470 100%)',
    foam: 'linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,0))', foamH: '5%', bottomH: '0%', pearls: false, ice: true,
  },
  {
    key: 'osman', name: '金桂酒酿小圆子', tag: '江南限定', price: 20, hot: '月售 1.7 万杯',
    desc: '桂花蜜与酒酿的东方甜，小圆子软糯沉底，是写给江南的一封情书。',
    capDesc: '金桂酒酿 × 糯小圆子',
    tea: 'linear-gradient(180deg,#f0dfae 0%,#e0c078 55%,#c09a4e 100%)',
    foam: 'linear-gradient(180deg,#fffdf6,#f8f0da)', foamH: '16%', bottomH: '13%', bottom: 'linear-gradient(180deg,#f5edd4,#e8d9ae)', pearls: true, ice: false,
  },
];
let currentDrink = 0;
function renderDrinks() {
  $('#drinkList').innerHTML = drinks.map((d, i) => `
    <article class="drink-card ${i === 0 ? 'active' : ''}" data-i="${i}">
      <div class="mini-cup" style="background:${d.tea}"></div>
      <div class="drink-info">
        <h3>${d.name}<span class="drink-tag">${d.tag}</span></h3>
        <p>${d.desc}</p>
      </div>
      <div class="drink-right">
        <span class="drink-price">¥${d.price}</span>
        <span class="drink-hot">${d.hot}</span>
      </div>
    </article>`).join('');
  $$('.drink-card').forEach((card) => {
    const apply = () => switchCup(+card.dataset.i);
    card.addEventListener('mouseenter', apply);
    card.addEventListener('click', apply);
  });
}
function switchCup(i) {
  if (i === currentDrink) return;
  currentDrink = i;
  const d = drinks[i];
  $$('.drink-card').forEach((c) => c.classList.toggle('active', +c.dataset.i === i));
  $('#teaLayer').style.background = d.tea;
  const foam = $('#foamLayer');
  foam.style.background = d.foam;
  foam.style.height = d.foamH;
  const bottom = $('#bottomLayer');
  bottom.style.height = d.bottomH;
  bottom.style.background = d.bottom || 'transparent';
  $('#milkcup').classList.toggle('pearls-on', d.pearls);
  $('#milkcup').classList.toggle('ice-on', d.ice);
  const cap = $('.cup-caption');
  $('#cupName').textContent = d.name;
  $('#cupDesc').textContent = d.capDesc;
  $('#cupPrice').textContent = '¥' + d.price;
  if (!REDUCED) { cap.classList.remove('swap'); void cap.offsetWidth; cap.classList.add('swap'); }
}

/* ---------- 门店排队实况 ---------- */
const stores = [
  { name: '杭州·湖滨 in77', prefix: 'A', making: 6, waiting: 11, base: 12 },
  { name: '上海·新天地', prefix: 'B', making: 4, waiting: 7, base: 9 },
  { name: '成都·太古里', prefix: 'C', making: 8, waiting: 15, base: 16 },
];
let storeIdx = 0;
let orderSeq = 108;
const drinkNames = drinks.map((d) => d.name);
// order: { no, drink, stage: 'new'|'brew'|'done' }
let orders = [];
function rnd(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function spawnOrder(stage) {
  const s = stores[storeIdx];
  orderSeq += 1 + Math.floor(Math.random() * 3);
  orders.push({ no: s.prefix + orderSeq, drink: rnd(drinkNames), stage: stage || 'new', t: Date.now() });
}
function seedOrders() {
  orders = [];
  for (let i = 0; i < 2; i++) spawnOrder('done');
  for (let i = 0; i < 3; i++) spawnOrder('brew');
  for (let i = 0; i < 2; i++) spawnOrder('new');
}
function chipHTML(o, i) {
  const bar = o.stage === 'brew' ? '<span class="bar"><i></i></span>' : '';
  return `<div class="order-chip" data-no="${o.no}" style="animation-delay:${i * 60}ms"><span class="no">${o.no}</span><span class="drink">${o.drink}</span>${bar}</div>`;
}
function renderPipe() {
  const groups = { new: [], brew: [], done: [] };
  orders.forEach((o) => groups[o.stage].push(o));
  const fill = (id, arr, emptyText) => {
    $('#' + id).innerHTML = arr.length
      ? arr.slice(-5).map(chipHTML).join('')
      : `<div class="pipe-empty">${emptyText}</div>`;
  };
  fill('pipeNew', groups.new, '暂无新订单');
  fill('pipeMaking', groups.brew, '萃茶机空闲中');
  fill('pipeDone', groups.done, '暂无待取餐');
}
function bump(el, val) {
  if (el.textContent !== String(val)) {
    el.textContent = val;
    if (!REDUCED) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  }
}
function renderStats() {
  const s = stores[storeIdx];
  const brewing = orders.filter((o) => o.stage === 'brew').length;
  const waiting = orders.filter((o) => o.stage !== 'done').length + Math.floor(s.waiting / 3);
  const minutes = Math.max(3, Math.round(s.base * (0.7 + brewing / 10)));
  bump($('#qMaking'), brewing + s.making - 3);
  bump($('#qWaiting'), waiting + s.waiting - 9);
  bump($('#qMinutes'), minutes);
  $('#queueTip').innerHTML = `现在下单，约 <b>${minutes}</b> 分钟后可取 · ${s.name}`;
}
function tickQueue() {
  // 流转：new → brew → done → 移除；并随机补充新单
  orders.forEach((o) => {
    const age = (Date.now() - o.t) / 1000;
    if (o.stage === 'new' && age > 4 + Math.random() * 3) { o.stage = 'brew'; o.t = Date.now(); }
    else if (o.stage === 'brew' && age > 5 + Math.random() * 3) { o.stage = 'done'; o.t = Date.now(); }
  });
  orders = orders.filter((o) => o.stage !== 'done' || (Date.now() - o.t) / 1000 < 7);
  if (Math.random() < 0.75) spawnOrder('new');
  if (orders.length > 14) orders = orders.slice(-14);
  renderPipe();
  renderStats();
}
function initQueue() {
  $('#storeTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    storeIdx = +btn.dataset.s;
    $$('#storeTabs button').forEach((b) => b.classList.toggle('active', b === btn));
    orderSeq = 100 + storeIdx * 60;
    seedOrders();
    renderPipe();
    renderStats();
    toast(`已切换到「${stores[storeIdx].name}」`);
  });
  seedOrders();
  renderPipe();
  renderStats();
  setInterval(tickQueue, 5000);
  // 首屏后立即走一轮，让流水线动起来
  setTimeout(tickQueue, 2500);
}

/* ---------- 时间线进度 ---------- */
function initTimeline() {
  const rail = $('.timeline');
  const progress = $('#tlProgress');
  if (!rail) return;
  const onScroll = () => {
    const rect = rail.getBoundingClientRect();
    const vh = innerHeight;
    const total = rect.height + vh * 0.4;
    const passed = Math.min(Math.max(vh * 0.7 - rect.top, 0), total);
    progress.style.height = Math.min(100, (passed / total) * 100 + 8) + '%';
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- 加盟表单 ---------- */
function initJoinForm() {
  let exp = '有';
  $('#expPicker').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    exp = btn.dataset.v;
    $$('#expPicker button').forEach((b) => b.classList.toggle('active', b === btn));
  });
  // 席位进度条入场
  const jp = $('#jpFill');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { jp.style.width = '70%'; io.disconnect(); }
    });
  }, { threshold: 0.4 });
  io.observe($('.join-progress'));

  $('#joinForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#jName'), phone = $('#jPhone'), city = $('#jCity'), budget = $('#jBudget');
    const err = $('#jError');
    [name, phone, city].forEach((i) => i.classList.remove('err'));
    err.hidden = true;
    const fail = (input, msg) => {
      if (input) input.classList.add('err');
      err.textContent = msg; err.hidden = false;
      if (input) input.focus();
    };
    if (!name.value.trim()) return fail(name, '请填写您的称呼');
    if (!/^1[3-9]\d{9}$/.test(phone.value.trim())) return fail(phone, '请输入正确的 11 位手机号');
    if (!city.value.trim()) return fail(city, '请填写意向城市');
    if (!budget.value) return fail(null, '请选择预算区间');
    const submit = $('#joinSubmit');
    submit.disabled = true; submit.textContent = '提交中…';
    setTimeout(() => {
      submit.disabled = false; submit.textContent = '提交加盟申请';
      $('#successText').innerHTML = `${name.value.trim()}，已收到您在 <b>${city.value.trim()}</b> 的加盟意向<br>预算区间 <b>${budget.value}</b> · ${exp === '有' ? '有餐饮经验' : exp === '在营' ? '现有门店改造' : '新手入行'}`;
      $('#successCode').textContent = 'TW' + String(Math.floor(100000 + Math.random() * 900000));
      $('#successMask').hidden = false;
      // 席位 +1
      const num = $('#jpNum');
      const cur = parseInt(num.textContent, 10);
      if (cur < 30) {
        num.textContent = cur + 1;
        jp.style.width = Math.round(((cur + 1) / 30) * 100) + '%';
      }
    }, 800);
  });
  $('#successClose').addEventListener('click', () => {
    $('#successMask').hidden = true;
    $('#joinForm').reset();
    toast('茶浪期待与你同行');
  });
  $('#successMask').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) $('#successMask').hidden = true;
  });
}

/* ---------- 滚动数字 ---------- */
function countUp() {
  $$('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = target === 2300 ? '万+' : target === 128 ? '' : '%';
    const final = () => target === 2300 ? '2300 万+' : target + suffix;
    if (REDUCED) { el.textContent = final(); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(el);
        const t0 = performance.now(), dur = 1400;
        (function step(t) {
          const p = Math.min(1, (t - t0) / dur);
          const v = Math.round(target * (1 - Math.pow(1 - p, 3)));
          el.textContent = target === 2300 ? v.toLocaleString() + ' 万+' : v + suffix;
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.4 });
    io.observe(el);
  });
}

/* ---------- 全局交互 ---------- */
function initGlobal() {
  const onScroll = () => $('#top').classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));
  if (!REDUCED) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$('.drink-card, .cup-stage, .sec-head, .queue-copy, .pipe-panel, .tl-card, .join-copy, .join-form').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }
}

renderDrinks();
initQueue();
initTimeline();
initJoinForm();
countUp();
initGlobal();
