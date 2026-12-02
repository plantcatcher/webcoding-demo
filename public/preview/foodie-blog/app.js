/* ===== 巷子深 · 美食探店博客 ===== */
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

/* ---------- 文章数据 ---------- */
const ARTICLES = [
  {
    id: 'chen-noodle', title: '老陈记牛肉面：凌晨四点的头汤，值得定闹钟', cat: 'noodle', catLabel: '粉面', dish: '🍜', loc: '宽窄巷片区 · 井巷子 14 号', date: '第 214 期', price: '人均 ¥22',
    desc: '开了 27 年的深夜面馆，牛肉凌晨现炖，汤头是不过夜的「头锅汤」。',
    taste: 5.0, env: 2.5, value: 4.8, pin: { x: 14, y: 20 },
    text: '老陈每天凌晨三点半起床吊汤，牛骨和牛腩要滚足四小时。我们到的时候是早上六点四十，头汤面刚出锅——汤清得能照见人影，喝一口却浓得挂舌。牛肉给得毫不手软，厚切八大片，炖到用筷子一拨就散。环境约等于没有：六张折叠桌，塑料凳，墙上挂着 2009 年的营业执照。但这不妨碍它成为全城出租车司机的深夜食堂。',
    bill: '红烧牛肉面 ×2 — ¥36\n加牛肉一份 — ¥12\n泡菜（免费续）— ¥0\n合计 — ¥48',
  },
  {
    id: 'matou-hotpot', title: '码头老火锅：鸭血和牛油，都必须是当天的', cat: 'hotpot', catLabel: '火锅', dish: '🍲', loc: '老码头片区 · 临江路 6 号', date: '第 213 期', price: '人均 ¥88',
    desc: '拒绝中央厨房的笨火锅店，毛肚按两卖，牛油自己炒。',
    taste: 4.7, env: 3.5, value: 4.2, pin: { x: 68, y: 40 },
    text: '老板以前真的是码头工人，火锅店开在当年扛包下工必经的路口。锅底是每天下午现炒的牛油，不加一滴老油——所以味道比连锁「干净」，辣得直白但不烧心。必点是冷锅鸭血，在锅底还没滚的时候就要下下去，煮到浮起，嫩得像布丁。毛肚按两卖，现撕现称。缺点也明显：排队凶，工作日晚上七点以后基本要等位一小时。',
    bill: '鸳鸯锅底 — ¥48\n冷锅鸭血 ×2 — ¥24\n鲜毛肚 4 两 — ¥52\n嫩牛肉 — ¥38\n合计（4 人）— ¥352',
  },
  {
    id: 'guokui', title: '白家锅盔：一只锅盔的二十八层酥', cat: 'snack', catLabel: '小吃', dish: '🥙', loc: '学府路片区 · 后街推车', date: '第 212 期', price: '人均 ¥9',
    desc: '没有店面的推车传奇，下午三点出摊，五点准收。',
    taste: 4.8, env: 1.5, value: 5.0, pin: { x: 24, y: 68 },
    text: '白师傅的推车没有招牌，认出它靠两样东西：排队的长度，和烤炉里飘出的椒盐香。锅盔每天只和两盆面，卖完就收——我们四点五十到，买到了倒数第三个。酥皮是实打实的二十八层，咬下去簌簌掉渣，肉馅里的花椒麻得嘴唇跳舞。环境分我们给了 1.5，因为没有环境，只有马路牙子。但坐在马路牙子上吃完这只锅盔，你会原谅一切。',
    bill: '鲜肉锅盔 ×2 — ¥14\n红糖锅盔 ×1 — ¥4\n合计 — ¥18',
  },
  {
    id: 'tangshui', title: '三姐妹糖水铺：一碗陈皮红豆沙的耐心', cat: 'dessert', catLabel: '糖水甜品', dish: '🍧', loc: '宽窄巷片区 · 柿子巷 3 号', date: '第 211 期', price: '人均 ¥16',
    desc: '红豆要熬足三小时，陈皮必须是新会十年陈。',
    taste: 4.5, env: 4.0, value: 4.5, pin: { x: 10, y: 34 },
    text: '三姐妹真的是三姐妹，大姐管灶，二姐管账，小妹管门口那盆三十年的三角梅。陈皮红豆沙是镇店：红豆熬到起沙但粒粒分明，十年新会陈皮的香气沉在碗底，喝到最后一口才恍然大悟。店里只有八张桌子，夏天永远在等位。隐藏吃法：红豆沙加一份现炖鲜奶，冷热交融，是菜单上没有的「阴阳碗」。',
    bill: '陈皮红豆沙 ×2 — ¥24\n现炖鲜奶 — ¥10\n合计 — ¥34',
  },
  {
    id: 'shaokao', title: '夜航船烧烤：烤苕皮和凌晨一点的江风', cat: 'bbq', catLabel: '烧烤夜宵', dish: '🍢', loc: '老码头片区 · 滨江步道东', date: '第 210 期', price: '人均 ¥54',
    desc: '江边的深夜烧烤摊，烤苕皮是全城天花板。',
    taste: 4.6, env: 3.0, value: 4.3, pin: { x: 78, y: 58 },
    text: '名字来自张岱的《夜航船》，老板是个辞职的语文老师，菜单用毛笔写在瓦楞纸上。烤苕皮是镇摊之宝：外皮烤到起泡微焦，裹上酸萝卜丁和折耳根，刷秘制红油，软糯和脆爽在一口里打架。坐在江边矮凳上，就着凌晨一点的江风撸串，环境分给的其实是这条江。注意：只收现金和扫码，下雨天不出摊。',
    bill: '烤苕皮 ×3 — ¥15\n烤五花 ×10 — ¥30\n烤茄子 — ¥12\n合计（2 人）— ¥108',
  },
  {
    id: 'suantang', title: '苗岭酸汤鱼：一锅酸汤的三年', cat: 'hotpot', catLabel: '火锅', dish: '🐟', loc: '学府路片区 · 学府路 118 号', date: '第 209 期', price: '人均 ¥76',
    desc: '老板娘从凯里背来的红酸汤，发酵缸就摆在店门口。',
    taste: 4.4, env: 3.8, value: 4.0, pin: { x: 32, y: 78 },
    text: '门口一字排开的六个陶缸，是这家店最硬的招牌——红酸汤全是自己发酵，最短的一缸也养了三年。江团现点现杀，下锅八分钟准时捞起，鱼肉嫩得像豆腐但形不散。蘸水是灵魂：糊辣椒、折耳根、木姜子油，酸辣鲜香层层叠叠。老板娘会挨桌教外地人怎么调，学不会她就亲自上手。',
    bill: '红酸汤锅底 — ¥38\n江团 2.6 斤 — ¥156\n豆腐/时蔬 — ¥28\n合计（3 人）— ¥228',
  },
  {
    id: 'lamian', title: '马师傅拉面：一团面的十二次折叠', cat: 'noodle', catLabel: '粉面', dish: '🍝', loc: '宽窄巷片区 · 仁厚街 21 号', date: '第 208 期', price: '人均 ¥18',
    desc: '窗口现拉的毛细和二细，看它表演就值回票价。',
    taste: 4.3, env: 3.2, value: 4.6, pin: { x: 18, y: 48 },
    text: '点单的窗口就是舞台：一团面在马师傅手里对折十二次，变成 4096 根细如发丝的面条，全程不到两分钟。建议点二细——毛细虽炫技，但二细的筋道和挂汤最平衡。牛肉汤清亮，白萝卜炖到透明，香菜蒜苗自己加。中午十二点到一点是学生高峰，错峰来吃体验翻倍。',
    bill: '牛肉拉面（二细）×2 — ¥30\n卤蛋 ×2 — ¥4\n合计 — ¥34',
  },
  {
    id: 'bingfen', title: '夏婆婆冰粉：手搓冰粉的泡泡秘密', cat: 'dessert', catLabel: '糖水甜品', dish: '🍨', loc: '老码头片区 · 渡口巷尾', date: '第 207 期', price: '人均 ¥11',
    desc: '只卖夏天三个月，冰粉籽手搓，气泡是防伪标识。',
    taste: 4.6, env: 2.8, value: 4.8, pin: { x: 60, y: 70 },
    text: '分辨手搓冰粉和冲泡冰粉，看气泡：手搓的布满细密小泡，像一碗凝固的星光。夏婆婆搓了四十年冰粉，红糖自己熬，浓稠到能挂旗。招牌是「全家福」：冰粉打底，醪糟、小汤圆、花生碎、山楂片、葡萄干层层铺满，最后浇一勺浓稠红糖。每年只在六月到八月出摊，想吃请赶早。',
    bill: '全家福冰粉 ×2 — ¥20\n合计 — ¥20',
  },
];
const avgScore = (a) => ((a.taste + a.env + a.value) / 3).toFixed(1);

