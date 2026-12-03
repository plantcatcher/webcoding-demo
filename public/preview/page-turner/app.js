const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}
function observeReveal() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .08 });
  $$('.book-card,.shop-btn,.journal-card,.library-card').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

const books = [
  { name: '夜晚的潜水艇', author: '陈春成', mood: '幻想', color: '#2f4b6b', text: '读到第一篇的时候我合上书坐了十分钟。原来中文可以这样写梦。', cover: '夜晚的\n潜水艇' },
  { name: '我的天才女友', author: '埃莱娜·费兰特', mood: '小说', color: '#8f4a52', text: '两个女孩的友谊写得太真实了，真实到有点疼。四本 recommended 一口气看完。', cover: '我的\n天才女友' },
  { name: '置身事内', author: '兰小欢', mood: '人文', color: '#4b6b5a', text: '把「政府」这个抽象词拆成了具体的利益与动作，看懂新闻的钥匙。', cover: '置身\n事内' },
  { name: '植物的故事', author: '彼得·托马斯', mood: '自然', color: '#6c7f52', text: '书店窗台那盆绿萝，读完这本书之后我看它的眼神都不一样了。', cover: '植物的\n故事' },
  { name: '设计与真相', author: '原研哉', mood: '艺术', color: '#3d4a57', text: '设计不是把东西做漂亮，是把事情想清楚。适合所有做内容的人。', cover: '设计与\n真相' },
  { name: '人间失格', author: '太宰治', mood: '小说', color: '#6b5b7a', text: '二十岁读和三十岁读完全是两本书。这次重读，我读出了一点温柔。', cover: '人间\n失格' },
  { name: '时间简史', author: '史蒂芬·霍金', mood: '自然', color: '#2c5a6e', text: '有些书不需要读懂，光是知道有人这样想过宇宙，就够让人安静。', cover: '时间\n简史' },
  { name: '山茶文具店', author: '小川糸', mood: '幻想', color: '#a97d63', text: '代笔人帮人写最后一封信。读完那天，我给很久没联系的朋友写了消息。', cover: '山茶\n文具店' },
];
const filters = ['全部', '幻想', '小说', '人文', '自然', '艺术'];
let active = '全部';
$('#filters').innerHTML = filters.map(f => `<button class="${f === active ? 'active' : ''}" data-f="${f}">${f}</button>`).join('');
function renderBooks() {
  $('#bookGrid').innerHTML = books.map((b, i) => `
    <article class="book-card ${active !== '全部' && b.mood !== active ? 'hide' : ''}" data-i="${i}">
      <div class="book-cover" style="background:${b.color};color:#fff">${b.cover.replace('\n', '<br />')}</div>
      <h3>${b.name}</h3><small>${b.author} · ${b.mood}</small><span class="reason">店主说 →</span>
    </article>`).join('');
}
renderBooks();
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  active = b.dataset.f;
  $$('#filters button').forEach(x => x.classList.toggle('active', x === b));
  renderBooks(); observeReveal();
});
$('#bookGrid').addEventListener('click', e => {
  const card = e.target.closest('.book-card'); if (!card) return;
  const b = books[+card.dataset.i];
  $('#bookNote').innerHTML = `<b>《${b.name}》</b> · ${b.author} —— ${b.reason}`;
  toast(`已选中《${b.name}》`);
});

const shops = [
  { id: 1, name: '小河直街店', desc: '总店 · 老街二层 · 有猫', x: 145, y: 120 },
  { id: 2, name: '天目里店', desc: '商场店 · 咖啡吧台', x: 305, y: 90 },
  { id: 3, name: '运河广场店', desc: '社区店 · 儿童阅读区', x: 105, y: 250 },
  { id: 4, name: '钱江新城店', desc: '新店 · 夜里也亮着灯', x: 365, y: 185 },
];
$('#shopList').innerHTML = shops.map((s, i) => `
  <button class="shop-btn ${i === 0 ? 'active' : ''}" data-i="${i}"><span class="num">0${s.id}</span><span><b>${s.name}</b><small>${s.desc}</small></span></button>`).join('');
