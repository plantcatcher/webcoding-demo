/* 回声 Echoes · 播客节目页 demo（播放器为模拟，无真实音频文件） */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const episodes = [
  { no: 42, title: '把生活过成作品：与设计师阿元的一小时', desc: '从广告公司离职后的第三年，阿元终于做出了只属于自己的东西。我们聊了自由职业的真相、审美焦虑和那些没被采用的方案。', date: '2026.11.26', dur: 58 * 60 + 12, tags: ['设计', '自由职业'] },
  { no: 41, title: '独立开发第 7 年：我终于学会不赶热点', desc: '一个产品人的七个产品，死了六个。周一讲讲那些失败是如何塑造现在的他的。', date: '2026.11.19', dur: 52 * 60 + 35, tags: ['创业', '产品'] },
  { no: 40, title: '一个人的公司：自由职业者的真实一天', desc: '没有工位、没有同事，时间自由背后是什么？三位自由职业者告诉我们硬币的另一面。', date: '2026.11.12', dur: 47 * 60 + 20, tags: ['工作方式', '访谈'] },
  { no: 39, title: '阅读的速度与重量：我们为什么还在读书', desc: '一年读 100 本和一年读 5 本，到底差在哪里？从阅读方法聊到知识的沉淀。', date: '2026.11.05', dur: 61 * 60 + 8, tags: ['阅读', '思考'] },
  { no: 38, title: '离开大厂之后：重新学习「慢」', desc: '曾经每周上线三个版本，现在花半年做一把椅子。关于节奏、手作与重新找回耐心。', date: '2026.10.29', dur: 55 * 60 + 44, tags: ['生活', '手作'] },
  { no: 37, title: 'AI 时代，创作者还剩下什么？', desc: '当工具能生成一切，「人」的部分变得更重要还是更不重要？一场没有结论的圆桌。', date: '2026.10.22', dur: 64 * 60 + 15, tags: ['AI', '创作'] },
  { no: 36, title: '城市观察者的自我修养', desc: '不走网红路线，用双脚丈量一座城。城市摄影师小满分享她的行走方法论。', date: '2026.10.15', dur: 49 * 60 + 30, tags: ['摄影', '城市'] },
  { no: 35, title: '如何面对「做得不够好」的焦虑', desc: '每个创作者都有的心魔。这期我们把它摊开来聊，或许答案就藏在行动里。', date: '2026.10.08', dur: 57 * 60 + 2, tags: ['心理', '创作'] },
];
let visible = 5, query = '', current = null, playing = false, pos = 0, timer = null;
function fmt(s) { return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove('show'), 1900); }
function drawWave() {
  $('#coverWave').innerHTML = Array.from({ length: 44 }, (_, i) => `<i style="height:${18 + Math.abs(Math.sin(i * .7)) * 72}%;animation-delay:${(i % 9) * .12}s"></i>`).join('');
}
function render() {
  const list = episodes.filter((e) => !query || `${e.title} ${e.desc} ${e.tags.join('')}`.toLowerCase().includes(query));
  const show = list.slice(0, visible);
  $('#epList').innerHTML = show.map((e) => `<article class="ep ${current?.no === e.no ? 'playing' : ''}" data-no="${e.no}">
    <div class="ep-num">${String(e.no).padStart(2, '0')}</div>
    <div class="ep-main"><h3>${e.title}</h3><p>${e.desc}</p><div class="ep-tags">${e.tags.map((t) => `<span>#${t}</span>`).join('')}</div><div class="ep-meta">${e.date} · ECHOES</div></div>
    <div class="ep-right"><span class="ep-dur">${fmt(e.dur)}</span><button class="ep-play" aria-label="播放">${current?.no === e.no && playing ? '❚❚' : '▶'}</button></div>
  </article>`).join('') || '<p style="padding:40px;text-align:center;color:var(--muted);font-size:13px">没有找到相关节目，换个关键词试试。</p>';
  $('#moreBtn').style.display = visible < list.length ? 'block' : 'none';
  $$('.ep').forEach((el) => el.addEventListener('click', () => playEpisode(+el.dataset.no)));
}
function playEpisode(no) {
  const ep = episodes.find((e) => e.no === no);
  if (current?.no === no) { togglePlay(); return; }
  current = ep; pos = 0; playing = true;
  $('#player').classList.add('show');
  $('#pTitle').textContent = `EP.${ep.no} ${ep.title}`;
  $('#pSub').textContent = `${ep.date} · ${ep.tags.join(' / ')}`;
  $('#pDur').textContent = fmt(ep.dur);
  $('#pPlay').textContent = '❚❚';
  clearInterval(timer);
  timer = setInterval(() => {
    pos = Math.min(current.dur, pos + 1); renderProgress();
    if (pos >= current.dur) { playing = false; $('#pPlay').textContent = '▶'; clearInterval(timer); toast('本期播放完毕'); }
  }, 1000);
  renderProgress(); render(); toast('开始播放（演示模拟）🎧');
}
function renderProgress() {
  const pct = current ? pos / current.dur * 100 : 0;
  $('#pTime').textContent = fmt(pos); $('#trackFill').style.width = pct + '%'; $('#trackThumb').style.left = pct + '%';
}
function togglePlay() {
  if (!current) return playEpisode(episodes[0].no);
  playing = !playing; $('#pPlay').textContent = playing ? '❚❚' : '▶';
  if (playing) { clearInterval(timer); timer = setInterval(() => { pos = Math.min(current.dur, pos + 1); renderProgress(); }, 1000); }
  else clearInterval(timer);
  render();
}
function init() {
  drawWave(); render();
  $('#epSearch').addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); visible = 5; render(); });
  $('#moreBtn').addEventListener('click', () => { visible += 3; render(); });
  $('#playLatest').addEventListener('click', () => playEpisode(episodes[0].no));
  $('#pPlay').addEventListener('click', togglePlay);
  $('#pPrev').addEventListener('click', () => { const i = episodes.findIndex((e) => e.no === current?.no); playEpisode(episodes[(i - 1 + episodes.length) % episodes.length].no); });
  $('#pNext').addEventListener('click', () => { const i = episodes.findIndex((e) => e.no === current?.no); playEpisode(episodes[(i + 1) % episodes.length].no); });
  $('#pClose').addEventListener('click', () => { playing = false; clearInterval(timer); $('#player').classList.remove('show'); render(); });
  $('#track').addEventListener('click', (e) => {
    if (!current) return;
    const r = e.currentTarget.getBoundingClientRect();
    pos = Math.round((e.clientX - r.left) / r.width * current.dur); renderProgress();
  });
  $('#subBtn').addEventListener('click', () => { document.getElementById('subscribe').scrollIntoView({ behavior: 'smooth' }); });
  $('#subForm').addEventListener('submit', (e) => {
    e.preventDefault(); const email = $('#email').value;
    $('#subMsg').textContent = `订阅成功！下一期会发到 ${email}（演示）`;
    $('#email').value = ''; toast('订阅成功 🎧');
  });
}
init();
