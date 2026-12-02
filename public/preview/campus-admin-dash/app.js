/* 博雅 BoyaEdu · 校园教务管理仪表盘 demo（全部数据为模拟） */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function countUp(el, target, opts = {}) {
  const { decimals = 0, dur = 1200 } = opts;
  const fmt = (v) => v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  if (REDUCED) { el.textContent = fmt(target); return; }
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = fmt(target * easeOut(p));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- 成绩分布直方图 ---------- */
const histData = [
  { label: '240 以下', val: 18, color: '#d2503f' },
  { label: '240-270', val: 52, color: '#e07a5f' },
  { label: '270-300', val: 128, color: '#d98f1c' },
  { label: '300-330', val: 236, color: '#3d9a63' },
  { label: '330-360', val: 198, color: '#1d7a6a' },
  { label: '360-390', val: 96, color: '#2c6ea8' },
  { label: '390 以上', val: 34, color: '#1752a0' },
];
const HW = 720, HH = 260, HPL = 42, HPR = 16, HPT = 20, HPB = 34;
function drawHist() {
  const svg = $('#histSvg');
  const max = Math.max(...histData.map((d) => d.val));
  const bw = (HW - HPL - HPR) / histData.length;
  const total = histData.reduce((s, d) => s + d.val, 0);
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const y = HPT + (1 - f) * (HH - HPT - HPB);
    return `<line x1="${HPL}" x2="${HW - HPR}" y1="${y}" y2="${y}" stroke="#edf3f0"/>
      <text x="${HPL - 8}" y="${y + 3.5}" text-anchor="end" font-size="9" fill="#9fb3ab">${Math.round(max * f)}</text>`;
  }).join('');
  const bars = histData.map((d, i) => {
    const h = (d.val / max) * (HH - HPT - HPB);
    const x = HPL + i * bw + bw * 0.18;
    const w = bw * 0.64;
    const y = HH - HPB - h;
    return `<g class="hist-bar" data-i="${i}">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${d.color}" class="bar-rect" style="transform-origin:${x + w / 2}px ${HH - HPB}px"/>
      <text x="${x + w / 2}" y="${y - 7}" text-anchor="middle" font-size="10" fill="#43584f" font-weight="600" font-family="JetBrains Mono,monospace">${d.val}</text>
      <text x="${x + w / 2}" y="${HH - HPB + 18}" text-anchor="middle" font-size="9.5" fill="#6b7d78">${d.label}</text>
    </g>`;
  }).join('');
  svg.innerHTML = `${grid}
    <line x1="${HPL}" x2="${HW - HPR}" y1="${HH - HPB}" y2="${HH - HPB}" stroke="#dbe5df"/>
    ${bars}`;
  const tip = $('#histTip');
  $$('.hist-bar', svg).forEach((g) => {
    const d = histData[+g.dataset.i];
    g.addEventListener('mouseenter', () => {
      tip.hidden = false;
      tip.innerHTML = `<span class="tip-sub">总分段 ${d.label}</span><br>人数 <b>${d.val}</b> 人<br>占全校 <b>${(d.val / total * 100).toFixed(1)}%</b>`;
      const rect = g.querySelector('rect').getBoundingClientRect();
      const wrapRect = svg.parentElement.getBoundingClientRect();
      tip.style.left = (rect.left - wrapRect.left + rect.width / 2) + 'px';
      tip.style.top = (rect.top - wrapRect.top) + 'px';
    });
    g.addEventListener('mouseleave', () => { tip.hidden = true; });
  });
  if (!REDUCED) {
    $$('.bar-rect', svg).forEach((r, i) => {
      r.style.transform = 'scaleY(0)';
      r.style.transition = `transform .9s cubic-bezier(.2,.8,.2,1) ${i * 0.07}s`;
      requestAnimationFrame(() => requestAnimationFrame(() => { r.style.transform = 'scaleY(1)'; }));
    });
  }
}

