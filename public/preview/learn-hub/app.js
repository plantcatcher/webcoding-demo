'use strict';

/* =====================================================
 * 数据区：替换这里即可换一套演示数据
 * ===================================================== */
const DATA = {
  user: {
    name: '林晓舟',
    bio: '大三 · 计算机科学与技术',
    level: '青铜学者 · Lv.3',
    joined: '2026 年 3 月加入学舟'
  },

  // 今日课程：时间按真实时钟动态判定状态（已完成/进行中/待学习）
  todayLessons: [
    { id: 'l1', start: '08:30', end: '10:05', title: '高等数学（下）· 微积分', teacher: '陈建国 教授', room: '教学楼 A-302', color: 'green' },
    { id: 'l2', start: '10:20', end: '11:55', title: '数据结构与算法', teacher: '林晚秋 讲师', room: '教学楼 B-108', color: 'blue' },
    { id: 'l3', start: '14:00', end: '15:30', title: '大学英语 · 听说强化', teacher: '王芷若 老师', room: '外语楼 C-201', color: 'purple' },
    { id: 'l4', start: '19:00', end: '20:30', title: '数据库系统 · 实验课', teacher: '赵启铭 实验师', room: '机房 3', color: 'amber' }
  ],

  seedTasks: [
    { id: 't1', text: '完成高数第 6 章习题 12 道', done: false },
    { id: 't2', text: '背诵英语 Unit 5 核心词汇', done: false },
    { id: 't3', text: '整理数据结构期末复习笔记', done: false },
    { id: 't4', text: '观看数据库实验课回放', done: false }
  ],

  // 本周课程：day 0=周一 … 6=周日，时间为当天分钟数
  weekLessons: [
    { day: 0, start: 510, end: 585, title: '高等数学', teacher: '陈建国', room: 'A-302', color: 'green' },
    { day: 0, start: 615, end: 690, title: '体育 · 羽毛球', teacher: '孙教练', room: '体育馆', color: 'amber' },
    { day: 0, start: 840, end: 930, title: '自习 · 专业课', teacher: '—', room: '图书馆 3F', color: 'green' },
    { day: 1, start: 480, end: 570, title: '大学物理', teacher: '周慕云', room: '理科楼 D-105', color: 'blue' },
    { day: 1, start: 585, end: 675, title: '数据结构与算法', teacher: '林晚秋', room: 'B-108', color: 'blue' },
    { day: 1, start: 840, end: 930, title: '大学英语', teacher: '王芷若', room: 'C-201', color: 'purple' },
    { day: 2, start: 480, end: 570, title: '大学物理', teacher: '周慕云', room: '理科楼 D-105', color: 'blue' },
    { day: 2, start: 840, end: 960, title: '数据库系统', teacher: '赵启铭', room: '机房 3', color: 'purple' },
    { day: 3, start: 510, end: 600, title: '线性代数', teacher: '吴亦凡', room: 'A-204', color: 'green' },
    { day: 3, start: 615, end: 690, title: '形势与政策', teacher: '郑老师', room: '阶梯教室 2', color: 'amber' },
    { day: 3, start: 840, end: 930, title: '自习 · 专业课', teacher: '—', room: '图书馆 3F', color: 'green' },
    { day: 4, start: 480, end: 570, title: '大学英语', teacher: '王芷若', room: 'C-201', color: 'purple' },
    { day: 4, start: 585, end: 675, title: '数据结构与算法', teacher: '林晚秋', room: 'B-108', color: 'blue' },
    { day: 4, start: 840, end: 960, title: '数据库系统', teacher: '赵启铭', room: '机房 3', color: 'purple' },
    { day: 5, start: 480, end: 570, title: '高等数学', teacher: '陈建国', room: 'A-302', color: 'green' },
    { day: 6, start: 900, end: 990, title: '社团活动 · 编程社', teacher: '自组织', room: '创新中心', color: 'amber' }
  ],

  courses: [
    { id: 'c1', title: '数据结构与算法（进阶）', teacher: '林晚秋 讲师', progress: 68, total: 48, next: '第 33 课 · 图的遍历', color: '#3b6fd4' },
    { id: 'c2', title: '高等数学（下）', teacher: '陈建国 教授', progress: 42, total: 64, next: '第 27 课 · 多元函数微分', color: '#1f7a5c' },
    { id: 'c3', title: '数据库系统原理', teacher: '赵启铭 实验师', progress: 81, total: 40, next: '第 33 课 · 事务并发控制', color: '#7c5cd6' },
    { id: 'c4', title: '大学英语 · 听说强化', teacher: '王芷若 老师', progress: 55, total: 36, next: '第 20 课 · 学术听力', color: '#d97706' },
    { id: 'c5', title: '线性代数', teacher: '吴亦凡 教授', progress: 23, total: 56, next: '第 13 课 · 特征值', color: '#3b6fd4' },
    { id: 'c6', title: '大学物理（下）', teacher: '周慕云 教授', progress: 90, total: 44, next: '第 40 课 · 量子初步', color: '#1f7a5c' }
  ],

  stats: {
    // 累计数据
    totalHours: 486,
    totalLessons: 132,
    certs: 5,
    // 近 15 周打卡（每周 7 天，0=未学 1-4=学习时长分级）
    heatmap: [
      [1,2,1,0,1,2,3],
      [2,1,1,2,0,1,2],
      [1,3,2,1,2,1,0],
      [2,2,3,1,0,2,3],
      [1,1,2,3,2,1,2],
      [3,2,1,0,2,3,2],
      [2,1,2,1,3,2,1],
      [1,2,0,2,2,1,3],
      [2,3,2,1,0,2,2],
      [3,1,2,2,3,1,0],
      [2,2,1,3,2,2,1],
      [1,0,2,2,1,3,2],
      [2,3,2,1,1,0,2],
      [3,2,1,2,3,2,1],
      [2,3,3,2,1,2,1]
    ],
    // 本周每日学习分钟（周一~周日，索引与 Date.getDay 对齐在渲染时换算）
    weekMinutes: [95, 120, 45, 160, 70, 190, 55]
  },

  prefs: [
    { id: 'reminder', title: '学习提醒', desc: '每日 21:00 推送今日待办与复习提醒', icon: 'bell' },
    { id: 'weekly', title: '周报邮件', desc: '每周一早上发送上周学习周报', icon: 'mail' },
    { id: 'night', title: '夜间模式', desc: '深色界面，减少夜间视觉疲劳', icon: 'moon' }
  ]
};

