/* 专注 · 番茄钟 + 任务清单 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const KEY = 'focus-timer-v1';
const MODES = {
  focus: { seconds: 25 * 60, label: '保持专注', btn: '开始专注', color: '#6ee7b7' },
  short: { seconds: 5 * 60, label: '短暂休息', btn: '开始休息', color: '#38bdf8' },
  long: { seconds: 15 * 60, label: '长时休息', btn: '开始休息', color: '#a78bfa' },
};
const TIPS = [
  '小提示：一次只做一件事，效率会高很多。',
  '小提示：25 分钟结束后，起身走动一下。',
  '小提示：把大任务拆成 25 分钟能完成的小块。',
  '小提示：关闭通知，是性价比最高的专注技巧。',
  '小提示：休息时别刷手机，让眼睛也歇一歇。',
];
const todayKey = () => new Date().toISOString().slice(0, 10);
const defaultData = () => ({ date: todayKey(), tasks: [], pomos: 0, minutes: 0, streak: 1, history: Array(7).fill(0) });
let data = load();
let mode = 'focus', remaining = MODES.focus.seconds, running = false, ticker = null, sound = true, audioCtx = null;

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && raw.date === todayKey()) return { ...defaultData(), ...raw };
  } catch {}
  // 新的一天：把昨天的番茄数记入历史
  let history = Array(7).fill(0);
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw) { history = raw.history || history; history.shift(); history.push(raw.pomos || 0); }
  } catch {}
  return { ...defaultData(), history, streak: 1 };
}
function save() { localStorage.setItem(KEY, JSON.stringify(data)); }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove('show'), 1800); }
function fmt(s) { return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
function beep(kind) {
  if (!sound) return;
  try {
    audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'focus' ? [523.25, 659.25, 783.99] : [783.99, 523.25];
    notes.forEach((f, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, audioCtx.currentTime + i * .18);
      g.gain.linearRampToValueAtTime(.18, audioCtx.currentTime + i * .18 + .02);
      g.gain.exponentialRampToValueAtTime(.001, audioCtx.currentTime + i * .18 + .5);
      o.connect(g).connect(audioCtx.destination);
      o.start(audioCtx.currentTime + i * .18); o.stop(audioCtx.currentTime + i * .18 + .55);
    });
  } catch {}
}
function renderTimer() {
  $('#time').textContent = fmt(remaining);
  document.title = running ? `${fmt(remaining)} · ${MODES[mode].label} — 专注` : '专注 · 番茄钟与任务清单';
  const total = MODES[mode].seconds;
  const pct = 1 - remaining / total;
  $('#ringProgress').style.strokeDashoffset = (892.2 * pct).toFixed(1);
  $('#ringProgress').style.stroke = MODES[mode].color;
  $('#clockLabel').textContent = MODES[mode].label;
  $('#clockSub').textContent = mode === 'focus' ? `第 ${data.pomos + 1} 个番茄 · 25 分钟` : '起来活动一下，喝口水吧';
  $('#startText').textContent = running ? '暂停' : (remaining < total ? '继续' : MODES[mode].btn);
  $('#startIcon').textContent = running ? '❚❚' : '▶';
  $('#clockWrap').classList.toggle('running', running);
}
function setMode(m) {
  pause(); mode = m; remaining = MODES[m].seconds;
  $$('#modeTabs button').forEach((b) => b.classList.toggle('active', b.dataset.mode === m));
  $('#tip').textContent = TIPS[Math.floor(Math.random() * TIPS.length)];
  renderTimer();
}
function tick() {
  remaining--;
  if (remaining <= 0) {
    pause(); beep(mode);
    if (mode === 'focus') {
      data.pomos++; data.minutes += 25; data.history[6] = (data.history[6] || 0) + 1; save();
      renderStats(); toast('🍅 一个番茄完成！休息一下吧');
      setMode(data.pomos % 4 === 0 ? 'long' : 'short');
    } else {
      toast('休息结束，继续加油 💪'); setMode('focus');
    }
    return;
  }
  renderTimer();
}
function start() {
  if (running) return;
  running = true; ticker = setInterval(tick, 1000); renderTimer();
}
function pause() { running = false; clearInterval(ticker); ticker = null; renderTimer(); }
function renderTasks() {
  const list = data.tasks;
  $('#taskList').innerHTML = list.length ? list.map((t, i) => `<li class="${t.done ? 'done' : ''}" data-i="${i}">
    <button class="task-check" data-act="toggle" aria-label="完成">✓</button><span class="task-text">${escapeHtml(t.text)}</span><button class="task-del" data-act="del" aria-label="删除">×</button></li>`).join('') : '<p class="task-empty">今天还没有任务，添加一个吧 ✎</p>';
  const done = list.filter((t) => t.done).length;
  $('#taskSummary').textContent = `${done} / ${list.length} 已完成`;
  $('#taskBar').style.width = (list.length ? done / list.length * 100 : 0) + '%';
  $$('#taskList li').forEach((li) => li.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-act]'); if (!btn) return;
    const i = +li.dataset.i;
    if (btn.dataset.act === 'toggle') { data.tasks[i].done = !data.tasks[i].done; }
    else data.tasks.splice(i, 1);
    save(); renderTasks(); renderStats();
  }));
}
function escapeHtml(s) { return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function renderStats() {
  $('#statPomos').textContent = data.pomos;
  $('#statMinutes').textContent = data.minutes;
  $('#statStreak').textContent = data.streak;
  $('#statTasks').textContent = data.tasks.filter((t) => t.done).length;
  const max = Math.max(8, ...data.history);
  const names = ['六', '日', '一', '二', '三', '四', '五'];
  $('#weekBars').innerHTML = data.history.map((v, i) => `<div class="week-col" title="${v} 个番茄"><i style="height:${Math.max(4, v / max * 62)}px"></i><span>${names[i]}</span></div>`).join('');
}
function init() {
  $('#today').textContent = new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' });
  renderTimer(); renderTasks(); renderStats(); $('#tip').textContent = TIPS[0];
  $('#modeTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setMode(b.dataset.mode); });
  $('#startBtn').addEventListener('click', () => running ? pause() : start());
  $('#resetBtn').addEventListener('click', () => { pause(); remaining = MODES[mode].seconds; renderTimer(); toast('计时器已重置'); });
  $('#skipBtn').addEventListener('click', () => {
    pause(); beep('focus');
    if (mode === 'focus') { toast('已跳过本次专注'); setMode('short'); }
    else { toast('已跳过休息'); setMode('focus'); }
  });
  $('#soundBtn').addEventListener('click', (e) => {
    sound = !sound; e.currentTarget.textContent = sound ? '♪ 音效开' : '♪ 音效关';
    e.currentTarget.classList.toggle('off', !sound);
  });
  $('#taskForm').addEventListener('submit', (e) => {
    e.preventDefault(); const input = $('#taskInput'); const text = input.value.trim();
    if (!text) return;
    data.tasks.push({ text, done: false }); input.value = ''; save(); renderTasks(); renderStats();
  });
  $('#clearDone').addEventListener('click', () => { data.tasks = data.tasks.filter((t) => !t.done); save(); renderTasks(); toast('已清除完成的任务'); });
  $('#resetDay').addEventListener('click', () => {
    if (!confirm('确定重置今日统计数据吗？')) return;
    data.pomos = 0; data.minutes = 0; save(); renderStats(); renderTimer(); toast('今日数据已重置');
  });
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) { e.preventDefault(); running ? pause() : start(); }
  });
}
init();
