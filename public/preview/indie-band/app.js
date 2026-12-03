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
  $$('.album,.show,.member,.news,.join-card').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

const albums = [
  { title: '夜航船', year: '2026 · 全长专辑', art: 'a1', mark: '夜航船', tracks: [['夜航船', '3:42'], ['末班地铁', '4:18'], ['照明灯', '3:05'], ['给冬天的信', '5:21']] },
  { title: '城市潮汐', year: '2024 · EP', art: 'a2', mark: 'TIDE', tracks: [['潮汐电台', '3:28'], ['凌晨四点', '4:02'], ['南方来信', '3:56']] },
  { title: '未寄出的歌', year: '2022 ·  Demo 合辑', art: 'a3', mark: 'DEMO', tracks: [['未寄出的歌', '3:11'], ['巷口', '2:58'], ['晚安，杭州', '4:44']] },
];
let current = null, playing = false, sec = 0, playTimer = null;
$('#albumGrid').innerHTML = albums.map((a, i) => `
  <article class="album"><div class="album-art ${a.art}"><span>${a.mark}</span></div><h3>${a.title}</h3><small>${a.year}</small>
    <div class="track-list">${a.tracks.map((t, j) => `<div class="track-item" data-a="${i}" data-t="${j}"><span>${j + 1}. ${t[0]}</span><span>${t[1]}</span></div>`).join('')}</div>
  </article>`).join('');
function fmt(s) { return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
function updatePlayer() {
  $('#playTime').textContent = fmt(sec);
  $('#progressFill').style.width = (sec / 30 * 100) + '%';
}
function togglePlay() {
  if (!current) { toast('先从专辑里选一首歌吧'); return; }
  playing = !playing;
  $('#playBtn').textContent = playing ? '❚❚' : '▶';
  $('#vinyl').classList.toggle('playing', playing);
  if (playing) {
    playTimer = setInterval(() => {
      sec = (sec + 1) % 30; updatePlayer();
      if (sec === 0) toast(`${current[0]} · 循环播放中`);
    }, 1000);
  } else clearInterval(playTimer);
}
function selectTrack(ai, ti) {
  const t = albums[ai].tracks[ti];
  current = t; sec = 0; playing = false; clearInterval(playTimer);
  $('#playBtn').textContent = '▶'; $('#vinyl').classList.remove('playing');
  $('#trackName').textContent = `${t[0]} · ${albums[ai].title}`;
  $('#trackInfo').textContent = `潮汐电台 · ${albums[ai].year} · 30 秒模拟试听`;
  updatePlayer();
  $$('.track-item').forEach(x => x.classList.toggle('playing', +x.dataset.a === ai && +x.dataset.t === ti));
  toast(`已载入「${t[0]}」· 点击 ▶ 播放`);
}
$('#albumGrid').addEventListener('click', e => {
  const t = e.target.closest('.track-item'); if (t) selectTrack(+t.dataset.a, +t.dataset.t);
});
$('#playBtn').addEventListener('click', togglePlay);
$('#heroPlay').addEventListener('click', () => {
  selectTrack(0, 0);
  if (!playing) togglePlay();
  $('#music').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
});

const shows = [
  { date: '10/17', city: '杭州', venue: 'MAO Livehouse', status: '售票中' },
  { date: '10/24', city: '上海', venue: '育音堂', status: '售票中' },
  { date: '11/01', city: '南京', venue: '1701 Live House', status: '余票不多' },
  { date: '11/08', city: '成都', venue: '正火艺术中心', status: '售票中' },
  { date: '11/15', city: '广州', venue: 'TU 凸空间', status: '已售罄' },
  { date: '11/22', city: '北京', venue: 'DDC', status: '售票中' },
  { date: '12/06', city: '武汉', venue: 'VOX livehouse', status: '售票中' },
  { date: '12/13', city: '西安', venue: '光圈俱乐部', status: '即将开票' },
];
const cityFilters = ['全部城市', '杭州', '上海', '南京', '成都', '广州', '北京', '武汉', '西安'];
let activeCity = '全部城市';
$('#cityTabs').innerHTML = cityFilters.map(c => `<button class="${c === activeCity ? 'active' : ''}" data-c="${c}">${c}</button>`).join('');
function renderShows() {
  $('#showList').innerHTML = shows.map((s, i) => `
    <div class="show ${activeCity !== '全部城市' && s.city !== activeCity ? 'hide' : ''}"><span class="show-date">${s.date}</span>
      <div class="show-city"><b>${s.city} · ${s.venue}</b><small>20:00 开场 · 暖场嘉宾 TBA</small></div>
      <span class="show-status ${s.status === '已售罄' ? 'sold' : ''}">${s.status}</span></div>`).join('');
}
renderShows();
$('#cityTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  activeCity = b.dataset.c;
  $$('#cityTabs button').forEach(x => x.classList.toggle('active', x === b));
  renderShows(); observeReveal();
});
$('#showList').addEventListener('click', e => {
  const s = e.target.closest('.show'); if (!s) return;
  const show = shows[+[...$('#showList').children].indexOf(s)];
  toast(`${show.city}站 ${show.date} · ${show.status === '已售罄' ? '可候补' : '演示页面暂不接入售票'}`);
});