/* ---------- 各年级出勤对比 ---------- */
const attendData = [
  { grade: '初一', present: 386, total: 392, color: '#2c6ea8' },
  { grade: '初二', present: 371, total: 380, color: '#2c6ea8' },
  { grade: '初三', present: 355, total: 368, color: '#2c6ea8' },
  { grade: '高一', present: 428, total: 435, color: '#1d7a6a' },
  { grade: '高二', present: 402, total: 418, color: '#1d7a6a' },
  { grade: '高三', present: 441, total: 446, color: '#1d7a6a' },
];
function renderAttend() {
  $('#attendBox').innerHTML = attendData.map((d) => {
    const pct = (d.present / d.total * 100);
    return `<div class="attend-row">
      <div class="attend-head"><b>${d.grade}</b><small>${d.present}/${d.total} · ${pct.toFixed(1)}%</small></div>
      <div class="attend-track"><i data-w="${pct.toFixed(1)}" style="background:linear-gradient(90deg,${d.color},${d.color}bb)"></i></div>
    </div>`;
  }).join('');
  const grow = () => $$('.attend-track i').forEach((b) => { b.style.width = b.dataset.w + '%'; });
  if (!REDUCED) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (!en.isIntersecting) return; grow(); io.disconnect(); });
    }, { threshold: 0.3 });
    io.observe($('#attendBox'));
  } else grow();
}

/* ---------- 课程表 ---------- */
const days = ['周一', '周二', '周三', '周四', '周五'];
const dates = ['11/30', '12/01', '12/02', '12/03', '12/04'];
const slots = ['08:00', '09:00', '10:10', '11:10', '14:00', '15:00', '16:10'];
const slotEnd = ['08:45', '09:45', '10:55', '11:55', '14:45', '15:45', '16:55'];
const courses = {
  zhu: { cls: 'c-zhu', name: '主科' },
  fu: { cls: 'c-fu', name: '副科' },
  ti: { cls: 'c-ti', name: '体艺' },
  zi: { cls: 'c-zi', name: '自习' },
};
// [day][slot] = {name, type, teacher, room} 或 null
const timetable = [
  [{ n: '语文', t: 'zhu', teacher: '林徽因', room: '302' }, { n: '数学', t: 'zhu', teacher: '陈景润', room: '302' }, { n: '英语', t: 'zhu', teacher: '许国璋', room: '语音室' }, { n: '物理', t: 'fu', teacher: '吴健雄', room: '物理实验室' }, { n: '体育', t: 'ti', teacher: '钱伟长', room: '操场' }, { n: '历史', t: 'fu', teacher: '钱穆', room: '302' }, { n: '自习', t: 'zi', teacher: '班主任值守', room: '302' }],
  [{ n: '数学', t: 'zhu', teacher: '陈景润', room: '302' }, { n: '英语', t: 'zhu', teacher: '许国璋', room: '302' }, { n: '语文', t: 'zhu', teacher: '林徽因', room: '302' }, { n: '化学', t: 'fu', teacher: '侯德榜', room: '化学实验室' }, { n: '音乐', t: 'ti', teacher: '贺绿汀', room: '音乐教室' }, { n: '数学', t: 'zhu', teacher: '陈景润', room: '302' }, { n: '社团活动', t: 'zi', teacher: '各社团导师', room: '活动室' }],
  [{ n: '英语', t: 'zhu', teacher: '许国璋', room: '语音室' }, { n: '语文', t: 'zhu', teacher: '林徽因', room: '302' }, { n: '数学', t: 'zhu', teacher: '陈景润', room: '302' }, { n: '生物', t: 'fu', teacher: '童第周', room: '生物实验室' }, { n: '美术', t: 'ti', teacher: '徐悲鸿', room: '美术教室' }, { n: '地理', t: 'fu', teacher: '竺可桢', room: '302' }, { n: '自习', t: 'zi', teacher: '班主任值守', room: '302' }],
  [{ n: '数学', t: 'zhu', teacher: '陈景润', room: '302' }, { n: '物理', t: 'fu', teacher: '吴健雄', room: '302' }, { n: '语文', t: 'zhu', teacher: '林徽因', room: '302' }, { n: '英语', t: 'zhu', teacher: '许国璋', room: '语音室' }, { n: '体育', t: 'ti', teacher: '钱伟长', room: '体育馆' }, { n: '政治', t: 'fu', teacher: '张奚若', room: '302' }, { n: '自习', t: 'zi', teacher: '班主任值守', room: '302' }],
  [{ n: '语文', t: 'zhu', teacher: '林徽因', room: '302' }, { n: '数学', t: 'zhu', teacher: '陈景润', room: '302' }, { n: '化学', t: 'fu', teacher: '侯德榜', room: '302' }, { n: '英语', t: 'zhu', teacher: '许国璋', room: '302' }, { n: '信息技术', t: 'ti', teacher: '王选', room: '机房' }, { n: '班会', t: 'zi', teacher: '班主任 林徽因', room: '302' }, { n: '大扫除', t: 'zi', teacher: '值日组', room: '各班教室' }],
];
function renderSchedule() {
  const grid = $('#schedGrid');
  const todayIdx = 3; // 12/03 周四
  let html = `<span class="sched-corner">节次</span>` + days.map((d, i) =>
    `<span class="sched-day ${i === todayIdx ? 'today' : ''}">${d}<small>${dates[i]}</small></span>`).join('');
  for (let s = 0; s < slots.length; s++) {
    html += `<span class="sched-time">${slots[s]}<br>${slotEnd[s]}</span>`;
    for (let d = 0; d < 5; d++) {
      const c = timetable[d][s];
      if (!c) { html += `<span class="sched-cell c-empty"></span>`; continue; }
      html += `<div class="sched-cell ${courses[c.t].cls}" data-d="${d}" data-s="${s}">
        <b>${c.n}</b><small>${c.room}</small>
      </div>`;
    }
  }
  grid.innerHTML = html;
  grid.addEventListener('click', (e) => {
    const cell = e.target.closest('.sched-cell:not(.c-empty)');
    if (!cell) return;
    $$('.sched-cell', grid).forEach((c) => c.classList.remove('picked'));
    cell.classList.add('picked');
    const c = timetable[+cell.dataset.d][+cell.dataset.s];
    const s = +cell.dataset.s;
    const det = $('#schedDetail');
    det.hidden = false;
    det.innerHTML = `<b>${days[+cell.dataset.d]} 第${s + 1}节 · ${c.n}</b>
      <p>授课教师：<i>${c.teacher}</i> · 上课地点：<i>${c.room}</i> · 时间：<i>${slots[s]}—${slotEnd[s]}</i><br>课程类别：${courses[c.t].name} · 初三（2）班 应到 38 人</p>`;
  });
}

