/* 码头剧社 · 社区戏剧工作室 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 幕布开合 ---------- */
$('#curtainBtn').addEventListener('click', () => {
  const wrap = $('#stageWrap');
  const open = wrap.classList.toggle('open');
  $('#curtainHint').textContent = open ? '幕布已拉开 · 点击剧目卡可查看演出详情' : '点击按钮，幕布将缓缓拉开 ↓';
  if (open) {
    $('#plays').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    toast('幕布拉开，今季四部戏任你挑');
  }
});

/* ---------- 剧目轮播 + 筛选 ---------- */
const plays = [
  { name: '潮汐来信', en: 'LETTERS FROM THE TIDE', status: 'now', statusText: '正在热演', p1: '#8d2b25', p2: '#3b1c22', emoji: '🌊', vert: '十一月的海风', price: 120, date: '11.08 – 11.30', time: '每周五、六 19:30', desc: '一个在码头守了三十年的老邮差，收到一封寄给二十五年前自己的信。四幕话剧，我们把真的海浪声搬进了剧场。' },
  { name: '海雾', en: 'SEA FOG', status: 'now', statusText: '正在热演', p1: '#2c4a52', p2: '#15252d', emoji: '🌫️', vert: '看不见的航向', price: 120, date: '11.15 – 12.07', time: '每周六 19:30', desc: '雾起时，渡轮上的六个人彼此说谎。悬疑喜剧，观众席第一轮猜测正确率只有 12%。11.22 已加场。' },
  { name: '仓库里的月亮', en: 'MOON IN THE WAREHOUSE', status: 'soon', statusText: '即将开演', p1: '#6b4a2a', p2: '#2d2119', emoji: '🌙', vert: '我们的第一部戏', price: 80, date: '12.12 – 12.21', time: '周五至周日 19:30', desc: '重排剧社 2016 年的第一部作品。当年十二个观众，如今一千二百个座位——剧本一字未改，演员换了一整代。' },
  { name: '晚班船', en: 'THE LAST FERRY', status: 'classic', statusText: '经典重排', p1: '#4b3260', p2: '#211830', emoji: '⛴️', vert: '致每一个夜归人', price: 100, date: '2027.01.09 – 01.25', time: '每周六 19:30', desc: '改编自本地码头工人的真实故事。上一轮演出门票三分钟售罄，这次加了十场夜场，献给下夜班的你。' },
];
let playFilter = 'all';
let playIndex = 0;
function visiblePlays() { return playFilter === 'all' ? plays : plays.filter((p) => p.status === playFilter); }
function renderPlay() {
  const list = visiblePlays();
  if (!list.length) return;
  if (playIndex >= list.length) playIndex = 0;
  const p = list[playIndex];
  $('#playCard').innerHTML = `
    <div class="play-poster" style="--p1:${p.p1};--p2:${p.p2}">
      <span class="p-num">${String(plays.indexOf(p) + 1).padStart(2, '0')}</span>
      <span class="p-emoji">${p.emoji}</span>
      <span class="p-vert">${p.vert}</span>
    </div>
    <div class="play-info">
      <span class="play-status ${p.status}">${p.statusText}</span>
      <h3>《${p.name}》</h3>
      <div class="play-en">${p.en} · DOCK SIDE THEATRE</div>
      <p>${p.desc}</p>
      <div class="play-meta"><span>📅 ${p.date}</span><span>🕢 ${p.time}</span></div>
      <div class="play-actions"><span class="play-price">¥${p.price}<small> 起 / 人</small></span><button class="ticket-btn" type="button">我要订票 →</button></div>
    </div>`;
  $('#playDots').innerHTML = list.map((_, i) => `<button type="button" class="${i === playIndex ? 'active' : ''}" data-i="${i}" aria-label="第 ${i + 1} 部剧"></button>`).join('');
  const card = $('#playCard');
  card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
}
$('#playFilters').addEventListener('click', (e) => {
  const btn = e.target.closest('button'); if (!btn) return;
  $$('#playFilters button').forEach((b) => b.classList.toggle('active', b === btn));
  playFilter = btn.dataset.f; playIndex = 0; renderPlay();
});
$('#playPrev').addEventListener('click', () => { playIndex = (playIndex - 1 + visiblePlays().length) % visiblePlays().length; renderPlay(); });
$('#playNext').addEventListener('click', () => { playIndex = (playIndex + 1) % visiblePlays().length; renderPlay(); });
$('#playDots').addEventListener('click', (e) => {
  const btn = e.target.closest('button'); if (!btn) return;
  playIndex = +btn.dataset.i; renderPlay();
});
$('#playCard').addEventListener('click', (e) => {
  if (!e.target.closest('.ticket-btn')) return;
  const p = visiblePlays()[playIndex];
  toast(`《${p.name}》订票入口已为你打开（演示）`);
});