const LS_KEY = 'learn-hub:v1';
const BASE_TITLE = '学舟 · 学习仪表盘';
const POMO = { focus: 25 * 60, break: 5 * 60 };
const WEEK_START_MIN = 8 * 60;          // 课表起始 08:00
const WEEK_END_MIN = 22 * 60;           // 课表结束 22:00
const PX_PER_MIN = 48 / 60;             // 每分钟像素高
const VIEW_TITLES = { today: '今日', courses: '课程', stats: '统计', profile: '我的' };

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const appEl = $('.app');
const sidebarEl = $('#sidebar');

/* =====================================================
 * 状态与持久化
 * ===================================================== */
const defaultState = () => ({
  view: 'today',
  collapsed: false,
  weekOffset: 0,
  tasks: DATA.seedTasks.map(t => ({ ...t })),
  prefs: { reminder: true, weekly: false, night: false },
  pomo: { sessions: 0, minutes: 0 }
});
let state = defaultState();

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return;
    const d = JSON.parse(raw);
    const base = defaultState();
    state = {
      ...base, ...d,
      prefs: { ...base.prefs, ...(d.prefs || {}) },
      pomo: { ...base.pomo, ...(d.pomo || {}) },
      tasks: Array.isArray(d.tasks) && d.tasks.length
        ? d.tasks.filter(t => t && typeof t.id === 'string' && typeof t.text === 'string')
            .map(t => ({ id: t.id, text: String(t.text).slice(0, 60), done: !!t.done }))
        : base.tasks
    };
    if (typeof state.weekOffset !== 'number' || Math.abs(state.weekOffset) > 520) state.weekOffset = 0;
  } catch (e) { /* 损坏数据静默回退 */ }
}
function saveState() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* 隐私模式等场景忽略 */ }
}

/* =====================================================
 * 工具
 * ===================================================== */
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2100);
}

const pad = n => String(n).padStart(2, '0');
const fmtMin = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

function avatarSVG(seed) {
  const skins = ['#f3d3b3', '#eec39c', '#f7dcc4'];
  const hairs = ['#3a2e26', '#1f2430', '#6b4a2f', '#8a5a36'];
  const cloths = ['#1f7a5c', '#3b6fd4', '#7c5cd6', '#d97706', '#2e8f6e'];
  const i = Math.abs([...seed].reduce((a, c) => a + c.charCodeAt(0), 0)) % cloths.length;
  const skin = skins[i % skins.length], hair = hairs[(i + 1) % hairs.length], cloth = cloths[i];
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${cloth}" opacity=".14"/>` +
    `<circle cx="24" cy="19" r="9" fill="${skin}"/><path d="M15 19c0-5 4-8 9-8s9 3 9 8c-2-3-5-4-9-4s-7 1-9 4Z" fill="${hair}"/>` +
    `<path d="M10 42c1.5-8 7-12 14-12s12.5 4 14 12Z" fill="${cloth}"/><circle cx="24" cy="19" r="9" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/></svg>`;
}

