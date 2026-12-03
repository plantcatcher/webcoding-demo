const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
function animateNum(el, end, suffix = '') {
  const start = performance.now();
  const step = now => {
    const p = Math.min((now - start) / 1000, 1);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(end * e).toLocaleString('zh-CN') + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const episodes = [
  { num: 'EP.42', title: '城市漫游者的地图', desc: '和插画师阿禾聊聊街道记忆与那些被画下来的角落。', tag: '创作', date: '12月2日', secs: 2900, cover: '🎨' },
  { num: 'EP.41', title: '深夜食堂的灯光', desc: '一位夜班出租车司机讲述城市夜晚的温度。', tag: '城市', date: '11月25日', secs: 3120, cover: '🌙' },
  { num: 'EP.40', title: '把失败做成一本书', desc: '独立出版人老杜的三次创业与一次重建。', tag: '故事', date: '11月18日', secs: 2740, cover: '📚' },
  { num: 'EP.39', title: '离开大厂之后', desc: '从程序员到木匠，阿杉用双手重新定义生活。', tag: '人物', date: '11月11日', secs: 3250, cover: '🪵' },
  { num: 'EP.38', title: '小剧场的第一百场', desc: '码头剧社如何在社区里演了一百场戏。', tag: '艺术', date: '11月4日', secs: 2880, cover: '🎭' },
  { num: 'EP.37', title: '海边的旧书店', desc: '一家开了十二年的书店，和它替人保存的信。', tag: '故事', date: '10月28日', secs: 3010, cover: '📖' }
];
const guests = [
  { emoji: '🎨', name: '阿禾', role: '插画师 · 城市速写者' },
  { emoji: '🌙', name: '老陈', role: '夜班出租车司机' },
  { emoji: '📚', name: '老杜', role: '独立出版人' },
  { emoji: '🪵', name: '阿杉', role: '木工 · 前程序员' }
];
let activeFilter = '全部';
let current = 0;
let playing = false;
let progress = 0;
let speed = 1;
let muted = false;
let timer;

function fmt(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
function renderHeroWave() {
  $('#heroWave').innerHTML = Array.from({ length: 26 }, (_, i) =>
    `<i style="animation-delay:${(i % 8) * .12}s;animation-duration:${.7 + (i % 5) * .18}s"></i>`
  ).join('');
}
function renderStats() {
  animateNum($('#statEpisodes'), 42);
  animateNum($('#statListeners'), 18);
  animateNum($('#statGuests'), 36);
}
function renderFilters() {
  const tags = ['全部', ...new Set(episodes.map(e => e.tag))];
  $('#filters').innerHTML = tags.map(t =>
    `<button data-tag="${t}" class="${t === activeFilter ? 'active' : ''}">${t}</button>`
  ).join('');
  $$('#filters button').forEach(b => b.addEventListener('click', () => {
    activeFilter = b.dataset.tag;
    renderFilters();
    renderEpisodes();
  }));
}
function renderEpisodes() {
  const list = episodes.filter(e => activeFilter === '全部' || e.tag === activeFilter);
  $('#episodeGrid').innerHTML = list.map(e => {
    const idx = episodes.indexOf(e);
    return `<article class="episode" data-i="${idx}"><div class="ep-top"><span class="ep-num">${e.num}</span><span class="ep-tag">${e.tag}</span></div><h3>${e.title}</h3><p>${e.desc}</p><div class="ep-bottom"><span>${e.date} · ${fmt(e.secs)}</span><span class="ep-play">${idx === current && playing ? '⏸ 播放中' : '▶ 收听'}</span></div></article>`;
  }).join('') || '<p style="color:var(--muted)">该分类暂无节目</p>';
  $$('.episode').forEach(c => c.addEventListener('click', () => {
    loadEpisode(+c.dataset.i);
    togglePlay(true);
    toast(`正在播放 ${episodes[current].num} ${episodes[current].title}`);
  }));
}
function renderGuests() {
  $('#guestGrid').innerHTML = guests.map(g =>
    `<div class="guest" data-name="${g.name}"><div class="guest-avatar">${g.emoji}</div><b>${g.name}</b><small>${g.role}</small></div>`
  ).join('');
  $$('.guest').forEach(g => g.addEventListener('click', () => toast(`${g.dataset.name} · ${guests.find(x => x.name === g.dataset.name).role}`)));
}
function loadEpisode(i) {
  current = (i + episodes.length) % episodes.length;
  progress = 0;
  const e = episodes[current];
  $('#pcTitle').textContent = `${e.num} ${e.title}`;
  $('#pcDesc').textContent = e.desc;
  $('#pcCover').textContent = e.cover;
  $('#durTime').textContent = fmt(e.secs);
  $('#curTime').textContent = '00:00';
  $('#progressBar').style.width = '0%';
  renderEpisodes();
}
function togglePlay(force) {
  playing = force != null ? force : !playing;
  $('#playBtn').textContent = playing ? '⏸' : '▶';
  $('#vinyl').classList.toggle('playing', playing);
  $$('#heroWave i').forEach(i => i.classList.toggle('playing', playing));
  clearInterval(timer);
  if (playing) {
    timer = setInterval(() => {
      const total = episodes[current].secs;
      progress = Math.min(progress + speed, total);
      $('#curTime').textContent = fmt(progress);
      $('#progressBar').style.width = `${(progress / total) * 100}%`;
      if (progress >= total) { loadEpisode(current + 1); toast('本期已播完，自动播放下一期'); }
    }, 1000);
  }
  renderEpisodes();
}
function seek(clientX) {
  const rect = $('#progress').getBoundingClientRect();
  const p = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
  progress = Math.round(episodes[current].secs * p);
  $('#curTime').textContent = fmt(progress);
  $('#progressBar').style.width = `${p * 100}%`;
}
$('#playHero').addEventListener('click', () => {
  loadEpisode(0);
  togglePlay(true);
  $('#players').scrollIntoView({ behavior: 'smooth', block: 'center' });
  toast('开始播放最新一期');
});
$('#playBtn').addEventListener('click', () => togglePlay());
$('#prevBtn').addEventListener('click', () => { loadEpisode(current - 1); toast('上一期'); });
$('#nextBtn').addEventListener('click', () => { loadEpisode(current + 1); toast('下一期'); });
$('#progress').addEventListener('click', e => seek(e.clientX));
$('#progress').addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') { progress = Math.min(progress + 15, episodes[current].secs); seek($('#progress').getBoundingClientRect().left + (progress / episodes[current].secs) * $('#progress').getBoundingClientRect().width); }
  if (e.key === 'ArrowLeft') { progress = Math.max(progress - 15, 0); seek($('#progress').getBoundingClientRect().left + (progress / episodes[current].secs) * $('#progress').getBoundingClientRect().width); }
});
$('#speedGroup').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  speed = +b.dataset.speed;
  $$('#speedGroup button').forEach(x => x.classList.toggle('active', x === b));
  toast(`播放速度 ${speed}×`);
});
$('#muteBtn').addEventListener('click', () => {
  muted = !muted;
  $('#muteBtn').textContent = muted ? '🔇' : '🔊';
  toast(muted ? '已静音' : '已取消静音');
});
$('#hamburger').addEventListener('click', () => $('#nav').classList.toggle('open'));
$$('.nav a').forEach(a => a.addEventListener('click', () => {
  $$('.nav a').forEach(x => x.classList.remove('active'));
  a.classList.add('active');
  $('#nav').classList.remove('open');
}));
$('#subscribeForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#emailInput').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
    $('#formMsg').style.color = 'var(--pink)';
    $('#formMsg').textContent = '请输入有效的邮箱地址';
    return;
  }
  $('#formMsg').style.color = 'var(--green)';
  $('#formMsg').textContent = '订阅成功！每周三早上见 🎙️';
  $('#emailInput').value = '';
  toast('订阅成功，感谢你的耳朵');
});
renderHeroWave();
renderStats();
renderFilters();
renderEpisodes();
renderGuests();
loadEpisode(0);
