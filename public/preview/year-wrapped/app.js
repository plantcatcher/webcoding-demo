/* ============ 年轮 · 年度总结页交互 ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 年度数据 ---------- */
const STATS = [
  {
    key: 'commits', icon: '💻', eyebrow: 'Git · 代码提交',
    num: 4732, unit: '次提交',
    text: '其中 <b>2,108 次</b>的提交信息是「fix」「wip」和「改好了别问」。仓库记得我所有的挣扎，哪怕我不愿意承认。',
    c1: '#7c3aed', c2: '#4f46e5', deco: ['⌨️', '🐛'],
  },
  {
    key: 'coffee', icon: '☕', eyebrow: '咖啡因 · 续命统计',
    num: 891, unit: '杯咖啡',
    text: '平均每天 <b>2.4 杯</b>。血液里流淌的不是红细胞，是冰美式。瑞幸和星巴克应该给我发年终奖。',
    c1: '#d97706', c2: '#b45309', deco: ['🥤', '🫘'],
  },
  {
    key: 'latenight', icon: '🌙', eyebrow: '深夜 · 加班记录',
    num: 147, unit: '次超过 23 点下班',
    text: '最晚的一次，凌晨 <b>3:47</b>。那晚的月亮很圆，服务器的告警更圆。第二天我照常 10 点到了工位。',
    c1: '#1e1b4b', c2: '#5b21b6', deco: ['🌃', '🦉'],
  },
  {
    key: 'music', icon: '🎧', eyebrow: 'BGM · 听歌时长',
    num: 1204, unit: '小时',
    text: '相当于 <b>50 天</b>不间断播放。听得最多的歌是《删库跑路指南》（并没有这首歌）。耳机是我最好的同事。',
    c1: '#059669', c2: '#10b981', deco: ['🎵', '🎹'],
  },
  {
    key: 'commute', icon: '🚇', eyebrow: '通勤 · 迁徙里程',
    num: 5230, unit: '公里',
    text: '比北京到拉萨还远 <b>1,500 公里</b>。地铁 13 号线见证了我一年的悲欢，它却连我的名字都不知道。',
    c1: '#0284c7', c2: '#38bdf8', deco: ['🚄', '🎫'],
  },
  {
    key: 'takeout', icon: '🥡', eyebrow: '外卖 · 干饭记录',
    num: 312, unit: '单外卖',
    text: '麻辣烫点了 <b>67 次</b>，骑手小张已经能背出我的工位号。他说我是他在这一片最牵挂的人。',
    c1: '#ea580c', c2: '#f43f5e', deco: ['🍜', '🧋'],
  },
  {
    key: 'books', icon: '📚', eyebrow: '阅读 · 精神食粮',
    num: 6, unit: '本书',
    text: '其中 <b>2 本</b>只看了序言，《重构》买来三年依然是新的。但收藏夹里的 400 篇文章，它们证明我焦虑过。',
    c1: '#db2777', c2: '#a21caf', deco: ['📖', '🔖'],
  },
  {
    key: 'travel', icon: '✈️', eyebrow: '旅行 · 去过的城市',
    num: 4, unit: '座城市',
    text: '其中 <b>2 座</b>是出差，住的酒店离景区 800 米，我一步都没去过。行李箱的万向轮比我先看了世界。',
    c1: '#f59e0b', c2: '#ef4444', deco: ['🧳', '🏝️'],
  },
  {
    key: 'deleted', icon: '🗑️', eyebrow: '代码 · 删掉的行数',
    num: 18492, unit: '行代码',
    text: '比我写的还多。资深工程师的本质，就是<b>亲手埋葬</b>年轻时的自己。删代码的那 0.5 秒，我像个艺术家。',
    c1: '#0891b2', c2: '#0d9488', deco: ['✂️', '🧹'],
  },
  {
    key: 'keyword', icon: '🔑', eyebrow: '年度关键词 · 压轴',
    text: '不是「躺平」，不是「卷」，是<b>苟住</b>——需求可以改， deadline 可以延，只要我苟住，bug 就追不上我。',
    c1: '#ff2e88', c2: '#a855f7', deco: ['🏆', '🎰'],
    keyword: true,
  },
];

/* ---------- 渲染故事卡片 ---------- */
const story = $('#story');
story.innerHTML = STATS.map((s, i) => `
  <section class="screen story" id="s-${s.key}">
    <div class="story-card" style="--c1:${s.c1};--c2:${s.c2}">
      <span class="ghost" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      ${s.deco.map((d, di) => `<span class="deco d${di + 1}" aria-hidden="true">${d}</span>`).join('')}
      <p class="card-eyebrow up">${s.eyebrow}</p>
      <span class="card-icon up dl1" aria-hidden="true">${s.icon}</span>
      ${s.keyword
        ? `<div class="up dl2"><span class="card-num" style="letter-spacing:.08em">苟住</span></div>`
        : `<div class="up dl2"><span class="card-num" data-count="${s.num}">0</span><span class="card-unit">${s.unit}</span></div>`}
      <p class="card-text up dl3">${s.text}</p>
      <span class="card-no">${i + 1} / ${STATS.length}</span>
    </div>
  </section>`).join('');