/* ---------- 待办审批 ---------- */
const approvals = [
  { ico: '📅', cls: 'leave', title: '病假申请 · 初二（1）班 沈思远', meta: '家长代提交 · 12-04 至 12-05 共 2 天', desc: '附市一医院诊断证明，流感发热建议居家休息，班主任已初审同意。', done: null },
  { ico: '💰', cls: 'fund', title: '经费申请 · 机器人社团购置器材', meta: '指导教师 王选 · 金额 ¥3,860', desc: '购置 VEX 机器人竞赛套件 2 套，用于明年三月市级青少年机器人挑战赛备赛。', done: null },
  { ico: '🏟', cls: 'act', title: '场地申请 · 元旦文艺汇演彩排', meta: '学生会文艺部 · 体育馆 12-28 下午', desc: '申请体育馆 12 月 28 日 14:00—17:00 用于元旦汇演第一次全流程彩排。', done: null },
  { ico: '🔁', cls: 'trans', title: '调课申请 · 高二物理 吴健雄', meta: '12-08 上午第 3 节 ↔ 12-09 下午第 6 节', desc: '因参加市教研活动，申请与同日化学课对调，双方教师已协商一致。', done: null },
  { ico: '📅', cls: 'leave', title: '事假申请 · 高一（3）班 顾小满', meta: '家长代提交 · 12-07 共 1 天', desc: '随家长赴外地参加亲属葬礼，班主任建议批准并安排课代表笔记共享。', done: null },
];
function renderApprovals() {
  const pending = approvals.filter((a) => a.done === null).length;
  $('#apprCount').textContent = pending;
  $('#apprList').innerHTML = approvals.map((a, i) => `
    <li class="${a.done !== null ? 'resolved' : ''}">
      <div class="appr-top"><span class="appr-ico ${a.cls}">${a.ico}</span>
        <div style="flex:1;min-width:0"><b>${a.title}</b><small>${a.meta}</small></div>
      </div>
      <p class="appr-desc">${a.desc}</p>
      ${a.done === null
        ? `<div class="appr-btns"><button class="appr-btn ok" data-i="${i}" data-r="ok">✓ 批准</button><button class="appr-btn no" data-i="${i}" data-r="no">✕ 驳回</button></div>`
        : `<div class="appr-btns"><span class="appr-result ${a.done}">${a.done === 'ok' ? '✓ 已批准' : '✕ 已驳回'}</span></div>`}
    </li>`).join('');
  if (pending === 0) {
    $('#apprList').insertAdjacentHTML('beforeend', '<li class="appr-empty" style="border:0">今日审批已全部处理完毕 ☕</li>');
  }
}
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.appr-btn[data-i]');
  if (!btn) return;
  const a = approvals[+btn.dataset.i];
  a.done = btn.dataset.r;
  renderApprovals();
  toast(a.done === 'ok' ? `已批准：${a.title.split(' · ')[1] || a.title}，申请人将收到通知` : `已驳回：${a.title.split(' · ')[1] || a.title}，可附注驳回理由`);
});