const members = [
  { initial: '舟', name: '阿舟', role: 'VOCAL / GUITAR', c: 'linear-gradient(135deg,#ff5c8a,#a06bff)', bio: '写词的人。白天在写字楼做表格，晚上把地铁里的对话写成副歌。' },
  { initial: '禾', name: '小禾', role: 'GUITAR', c: 'linear-gradient(135deg,#4ee1e1,#2e6b8a)', bio: '吉他手，偏爱老效果器。她说音色要有一点沙子，才像真的。' },
  { initial: '木', name: '老木', role: 'BASS', c: 'linear-gradient(135deg,#a06bff,#4a2c70)', bio: '乐队里最安静的人，也是唯一会在排练结束时提醒大家关灯的人。' },
  { initial: '豆', name: '豆豆', role: 'DRUMS', c: 'linear-gradient(135deg,#ffd166,#c98a3c)', bio: '鼓手兼司机，一台旧面包车装下全部设备和四个人的宵夜。' },
];
$('#members').innerHTML = members.map(m => `
  <article class="member"><div class="member-avatar" style="background:${m.c}">${m.initial}</div><h3>${m.name}</h3><small>${m.role}</small><p>${m.bio}</p></article>`).join('');

const news = [
  { d: '2026.10.02', t: '《夜航船》正式发行，聊聊这张专辑是怎么做出来的' },
  { d: '2026.09.18', t: '秋季八城巡演公布，杭州站先开票' },
  { d: '2026.08.30', t: '我们在千岛湖录了两首歌，用的是一台借来的录音机' },
  { d: '2026.07.12', t: '鼓手豆豆的面包车终于换了轮胎' },
  { d: '2026.06.05', t: '《城市潮汐》EP 上线一周年，谢谢每一个听过的人' },
  { d: '2026.05.20', t: '排练室搬家记：第三次，希望是最后一次' },
];
let shownNews = 4;
function renderNews() {
  $('#newsList').innerHTML = news.slice(0, shownNews).map(n => `
    <article class="news"><span class="news-date">${n.d}</span><h3>${n.t}</h3><span class="news-arrow">↗</span></article>`).join('');
  $('#moreNews').style.display = shownNews >= news.length ? 'none' : '';
  observeReveal();
}
renderNews();
$('#moreNews').addEventListener('click', () => { shownNews = news.length; renderNews(); toast('已加载全部动态'); });
$('#newsList').addEventListener('click', () => toast('演示页面：完整文章暂未接入'));

$('#joinCity').innerHTML = cityFilters.slice(1).map(c => `<option>${c}</option>`).join('');
$('#joinForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.currentTarget, err = $('#err');
  const name = f.name.value.trim(), email = f.email.value.trim();
  [f.name, f.email].forEach(x => x.classList.remove('input-error'));
  let bad = null, msg = '';
  if (!name) { bad = f.name; msg = '请填写你的称呼'; }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { bad = f.email; msg = '请输入有效的邮箱地址'; }
  if (bad) { bad.classList.add('input-error'); err.textContent = msg; bad.focus(); return; }
  err.textContent = '';
  const btn = f.querySelector('button'); btn.textContent = '正在加入…'; btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = '加入成功 ✓'; btn.disabled = false;
    toast(`${name}，已加入 ${f.city.value} 站开票提醒名单`);
    setTimeout(() => { btn.innerHTML = '加入名单 <span>→</span>'; f.reset(); }, 2200);
  }, reduce ? 0 : 800);
});

addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#menu').addEventListener('click', () => $('#links').classList.toggle('open'));
$('#links').addEventListener('click', e => { if (e.target.tagName === 'A') $('#links').classList.remove('open'); });
observeReveal();
