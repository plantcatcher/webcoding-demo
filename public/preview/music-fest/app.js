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
  $$('.artist,.stage-card,.sched-row,.faq-item,.ticket').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

const artists = [
  { day: 1, name: '落日飞行', en: 'SUNSET FLIGHT', genre: '独立摇滚', art: '🎸', c1: '#5b2a4a', c2: '#2a1838', tag: 'HEADLINER' },
  { day: 1, name: '白昼梦', en: 'DAYDREAM', genre: '梦幻流行', art: '☁️', c1: '#2d4a6b', c2: '#1c2942', tag: '主舞台' },
  { day: 1, name: '南方列车', en: 'SOUTHBOUND', genre: '民谣', art: '🚂', c1: '#5c4326', c2: '#2c2119', tag: '森林舞台' },
  { day: 1, name: '玻璃海', en: 'GLASS SEA', genre: '后摇', art: '🌊', c1: '#1e4a52', c2: '#122b33', tag: '森林舞台' },
  { day: 1, name: '野草莓', en: 'WILD BERRY', genre: '朋克', art: '🍓', c1: '#6b2142', c2: '#331425', tag: '电子帐篷' },
  { day: 1, name: '岛屿来信', en: 'ISLAND LETTER', genre: ' city pop', art: '🏝️', c1: '#3c5a5c', c2: '#1e3032', tag: '主舞台' },
  { day: 2, name: '午夜电台', en: 'MIDNIGHT RADIO', genre: '合成器流行', art: '📻', c1: '#4a2b6b', c2: '#251338', tag: 'HEADLINER' },
  { day: 2, name: '霓虹鹿', en: 'NEON DEER', genre: '电子', art: '🦌', c1: '#2b4c6b', c2: '#162a3d', tag: '电子帐篷' },
  { day: 2, name: '纸飞机', en: 'PAPER PLANE', genre: '英伦摇滚', art: '🛩️', c1: '#5c3a25', c2: '#2e1d14', tag: '主舞台' },
  { day: 2, name: '青苔与雨', en: 'MOSS & RAIN', genre: '氛围音乐', art: '🌧️', c1: '#2f5338', c2: '#172a1d', tag: '森林舞台' },
  { day: 2, name: '发光体', en: 'LUMEN', genre: 'Techno', art: '💡', c1: '#5e5423', c2: '#2e2812', tag: '电子帐篷' },
  { day: 2, name: '夏夜巴士', en: 'SUMMER BUS', genre: '独立流行', art: '🚌', c1: '#4c2f56', c2: '#26172c', tag: '主舞台' },
  { day: 3, name: '回声谷全员', en: 'ALL STARS', genre: '特别演出', art: '🎤', c1: '#6b2444', c2: '#321224', tag: 'HEADLINER' },
  { day: 3, name: '橙色警报', en: 'ORANGE ALERT', genre: '放克', art: '🍊', c1: '#6b4523', c2: '#332211', tag: '主舞台' },
  { day: 3, name: '北岸', en: 'NORTH SHORE', genre: '后朋克', art: '🧭', c1: '#29485c', c2: '#142431', tag: '森林舞台' },
  { day: 3, name: '星星发电站', en: 'STAR POWER', genre: '电子摇滚', art: '⚡', c1: '#3d3a6b', c2: '#1e1c36', tag: '电子帐篷' },
];
let activeDay = 1;
$('#dayTabs').innerHTML = [1, 2, 3].map(d => `<button class="${d === 1 ? 'active' : ''}" data-d="${d}">DAY 0${d} · 09/${17 + d}</button>`).join('');
function renderArtists() {
  $('#artistGrid').innerHTML = artists.map((a, i) => `
    <article class="artist ${a.day !== activeDay ? 'hide' : ''}" data-i="${i}" style="--c1:${a.c1};--c2:${a.c2}">
      <span class="tag">${a.tag}</span><div class="artist-art">${a.art}</div>
      <small>${a.en} · ${a.genre}</small><h3>${a.name}</h3>
    </article>`).join('');
}
renderArtists();
$('#dayTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  activeDay = +b.dataset.d;
  $$('#dayTabs button').forEach(x => x.classList.toggle('active', x === b));
  renderArtists(); observeReveal();
  toast(`已切换到 DAY 0${activeDay} 阵容`);
});

