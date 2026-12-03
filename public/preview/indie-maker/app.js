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
  $$('.bio-card,.timeline,.work-card,.lab-inner,.post').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

// 终端打字机
const termLines = [
  '<span class="c">$</span> cat about.md',
  '<span class="g">name:</span> 阿舟 <span class="c">// 独立开发者，第 4 年</span>',
  '<span class="g">now:</span>  构建小工具 + 写作 + 播客',
  '<span class="g">stack:</span> HTML, CSS, JS, 一点点 Rust',
  '',
  '<span class="c">$</span> ./ship --product "专注计时器"',
  '<span class="b">→</span> 设计稿完成      <span class="g">✓</span>',
  '<span class="b">→</span> MVP 上线        <span class="g">✓</span>',
  '<span class="b">→</span> 第一批 100 位用户 <span class="y">🔥</span>',
  '',
  '<span class="c">$</span> echo "做小工具，写长文章，慢慢来。"',
  '<span class="g">做小工具，写长文章，慢慢来。</span>',
];
let lineIdx = 0, charIdx = 0, typed = '', typeTimer = null;
function typeStep() {
  if (lineIdx >= termLines.length) { $('#termHint').textContent = '演示完成 · 按「重播」再看一次'; return; }
  const line = termLines[lineIdx];
  if (charIdx <= line.length) {
    // 支持 HTML 标签整段跳过：按可见字符数截取
    let visible = 0, out = '', i = 0;
    while (i < line.length && visible <= charIdx) {
      if (line[i] === '<') { const j = line.indexOf('>', i); out += line.slice(i, j + 1); i = j + 1; continue; }
      out += line[i]; visible++; i++;
    }
    $('#termLines').innerHTML = typed + out + '<span class="cursor">▋</span>';
    charIdx++;
    typeTimer = setTimeout(typeStep, 12);
  } else {
    typed += line + '\n'; lineIdx++; charIdx = 0;
    typeTimer = setTimeout(typeStep, 160);
  }
}
function startTyping() {
  clearTimeout(typeTimer); lineIdx = 0; charIdx = 0; typed = '';
  $('#termLines').innerHTML = '<span class="cursor">▋</span>';
  $('#termHint').textContent = '正在运行…';
  if (reduce) {
    $('#termLines').innerHTML = termLines.join('\n') + '\n';
    $('#termHint').textContent = '演示完成 · 按「重播」再看一次';
  } else typeStep();
}
startTyping();
$('#replayBtn').addEventListener('click', startTyping);

const timeline = [
  { y: '2017', t: '第一份工作', d: '在一家电商公司写后端，学会了把需求翻译成代码，也学会了说「这个做不了」。' },
  { y: '2020', t: '第一次独立上线', d: '周末做了一个浏览器插件，一个月后有了 3000 个用户。从此再也回不去了。' },
  { y: '2022', t: '成为独立开发者', d: '辞职，带着六个半月存款开始做自己的产品。第一年赚回了工资，第二年赚回了自由。' },
  { y: '2025', t: '开始写 newsletter', d: '每周一封，记录一个人做产品的真实数字、困惑与取舍。如今有 1200 位订阅者。' },
];
$('#timeline').innerHTML = timeline.map(t => `<div class="tl-item"><div class="tl-year">${t.y}</div><h4>${t.t}</h4><p>${t.d}</p></div>`).join('');