$('#shopSelect').innerHTML = shops.map(s => `<option>${s.name}</option>`).join('');
$('#mapShops').innerHTML = shops.map((s, i) => `
  <g class="map-pin ${i === 0 ? 'active' : ''}" data-i="${i}" transform="translate(${s.x},${s.y})">
    <circle r="12"/><text y="4">${s.id}</text>
  </g>`).join('');
$('.city-map').insertAdjacentHTML('beforeend', '<div class="map-tip" id="mapTip">点击坐标查看门店详情</div>');
function selectShop(i) {
  $$('.shop-btn').forEach((x, j) => x.classList.toggle('active', j === i));
  $$('.map-pin').forEach((x, j) => x.classList.toggle('active', j === i));
  $('#mapTip').innerHTML = `<b>${shops[i].name}</b> · ${shops[i].desc} · 营业 10:00—21:00`;
}
$('#shopList').addEventListener('click', e => {
  const b = e.target.closest('.shop-btn'); if (b) selectShop(+b.dataset.i);
});
$('#mapShops').addEventListener('click', e => {
  const p = e.target.closest('.map-pin'); if (p) selectShop(+p.dataset.i);
});

const journals = [
  { d: '2026.11.26', t: '我们把收银台搬走了', s: '因为大家总在结账时犹豫要不要再拿一本。搬走之后，书店像客厅多一点。' },
  { d: '2026.11.12', t: '第 136 场读书会，只有 3 个人来', s: '雨太大了。但我们聊得特别久，走的时候三个人一起撑伞送我到巷口。' },
  { d: '2026.10.28', t: '店里那只橘猫有了名字', s: '它叫「索引」，因为总趴在最有用的那本书上。' },
  { d: '2026.10.09', t: '关于卖不掉的书', s: '有些书放了两年也没人翻。我们不撤架，因为也许某天它会等到对的人。' },
  { d: '2026.09.20', t: '开书店第七年', s: '账还是不好看，但每天早上开门时闻到咖啡和纸张的味道，就觉得可以继续。' },
  { d: '2026.08.15', t: '一张从书里掉出来的车票', s: '2018 年杭州到厦门，背面写着「回来就结婚」。我们把它夹回了原页。' },
];
$('#journalGrid').innerHTML = journals.map(j => `
  <article class="journal-card"><span class="journal-date">${j.d}</span><h3>${j.t}</h3><p>${j.s}</p><span class="read">继续阅读 →</span></article>`).join('');
$('#journalGrid').addEventListener('click', e => {
  const c = e.target.closest('.journal-card'); if (!c) return;
  toast('演示页面：完整手记暂未接入');
});

$('#cardForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.currentTarget, err = $('#err');
  const name = f.name.value.trim(), phone = f.phone.value.trim();
  [f.name, f.phone].forEach(x => x.classList.remove('input-error'));
  let bad = null, msg = '';
  if (!name) { bad = f.name; msg = '请填写你的称呼'; }
  else if (!/^1[3-9]\d{9}$/.test(phone)) { bad = f.phone; msg = '请输入正确的 11 位手机号'; }
  else if (!f.agree.checked) { err.textContent = '请先阅读并同意借阅规则'; return; }
  if (bad) { bad.classList.add('input-error'); err.textContent = msg; bad.focus(); return; }
  err.textContent = '';
  const btn = f.querySelector('button'); btn.textContent = '正在办理…'; btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = '办卡成功 ✓'; btn.disabled = false;
    toast(`${name}，借阅卡号 PT${Math.floor(100000 + Math.random() * 900000)} · ${f.shop.value}取卡`);
    setTimeout(() => { btn.innerHTML = '办理借阅卡 <span>→</span>'; f.reset(); }, 2200);
  }, reduce ? 0 : 800);
});

addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#menu').addEventListener('click', () => $('#links').classList.toggle('open'));
$('#links').addEventListener('click', e => { if (e.target.tagName === 'A') $('#links').classList.remove('open'); });
observeReveal();