const ICONS = {
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9Z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1 4-4 5.5-4 10a4.5 4.5 0 0 0 9 .5C17.5 9 13 7.5 13 4c-2 1-3 3-2.6 5.5C8.6 8 7 10 7 12.5A5 5 0 0 0 12 18a5 5 0 0 0 5-5.5C17 8 14 6 12 2Z"/></svg>'
};

/* =====================================================
 * 视图切换
 * ===================================================== */
function setView(v) {
  state.view = v;
  saveState();
  $$('.view').forEach(p => { p.hidden = p.dataset.viewPanel !== v; });
  $$('#sideNav .nav-item').forEach(b => {
    const on = b.dataset.view === v;
    b.classList.toggle('active', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  $('#viewTitle').textContent = VIEW_TITLES[v];
  renderDateLine();
}

function renderDateLine() {
  const d = new Date();
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
  const wk = Math.ceil(((d - new Date(d.getFullYear(), 0, 1)) / 864e5 + new Date(d.getFullYear(), 0, 1).getDay() + 1) / 7);
  $('#viewDate').textContent = `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 · 星期${week} · 第 ${wk} 周`;
}

/* =====================================================
 * 今日：问候语 + 时间轴
 * ===================================================== */
function toMin(hhmm) { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; }

function lessonRuntime(l) {
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const s = toMin(l.start), e = toMin(l.end);
  if (cur >= e) return { status: 'done', progress: 100 };
  if (cur >= s) return { status: 'live', progress: Math.round((cur - s) / (e - s) * 100) };
  return { status: 'todo', progress: 0 };
}

function renderGreeting() {
  const h = new Date().getHours();
  const greet = h < 5 ? '夜深了' : h < 11 ? '早上好' : h < 13 ? '中午好' : h < 18 ? '下午好' : '晚上好';
  $('#greetKicker').textContent = greet;
  $('#greetName').textContent = DATA.user.name;
  const d = new Date();
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
  $('#greetSub').textContent = `${d.getMonth() + 1} 月 ${d.getDate()} 日 · 星期${week} · ${DATA.user.bio}`;
  const done = DATA.todayLessons.filter(l => lessonRuntime(l).status === 'done').length;
  $('#greetDone').textContent = `${done}/${DATA.todayLessons.length}`;
}

function renderTimeline() {
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const list = $('#timeline');
  list.innerHTML = '';
  DATA.todayLessons.forEach(l => {
    const rt = lessonRuntime(l);
    const li = document.createElement('li');
    li.className = `tl-item ${rt.status}`;
    const badge = rt.status === 'done' ? '已完成' : rt.status === 'live' ? '进行中' : '待学习';
    const metaBits = [`${l.teacher}`, l.room];
    if (rt.status === 'live') metaBits.push(`已过 ${rt.progress}%`);
    li.innerHTML = `
      <span class="tl-time">${l.start}<br>${l.end}</span>
      <span class="tl-dot" aria-hidden="true"></span>
      <div class="tl-body">
        <div class="tl-title-row">
          <span class="tl-title">${l.title}</span>
          <span class="tl-badge ${rt.status}">${badge}</span>
        </div>
        <p class="tl-meta">${metaBits.map(m => `<span>${m}</span>`).join('')}</p>
        ${rt.status === 'live' ? `<div class="tl-progress live"><i style="width:${rt.progress}%"></i></div>` : ''}
      </div>`;
    list.appendChild(li);
  });
  const liveCount = DATA.todayLessons.filter(l => lessonRuntime(l).status === 'live').length;
  $('#todayLessonCount').textContent = liveCount ? `正在进行 ${liveCount} 节` : '今日课程';
  void cur;
}

/* =====================================================
 * 今日：任务清单
 * ===================================================== */
function renderTasks() {
  const list = $('#taskList');
  list.innerHTML = '';
  if (!state.tasks.length) {
    list.innerHTML = '<li class="task-empty">暂无任务，添加一条开始今天的学习计划吧。</li>';
  }
  state.tasks.forEach(t => {
    const li = document.createElement('li');
    li.className = 'task-item' + (t.done ? ' checked' : '');
    li.innerHTML = `
      <button class="task-check" role="checkbox" aria-checked="${t.done}" aria-label="${t.done ? '取消完成' : '标记完成'}：${t.text}">${ICONS.check}</button>
      <span class="task-text">${t.text}</span>
      <button class="task-del" aria-label="删除任务：${t.text}">×</button>`;
    $('.task-check', li).addEventListener('click', () => {
      t.done = !t.done;
      saveState();
      renderTasks();
      renderGoal();
      toast(t.done ? '已完成一项任务，继续保持！' : '已取消完成标记');
    });
    $('.task-del', li).addEventListener('click', () => {
      state.tasks = state.tasks.filter(x => x.id !== t.id);
      saveState();
      renderTasks();
      renderGoal();
      toast('任务已删除');
    });
    list.appendChild(li);
  });
  const done = state.tasks.filter(t => t.done).length;
  const total = state.tasks.length;
  $('#taskProgressText').textContent = `${done} / ${total}`;
  $('#taskProgressBar').style.width = total ? `${done / total * 100}%` : '0%';
}

$('#taskAddForm').addEventListener('submit', e => {
  e.preventDefault();
  const input = $('#taskInput');
  const text = input.value.trim();
  if (!text) { input.focus(); return; }
  state.tasks.push({ id: 'u' + Date.now().toString(36), text, done: false });
  input.value = '';
  saveState();
  renderTasks();
  toast('任务已添加');
});

/* =====================================================
 * 番茄钟
 * ===================================================== */
const pomo = {
  mode: 'focus',
  remaining: POMO.focus,
  running: false,
  timer: null
};
const RING_C = 2 * Math.PI * 58; // r=58 → ≈364.4

function pomoRender() {
  $('#pomoTime').textContent = fmtMin(pomo.remaining);
  $('#pomoBar').style.strokeDashoffset = String(RING_C * (1 - pomo.remaining / POMO[pomo.mode]));
  $('#pomoBar').classList.toggle('break', pomo.mode === 'break');
  $('#pomoState').textContent = pomo.running ? (pomo.mode === 'focus' ? '专注中…' : '休息中…') : '准备开始';
  $('#pomoToggle').textContent = pomo.running ? '暂停' : (pomo.mode === 'focus' ? '开始专注' : '开始休息');
  $$('.pomo-mode').forEach(b => {
    const on = b.dataset.mode === pomo.mode;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
  });
  $('#pomoSessions').textContent = state.pomo.sessions;
  $('#pomoMinutes').textContent = state.pomo.minutes;
  document.title = pomo.running ? `${fmtMin(pomo.remaining)} · 学舟` : BASE_TITLE;
}

function pomoSetMode(mode) {
  if (pomo.running) return;
  pomo.mode = mode;
  pomo.remaining = POMO[mode];
  pomoRender();
}

function pomoTick() {
  pomo.remaining -= 1;
  if (pomo.remaining <= 0) { pomoFinish(); return; }
  pomoRender();
}

function pomoFinish() {
  pomo.running = false;
  clearInterval(pomo.timer);
  pomo.timer = null;
  const wasFocus = pomo.mode === 'focus';
  if (wasFocus) {
    state.pomo.sessions += 1;
    state.pomo.minutes += 25;
    saveState();
  }
  toast(wasFocus ? '专注完成！休息 5 分钟，喝口水吧。' : '休息结束，开始下一段专注。');
  flashTitle(wasFocus ? '⏰ 专注 25 分钟完成！' : '⏰ 休息结束，继续加油');
  // 自动切到另一模式并重置
  pomo.mode = wasFocus ? 'break' : 'focus';
  pomo.remaining = POMO[pomo.mode];
  pomoRender();
  renderGoal();
}

let flashTimer = null;
function flashTitle(msg) {
  if (flashTimer) clearInterval(flashTimer);
  let on = true;
  let n = 0;
  flashTimer = setInterval(() => {
    document.title = on ? msg : BASE_TITLE;
    on = !on;
    if (++n > 16) { clearInterval(flashTimer); flashTimer = null; document.title = BASE_TITLE; }
  }, 1000);
}

$('#pomoToggle').addEventListener('click', () => {
  pomo.running = !pomo.running;
  if (pomo.running) {
    pomo.timer = setInterval(pomoTick, 1000);
  } else {
    clearInterval(pomo.timer);
    pomo.timer = null;
  }
  pomoRender();
});
$('#pomoReset').addEventListener('click', () => {
  pomo.running = false;
  clearInterval(pomo.timer);
  pomo.timer = null;
  pomo.remaining = POMO[pomo.mode];
  pomoRender();
  toast('计时已重置');
});
$$('.pomo-mode').forEach(b => b.addEventListener('click', () => pomoSetMode(b.dataset.mode)));
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && flashTimer) { clearInterval(flashTimer); flashTimer = null; document.title = pomo.running ? `${fmtMin(pomo.remaining)} · 学舟` : BASE_TITLE; }
});

