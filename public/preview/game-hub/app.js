/* ===== NEON·PLAY — 游戏数据 + 筛选/搜索 + 反应小游戏 ===== */

const CATS = { action: '动作', rogue: '肉鸽', puzzle: '解谜', sports: '体育', strategy: '策略' };

const GAMES = [
  { id: 'neon-knight',  name: '霓虹骑士',   cat: 'action',   score: 9.2, players: '128万', seed: 'nk'   },
  { id: 'abyss-loop',   name: '深渊回廊',   cat: 'rogue',    score: 9.0, players: '96万',  seed: 'al'   },
  { id: 'star-puzzle',  name: '星轨迷阵',   cat: 'puzzle',   score: 8.7, players: '42万',  seed: 'sp'   },
  { id: 'turbo-rally',  name: '极速拉力赛', cat: 'sports',   score: 8.5, players: '77万',  seed: 'tr'   },
  { id: 'iron-tactics', name: '钢铁棋局',   cat: 'strategy', score: 8.9, players: '51万',  seed: 'it'   },
  { id: 'ghost-runner', name: '幽灵疾跑',   cat: 'action',   score: 8.3, players: '64万',  seed: 'gr'   },
  { id: 'deck-abyss',   name: '牌渊游记',   cat: 'rogue',    score: 8.8, players: '38万',  seed: 'da'   },
  { id: 'lumen-golf',   name: '流明高尔夫', cat: 'sports',   score: 8.1, players: '19万',  seed: 'lg'   },
  { id: 'hex-mind',     name: '六角脑域',   cat: 'puzzle',   score: 8.6, players: '27万',  seed: 'hm'   },
  { id: 'nova-siege',   name: '新星围城',   cat: 'strategy', score: 9.1, players: '83万',  seed: 'ns'   },
  { id: 'void-blade',   name: '虚空之刃',   cat: 'action',   score: 8.4, players: '59万',  seed: 'vb'   },
  { id: 'mine-riddle',  name: '矿洞谜题',   cat: 'puzzle',   score: 7.9, players: '15万',  seed: 'mr'   },
];

const HOT = [
  { name: '霓虹骑士',   hot: '2.4万' },
  { name: '新星围城',   hot: '1.9万' },
  { name: '深渊回廊',   hot: '1.7万' },
  { name: '幽灵疾跑',   hot: '1.2万' },
  { name: '星轨迷阵',   hot: '9,845' },
];

const grid = document.getElementById('game-grid');
const rankEl = document.getElementById('rank');
const chipsEl = document.getElementById('chips');
const searchEl = document.getElementById('search');
const emptyEl = document.getElementById('empty');

let curCat = 'all';
let curQuery = '';

/* 渲染游戏卡片 */
function renderGrid() {
  const q = curQuery.trim().toLowerCase();
  const list = GAMES.filter((g) =>
    (curCat === 'all' || g.cat === curCat) &&
    (!q || g.name.toLowerCase().includes(q) || g.id.includes(q))
  );

  grid.innerHTML = list.map((g) => `
    <article class="gcard reveal" data-id="${g.id}" tabindex="0" role="button" aria-label="试玩 ${g.name}">
      <div class="cover">
        <img src="https://picsum.photos/seed/${g.seed}-game/640/400" alt="${g.name}" loading="lazy"
             onerror="this.onerror=null;this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22640%22 height=%22400%22%3E%3Crect fill=%22%23151a29%22 width=%22640%22 height=%22400%22/%3E%3Ctext x=%22320%22 y=%22210%22 fill=%22%2322d3ee%22 font-size=%2224%22 text-anchor=%22middle%22%3E${encodeURIComponent(g.name)}%3C/text%3E%3C/svg%3E'">
        <span class="badge">${CATS[g.cat]}</span>
        <div class="play"><span>▶ 点击试玩</span></div>
      </div>
      <div class="meta">
        <h3>${g.name}</h3>
        <div class="row"><span class="score">★ ${g.score}</span><span class="players">${g.players} 玩家在线</span></div>
      </div>
    </article>`).join('');

  emptyEl.hidden = list.length > 0;

  grid.querySelectorAll('.gcard').forEach((el, i) => {
    requestAnimationFrame(() => setTimeout(() => el.classList.add('in'), i * 45));
    el.addEventListener('click', () => openModal(el.dataset.id));
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') openModal(el.dataset.id); });
  });
}

/* 渲染热榜 */
rankEl.innerHTML = HOT.map((r, i) => `
  <li><span class="no">${i + 1}</span><span class="r-name">${r.name}</span><span class="r-hot">🔥 ${r.hot}</span></li>
`).join('');

/* 分类筛选 */
chipsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  chipsEl.querySelector('.active').classList.remove('active');
  btn.classList.add('active');
  curCat = btn.dataset.cat;
  renderGrid();
});

