/* 形而上 · 设计工作室作品集 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const projects = [
  { id: 1, title: '山也 · 茶品牌重塑', cat: 'brand', label: '品牌', year: 2025, art: 'art-1', shape: '', desc: '为新一代茶饮品牌「山也」建立从命名策略到包装落地的完整识别系统。以山峦轮廓为超级符号，让传统茶变得年轻而克制。', role: '品牌策略 / 视觉识别 / 包装', award: 'GDC 2025 入选' },
  { id: 2, title: 'LOOP 数字银行官网', cat: 'web', label: '网站', year: 2026, art: 'art-2', shape: 'LOOP', desc: '一家欧洲数字银行的中文官网改版。用清晰的模块、动态的账户演示与大量留白，把复杂的金融产品讲得像消费 App 一样简单。', role: '体验设计 / 网页设计 / 动效', award: 'Awwwards Honorable Mention' },
  { id: 3, title: 'KINO 电影节主视觉', cat: 'motion', label: '动效', year: 2024, art: 'art-3', shape: '🎬', desc: '独立电影节年度主视觉与开场动画。以胶片齿孔和旋转光圈为母题，延展到海报、票根、社交短视频与现场大屏。', role: '主视觉 / 动效设计', award: '本地电影节官方合作' },
  { id: 4, title: '拾光香氛包装', cat: 'package', label: '包装', year: 2024, art: 'art-4', shape: '', desc: '为香氛品牌「拾光」设计的系列包装。异形瓶身与半透明腰封模拟光穿过玻璃的质感，货架上远远就能认出。', role: '包装结构 / 平面设计', award: 'Pentawards 提名' },
  { id: 5, title: 'NEON 音乐节视觉', cat: 'brand', label: '品牌', year: 2023, art: 'art-5', shape: 'NEON\nNIGHT', desc: '城市音乐节三年合作视觉。每年更新一套高饱和色彩系统，但保持标志性的斜切字体与粗颗粒质感。', role: '品牌视觉 / 周边设计', award: '连续三年合作' },
  { id: 6, title: 'MUSE 美术馆 App', cat: 'web', label: '网站', year: 2023, art: 'art-6', shape: '', desc: '当代美术馆的数字导览产品。把展厅地图、作品档案与语音讲解整合进一条连贯的浏览路径。', role: '产品设计 / 交互原型', award: '美术馆年度合作' },
];
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove('show'), 1800); }
function render(filter = 'all') {
  const list = projects.filter((p) => filter === 'all' || p.cat === filter);
  $('#workGrid').innerHTML = list.map((p, i) => `<article class="card" data-id="${p.id}" tabindex="0">
    <div class="card-art ${p.art}"><div class="shape">${p.shape.replace('\n', '<br>')}</div></div>
    <span class="card-num">${String(i + 1).padStart(2, '0')} / ${p.year}</span>
    <span class="card-open">↗</span>
    <div class="card-body"><h3>${p.title}</h3><p>${p.label} · ${p.role}</p></div>
  </article>`).join('');
  $('#workCount').textContent = String(list.length).padStart(2, '0') + ' PROJECTS';
  $$('.card').forEach((card) => {
    card.addEventListener('click', () => openCase(+card.dataset.id));
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter') openCase(+card.dataset.id); });
  });
}
function openCase(id) {
  const p = projects.find((x) => x.id === id);
  $('#caseBody').innerHTML = `<p class="eyebrow">CASE STUDY / ${p.year}</p>
    <div class="case-art ${p.art}"><div class="shape">${p.shape.replace('\n', '<br>')}</div></div>
    <h2>${p.title}</h2><div class="case-meta"><span>${p.label}</span><span>${p.year}</span><span>${p.award}</span></div>
    <p>${p.desc}</p><div class="case-facts"><div><span>项目角色</span><b>${p.role}</b></div><div><span>项目周期</span><b>8 周</b></div><div><span>团队</span><b>3 人</b></div></div>`;
  $('#casePanel').classList.add('open'); $('#casePanel').setAttribute('aria-hidden', 'false'); $('#caseMask').hidden = false;
}
function closeCase() { $('#casePanel').classList.remove('open'); $('#casePanel').setAttribute('aria-hidden', 'true'); $('#caseMask').hidden = true; }
function init() {
  render();
  $('#filters').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#filters button').forEach((x) => x.classList.toggle('active', x === b));
    render(b.dataset.f);
  });
  $('#caseClose').addEventListener('click', closeCase);
  $('#caseMask').addEventListener('click', closeCase);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCase(); });
  $('#topContact').addEventListener('click', () => { window.location.href = '#contact'; toast('欢迎聊聊你的项目 ↗'); });
  $('#burger').addEventListener('click', () => $('#mobileNav').classList.toggle('open'));
  $$('#mobileNav a').forEach((a) => a.addEventListener('click', () => $('#mobileNav').classList.remove('open')));
  if (window.matchMedia('(pointer:fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const c = $('#cursor'); let x = 0, y = 0, cx = 0, cy = 0;
    window.addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; c.style.opacity = 1; });
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; c.style.left = cx + 'px'; c.style.top = cy + 'px'; requestAnimationFrame(loop); };
    loop();
    $$('a,button,.card').forEach((el) => { el.addEventListener('mouseenter', () => c.classList.add('big')); el.addEventListener('mouseleave', () => c.classList.remove('big')); });
  }
}
init();