/* =====================================================
 * 本周目标小环
 * ===================================================== */
function renderGoal() {
  // 目标：本周完成 12 课时（课程进度 + 今日已完成课时 + 任务完成折算）
  const weeklyDone = Math.round(DATA.courses.reduce((a, c) => a + c.progress, 0) / DATA.courses.length / 8);
  const taskDone = state.tasks.filter(t => t.done).length;
  const lessonDone = DATA.todayLessons.filter(l => lessonRuntime(l).status === 'done').length;
  const pct = Math.min(100, Math.round((weeklyDone + taskDone + lessonDone) / 12 * 100));
  const C = 2 * Math.PI * 40;
  $('#goalBar').style.strokeDashoffset = String(C * (1 - pct / 100));
  $('#goalPct').textContent = pct + '%';
  $('#goalText').textContent = `本周目标 12 课时 · 已完成约 ${weeklyDone + taskDone + lessonDone} 课时`;
}

/* =====================================================
 * 课程：本周课表
 * ===================================================== */
const WEEKDAY_CN = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const COLOR_CLASS = { green: 'lb-green', blue: 'lb-blue', purple: 'lb-purple', amber: 'lb-amber' };

function mondayOf(offset) {
  const d = new Date();
  const dow = (d.getDay() + 6) % 7; // 周一=0
  d.setDate(d.getDate() - dow + offset * 7);
  d.setHours(0, 0, 0, 0);
  return d;
}