/* 搜索（防抖） */
let timer;
searchEl.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(() => { curQuery = searchEl.value; renderGrid(); }, 180);
});

/* ===== 弹窗小游戏：霓虹反应 ===== */
const modal = document.getElementById('modal');
const canvas = document.getElementById('m-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('m-score');
const timeEl = document.getElementById('m-time');
const startBtn = document.getElementById('m-start');
const subEl = document.getElementById('m-sub');
const titleEl = document.getElementById('m-title');

const DURATION = 20;
let playing = false, score = 0, timeLeft = DURATION, orb = null, rafId = null, lastTick = 0;

function openModal(id) {
  const g = GAMES.find((x) => x.id === id);
  titleEl.textContent = g ? `${g.name} · 迷你挑战` : '霓虹反应';
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  resetGame();
}
function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  stopGame();
}
document.getElementById('m-close').addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });
document.getElementById('hero-play').addEventListener('click', () => openModal(GAMES[0].id));

function spawnOrb() {
  const r = 22 + Math.random() * 14;
  orb = {
    x: r + Math.random() * (canvas.width - r * 2),
    y: r + Math.random() * (canvas.height - r * 2),
    r,
    hue: Math.random() > 0.5 ? '#22d3ee' : '#a78bfa',
    t: 0,
  };
}

function resetGame() {
  stopGame();
  score = 0; timeLeft = DURATION; orb = null;
  scoreEl.textContent = '0';
  timeEl.textContent = DURATION.toFixed(1);
  subEl.textContent = '20 秒内点击尽可能多的能量球。开始后倒计时。';
  startBtn.textContent = '开始游戏';
  startBtn.hidden = false;
  drawIdle();
}

function stopGame() {
  playing = false;
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
}

function drawIdle() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#8a92a6';
  ctx.font = '15px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('点击「开始游戏」', canvas.width / 2, canvas.height / 2);
}

function loop(ts) {
  if (!playing) return;
  const dt = (ts - lastTick) / 1000;
  lastTick = ts;
  timeLeft -= dt;
  if (timeLeft <= 0) { endGame(); return; }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (orb) {
    orb.t += dt;
    const pulse = 1 + Math.sin(orb.t * 6) * 0.08;
    const r = orb.r * pulse;
    const grad = ctx.createRadialGradient(orb.x, orb.y, r * 0.2, orb.x, orb.y, r * 2.2);
    grad.addColorStop(0, orb.hue);
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(orb.x, orb.y, r * 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = orb.hue;
    ctx.beginPath(); ctx.arc(orb.x, orb.y, r * 0.55, 0, Math.PI * 2); ctx.fill();
  }
  timeEl.textContent = Math.max(0, timeLeft).toFixed(1);
  rafId = requestAnimationFrame(loop);
}

function endGame() {
  stopGame();
  orb = null;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#22d3ee';
  ctx.font = '700 26px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(`得分：${score}`, canvas.width / 2, canvas.height / 2 - 12);
  ctx.fillStyle = '#8a92a6';
  ctx.font = '14px system-ui';
  ctx.fillText(score >= 10 ? '反应如电！' : '再来一局刷新纪录？', canvas.width / 2, canvas.height / 2 + 20);
  subEl.textContent = `本局得分 ${score} · ${score >= 10 ? '顶级反应' : '继续加油'}`;
  startBtn.textContent = '再来一局';
  startBtn.hidden = false;
}

startBtn.addEventListener('click', () => {
  score = 0; timeLeft = DURATION;
  scoreEl.textContent = '0';
  subEl.textContent = '点击能量球得分！';
  startBtn.hidden = true;
  spawnOrb();
  playing = true;
  lastTick = performance.now();
  rafId = requestAnimationFrame(loop);
});

canvas.addEventListener('pointerdown', (e) => {
  if (!playing || !orb) return;
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
  const d = Math.hypot(x - orb.x, y - orb.y);
  if (d <= orb.r * 1.4) {
    score++;
    scoreEl.textContent = score;
    spawnOrb();
  }
});

/* ===== 数字滚动 ===== */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const counters = document.querySelectorAll('[data-count]');
if (reduced) {
  counters.forEach((el) => (el.textContent = el.dataset.count));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      io.unobserve(entry.target);
      const el = entry.target;
      const target = +el.dataset.count;
      const start = performance.now();
      (function tick(now) {
        const p = Math.min(1, (now - start) / 1200);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    });
  }, { threshold: 0.6 });
  counters.forEach((el) => io.observe(el));
}

/* ===== 区块滚动显现 ===== */
if (!reduced) {
  const io2 = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.isIntersecting && e.target.classList.add('in'));
  }, { threshold: 0.12 });
  document.querySelectorAll('.side, .sec-title').forEach((el) => { el.classList.add('reveal'); io2.observe(el); });
}

renderGrid();
drawIdle();
