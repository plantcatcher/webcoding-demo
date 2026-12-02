/* ============ 电波少女 RADIO GIRL · 千禧桌面系统 ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileQuery = matchMedia('(max-width: 760px)');
const isMobile = () => mobileQuery.matches;

/* ---------- Toast ---------- */
const toastEl = $('#toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

/* ================= 开机画面 ================= */
const boot = $('#boot');
const bootFill = $('#bootFill');
const bootTip = $('#bootTip');
const BOOT_TIPS = [
  '正在启动电波少女系统…', '正在加载闪图素材…', '正在连接拨号网络…',
  'modem 嘀——嘀——嘀…', '正在给蝴蝶充能…', '马上就好啦 (´▽`ʃ♡ƪ)',
];
let bootDone = false;
function endBoot() {
  if (bootDone) return;
  bootDone = true;
  boot.classList.add('gone');
  setTimeout(() => { boot.hidden = true; }, 600);
}
if (!reduced) {
  let pct = 0;
  const bootTimer = setInterval(() => {
    pct = Math.min(100, pct + 4 + Math.random() * 9);
    bootFill.style.width = pct + '%';
    bootTip.textContent = BOOT_TIPS[Math.min(BOOT_TIPS.length - 1, Math.floor(pct / 18))];
    if (pct >= 100) {
      clearInterval(bootTimer);
      setTimeout(endBoot, 350);
    }
  }, 130);
  boot.addEventListener('click', () => { clearInterval(bootTimer); endBoot(); });
  setTimeout(endBoot, 6000); // 兜底
} else {
  endBoot();
}

/* ================= 窗口系统 ================= */
const desktop = $('#desktop');
const taskTabs = $('#taskTabs');
const wins = $$('.win');
let zTop = 10;

/* 任务栏标签 */
const tabs = {};
wins.forEach(win => {
  const label = $('.win-title-text', win).textContent.replace(/^[^ ]+ /, '').split(' — ')[0];
  const tab = document.createElement('button');
  tab.className = 'task-tab on';
  tab.textContent = label;
  tab.addEventListener('click', () => {
    if (win.classList.contains('closed')) {
      openWin(win);
    } else if (!win.classList.contains('active')) {
      front(win);
    } else {
      hideWin(win);
    }
  });
  taskTabs.appendChild(tab);
  tabs[win.id] = tab;
});

function front(win) {
  zTop += 1;
  win.style.zIndex = zTop;
  wins.forEach(w => w.classList.toggle('active', w === win && !w.classList.contains('closed')));
}
function openWin(win) {
  win.classList.remove('closed');
  tabs[win.id].classList.add('on');
  front(win);
}
function hideWin(win) {
  win.classList.add('closed');
  win.classList.remove('active');
  tabs[win.id].classList.remove('on');
}

/* 点击任意窗口置顶 */
wins.forEach(win => {
  win.addEventListener('pointerdown', () => { if (!win.classList.contains('closed')) front(win); });
  $('.wbtn-close', win).addEventListener('click', e => { e.stopPropagation(); hideWin(win); toast('窗口已关闭，双击桌面图标可重新打开～'); });
  $('.wbtn-min', win).addEventListener('click', e => { e.stopPropagation(); hideWin(win); });
});
front(wins[0]);

/* ---------- 拖拽（标题栏，桌面端限定） ---------- */
wins.forEach(win => {
  const bar = $('.win-title', win);
  bar.addEventListener('pointerdown', e => {
    if (isMobile()) return;
    if (e.target.closest('.wbtn')) return;
    const dRect = desktop.getBoundingClientRect();
    const wRect = win.getBoundingClientRect();
    // 记录指针相对窗口左上角的偏移
    const offX = e.clientX - wRect.left;
    const offY = e.clientY - wRect.top;
    // 把窗口从百分比定位钉到当前像素位置，避免跳变
    win.style.left = (wRect.left - dRect.left) + 'px';
    win.style.top = (wRect.top - dRect.top) + 'px';

    const onMove = ev => {
      const maxX = dRect.width - 80;   // 至少露出一截
      const maxY = dRect.height - 30;
      let x = ev.clientX - dRect.left - offX;
      let y = ev.clientY - dRect.top - offY;
      x = Math.max(-wRect.width + 90, Math.min(x, maxX));
      y = Math.max(0, Math.min(y, maxY));
      win.style.left = x + 'px';
      win.style.top = y + 'px';
    };
    const onUp = () => {
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerup', onUp);
      removeEventListener('pointercancel', onUp);
    };
    addEventListener('pointermove', onMove);
    addEventListener('pointerup', onUp);
    addEventListener('pointercancel', onUp);
  });
  // 标题栏上禁止选中文本
  bar.addEventListener('selectstart', e => e.preventDefault());
});

/* ---------- 桌面图标：双击打开 / 触屏单击 ---------- */
$$('.icon').forEach(icon => {
  const win = $('#' + icon.dataset.open);
  if (!win) return;
  const openIt = () => { openWin(win); toast('正在打开 ' + $('.icon-label', icon).textContent + ' …'); };
  if ('ontouchstart' in window) {
    icon.addEventListener('click', openIt);
  } else {
    icon.addEventListener('dblclick', openIt);
    icon.addEventListener('click', () => toast('双击图标打开程序哦～'));
  }
});

/* ================= 时钟 ================= */
const clockEl = $('#clock');
function tickClock() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  clockEl.textContent = hh + ':' + mm;
}
tickClock();
setInterval(tickClock, 15000);