function renderWeek() {
  const mon = mondayOf(state.weekOffset);
  const todayIdx = (() => {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const diff = Math.round((t - mon) / 864e5);
    return diff >= 0 && diff < 7 ? diff : -1;
  })();
  const sun = new Date(mon); sun.setDate(sun.getDate() + 6);
  $('#weekLabel').textContent = `${mon.getMonth() + 1}/${mon.getDate()} – ${sun.getMonth() + 1}/${sun.getDate()}`;

  const grid = $('#weekGrid');
  grid.innerHTML = '';
  // 表头：角 + 7 天
  grid.insertAdjacentHTML('beforeend', '<div class="wg-head" aria-hidden="true"></div>');
  for (let i = 0; i < 7; i++) {
    const d = new Date(mon); d.setDate(d.getDate() + i);
    grid.insertAdjacentHTML('beforeend',
      `<div class="wg-head${i === todayIdx ? ' today-col' : ''}">${WEEKDAY_CN[i]}<small>${d.getMonth() + 1}/${d.getDate()}</small></div>`);
  }
  // 小时刻度列
  const hours = document.createElement('div');
  hours.className = 'wg-hour';
  hours.setAttribute('aria-hidden', 'true');
  for (let h = WEEK_START_MIN / 60; h <= (WEEK_END_MIN - 60) / 60; h++) {
    const y = (h * 60 - WEEK_START_MIN) * PX_PER_MIN;
    hours.insertAdjacentHTML('beforeend', `<span style="top:${Math.max(0, y - 7)}px">${pad(h)}:00</span>`);
  }
  grid.appendChild(hours);
  // 7 天列
  for (let i = 0; i < 7; i++) {
    const col = document.createElement('div');
    col.className = 'wg-day' + (i === todayIdx ? ' today-col' : '') + (i >= 5 ? ' empty-col' : '');
    DATA.weekLessons.filter(l => l.day === i).forEach((l, idx) => {
      const top = (l.start - WEEK_START_MIN) * PX_PER_MIN;
      const h = Math.max(24, (l.end - l.start) * PX_PER_MIN - 4);
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `lesson-block ${COLOR_CLASS[l.color] || 'lb-green'}`;
      el.style.top = top + 'px';
      el.style.height = h + 'px';
      el.dataset.lid = `${state.weekOffset}:${i}:${idx}`;
      el.innerHTML = `<span class="lb-title">${l.title}</span><span class="lb-sub">${fmtMin(l.start)}–${fmtMin(l.end)} · ${l.room}</span>`;
      el.addEventListener('click', () => showLessonDetail(l, i, mon));
      col.appendChild(el);
    });
    grid.appendChild(col);
  }
}

