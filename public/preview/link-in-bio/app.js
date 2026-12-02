/* ============ 轻链 · Link-in-bio 交互 ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 主题切换（CSS 变量驱动 + localStorage 记忆） ---------- */
const THEMES = ['aurora', 'sunset', 'mint', 'night', 'sakura'];
const THEME_NAMES = { aurora: '极光紫', sunset: '落日橙', mint: '薄荷绿', night: '暗夜', sakura: '樱花粉' };

function setTheme(name, silent) {
  if (!THEMES.includes(name)) name = 'aurora';
  if (name === 'aurora') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = name;
  $$('.tdot').forEach(d => d.classList.toggle('on', d.dataset.theme === name));
  try { localStorage.setItem('lib-theme', name); } catch (e) { /* 私密模式等场景静默忽略 */ }
  if (!silent) toast(`已切换到「${THEME_NAMES[name]}」`);
}
let savedTheme = 'aurora';
try { savedTheme = localStorage.getItem('lib-theme') || 'aurora'; } catch (e) { /* ignore */ }
setTheme(savedTheme, true);
$$('.tdot').forEach(d => d.addEventListener('click', () => setTheme(d.dataset.theme)));

/* ---------- Toast ---------- */
const toastEl = $('#toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1900);
}

/* ---------- 背景光斑鼠标视差 ---------- */
if (!reduced && matchMedia('(pointer: fine)').matches) {
  const blobs = [['.b1', 26], ['.b2', -18], ['.b3', 14]].map(([sel, depth]) => ({
    el: $(sel), depth, x: 0, y: 0,
  }));
  let tx = 0, ty = 0, rafId = null;
  addEventListener('mousemove', e => {
    tx = e.clientX / innerWidth - .5;
    ty = e.clientY / innerHeight - .5;
    if (!rafId) rafId = requestAnimationFrame(step);
  }, { passive: true });
  function step() {
    rafId = null;
    let done = true;
    blobs.forEach(b => {
      b.x += (tx * b.depth - b.x) * .06;
      b.y += (ty * b.depth - b.y) * .06;
      if (Math.abs(tx * b.depth - b.x) > .1) done = false;
      b.el.style.translate = `${b.x}px ${b.y}px`;
    });
    if (!done) rafId = requestAnimationFrame(step);
  }
}

/* ---------- 链接点击：+1 飘字 + 计数彩蛋 ---------- */
const CLICK_LABELS = { blog: '博客', xhs: '小红书', bili: 'B站', shop: '小店', podcast: '播客', biz: '合作' };
let clickCounts = {};
try { clickCounts = JSON.parse(localStorage.getItem('lib-clicks') || '{}'); } catch (e) { clickCounts = {}; }

$$('.link-btn').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    const key = btn.dataset.key;
    clickCounts[key] = (clickCounts[key] || 0) + 1;
    try { localStorage.setItem('lib-clicks', JSON.stringify(clickCounts)); } catch (err) { /* ignore */ }

    // +1 飘字
    if (!reduced) {
      const f = document.createElement('span');
      f.className = 'plus-one';
      f.textContent = '+1';
      btn.appendChild(f);
      f.addEventListener('animationend', () => f.remove());
    }

    const label = CLICK_LABELS[key] || btn.dataset.title;
    const n = clickCounts[key];
    if (n === 1) toast(`正在前往「${label}」…（演示）`);
    else if (n === 5) toast(`你已经点了 ${n} 次「${label}」了，是真爱了`);
    else if (n === 10) toast(`${label}：第 10 次点击！要不…直接收藏？`);
    else if (n === 20) toast(`第 20 次了。小鱼说谢谢你 🦈`);
    else toast(`正在前往「${label}」…（第 ${n} 次点击）`);
  });
});

/* 社交图标 & 置顶卡同样是演示链接 */
$$('.soc').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  toast(`打开${a.dataset.title}（演示）`);
}));
$('.pin-card').addEventListener('click', e => {
  e.preventDefault();
  toast('播放最新视频（演示）');
});

/* ---------- 头像双击彩蛋 ---------- */
const EMOJIS = ['🦈', '🐱', '🦊', '🐼', '🐸', '🦉', '🐳', '🐯'];
let emojiIdx = 0;
const avatar = $('#avatar');
avatar.addEventListener('dblclick', () => {
  emojiIdx = (emojiIdx + 1) % EMOJIS.length;
  avatar.textContent = EMOJIS[emojiIdx];
  if (!reduced) {
    avatar.classList.remove('jump');
    void avatar.offsetWidth; // 重触发动画
    avatar.classList.add('jump');
  }
  toast('换了个头像皮肤 ✨');
});

/* ---------- 分享弹窗 + 伪二维码 ---------- */
const shareModal = $('#shareModal');
function openShare() {
  shareModal.hidden = false;
  document.body.style.overflow = 'hidden';
  drawQR();
}
function closeShare() {
  shareModal.hidden = true;
  document.body.style.overflow = '';
}
$('#shareBtn').addEventListener('click', openShare);
shareModal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeShare(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !shareModal.hidden) closeShare(); });

/* 伪二维码：29x29 网格，三角定位符 + 伪随机数据点，中心留白放 logo */
function drawQR() {
  const svg = $('#qrSvg');
  if (svg.dataset.drawn) return;
  svg.dataset.drawn = '1';
  const NS = 'http://www.w3.org/2000/svg';
  const N = 29;
  let seed = 20261202;
  const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const isFinder = (x, y) => (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
  const isCenter = (x, y) => x >= 11 && x < 18 && y >= 11 && y < 18;

  const frag = document.createDocumentFragment();
  const add = (x, y, w, h, fill) => {
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', x); r.setAttribute('y', y);
    r.setAttribute('width', w); r.setAttribute('height', h);
    r.setAttribute('fill', fill);
    frag.appendChild(r);
  };
  // 底
  add(0, 0, N, N, '#fff');
  // 数据点（确定性伪随机，避开定位区与中心 logo 区）
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (isFinder(x, y) || isCenter(x, y)) continue;
      if (rand() < .46) add(x, y, 1, 1, '#16132b');
    }
  }
  // 三个定位符：外框 7x7 + 内芯 3x3
  const finder = (fx, fy) => {
    add(fx, fy, 7, 7, '#16132b');
    add(fx + 1, fy + 1, 5, 5, '#fff');
    add(fx + 2, fy + 2, 3, 3, '#16132b');
  };
  finder(0, 0); finder(N - 7, 0); finder(0, N - 7);
  // 中心 logo 留白 + 鲨鱼 emoji
  add(11, 11, 7, 7, '#fff');
  const t = document.createElementNS(NS, 'text');
  t.setAttribute('x', 14.5); t.setAttribute('y', 16.6);
  t.setAttribute('text-anchor', 'middle');
  t.setAttribute('font-size', '5.2');
  t.textContent = '🦈';
  frag.appendChild(t);
  svg.appendChild(frag);
}

/* ---------- 复制链接 ---------- */
$('#copyBtn').addEventListener('click', async () => {
  const input = $('#shareUrl');
  const url = input.value;
  try {
    await navigator.clipboard.writeText(url);
    toast('链接已复制，快去分享吧');
  } catch (e) {
    // 剪贴板 API 不可用时的降级方案
    input.select();
    try {
      document.execCommand('copy');
      toast('链接已复制，快去分享吧');
    } catch (e2) {
      toast('复制失败，请手动复制链接');
    }
    input.blur();
  }
  const btn = $('#copyBtn');
  btn.textContent = '已复制 ✓';
  setTimeout(() => { btn.textContent = '复制'; }, 1500);
});
