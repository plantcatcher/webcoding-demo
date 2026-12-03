const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}
function animateNum(el, end, suffix = '') {
  if (reduce) { el.textContent = end + suffix; return; }
  const start = performance.now(), dur = 850;
  const step = t => {
    const p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(end * e) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
$('#todayDate').textContent = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });

const kpis = [
  { label: '本月训练次数', value: 12, c: 'var(--orange)', unit: ' 次', note: '目标 16 次 · 完成 75%' },
  { label: '累计训练容量', value: 48620, c: 'var(--yellow)', unit: ' kg', note: '↑ 12.4% 较上月' },
  { label: '本周训练时长', value: 245, c: 'var(--purple)', unit: ' 分', note: '平均每次 49 分钟' },
  { label: '连续打卡', value: 6, c: 'var(--cyan)', unit: ' 天', note: '历史最长 14 天' },
];
$('#kpis').innerHTML = kpis.map(k => `<div class="kpi"><label>${k.label}</label><b data-v="${k.value}" style="--c:${k.c}">0</b><small>${k.note}</small></div>`).join('');
$$('.kpi b').forEach((el, i) => animateNum(el, kpis[i].value, kpis[i].unit));

// 训练容量柱状图 + 折线
const data = {
  volume: { vals: [4200, 5100, 4800, 6200, 5900, 7100, 6800, 8200], max: 9000, unit: 'kg' },
  duration: { vals: [180, 210, 195, 240, 225, 260, 250, 285], max: 320, unit: '分钟' },
};
let chartType = 'volume';
function renderChart() {
  const d = data[chartType], n = d.vals.length;
  $('#gridLines').innerHTML = [44, 88, 132, 176].map(y => `<line x1="0" y1="${y}" x2="640" y2="${y}" stroke="#302e3b" stroke-dasharray="4 5"/>`).join('');
  const bw = 38, gap = (640 - n * bw) / (n + 1);
  $('#bars').innerHTML = d.vals.map((v, i) => {
    const h = v / d.max * 170, x = gap + i * (bw + gap), y = 200 - h;
    return `<g class="bar-g" data-i="${i}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="5" fill="url(#barGrad)"/><rect x="${x}" y="${y}" width="${bw}" height="4" rx="2" fill="#ff6b4a"/></g>`;
  }).join('');
  const pts = d.vals.map((v, i) => `${gap + i * (bw + gap) + bw / 2},${200 - v / d.max * 170}`);
  $('#linePath').setAttribute('d', 'M' + pts.join(' L'));
  $('#lineDots').innerHTML = pts.map(p => `<circle cx="${p.split(',')[0]}" cy="${p.split(',')[1]}" r="3" fill="#ffd166"/>`).join('');
  $('#chartLabels').innerHTML = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', '本周'].map(x => `<span>${x}</span>`).join('');
  $('#chartTip').textContent = `本周 ${d.vals.at(-1).toLocaleString()} ${d.unit} · 比 8 周前增长 ${Math.round((d.vals.at(-1) / d.vals[0] - 1) * 100)}%`;
}
renderChart();
$('#chartTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  chartType = b.dataset.t;
  $$('#chartTabs button').forEach(x => x.classList.toggle('active', x === b));
  renderChart();
});
$('#bars').addEventListener('click', e => {
  const g = e.target.closest('.bar-g'); if (!g) return;
  const d = data[chartType], i = +g.dataset.i;
  toast(`第 ${i + 1} 周：${d.vals[i].toLocaleString()} ${d.unit}`);
});