/* ---------- 角色卡翻转 ---------- */
const roles = [
  { emoji: '🎩', name: '老周', role: '饰 老邮差 / 剧社社长', front: '剧社创始人，白天是桥梁工程师。演戏时最常说的一句话：「慢一点，观众在等我们。」', back: '排练时带保温杯，里面永远是可可。去年为了《潮汐来信》的海浪声，录了整整三个通宵的潮水。', quote: '「戏可以小，谎不能假。」' },
  { emoji: '🎭', name: '阿澜', role: '饰 苏晴 / 职业演员', front: '唯一科班出身的成员，上海戏剧学院毕业后选择来业余剧社。她说这里排戏慢，但每一句都讨论过。', back: '随身带一本写满批注的剧本，扉页写着「不要演情绪，要演动作」。 排练时会悄悄给新人递糖。', quote: '「你先动起来，心自然会跟上。」' },
  { emoji: '🎬', name: '小孟', role: '灯光设计 / 幕后', front: '90 后程序员，负责全剧灯光编程。能把 24 台灯具的走位写成可复用脚本，演出时从不迟到。', back: '第一次上台演的是一棵树，全程不能动。后来他决定：「还是让我在幕后控制树的光吧。」', quote: '「灯亮之前，戏已经开始。」' },
  { emoji: '🎤', name: '林老师', role: '饰 船长 / 声音指导', front: '退休的航道员，声音低沉有磁性。剧社的方言对白与船工术语都由他把关，偶尔还会修道具。', back: '工具箱里常年备着麻绳和铜哨。他说演了十年戏，最难的还是《海雾》里那句不带情绪的「开船」。', quote: '「海不说话，但什么都听得见。」' },
];
$('#roleGrid').innerHTML = roles.map((r, i) => `
  <button class="role-card" type="button" data-i="${i}" aria-label="翻转查看 ${r.name} 的介绍">
    <div class="role-inner">
      <div class="role-face role-front"><div class="role-portrait">${r.emoji}</div><div class="role-body"><b>${r.name}</b><small>${r.role}</small><span>${r.front}</span></div></div>
      <div class="role-face role-back"><h3>${r.name} · 幕后</h3><p>${r.back}</p><div class="role-quote">${r.quote}</div><div class="flip-hint">点击翻回正面 ↩</div></div>
    </div>
  </button>`).join('');
$('#roleGrid').addEventListener('click', (e) => {
  const card = e.target.closest('.role-card'); if (!card) return;
  card.classList.toggle('flipped');
});

/* ---------- 报名表单 ---------- */
$('#joinForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#jName'), phone = $('#jPhone'), role = $('#jRole'), err = $('#jError');
  [name, phone, role].forEach((i) => i.classList.remove('err')); err.hidden = true;
  const fail = (input, msg) => { if (input) input.classList.add('err'); err.textContent = msg; err.hidden = false; if (input) input.focus(); };
  if (!name.value.trim()) return fail(name, '请填写姓名');
  if (!/^1[3-9]\d{9}$/.test(phone.value.trim())) return fail(phone, '请输入正确的 11 位手机号');
  if (!role.value) return fail(role, '请选择想参与的方向');
  const btn = $('#joinForm button[type=submit]');
  btn.disabled = true; btn.textContent = '提交中…';
  setTimeout(() => {
    btn.disabled = false; btn.textContent = '提交报名 →';
    $('#successText').innerHTML = `${name.value.trim()}，已收到你的「${role.value}」报名。<br>我们会邀请你来看一次公开排练，再决定要不要加入。`;
    $('#successCode').textContent = 'DOCK' + String(Math.floor(100000 + Math.random() * 900000));
    $('#successMask').hidden = false;
    $('#joinForm').reset();
  }, 800);
});
$('#successClose').addEventListener('click', () => { $('#successMask').hidden = true; toast('码头见'); });
$('#successMask').addEventListener('click', (e) => { if (e.target === e.currentTarget) $('#successMask').hidden = true; });

/* ---------- 全局 ---------- */
const onScroll = () => $('#top').classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));
$$('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));
renderPlay();