/* ================= 开始菜单 ================= */
const startBtn = $('#startBtn');
const startMenu = $('#startMenu');
function toggleMenu(force) {
  const show = force !== undefined ? force : startMenu.hidden;
  startMenu.hidden = !show;
  startBtn.classList.toggle('open', show);
}
startBtn.addEventListener('click', e => { e.stopPropagation(); toggleMenu(); });
document.addEventListener('click', e => {
  if (!startMenu.hidden && !e.target.closest('.start-menu')) toggleMenu(false);
});
addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });

const SM_LINES = {
  found: '🎉 你被发现了！恭喜你找到彩蛋，奖励一朵小红花 🌸',
  qq: '🐧 您的好友「水晶蝴蝶」已下线（2003 年）',
  ie: '🌐 IE 已停止响应…要发送错误报告吗？',
  mine: '💣 扫雷大师班今日满员，明天请早',
};
startMenu.addEventListener('click', e => {
  const item = e.target.closest('.sm-item');
  if (!item) return;
  toggleMenu(false);
  if (item.dataset.sm === 'shutdown') {
    fakeShutdown();
  } else {
    toast(SM_LINES[item.dataset.sm] || '系统繁忙，请稍后再试');
  }
});

function fakeShutdown() {
  boot.hidden = false;
  boot.classList.remove('gone');
  bootFill.style.width = '0%';
  bootTip.textContent = '正在关机…千禧年再见啦 👋';
  boot.querySelector('.boot-skip').textContent = '';
  setTimeout(() => {
    boot.classList.add('gone');
    setTimeout(() => {
      boot.hidden = true;
      boot.querySelector('.boot-skip').textContent = '点击任意处跳过';
      toast('😝 骗你的啦～这么可爱的小窝怎么舍得关！');
    }, 600);
  }, 2400);
}

/* ================= 留言板 ================= */
const GB_KEY = 'y2k-guestbook';
const GB_SEED = [
  { n: '水晶蝴蝶', m: '沙发！小柒的页面越做越好看啦，已收藏～有空回踩我空间哦！', t: '2000/06/01 18:32' },
  { n: '追风少年', m: '路过踩踩💨 这个播放器也太怀旧了，爷青回！', t: '2000/06/02 21:07' },
  { n: '粉色心情', m: '姐妹求闪图素材交换！我的 QQ 是 8888****，加我加我', t: '2000/06/03 15:44' },
];
const gbList = $('#gbList');
function loadGB() {
  try {
    const data = JSON.parse(localStorage.getItem(GB_KEY));
    return Array.isArray(data) && data.length ? data : GB_SEED;
  } catch { return GB_SEED; }
}
function saveGB(list) {
  try { localStorage.setItem(GB_KEY, JSON.stringify(list.slice(0, 30))); } catch {}
}
function renderGB() {
  const list = loadGB();
  gbList.innerHTML = '';
  list.forEach(it => {
    const li = document.createElement('li');
    li.className = 'gb-item';
    const meta = document.createElement('div');
    meta.className = 'gb-meta';
    const name = document.createElement('b');
    name.textContent = '💗 ' + it.n;
    const time = document.createElement('span');
    time.textContent = it.t;
    meta.append(name, time);
    const p = document.createElement('p');
    p.textContent = it.m;
    li.append(meta, p);
    gbList.appendChild(li);
  });
}
renderGB();
$('#gbForm').addEventListener('submit', e => {
  e.preventDefault();
  const n = $('#gbName').value.trim().replace(/\s+/g, ' ').slice(0, 12);
  const m = $('#gbMsg').value.trim().slice(0, 80);
  if (!n || !m) return;
  const d = new Date();
  const t = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const list = loadGB();
  list.unshift({ n, m, t });
  saveGB(list);
  renderGB();
  e.target.reset();
  toast('留言成功！谢谢你来踩踩 (◕‿◕)♡');
});