// 力量雷达
const parts = [
  { name: '胸', value: 82, detail: '卧推 75kg × 8 · 上斜 50kg × 10' },
  { name: '背', value: 91, detail: '引体向上 12 次 · 划船 70kg × 8' },
  { name: '腿', value: 68, detail: '深蹲 90kg × 6 · 硬拉 110kg × 5' },
  { name: '肩', value: 74, detail: '推举 45kg × 8 · 侧平举 14kg × 12' },
  { name: '手臂', value: 79, detail: '弯举 30kg × 10 · 臂屈伸 35kg × 10' },
  { name: '核心', value: 86, detail: '平板支撑 180 秒 · 悬垂举腿 15 次' },
];
const cx = 160, cy = 150, R = 100;
function polar(i, r) {
  const a = -Math.PI / 2 + i * 2 * Math.PI / parts.length;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
}
$('#radarGrid').innerHTML = [0.25, 0.5, 0.75, 1].map(f => {
  const pts = parts.map((_, i) => polar(i, R * f).join(',')).join(' ');
  return `<polygon class="radar-grid-line" points="${pts}"/>`;
}).join('') + parts.map((_, i) => {
  const [x, y] = polar(i, R);
  return `<line class="radar-axis" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>`;
}).join('');
$('#radarShape').setAttribute('points', parts.map((p, i) => polar(i, R * p.value / 100).join(',')).join(' '));
$('#radarPoints').innerHTML = parts.map((p, i) => {
  const [x, y] = polar(i, R * p.value / 100);
  return `<circle class="radar-dot" cx="${x}" cy="${y}" r="5" data-i="${i}"/>`;
}).join('');
$('#radarLabels').innerHTML = parts.map((p, i) => {
  const [x, y] = polar(i, R + 24);
  return `<text class="radar-label" x="${x}" y="${y + 4}">${p.name}</text>`;
}).join('');
$('#radarPoints').addEventListener('click', e => {
  const d = e.target.closest('.radar-dot'); if (!d) return;
  const p = parts[+d.dataset.i];
  $('#radarInfo').innerHTML = `<b>${p.name}部 · ${p.value} 分</b><br />${p.detail}`;
});

// 打卡热力图：12 周 × 7 天
const cells = [];
for (let w = 0; w < 12; w++) for (let d = 0; d < 7; d++) {
  const r = Math.random();
  const level = (d === 0 || d === 6) ? (r > .55 ? 1 + Math.floor(Math.random() * 4) : 0) : (r > .4 ? 1 + Math.floor(Math.random() * 4) : 0);
  cells.push({ w, d, level });
}
$('#heatmap').innerHTML = cells.map((c, i) => `<div class="heat ${c.level ? 'l' + c.level : ''}" data-i="${i}" title="第 ${c.w + 1} 周 周${'一二三四五六日'[c.d]} · ${c.level ? c.level + ' 次训练' : '休息'}"></div>`).join('');
$('#heatmap').addEventListener('click', e => {
  const h = e.target.closest('.heat'); if (!h) return;
  const c = cells[+h.dataset.i];
  toast(`第 ${c.w + 1} 周 周${'一二三四五六日'[c.d]}：${c.level ? c.level + ' 次训练' : '休息日'}`);
});

// 课程排期
const weekDays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
let activeDay = new Date().getDay() - 1; if (activeDay < 0) activeDay = 6;
$('#weekTabs').innerHTML = weekDays.map((d, i) => `<button class="${i === activeDay ? 'active' : ''}" data-i="${i}">${d}</button>`).join('');
const classes = {
  0: [{ t: '07:30', n: '晨间燃脂', s: '45 分钟 ·  Joel 教练', slots: 4 }],
  1: [{ t: '12:30', n: '午间瑜伽', s: '60 分钟 · 小林教练', slots: 2 }, { t: '19:00', n: '力量进阶', s: '60 分钟 · 大熊教练', slots: 6 }],
  2: [{ t: '19:30', n: '搏击操', s: '45 分钟 · Aileen 教练', slots: 8 }],
  3: [{ t: '18:30', n: '普拉提', s: '50 分钟 · 小林教练', slots: 1 }],
  4: [{ t: '19:00', n: '杠铃力量', s: '60 分钟 · 大熊教练', slots: 3 }],
  5: [{ t: '10:00', n: '动感单车', s: '45 分钟 · Joel 教练', slots: 12 }, { t: '15:00', n: '拉伸放松', s: '40 分钟 · 小林教练', slots: 5 }],
  6: [{ t: '11:00', n: '户外跑团', s: '90 分钟 · 免费活动', slots: 20 }],
};
const bookedSet = new Set();
function renderClasses() {
  $('#classList').innerHTML = (classes[activeDay] || []).map((c, i) => {
    const key = activeDay + '-' + i, booked = bookedSet.has(key);
    return `<div class="class-item ${booked ? 'booked' : ''}" data-i="${i}"><span class="class-time">${c.t}</span><div><b>${c.n}</b><small>${c.s} · 余 ${c.slots} 位</small></div><span class="class-status">${booked ? '已预约 ✓' : '预约 →'}</span></div>`;
  }).join('') || '<div style="color:var(--muted);font-size:12px;padding:20px;text-align:center">今天没有排课，去撸铁吧 💪</div>';
}
renderClasses();
$('#weekTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  activeDay = +b.dataset.i;
  $$('#weekTabs button').forEach(x => x.classList.toggle('active', x === b));
  renderClasses();
});
$('#classList').addEventListener('click', e => {
  const c = e.target.closest('.class-item'); if (!c) return;
  const key = activeDay + '-' + c.dataset.i, cls = classes[activeDay][+c.dataset.i];
  if (bookedSet.has(key)) { bookedSet.delete(key); toast(`已取消「${cls.n}」预约`); }
  else { bookedSet.add(key); toast(`「${cls.n}」预约成功 · ${weekDays[activeDay]} ${cls.t}`); }
  renderClasses();
});