// 模拟播放器（30 秒循环，无音频文件）
let playing = false, current = null, sec = 0, playTimer = null;
function fmt(s) { return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
function updatePlayer() {
  $('#playTime').textContent = fmt(sec);
  $('#progressFill').style.width = (sec / 30 * 100) + '%';
}
function togglePlay() {
  if (!current) { toast('先从阵容里选一位艺人吧'); return; }
  playing = !playing;
  $('#playBtn').textContent = playing ? '❚❚' : '▶';
  if (playing) {
    playTimer = setInterval(() => {
      sec = (sec + 1) % 30; updatePlayer();
      if (sec === 0) toast(`${current.name} · 循环播放中`);
    }, 1000);
  } else clearInterval(playTimer);
}
$('#playBtn').addEventListener('click', togglePlay);
$('#artistGrid').addEventListener('click', e => {
  const card = e.target.closest('.artist'); if (!card) return;
  const a = artists[+card.dataset.i];
  if (current?.name === a.name) { togglePlay(); return; }
  current = a; sec = 0; playing = false; clearInterval(playTimer);
  $('#playBtn').textContent = '▶';
  $('#trackName').textContent = `${a.name} · 试听片段`;
  $('#trackInfo').textContent = `${a.genre} · DAY 0${a.day} · 30 秒模拟演示`;
  updatePlayer();
  toast(`正在试听「${a.name}」· 点击 ▶ 播放`);
});

const stages = [
  { icon: '🎆', name: '回声主舞台', desc: '两万人规模的草地主舞台，压轴有烟花与全场大合唱。' },
  { icon: '🌲', name: '森林舞台', desc: '树林里的小舞台，只有 800 个站位，听得到虫鸣与吉他。' },
  { icon: '🪩', name: '电子帐篷', desc: '从傍晚跳到凌晨三点，灯光师每次都把帐篷变成星球。' },
];
$('#stageCards').innerHTML = stages.map(s => `
  <article class="stage-card"><span class="si">${s.icon}</span><div><h3>${s.name}</h3><small>${s.desc}</small></div><span class="arrow">↗</span></article>`).join('');
$('#stageCards').addEventListener('click', e => {
  const c = e.target.closest('.stage-card'); if (!c) return;
  toast(`${c.querySelector('h3').textContent} · 演示页暂不展开详情`);
});

const schedule = [
  { t: '13:30', slots: [['森林舞台 · 青苔与雨', false], ['电子帐篷 · 开场 DJ', false]] },
  { t: '15:00', slots: [['主舞台 · 白昼梦', false], ['森林舞台 · 南方列车', false]] },
  { t: '17:30', slots: [['主舞台 · 玻璃海', false], ['电子帐篷 · 野草莓', false]] },
  { t: '19:00', slots: [['主舞台 · 落日飞行', true], ['全场合唱 · 20:40', false]] },
  { t: '21:30', slots: [['电子帐篷 · 午夜场次', false], ['烟花表演 · 22:10', true]] },
];
$('#schedule').innerHTML = schedule.map(r => `
  <div class="sched-row"><div class="sched-time">${r.t}</div><div class="sched-slots">${r.slots.map(s => `<span class="${s[1] ? 'main' : ''}">${s[0]}</span>`).join('')}</div></div>`).join('');

const faqs = [
  { q: '可以带帐篷和野餐垫吗？', a: '可以带野餐垫和折叠椅，不允许搭帐篷。指定野餐区在入口右侧，离舞台有一段距离，方便你边吃边听。' },
  { q: '下雨怎么办？', a: '音乐节照常举行，请自备雨衣（禁止带伞进入人群区）。森林舞台有顶棚，主舞台和电子帐篷是露天。' },
  { q: '现场有充电和寄存吗？', a: '入口处有付费寄存柜和 200 个共享充电宝，建议早点到，下午四点后经常排长队。' },
  { q: '可以带水和食物吗？', a: '可以带未开封的瓶装水（每人限 2 瓶）和密封零食。场内有 30 多家餐饮摊位，价格与市区持平。' },
];
$('#faq').innerHTML = faqs.map((f, i) => `<div class="faq-item ${i === 0 ? 'open' : ''}"><button class="faq-q">${f.q}<span>+</span></button><div class="faq-a">${f.a}</div></div>`).join('');
$('#faq').addEventListener('click', e => {
  const b = e.target.closest('.faq-q'); if (!b) return;
  const item = b.parentElement, wasOpen = item.classList.contains('open');
  $$('.faq-item').forEach(x => x.classList.remove('open'));
  if (!wasOpen) item.classList.add('open');
});

const tickets = [
  { name: '单日票', price: 380, list: ['任选一天入场', '全场三个舞台通行', '电子票夹与现场地图'] },
  { name: '三日通票', price: 880, list: ['三天全部入场', '专属快速通道', '限量纪念手环', '早鸟价 ¥880（原价 ¥1080）'], hot: true },
  { name: '露营套票', price: 1280, list: ['三天通票全部权益', '官方露营区一晚', '早餐与接驳车', '仅限 200 份'] },
];
$('#ticketGrid').innerHTML = tickets.map(t => `
  <article class="ticket ${t.hot ? 'hot' : ''}"><h3>${t.name}</h3><div class="price">¥${t.price}</div><ul>${t.list.map(x => `<li>${x}</li>`).join('')}</ul><button class="btn btn-primary ticket-btn">立即购买 <span>→</span></button></article>`).join('');
$('#ticketGrid').addEventListener('click', e => {
  const b = e.target.closest('.ticket-btn'); if (!b) return;
  const name = b.closest('.ticket').querySelector('h3').textContent;
  toast(`${name} · 演示页面，购票流程暂未接入`);
});

addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#menu').addEventListener('click', () => $('#links').classList.toggle('open'));
$('#links').addEventListener('click', e => { if (e.target.tagName === 'A') $('#links').classList.remove('open'); });
observeReveal();