/* ---------- 文章网格 ---------- */
const state = { tag: 'all', search: '' };
function visibleArticles() {
  let list = ARTICLES.filter((a) => state.tag === 'all' || a.cat === state.tag);
  if (state.search) {
    const q = state.search;
    list = list.filter((a) => a.title.includes(q) || a.loc.includes(q) || a.desc.includes(q) || a.catLabel.includes(q));
  }
  return list;
}
function renderGrid() {
  const list = visibleArticles();
  $('#emptyState').hidden = list.length > 0;
  const hint = $('#searchHint');
  if (state.search) {
    hint.hidden = false;
    hint.innerHTML = `搜索「<b>${state.search}</b>」找到 <b>${list.length}</b> 篇探店记`;
  } else hint.hidden = true;
  $('#articleGrid').innerHTML = list.map((a, i) => `
    <article class="acard" data-id="${a.id}" style="animation-delay:${i * 60}ms" tabindex="0">
      <div class="acover cv-${a.cat}"><span class="acat">${a.catLabel}</span><span class="dish">${a.dish}</span></div>
      <div class="abody">
        <h3>${a.title}</h3>
        <p class="adesc">${a.desc}</p>
        <div class="ameta"><span class="aloc">📍 ${a.loc.split(' · ')[0]}</span><span class="ascore">★ ${avgScore(a)}</span></div>
      </div>
    </article>`).join('');
}
$('#tagFilter').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  $$('#tagFilter button').forEach((b) => b.classList.toggle('active', b === btn));
  state.tag = btn.dataset.tag;
  renderGrid();
});
let searchTimer;
$('#searchInput').addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.search = e.target.value.trim();
    renderGrid();
  }, 220);
});