const works = [
  { id: 'focus', icon: '◉', color: '#123c2e', name: '静流 Focus', desc: '一款极简计时器。没有排行榜，没有成就徽章，只有你和一段时间。', tags: ['效率工具', 'iOS / Web'], stat: '8.2k 用户', type: 'SaaS', detail: '2023 年上线。花了三个月打磨一个只有 4 个按钮的界面，因为「少即是多」并不是一句口号。核心功能：番茄钟、白噪音、专注记录导出。', points: [['技术栈', 'Vanilla JS + Web Audio API'], ['商业模式', '一次性买断 ¥28'], ['最大收获', '一个人做产品，最重要的是做完']] },
  { id: 'rss', icon: '≋', color: '#1c3355', name: '拾光 RSS', desc: '把订阅文章变成一份每周精选的日报，帮你重新读完收藏夹。', tags: ['阅读', 'Web App'], stat: '1.6k 订阅', type: 'SaaS', detail: '源于我自己「收藏了 800 篇文章但一篇没读」的尴尬。每周五自动生成一份阅读日报，按阅读时长分配篇目。', points: [['技术栈', 'Node.js + SQLite'], ['商业模式', '免费 + 高级版 ¥12/月'], ['最大收获', '自己的痛点就是最好的需求文档']] },
  { id: 'type', icon: 'Aa', color: '#3c2b52', name: '字形笔记', desc: '给写作者用的纯文本编辑器，自动保存每一版草稿。', tags: ['写作', '桌面端'], stat: '3.1k 下载', type: '工具', detail: '一个带版本回溯的 Markdown 编辑器。每次停笔 5 秒自动存档，可以像时间机器一样翻回任何一次修改。', points: [['技术栈', 'Electron + TypeScript'], ['商业模式', '开源免费，赞助制'], ['最大收获', '开源 brings 意外之喜，第一位赞助者是陌生人']] },
  { id: 'podcast', icon: '◎', color: '#4a3020', name: '《一个人的公司》', desc: '和独立开发者聊真实数字：收入、焦虑、以及为什么还在继续。', tags: ['播客', '内容'], stat: '42 期', type: '内容', detail: '每周三更新，每期 45 分钟。不聊融资和上市，只聊「这个月赚了多少钱」「最想放弃的那一刻」。', points: [['平台', '小宇宙 / Apple Podcasts'], ['听众', '1.4 万订阅'], ['最大收获', '最好的市场调研是和同行聊天']] },
  { id: 'letter', icon: '✉', color: '#1e3a3a', name: '《慢慢来》周刊', desc: '每周一封关于独立开发、写作与生活的信。', tags: ['写作', 'Newsletter'], stat: '1.2k 读者', type: '内容', detail: '写了 96 期。记录真实收入、失败实验和读过的书。不追热点，只写能留存下来的东西。', points: [['平台', '邮件订阅'], ['开放率', '58%'], ['最大收获', '长期主义是可以练习的']] },
  { id: 'open', icon: '{}', color: '#2f2f2f', name: '小工具合集', desc: '十几个解决微小问题的开源小工具，全部免费。', tags: ['开源', '工具'], stat: '2.4k ★', type: '工具', detail: 'JSON 格式化、图片压缩、时间戳转换……每个工具都只有一个页面，没有广告和追踪。', points: [['技术栈', '纯 HTML + JS'], ['商业模式', '免费'], ['最大收获', '小项目是练习手艺的最好方式']] },
];
const filters = ['全部', 'SaaS', '工具', '内容'];
let active = '全部';
$('#filters').innerHTML = filters.map(f => `<button class="${f === active ? 'active' : ''}" data-f="${f}">${f}</button>`).join('');
function renderWorks() {
  $('#workGrid').innerHTML = works.map((w, i) => `
    <article class="work-card ${active !== '全部' && w.type !== active ? 'hide' : ''}" data-i="${i}">
      <div class="work-icon" style="background:${w.color};color:#fff">${w.icon}</div>
      <h3>${w.name}</h3><p>${w.desc}</p>
      <div class="work-meta">${w.tags.map(t => `<span>${t}</span>`).join('')}</div>
      <div class="work-foot"><span>${w.stat}</span><span>查看详情 →</span></div>
    </article>`).join('');
}
renderWorks();
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  active = b.dataset.f;
  $$('#filters button').forEach(x => x.classList.toggle('active', x === b));
  renderWorks(); observeReveal();
});
$('#workGrid').addEventListener('click', e => {
  const card = e.target.closest('.work-card'); if (!card) return;
  const w = works[+card.dataset.i];
  $('#detailBody').innerHTML = `<div class="detail-cover" style="background:${w.color}">${w.icon}</div><span class="detail-tag">// ${w.type} · ${w.tags.join(' / ')}</span><h3>${w.name}</h3><p>${w.detail}</p><div class="detail-list">${w.points.map(p => `<div><b>${p[0]}：</b><span>${p[1]}</span></div>`).join('')}</div>`;
  $('#detail').classList.add('open');
});
function closeDetail() { $('#detail').classList.remove('open'); }
$('#detailClose').addEventListener('click', closeDetail);
addEventListener('keydown', e => { if (e.key === 'Escape') closeDetail(); });