function showLessonDetail(l, dayIdx, mon) {
  const d = new Date(mon); d.setDate(d.getDate() + dayIdx);
  const det = $('#lessonDetail');
  det.hidden = false;
  det.innerHTML = `
    <h4>${l.title}</h4>
    <dl>
      <div><dt>日期</dt><dd>${d.getMonth() + 1} 月 ${d.getDate()} 日 · ${WEEKDAY_CN[dayIdx]}</dd></div>
      <div><dt>时间</dt><dd>${fmtMin(l.start)} – ${fmtMin(l.end)}（${Math.round((l.end - l.start) / 60 * 10) / 10} 课时）</dd></div>
      <div><dt>教师</dt><dd>${l.teacher}</dd></div>
      <div><dt>地点</dt><dd>${l.room}</dd></div>
      <div><dt>类型</dt><dd>${l.color === 'green' ? '专业课' : l.color === 'blue' ? '公共课' : l.color === 'purple' ? '实验课' : '实践/活动'}</dd></div>
    </dl>`;
  $$('.lesson-block').forEach(b => b.classList.remove('selected'));
  det.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

$('#weekPrev').addEventListener('click', () => { state.weekOffset -= 1; saveState(); renderWeek(); });
$('#weekNext').addEventListener('click', () => { state.weekOffset += 1; saveState(); renderWeek(); });

/* =====================================================
 * 课程：我的课程卡片
 * ===================================================== */
function renderCourses() {
  const grid = $('#courseGrid');
  grid.innerHTML = '';
  DATA.courses.forEach(c => {
    const C = 2 * Math.PI * 27; // r=27 → ≈169.6
    const off = C * (1 - c.progress / 100);
    const card = document.createElement('article');
    card.className = 'card course-card';
    card.innerHTML = `
      <div class="course-top">
        <div class="course-ring">
          <svg viewBox="0 0 62 62" width="62" height="62" aria-hidden="true">
            <circle class="cr-track" cx="31" cy="31" r="27"/>
            <circle class="cr-bar" cx="31" cy="31" r="27" stroke="${c.color}" style="stroke-dashoffset:${off}"/>
          </svg>
          <span class="cr-num">${c.progress}%</span>
        </div>
        <div class="course-info">
          <h4 class="course-name">${c.title}</h4>
          <p class="course-teacher">${c.teacher}</p>
          <span class="course-next">${c.next}</span>
        </div>
      </div>
      <div class="course-progress-label"><span>共 ${c.total} 课</span><b>${c.progress}%</b></div>
      <button class="btn btn-primary btn-sm" type="button">继续学习 →</button>`;
    $('.btn', card).addEventListener('click', () => {
      setView('today');
      toast(`已回到「今日」，继续学习《${c.title}》`);
    });
    grid.appendChild(card);
  });
}

/* =====================================================
 * 统计：KPI / 热力图 / 柱状图
 * ===================================================== */
function streakDays() {
  // 从热力图最后一周往前数连续有学习的天数
  const weeks = DATA.stats.heatmap;
  let streak = 0;
  outer: for (let w = weeks.length - 1; w >= 0; w--) {
    for (let d = 6; d >= 0; d--) {
      const v = weeks[w][d];
      if (v > 0) { streak++; } else if (streak > 0 || w === weeks.length - 1) { break outer; }
    }
  }
  return streak || state.pomo.sessions; // 兜底
}

function renderStatCards() {
  const wrap = $('#statCards');
  const doneTasks = state.tasks.filter(t => t.done).length;
  const items = [
    { label: '累计学习时长', val: DATA.stats.totalHours, unit: '小时', sub: `折合约 ${Math.round(DATA.stats.totalHours / 0.75)} 个番茄`, cls: 'c-green' },
    { label: '完成课时', val: DATA.stats.totalLessons + doneTasks, unit: '课时', sub: `本周已完成约 ${renderGoalEstimate()}`, cls: 'c-blue' },
    { label: '连续打卡', val: streakDays(), unit: '天', sub: '保持住，别断签', cls: 'c-purple' },
    { label: '获得证书', val: DATA.stats.certs, unit: '张', sub: '含 2 张专业课结业证', cls: 'c-amber' }
  ];
  wrap.innerHTML = items.map(it => `
    <div class="card stat-card ${it.cls}">
      <span class="stat-label"><i></i>${it.label}</span>
      <div class="stat-num">${it.val}<small>${it.unit}</small></div>
      <div class="stat-sub">${it.sub}</div>
    </div>`).join('');
}
function renderGoalEstimate() { return Math.max(1, Math.round(state.pomo.minutes / 25 * 0.4)); }

function renderHeatmap() {
  const wrap = $('#heatmap');
  wrap.innerHTML = '';
  const weeks = DATA.stats.heatmap;
  // 15 列（每列一周），列内 7 行（周一~周日）
  for (let w = 0; w < weeks.length; w++) {
    const col = document.createElement('div');
    col.className = 'hm-col';
    for (let d = 0; d < 7; d++) {
      const v = weeks[w][d];
      const cell = document.createElement('span');
      cell.className = 'hm-cell' + (v > 0 ? ` lv${v}` : '');
      const date = weekDateFor(w, d);
      cell.title = `${date} · ${v === 0 ? '未打卡' : `学习 ${v} 级时长`}`;
      cell.setAttribute('role', 'img');
      cell.setAttribute('aria-label', cell.title);
      col.appendChild(cell);
    }
    wrap.appendChild(col);
  }
  let total = 0, active = 0;
  weeks.forEach(row => row.forEach(v => { if (v > 0) { total++; active += v; } }));
  $('#heatmapNote').innerHTML = `近 15 周共 <b>${total}</b> 天完成打卡，平均每周 <b>${(total / 15).toFixed(1)}</b> 天；学习强度峰值出现在周三与周六。`;
}

// 热力图第 w 周第 d 天对应的日期（近似：以本周为最后一周）
function weekDateFor(w, d) {
  const now = new Date();
  const dow = (now.getDay() + 6) % 7;
  const thisMon = new Date(now); thisMon.setDate(now.getDate() - dow);
  const target = new Date(thisMon);
  target.setDate(thisMon.getDate() - (weeksLen() - 1 - w) * 7 + d);
  return `${target.getMonth() + 1} 月 ${target.getDate()} 日`;
}
function weeksLen() { return DATA.stats.heatmap.length; }

function renderBarChart() {
  const wrap = $('#barChart');
  const tip = $('#barTip');
  const vals = DATA.stats.weekMinutes;
  const max = Math.max(...vals, 60);
  const W = 560, H = 230, padL = 40, padB = 30, padT = 16;
  const plotW = W - padL - 14, plotH = H - padT - padB;
  const slot = plotW / 7, barW = Math.min(44, slot * 0.56);
  const todayIdx = (new Date().getDay() + 6) % 7;
  const niceMax = Math.ceil(max / 60) * 60;
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="本周每日学习时长柱状图">`;
  // 网格线 + 纵轴刻度
  for (let g = 0; g <= 4; g++) {
    const y = padT + plotH - plotH * g / 4;
    const val = Math.round(niceMax * g / 4);
    svg += `<line x1="${padL}" y1="${y}" x2="${W - 10}" y2="${y}" stroke="#e6e9f0" stroke-width="1"/>`;
    svg += `<text class="bar-val" x="${padL - 8}" y="${y + 4}" text-anchor="end">${val}</text>`;
  }
  vals.forEach((v, i) => {
    const x = padL + slot * i + (slot - barW) / 2;
    const h = Math.max(4, v / niceMax * plotH);
    const y = padT + plotH - h;
    const isToday = i === todayIdx;
    svg += `<g class="bar-col${isToday ? ' today' : ''}" data-i="${i}" data-v="${v}" tabindex="0" role="img" aria-label="${WEEKDAY_CN[i]} ${v} 分钟">`;
    svg += `<rect class="bar-rect" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}"/>`;
    svg += `<text class="bar-val" x="${(x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle">${v}</text>`;
    svg += `<text class="bar-label" x="${(x + barW / 2).toFixed(1)}" y="${H - 10}" text-anchor="middle">${WEEKDAY_CN[i].slice(1)}${isToday ? '·今' : ''}</text>`;
    svg += `</g>`;
  });
  svg += '</svg>';
  wrap.innerHTML = svg;
  tip.innerHTML = '';

  const showTip = (g, clientX, clientY) => {
    const v = +g.dataset.v, i = +g.dataset.i;
    tip.textContent = `${WEEKDAY_CN[i]} · 学习 ${v} 分钟（${(v / 60).toFixed(1)} 小时）`;
    tip.hidden = false;
    const rect = wrap.getBoundingClientRect();
    const sx = rect.width / W;
    const x = parseFloat(g.querySelector('rect').getAttribute('x')) + parseFloat(g.querySelector('rect').getAttribute('width')) / 2;
    tip.style.left = (x * sx) + 'px';
    tip.style.top = '10px';
    void clientX; void clientY;
  };
  $$('.bar-col', wrap).forEach(g => {
    g.addEventListener('mouseenter', e => showTip(g, e.clientX, e.clientY));
    g.addEventListener('focus', () => showTip(g, 0, 0));
    g.addEventListener('mouseleave', () => { tip.hidden = true; });
    g.addEventListener('blur', () => { tip.hidden = true; });
  });
}