/* ================= 千禧播放器 ================= */
const SONGS = [
  { title: '快乐崇拜 — 潘玮柏/张韶涵', dur: 222 },
  { title: 'Super Star — S.H.E', dur: 203 },
  { title: '倒带 — 蔡依林', dur: 261 },
  { title: '欧若拉 — 张韶涵', dur: 255 },
  { title: '七里香 — 周杰伦', dur: 296 },
];
let curSong = 0, playing = false, elapsed = 0, lastTick = 0, rafId = null;
const eq = $('#eq'), pFill = $('#pFill'), btnPlay = $('#btnPlay');
const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

function setSong(i, autoplay) {
  curSong = (i + SONGS.length) % SONGS.length;
  elapsed = 0;
  $('#songTitle').textContent = SONGS[curSong].title;
  $('#pTotal').textContent = fmt(SONGS[curSong].dur);
  updateProgress();
  if (autoplay && !playing) togglePlay();
}
function updateProgress() {
  pFill.style.width = Math.min(100, elapsed / SONGS[curSong].dur * 100) + '%';
  $('#pCur').textContent = fmt(elapsed);
}
function loop(t) {
  if (!playing) return;
  if (lastTick) elapsed += (t - lastTick) / 1000;
  lastTick = t;
  if (elapsed >= SONGS[curSong].dur) {
    setSong(curSong + 1, false);
    toast('自动切到下一首 ♪ ' + SONGS[curSong].title.split(' — ')[0]);
  } else {
    updateProgress();
  }
  rafId = requestAnimationFrame(loop);
}
function togglePlay() {
  playing = !playing;
  btnPlay.textContent = playing ? '⏸' : '▶';
  eq.classList.toggle('playing', playing && !reduced);
  if (playing) {
    lastTick = 0;
    rafId = requestAnimationFrame(loop);
  } else if (rafId) {
    cancelAnimationFrame(rafId);
  }
}
btnPlay.addEventListener('click', togglePlay);
$('#btnNext').addEventListener('click', () => { setSong(curSong + 1, false); toast('♪ ' + SONGS[curSong].title); });
$('#btnPrev').addEventListener('click', () => { setSong(curSong - 1, false); toast('♪ ' + SONGS[curSong].title); });
setSong(0, false);

/* ================= 鼠标星星拖尾 ================= */
const trailBtn = $('#trailToggle');
let trailOn = !reduced;
const TRAIL_CHARS = ['✦', '✧', '★', '☆', '✨', '💫'];
const TRAIL_COLORS = ['#ff71ce', '#6ef3ff', '#fffb8f', '#b48cff'];
let lastSpawn = 0;
function updateTrailBtn() {
  trailBtn.classList.toggle('off', !trailOn);
  $('span', trailBtn).textContent = trailOn ? '开' : '关';
}
updateTrailBtn();
trailBtn.addEventListener('click', e => {
  e.stopPropagation();
  trailOn = !trailOn;
  updateTrailBtn();
  toast(trailOn ? '✨ 星星拖尾已开启' : '星星拖尾已关闭');
});
addEventListener('pointermove', e => {
  if (!trailOn || reduced || isMobile()) return;
  if (e.pointerType === 'touch') return;
  const now = performance.now();
  if (now - lastSpawn < 55) return;
  lastSpawn = now;
  const star = document.createElement('span');
  star.className = 'trail-star';
  star.textContent = TRAIL_CHARS[Math.floor(Math.random() * TRAIL_CHARS.length)];
  star.style.left = e.clientX + 'px';
  star.style.top = e.clientY + 'px';
  star.style.color = TRAIL_COLORS[Math.floor(Math.random() * TRAIL_COLORS.length)];
  star.style.fontSize = (10 + Math.random() * 8) + 'px';
  document.body.appendChild(star);
  star.addEventListener('animationend', () => star.remove());
  setTimeout(() => star.remove(), 1000); // 兜底
}, { passive: true });