/* ---------- 分享卡统计格 ---------- */
const pick = k => STATS.find(s => s.key === k);
const CELLS = [
  ['commits', '代码提交', v => v.toLocaleString('zh-CN') + ' 次'],
  ['coffee', '咖啡', v => v.toLocaleString('zh-CN') + ' 杯'],
  ['latenight', '深夜加班', v => v + ' 次'],
  ['music', '听歌', v => v.toLocaleString('zh-CN') + ' 小时'],
  ['commute', '通勤', v => v.toLocaleString('zh-CN') + ' km'],
  ['deleted', '删代码', v => v.toLocaleString('zh-CN') + ' 行'],
];
$('#scGrid').innerHTML = CELLS.map(([k, label, fmt]) => `
  <div class="sc-cell"><b>${fmt(pick(k).num)}</b><span>${label}</span></div>`).join('');

/* ---------- 装饰二维码（伪随机点阵，纯装饰） ---------- */
(function drawQr() {
  const svg = $('#scQr');
  const ns = 'http://www.w3.org/2000/svg';
  let seed = 20251225;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const inFinder = (x, y) =>
    (x < 7 && y < 7) || (x > 17 && y < 7) || (x < 7 && y > 17);
  let rects = '';
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) {
    if (!inFinder(x, y) && rnd() < .42)
      rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  svg.innerHTML = `<g fill="#14121a">${rects}</g>` +
    [[0, 0], [18, 0], [0, 18]].map(([fx, fy]) => `
      <rect x="${fx}" y="${fy}" width="7" height="7" fill="#fff"/>
      <rect x="${fx}" y="${fy}" width="7" height="7" fill="none" stroke="#14121a" stroke-width="2"/>
      <rect x="${fx + 2}" y="${fy + 2}" width="3" height="3" fill="#14121a"/>`).join('');
})();

/* ---------- 进度指示点 ---------- */
const sections = $$('.screen');
$('#dots').innerHTML = sections.map((s, i) =>
  `<a href="#${s.id}" aria-label="第 ${i + 1} 屏"></a>`).join('');
const dotLinks = $$('#dots a');

/* ---------- 入场动画 + 进度点高亮 ---------- */
const screenIO = new IntersectionObserver(es => {
  es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    dotLinks.forEach((a, i) => a.classList.toggle('on', sections[i] === e.target));
  });
}, { threshold: .45 });
sections.forEach(s => screenIO.observe(s));

/* 首屏立即入场 */
requestAnimationFrame(() => $('#hero').classList.add('in'));

/* ---------- 数字滚动 ---------- */
function countUp(el) {
  const target = +el.dataset.count;
  if (reduced) { el.textContent = target.toLocaleString('zh-CN'); return; }
  const t0 = performance.now(), dur = 1600;
  (function tick(t) {
    const p = Math.min((t - t0) / dur, 1);
    const v = target * (1 - Math.pow(1 - p, 4));
    el.textContent = Math.round(v).toLocaleString('zh-CN');
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
const numIO = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) { countUp(e.target); numIO.unobserve(e.target); } });
}, { threshold: .6 });
$$('[data-count]').forEach(el => numIO.observe(el));

/* ---------- Toast ---------- */
const toastEl = $('#toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
}

/* ---------- 复制分享文案 ---------- */
const SHARE_TEXT = `🎬 阿伟的 2025 年度回顾
━━━━━━━━━━━━━
💻 代码提交 ${pick('commits').num.toLocaleString('zh-CN')} 次
☕ 喝掉咖啡 ${pick('coffee').num.toLocaleString('zh-CN')} 杯
🌙 深夜加班 ${pick('latenight').num} 次
🎧 听歌 ${pick('music').num.toLocaleString('zh-CN')} 小时
🚇 通勤 ${pick('commute').num.toLocaleString('zh-CN')} 公里
🗑️ 删掉代码 ${pick('deleted').num.toLocaleString('zh-CN')} 行
━━━━━━━━━━━━━
🔑 年度关键词：苟住
2026，继续苟住，我们能赢。`;

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}
$('#btnCopy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(SHARE_TEXT);
    toast('分享文案已复制，去粘贴给世界看');
  } catch (e) {
    toast(fallbackCopy(SHARE_TEXT) ? '分享文案已复制，去粘贴给世界看' : '复制失败，请手动截图分享');
  }
});

/* ---------- 再看一遍 ---------- */
$('#btnAgain').addEventListener('click', () => {
  scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
});