/* ---------- 通知公告 ---------- */
const notices = [
  { type: 'imp', tag: '重要', title: '关于期末考试时间安排在 1 月 18—20 日的通知', desc: '教务处已发布各科考试时间表，请各班主任转告学生提前规划复习进度，考场编排下周公示。', time: '12-03 09:30' },
  { type: 'teach', tag: '教学', title: '第十二届青年教师公开课评比结果公示', desc: '祝贺语文组林徽因老师、物理组吴健雄老师获一等奖，获奖课程录像已上传教研平台。', time: '12-02 16:00' },
  { type: 'safe', tag: '安全', title: '冬季流感高发期校园卫生防疫提醒', desc: '请各班落实晨午检制度，教室每日通风三次，出现发热症状学生及时就医并居家隔离。', time: '12-02 10:20' },
  { type: 'act', tag: '活动', title: '元旦文艺汇演节目单征集截止 12 月 15 日', desc: '每班限报 2 个节目，独唱类不超过 5 分钟，报名表交至学生会文艺部。', time: '12-01 14:45' },
  { type: 'teach', tag: '教学', title: '图书馆新到图书 1,200 册上架开放借阅', desc: '含科普读物、文学名著与竞赛辅导系列，欢迎师生前往二楼借阅大厅阅览。', time: '11-30 11:00' },
];
function renderNotices() {
  $('#noticeList').innerHTML = notices.map((n) => `
    <li><span class="nt-dot ${n.type}"></span>
      <div><b>${n.title}</b><small>${n.desc}</small></div>
      <span class="nt-tag">${n.time}<em class="${n.type === 'imp' ? 'imp' : 'normal'}">${n.tag}</em></span>
    </li>`).join('');
}

function updateClock() {
  const now = new Date();
  $('#clock').textContent = `${now.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', weekday: 'short' })} ${now.toLocaleTimeString('zh-CN', { hour12: false })} · 博雅实验学校`;
}

function init() {
  drawHist(); renderAttend(); renderSchedule(); renderApprovals(); renderNotices(); updateClock();
  setInterval(updateClock, 1000);
  countUp($('#kpiStu'), 2439, { dur: 1300 });
  countUp($('#kpiTeacher'), 191, { dur: 1100 });
  countUp($('#kpiCourse'), 68, { dur: 1000 });
  countUp($('#kpiAttend'), 97.6, { decimals: 1, dur: 1100 });
  $('#menuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  $('#reportBtn').addEventListener('click', () => toast('第 14 周教学周报已生成，开始下载'));
  $('#publishBtn').addEventListener('click', (e) => {
    const btn = e.currentTarget; btn.textContent = '发布中…'; btn.disabled = true;
    setTimeout(() => {
      btn.innerHTML = '✉ 发布通知'; btn.disabled = false;
      $('#statusText').textContent = '通知已发布 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false });
      toast('通知已推送至全校师生与家长端');
    }, 800);
  });
}
init();