// 精力分配滑杆 + 环形图
const alloc = [
  { name: '写代码', v: 40, c: '#3ddc97' },
  { name: '写作', v: 25, c: '#58a6ff' },
  { name: '播客', v: 15, c: '#b392f0' },
  { name: '生活', v: 20, c: '#f0883e' },
];
$('#allocRows').innerHTML = alloc.map((a, i) => `<div class="alloc-row"><label><span>${a.name}</span><span id="av${i}">${a.v}%</span></label><input type="range" min="0" max="100" value="${a.v}" data-i="${i}" aria-label="${a.name}" /></div>`).join('');
function renderDonut() {
  const total = alloc.reduce((s, a) => s + a.v, 0) || 1;
  let acc = 0;
  const stops = alloc.map(a => {
    const start = acc / total * 100; acc += a.v;
    return `${a.c} ${start}% ${acc / total * 100}%`;
  }).join(',');
  $('#donut').style.background = `conic-gradient(${stops})`;
  $('#donut span').innerHTML = `本周<br /><b style="color:#3ddc97">${alloc.reduce((s, a) => s + a.v, 0)}%</b>`;
  $('#donutLegend').innerHTML = alloc.map(a => `<div><i style="background:${a.c}"></i>${a.name} ${Math.round(a.v / total * 100)}%</div>`).join('');
}
$('#donut').innerHTML = '<span></span>';
$('#allocRows').addEventListener('input', e => {
  const i = +e.target.dataset.i; alloc[i].v = +e.target.value;
  $('#av' + i).textContent = alloc[i].v + '%'; renderDonut();
});
renderDonut();

const posts = [
  { d: '2026.11.28', t: '我做独立开发第 4 年，终于不再焦虑收入了', s: '关于从月入 3000 到稳定覆盖生活的真实数字' },
  { d: '2026.11.14', t: '为什么我把产品从 12 个功能删到 4 个', s: '少做事，反而让更多人留了下来' },
  { d: '2026.10.30', t: '一个人做产品的第一年，我犯了这 7 个错', s: '包括那个让我白干两个月的错误' },
  { d: '2026.10.16', t: '写给想辞职做独立开发的你', s: '先别辞职，看完这六个月的账本' },
  { d: '2026.09.28', t: '我用 100 天写完一本书的第一稿', s: '每天 800 字，不修改，不回头' },
  { d: '2026.09.10', t: '开源之后，第一个陌生人给我打了 200 块', s: '关于「被看见」这件小事' },
];
let shown = 4;
function renderPosts() {
  $('#postList').innerHTML = posts.slice(0, shown).map(p => `
    <article class="post"><span class="post-date">${p.d}</span><h3>${p.t}<small>${p.s}</small></h3><span class="post-arrow">↗</span></article>`).join('');
  $('#loadMore').style.display = shown >= posts.length ? 'none' : '';
  observeReveal();
}
renderPosts();
$('#loadMore').addEventListener('click', () => { shown = posts.length; renderPosts(); toast('已加载全部文章'); });
$('#postList').addEventListener('click', () => toast('演示页面：文章详情暂未接入'));

$('#contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.currentTarget, err = $('#err');
  const name = f.name.value.trim(), email = f.email.value.trim(), msg = f.msg.value.trim();
  [f.name, f.email, f.msg].forEach(x => x.classList.remove('input-error'));
  let bad = null, m = '';
  if (!name) { bad = f.name; m = '请填写你的名字'; }
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { bad = f.email; m = '请输入有效的邮箱地址'; }
  else if (msg.length < 5) { bad = f.msg; m = '多写几句吧，至少 5 个字'; }
  if (bad) { bad.classList.add('input-error'); err.textContent = m; bad.focus(); return; }
  err.textContent = '';
  const btn = f.querySelector('button'); btn.textContent = '正在发送…'; btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = '已发送 ✓'; btn.disabled = false;
    toast(`${name}，消息已收到，24 小时内回你 ✉️`);
    setTimeout(() => { btn.innerHTML = '发送消息 <span>→</span>'; f.reset(); }, 2200);
  }, reduce ? 0 : 800);
});

addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#menu').addEventListener('click', () => $('#links').classList.toggle('open'));
$('#links').addEventListener('click', e => { if (e.target.tagName === 'A') $('#links').classList.remove('open'); });
observeReveal();