/* =====================================================
 * 我的：资料 + 偏好 + 迷你柱状
 * ===================================================== */
function renderProfile() {
  const av = avatarSVG(DATA.user.name);
  $('#profileAvatar').innerHTML = av;
  $('#sideAvatar').innerHTML = avatarSVG(DATA.user.name + 'side');
  $('#topAvatar').innerHTML = avatarSVG(DATA.user.name + 'top');
  $('#sideUserName').textContent = DATA.user.name;
  $('#sideUserLevel').textContent = DATA.user.level;
  $('#profileName').textContent = DATA.user.name;
  $('#profileLevel').textContent = DATA.user.level;
  $('#profileBio').textContent = `${DATA.user.bio} · ${DATA.user.joined}`;
  const activeDays = DATA.stats.heatmap.flat().filter(v => v > 0).length;
  $('#pfDays').textContent = activeDays;
  $('#pfLessons').textContent = DATA.stats.totalLessons;
  $('#pfCerts').textContent = DATA.stats.certs;
  $('#sideStreak').textContent = streakDays();
  $('#topbarStreak').textContent = `🔥 连续 ${streakDays()} 天`;

  // 偏好开关
  const list = $('#prefList');
  list.innerHTML = '';
  DATA.prefs.forEach(p => {
    const item = document.createElement('div');
    item.className = 'pref-item';
    item.innerHTML = `
      <span class="pref-ico" aria-hidden="true">${ICONS[p.icon] || ICONS.bell}</span>
      <span class="pref-text"><strong>${p.title}</strong><small>${p.desc}</small></span>
      <button class="switch" role="switch" aria-checked="${!!state.prefs[p.id]}" aria-label="${p.title}"></button>`;
    const sw = $('.switch', item);
    sw.addEventListener('click', () => {
      state.prefs[p.id] = !state.prefs[p.id];
      sw.setAttribute('aria-checked', String(state.prefs[p.id]));
      saveState();
      applyPrefs();
      toast(`${p.title}已${state.prefs[p.id] ? '开启' : '关闭'}`);
    });
    list.appendChild(item);
  });

  // 本周打卡迷你柱
  const mb = $('#miniBars');
  mb.innerHTML = '';
  const vals = DATA.stats.weekMinutes;
  const max = Math.max(...vals, 60);
  const todayIdx = (new Date().getDay() + 6) % 7;
  vals.forEach((v, i) => {
    const b = document.createElement('div');
    b.className = 'mini-bar' + (i === todayIdx ? ' today' : '');
    b.innerHTML = `<i style="height:${Math.max(4, v / max * 100).toFixed(0)}%"></i><span>${WEEKDAY_CN[i].slice(1)}</span>`;
    b.title = `${WEEKDAY_CN[i]} · ${v} 分钟`;
    mb.appendChild(b);
  });
}