// 训练记录
const records = [
  { icon: '🏋️', name: '上肢力量 · 推', date: '12/03 19:00', vol: '8,420 kg', detail: '卧推 75kg×8 / 上斜 50kg×10 / 推举 45kg×8 / 臂屈伸 35kg×12' },
  { icon: '🏃', name: '间歇跑 5km', date: '12/01 07:20', vol: '32 分钟', detail: '热身 1km + 400m×8（配速 1\'35"）+ 放松 1km，平均心率 158' },
  { icon: '🦵', name: '下肢力量 ·  squat', date: '11/29 18:30', vol: '11,600 kg', detail: '深蹲 90kg×6 / 硬拉 110kg×5 / 箭步蹲 40kg×10×3' },
  { icon: '🧘', name: '瑜伽拉伸', date: '11/27 20:00', vol: '50 分钟', detail: '阴瑜伽序列，重点开髋与胸椎灵活性' },
];
$('#recordList').innerHTML = records.map((r, i) => `
  <div class="record" data-i="${i}"><span class="ri">${r.icon}</span><div><b>${r.name}</b><small>${r.date}</small></div><span class="vol">${r.vol}</span></div>`).join('');
$('#recordList').addEventListener('click', e => {
  const r = e.target.closest('.record'); if (!r) return;
  const rec = records[+r.dataset.i];
  $('#recordDetail').innerHTML = `<b>${rec.name}</b> · ${rec.date} · ${rec.vol}<br />${rec.detail}`;
  $('#recordDetail').classList.add('show');
});
$('#addBtn').addEventListener('click', () => toast('演示页面：新增训练记录暂未接入'));

// 身体数据滑杆
const body = [
  { name: '体重', min: 50, max: 100, val: 72, unit: ' kg' },
  { name: '体脂率', min: 8, max: 30, val: 16, unit: '%' },
  { name: '睡眠时长', min: 4, max: 10, val: 7.5, unit: ' 小时' },
];
$('#bodyRows').innerHTML = body.map((b, i) => `<div class="body-row"><label><span>${b.name}</span><b id="bv${i}">${b.val}${b.unit}</b></label><input type="range" min="${b.min}" max="${b.max}" step="${b.name === '睡眠时长' ? .5 : 1}" value="${b.val}" data-i="${i}" aria-label="${b.name}" /></div>`).join('');
$('#bodyRows').addEventListener('input', e => {
  const i = +e.target.dataset.i; body[i].val = +e.target.value;
  $('#bv' + i).textContent = body[i].val + body[i].unit;
  if (i === 0) { $('#weightVal').textContent = body[0].val + ' kg'; $('#bmiVal').textContent = (body[0].val / (1.78 * 1.78)).toFixed(1); }
});
$('#notifyBtn').addEventListener('click', () => toast('今日提醒：已完成 3/4 组训练，加油 💪'));
$('#hamburger').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$$('.side-nav a').forEach(a => a.addEventListener('click', () => {
  $$('.side-nav a').forEach(x => x.classList.remove('active'));
  a.classList.add('active'); $('#sidebar').classList.remove('open');
}));