/* ---------- 文章弹窗（含雷达图） ---------- */
function radarSVG(a) {
  const cx = 110, cy = 105, R = 78;
  const axes = [
    { label: '口味', val: a.taste, angle: -90 },
    { label: '环境', val: a.env, angle: 30 },
    { label: '性价比', val: a.value, angle: 150 },
  ];
  const pt = (angle, r) => {
    const rad = (angle * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };
  const rings = [1, 0.66, 0.33].map((k) => {
    const pts = axes.map((x) => pt(x.angle, R * k).join(',')).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="rgba(53,41,29,.14)" stroke-width="1"/>`;
  }).join('');
  const spokes = axes.map((x) => {
    const [x2, y2] = pt(x.angle, R);
    return `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="rgba(53,41,29,.14)"/>`;
  }).join('');
  const dataPts = axes.map((x) => pt(x.angle, R * (x.val / 5)).join(',')).join(' ');
  const labels = axes.map((x) => {
    const [lx, ly] = pt(x.angle, R + 20);
    return `<text x="${lx}" y="${ly}" text-anchor="middle" font-size="11" font-weight="700" fill="#7a5b3a">${x.label}</text>`;
  }).join('');
  const dots = axes.map((x) => {
    const [dx, dy] = pt(x.angle, R * (x.val / 5));
    return `<circle cx="${dx}" cy="${dy}" r="3.2" fill="#b5442c"/>`;
  }).join('');
  return `<svg class="radar-svg" viewBox="0 0 220 210">
    ${rings}${spokes}
    <polygon class="radar-poly" points="${dataPts}" fill="rgba(181,68,44,.22)" stroke="#b5442c" stroke-width="2" stroke-linejoin="round"/>
    ${dots}${labels}
  </svg>`;
}
function openArticle(id) {
  const a = ARTICLES.find((x) => x.id === id);
  $('#amBody').innerHTML = `
    <div class="am-cover cv-${a.cat}"><span class="dish">${a.dish}</span></div>
    <p class="am-kicker">${a.catLabel} · ${a.date}</p>
    <h2>${a.title}</h2>
    <p class="am-meta-line"><span>📍 ${a.loc}</span><span>💰 ${a.price}</span><span>⭐ 综合 ${avgScore(a)}</span></p>
    <p class="am-text">${a.text}</p>
    <div class="radar-block">
      <h4>巷子深评分体系</h4>
      ${radarSVG(a)}
      <div class="radar-legend">
        ${[['口味', a.taste], ['环境', a.env], ['性价比', a.value]].map(([label, v]) => `
          <div class="rl-row"><b>${label}</b><div class="rl-bar"><i data-w="${v / 5 * 100}"></i></div><span class="rl-val">${v.toFixed(1)}</span></div>`).join('')}
        <div class="rl-row" style="margin-top:4px;border-top:1px dashed var(--line);padding-top:9px"><b>综合</b><div></div><span class="rl-val">${avgScore(a)}</span></div>
      </div>
    </div>
    <div class="am-bill">
      <h5>当日账单 · 自掏腰包</h5>
      <p>${a.bill.replace(/\n/g, '<br>')}</p>
    </div>`;
  const modal = $('#articleModal');
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('open'));
  document.body.classList.add('locked');
  modal.querySelector('.modal-panel').scrollTop = 0;
  // 评分条动画
  setTimeout(() => {
    $$('.rl-bar i', modal).forEach((bar) => { bar.style.width = bar.dataset.w + '%'; });
  }, reduced ? 0 : 200);
}
function closeArticle() {
  const modal = $('#articleModal');
  modal.classList.remove('open');
  setTimeout(() => { modal.hidden = true; }, 280);
  document.body.classList.remove('locked');
}
$('#articleGrid').addEventListener('click', (e) => {
  const card = e.target.closest('.acard');
  if (card) openArticle(card.dataset.id);
});
$('#articleGrid').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const card = e.target.closest('.acard');
  if (card) openArticle(card.dataset.id);
});
$('#amClose').addEventListener('click', closeArticle);
$('#articleModal').addEventListener('click', (e) => { if (e.target === e.currentTarget) closeArticle(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeArticle(); });

/* ---------- 合集横滑 ---------- */
const COLLECTIONS = [
  { emoji: '🌃', city: '深夜限定', title: '凌晨十二点后的城市', desc: '深夜面馆、江边烧烤、通宵豆浆——给失眠和加班的人。', count: '18 家', cls: 'cc1' },
  { emoji: '🥢', city: '人均二十', title: '便宜到不好意思夸', desc: '锅盔、冰粉、素椒面，钱包毫无压力的快乐。', count: '23 家', cls: 'cc2' },
  { emoji: '🍃', city: '时令之味', title: '只在当季开张的店', desc: '夏婆婆的冰粉、立冬的羊肉汤，错过再等一年。', count: '9 家', cls: 'cc3' },
  { emoji: '🌶️', city: '麻辣分级', title: '从微辣到喷火全指南', desc: '按辣度分五档整理，外地朋友请从第一档读起。', count: '15 家', cls: 'cc4' },
  { emoji: '🧭', city: '游客避坑', title: '宽窄巷周边红黑榜', desc: '景区三公里内，哪些值得吃哪些是坑，一篇说清。', count: '27 家', cls: 'cc5' },
  { emoji: '👵', city: '手艺传承', title: '那些阿婆阿公的味道', desc: '做了一辈子的锅盔、抄手和糖油果子，吃一次少一次。', count: '11 家', cls: 'cc6' },
];
$('#colTrack').innerHTML = COLLECTIONS.map((c) => `
  <div class="col-card ${c.cls}">
    <span class="cc-count">${c.count}</span>
    <span class="cc-emoji">${c.emoji}</span>
    <span class="cc-city">${c.city}</span>
    <h3>${c.title}</h3>
    <p>${c.desc}</p>
  </div>`).join('');
const track = $('.col-track-wrap');
function updateColArrows() {
  $('#colPrev').disabled = track.scrollLeft <= 4;
  $('#colNext').disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
}
$('#colPrev').addEventListener('click', () => { track.scrollBy({ left: -300, behavior: reduced ? 'auto' : 'smooth' }); });
$('#colNext').addEventListener('click', () => { track.scrollBy({ left: 300, behavior: reduced ? 'auto' : 'smooth' }); });
track.addEventListener('scroll', updateColArrows, { passive: true });
addEventListener('resize', updateColArrows);
$('#colTrack').addEventListener('click', () => toast('演示页 · 合集详情即将上线'));
updateColArrows();

/* ---------- 美食地图 ---------- */
const citymap = $('#citymap');
const PIN_EMOJI = { noodle: '🍜', hotpot: '🍲', snack: '🥙', dessert: '🍧', bbq: '🍢' };
ARTICLES.forEach((a) => {
  const pin = document.createElement('button');
  pin.className = 'map-pin';
  pin.dataset.id = a.id;
  pin.style.left = a.pin.x + '%';
  pin.style.top = a.pin.y + '%';
  pin.innerHTML = `<i>${PIN_EMOJI[a.cat]}</i><span>${a.title.split('：')[0]}</span>`;
  pin.addEventListener('click', () => selectShop(a.id));
  citymap.appendChild(pin);
});
const ranked = [...ARTICLES].sort((x, y) => avgScore(y) - avgScore(x)).slice(0, 6);
$('#rankList').innerHTML = ranked.map((a, i) => `
  <div class="rank-item" data-id="${a.id}" tabindex="0">
    <span class="rank-num">${String(i + 1).padStart(2, '0')}</span>
    <div class="rank-info"><b>${a.title.split('：')[0]}</b><small>${a.catLabel} · ${a.loc.split(' · ')[0]}</small></div>
    <span class="rank-score">${avgScore(a)}</span>
  </div>`).join('');

function selectShop(id) {
  const a = ARTICLES.find((x) => x.id === id);
  $$('.map-pin').forEach((p) => p.classList.toggle('active', p.dataset.id === id));
  const tip = $('#mapTip');
  tip.hidden = false;
  tip.innerHTML = `<b>${a.title.split('：')[0]}</b> <span class="mt-score">★ ${avgScore(a)}</span><br>${a.loc} · ${a.price}<br><span style="color:var(--muted)">${a.desc}</span>`;
  clearTimeout(selectShop.timer);
  selectShop.timer = setTimeout(() => { tip.hidden = true; $$('.map-pin').forEach((p) => p.classList.remove('active')); }, 5000);
}
$('#rankList').addEventListener('click', (e) => {
  const item = e.target.closest('.rank-item');
  if (!item) return;
  selectShop(item.dataset.id);
  $('#map').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
});

/* ---------- 订阅表单 ---------- */
$('#subForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('#subMail');
  const msg = $('#subMsg');
  const form = $('#subForm');
  const val = input.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
    form.classList.add('invalid');
    msg.textContent = '邮箱格式好像不太对，再检查一下';
    msg.className = 'sub-msg err';
    return;
  }
  form.classList.remove('invalid');
  const btn = $('#subBtn');
  btn.disabled = true;
  btn.textContent = '订阅中…';
  setTimeout(() => {
    btn.textContent = '已订阅 ✓';
    msg.textContent = '🎉 订阅成功！本周四晚八点，第一封信准时送达。';
    msg.className = 'sub-msg ok';
    input.value = '';
    input.disabled = true;
    toast('订阅成功，欢迎加入馋猫行列');
  }, 800);
});
$('#subMail').addEventListener('input', () => {
  $('#subForm').classList.remove('invalid');
  $('#subMsg').textContent = '';
});

/* ---------- 导航 / 数字 / 显现 ---------- */
addEventListener('scroll', () => $('#siteHeader').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#burger').addEventListener('click', () => $('#mobileNav').classList.toggle('open'));
$$('#mobileNav a').forEach((a) => a.addEventListener('click', () => $('#mobileNav').classList.remove('open')));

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