function applyPrefs() {
  document.body.classList.toggle('night', !!state.prefs.night);
}

/* =====================================================
 * 侧栏 / 响应式
 * ===================================================== */
let autoRail = false;
function applyRail() {
  const w = window.innerWidth;
  autoRail = w > 960 && w <= 1200;
  appEl.classList.toggle('rail', state.collapsed || autoRail);
}
$('#sideCollapse').addEventListener('click', () => {
  state.collapsed = !state.collapsed;
  saveState();
  applyRail();
  $('#sideCollapse').setAttribute('aria-expanded', String(!state.collapsed));
});
window.addEventListener('resize', applyRail);

// 导航点击（侧栏 + 顶栏头像都走 data-view）
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-view]');
  if (btn && btn.dataset.view) {
    e.preventDefault();
    setView(btn.dataset.view);
    if (window.innerWidth <= 960) window.scrollTo({ top: 0 });
  }
});
$('#brandHome').addEventListener('click', e => { e.preventDefault(); setView('today'); });
$('#editProfileBtn').addEventListener('click', () => toast('资料编辑为演示功能，数据已保存在本地'));

/* =====================================================
 * 初始化
 * ===================================================== */
loadState();
applyPrefs();
applyRail();
setView(state.view === 'courses' || state.view === 'stats' || state.view === 'profile' ? state.view : 'today');
renderDateLine();
renderGreeting();
renderTimeline();
renderTasks();
renderGoal();
pomoRender();
renderWeek();
renderCourses();
renderStatCards();
renderHeatmap();
renderBarChart();
renderProfile();
// 进行中课程的进度每分钟刷新一次
setInterval(() => { renderTimeline(); renderGreeting(); }, 60000);
