/* 悦邻 YuelinHome · 物业管理数据看板 demo（全部数据为模拟） */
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

/* ---------- 月度缴费趋势 ---------- */
const paySeries = {
  labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  rate: [82.5, 79.8, 85.2, 87.4, 88.1, 86.9, 84.3, 87.6, 89.2, 90.5, 91.8, 92.1],
  amount: [38.2, 36.9, 39.5, 40.5, 40.8, 40.2, 39.1, 40.6, 41.3, 41.9, 42.5, 44.7],
};
const W = 720, H = 270, PADL = 42, PADR = 18, PADT = 20, PADB = 32;
function smoothPath(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += ` Q${x0 + (mx - x0) * 0.9},${y0} ${mx},${(y0 + y1) / 2} T${x1},${y1}`;
  }
  return d;
}
function drawPay() {
  const n = paySeries.rate.length;
  const svg = $('#paySvg');
  const xAt = (i) => PADL + (i / (n - 1)) * (W - PADL - PADR);
  const min = 74, max = 96;
  const yAt = (v) => PADT + (1 - (v - min) / (max - min)) * (H - PADT - PADB);
  const pts = paySeries.rate.map((v, i) => [+xAt(i).toFixed(1), +yAt(v).toFixed(1)]);
  const lineD = smoothPath(pts);
  const areaD = `${lineD} L${pts[n - 1][0]},${H - PADB} L${pts[0][0]},${H - PADB} Z`;
  const barMax = Math.max(...paySeries.amount);
  const bars = paySeries.amount.map((v, i) => {
    const bh = (v / barMax) * (H - PADT - PADB) * 0.75;
    const bw = Math.min(24, (W - PADL - PADR) / n * 0.42);
    return `<rect x="${(xAt(i) - bw / 2).toFixed(1)}" y="${(H - PADB - bh).toFixed(1)}" width="${bw}" height="${bh.toFixed(1)}" rx="4" fill="#f0c9a8" opacity=".5"/>`;
  }).join('');
  const grid = [0.25, 0.5, 0.75].map((f) => {
    const y = PADT + f * (H - PADT - PADB);
    return `<line x1="${PADL}" x2="${W - PADR}" y1="${y}" y2="${y}" stroke="#f4ede2"/>`;
  }).join('');
  const labels = paySeries.labels.map((l, i) => `<text x="${xAt(i)}" y="${H - 10}" text-anchor="middle" font-size="10" fill="#b5a28e">${l}</text>`).join('');
  svg.innerHTML = `
    <defs><linearGradient id="payGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d9622b" stop-opacity=".2"/><stop offset="1" stop-color="#d9622b" stop-opacity="0"/>
    </linearGradient></defs>
    <line x1="${PADL}" x2="${W - PADR}" y1="${H - PADB}" y2="${H - PADB}" stroke="#ece2d4"/>
    ${grid}${labels}${bars}
    <path d="${areaD}" fill="url(#payGrad)"/>
    <path id="payLine" d="${lineD}" fill="none" stroke="#d9622b" stroke-width="2.5" stroke-linecap="round"/>
    <g id="hoverUI" opacity="0">
      <line id="crossX" y1="${PADT}" y2="${H - PADB}" x1="0" x2="0" stroke="#d9c6ad" stroke-dasharray="3 3"/>
      <circle id="dotR" r="4.5" fill="#fff" stroke="#d9622b" stroke-width="2.5"/>
    </g>
    <rect id="hoverPad" x="${PADL}" y="0" width="${W - PADL - PADR}" height="${H - PADB}" fill="transparent"/>`;
  const pad = $('#hoverPad'), hoverUI = $('#hoverUI'), tip = $('#chartTip');
  pad.addEventListener('mousemove', (e) => {
    const rect = svg.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    const idx = Math.round((ratio * W - PADL) / (W - PADL - PADR) * (n - 1));
    const i = Math.max(0, Math.min(n - 1, idx));
    const x = pts[i][0];
    hoverUI.setAttribute('opacity', '1');
    $('#crossX').setAttribute('x1', x); $('#crossX').setAttribute('x2', x);
    $('#dotR').setAttribute('cx', x); $('#dotR').setAttribute('cy', pts[i][1]);
    tip.hidden = false;
    tip.innerHTML = `<span class="tip-sub">2026年${paySeries.labels[i]}</span><br>缴费率 <b>${paySeries.rate[i]}%</b><br>实收金额 <b>¥${paySeries.amount[i]}万</b>`;
    const wrapRect = $('#chartWrap').getBoundingClientRect();
    tip.style.left = (rect.left - wrapRect.left + ratio * rect.width) + 'px';
    tip.style.top = (rect.top - wrapRect.top + (pts[i][1] / H) * rect.height) + 'px';
  });
  pad.addEventListener('mouseleave', () => { hoverUI.setAttribute('opacity', '0'); tip.hidden = true; });
  if (!REDUCED) {
    const line = $('#payLine');
    const len = line.getTotalLength();
    line.style.strokeDasharray = `${len}`;
    line.style.strokeDashoffset = len;
    line.style.transition = 'stroke-dashoffset 1.5s cubic-bezier(.3,.7,.3,1)';
    requestAnimationFrame(() => requestAnimationFrame(() => { line.style.strokeDashoffset = '0'; }));
    setTimeout(() => { line.style.strokeDasharray = 'none'; }, 1700);
  }
}

/* ---------- 工单漏斗 ---------- */
const funnelSteps = [
  { name: '业主报修', val: 273, color: '#d9622b' },
  { name: '派单响应', val: 268, color: '#e07b3e' },
  { name: '上门处理', val: 255, color: '#e8a13c' },
  { name: '验收办结', val: 247, color: '#3d8a78' },
  { name: '满意回访', val: 232, color: '#4d9660' },
];
function renderFunnel() {
  const max = funnelSteps[0].val;
  $('#funnelBox').innerHTML = funnelSteps.map((s, i) => {
    const pct = (s.val / max * 100).toFixed(1);
    const prevRate = i === 0 ? null : (s.val / funnelSteps[i - 1].val * 100).toFixed(1);
    return `<div class="funnel-step">
      <div class="funnel-bar" style="--w:${REDUCED ? pct : 20}%;background:linear-gradient(90deg,${s.color},${s.color}dd)" data-pct="${pct}">
        <b>${s.name}</b><span class="f-val">${s.val}</span>
      </div>
      <div class="funnel-meta"><span>${pct}% 占报修</span>${prevRate ? `<span class="rate">上级转化 ${prevRate}%</span>` : '<span>工单入口</span>'}</div>
    </div>`;
  }).join('');
  if (!REDUCED) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        $$('.funnel-bar').forEach((bar) => bar.style.setProperty('--w', bar.dataset.pct + '%'));
        io.disconnect();
      });
    }, { threshold: 0.3 });
    io.observe($('#funnelBox'));
  }
}

/* ---------- 工单表格 ---------- */
const tickets = [
  { id: 'GD2603', desc: '厨房下水管道渗漏', type: 'repair', typeName: '维修', loc: '3栋 2单元 502', time: '12-03 09:12', status: 'pending' },
  { id: 'GD2602', desc: '电梯运行异响检修', type: 'repair', typeName: '维修', loc: '7栋 1单元 客梯', time: '12-03 08:47', status: 'doing' },
  { id: 'GD2601', desc: '地下车库积水清理', type: 'clean', typeName: '保洁', loc: 'B2 车库 C 区', time: '12-03 08:20', status: 'doing' },
  { id: 'GD2599', desc: '夜间噪音扰民投诉', type: 'security', typeName: '安防', loc: '5栋 3单元', time: '12-02 22:31', status: 'pending' },
  { id: 'GD2598', desc: '园区枯枝修剪补种', type: 'green', typeName: '绿化', loc: '中央花园东侧', time: '12-02 16:05', status: 'done' },
  { id: 'GD2597', desc: '门禁刷卡失灵更换', type: 'repair', typeName: '维修', loc: '2栋 单元门', time: '12-02 14:52', status: 'done' },
  { id: 'GD2596', desc: '消防通道杂物清理', type: 'security', typeName: '安防', loc: '9栋 楼梯间', time: '12-02 11:18', status: 'done' },
  { id: 'GD2595', desc: '楼道灯不亮更换', type: 'repair', typeName: '维修', loc: '11栋 4层', time: '12-02 09:40', status: 'done' },
  { id: 'GD2594', desc: '喷泉池水质换洗', type: 'clean', typeName: '保洁', loc: '南门景观区', time: '12-01 15:26', status: 'doing' },
  { id: 'GD2593', desc: '外墙瓷砖松动排查', type: 'other', typeName: '其他', loc: '6栋 外立面', time: '12-01 10:02', status: 'pending' },
];
const statusText = { pending: '待处理', doing: '处理中', done: '已完成' };
let filter = 'all';
function renderTickets(query = '') {
  const q = query.trim().toLowerCase();
  const list = tickets.filter((t) => (filter === 'all' || t.status === filter) &&
    (!q || `${t.desc}${t.loc}${t.typeName}${t.id}`.toLowerCase().includes(q)));
  $('#ticketRows').innerHTML = list.map((t, i) => `
    <tr>
      <td><div class="tk"><b>${t.desc}</b><small>${t.id}</small></div></td>
      <td><span class="type-tag ${t.type}">${t.typeName}</span></td>
      <td>${t.loc}</td>
      <td class="mono" style="font-size:11px">${t.time}</td>
      <td><span class="st ${t.status}">${statusText[t.status]}</span></td>
      <td>${t.status === 'done'
        ? '<button class="act-btn" disabled>已归档</button>'
        : t.status === 'pending'
          ? `<button class="act-btn" data-act="accept" data-i="${tickets.indexOf(t)}">接单</button>`
          : `<button class="act-btn finish" data-act="finish" data-i="${tickets.indexOf(t)}">办结</button>`}</td>
    </tr>`).join('');
  $('#empty').hidden = list.length > 0;
}
$('#ticketRows')?.addEventListener?.('click', () => {});
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.act-btn[data-act]');
  if (!btn) return;
  const t = tickets[+btn.dataset.i];
  if (btn.dataset.act === 'accept') {
    t.status = 'doing';
    toast(`工单 ${t.id} 已接单，正在派往最近工程人员`);
  } else {
    t.status = 'done';
    toast(`工单 ${t.id} 已办结，满意度回访已自动触发`);
  }
  renderTickets($('#search').value);
});

/* ---------- 能耗对比 ---------- */
const energyData = [
  { bldg: '1栋', water: 412, power: 3860 },
  { bldg: '2栋', water: 388, power: 3542 },
  { bldg: '3栋', water: 455, power: 4218 },
  { bldg: '5栋', water: 392, power: 3695 },
  { bldg: '6栋', water: 501, power: 4872 },
  { bldg: '7栋', water: 368, power: 3406 },
];
function renderEnergy() {
  const maxW = Math.max(...energyData.map((d) => d.water));
  const maxP = Math.max(...energyData.map((d) => d.power));
  $('#energyBox').innerHTML = energyData.map((d) => `
    <div class="energy-row">
      <div class="energy-head"><b>${d.bldg}</b><small>水 ${d.water}t · 电 ${d.power.toLocaleString()}kWh</small></div>
      <div class="energy-bars">
        <div class="ebar"><em>用水</em><div class="ebar-track"><i class="water" data-w="${(d.water / maxW * 100).toFixed(1)}"></i></div><u>${d.water}t</u></div>
        <div class="ebar"><em>用电</em><div class="ebar-track"><i class="power" data-w="${(d.power / maxP * 100).toFixed(1)}"></i></div><u>${(d.power / 1000).toFixed(1)}k</u></div>
      </div>
    </div>`).join('');
  const grow = () => $$('.ebar-track i').forEach((b) => { b.style.width = b.dataset.w + '%'; });
  if (!REDUCED) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (!en.isIntersecting) return; grow(); io.disconnect(); });
    }, { threshold: 0.25 });
    io.observe($('#energyBox'));
  } else grow();
}

/* ---------- 巡检日历 ---------- */
const inspTypes = {
  lift: { ico: '🛗', name: '电梯巡检' },
  pump: { ico: '💧', name: '水泵房巡检' },
  fire: { ico: '🧯', name: '消防设施巡检' },
  power: { ico: '⚡', name: '配电房巡检' },
};
const schedule = {
  2: [['lift', '1-3栋电梯月度维保 · 通力电梯维保组', '09:00'], ['power', '中心配电房季度巡检 · 工程部 王建国', '14:00']],
  4: [['fire', '全园区灭火器压力检查 · 安保部', '10:00']],
  5: [['pump', '生活水泵房运行巡检 · 工程部', '08:30']],
  8: [['lift', '5-7栋电梯月度维保 · 通力电梯维保组', '09:00']],
  9: [['fire', '消防栓水压测试 · 安保部 李强军', '15:00']],
  11: [['power', '备用发电机组试机 · 工程部', '10:30']],
  12: [['pump', '二次供水水箱清洗 · 外包保洁', '09:30'], ['lift', '8-11栋电梯月度维保', '13:30']],
  15: [['fire', '消防通道畅通专项检查 · 安保部', '09:00']],
  16: [['lift', '12栋电梯月度维保 · 通力电梯维保组', '10:00']],
  18: [['power', '景观照明线路检修 · 工程部', '14:30']],
  19: [['pump', '排水泵雨季前检修 · 工程部', '09:00']],
  22: [['fire', '烟感报警器抽检测试 · 安保部', '10:00']],
  25: [['lift', '全园区电梯年检准备 · 通力电梯维保组', '09:00']],
  26: [['power', '配电房年度安全评估 · 第三方机构', '全天']],
  29: [['pump', '水泵房年终保养 · 工程部', '08:30']],
  31: [['fire', '年末消防安全大检查 · 安保部全员', '09:00']],
};
const typeColor = { lift: '#d9622b', pump: '#3d8a78', fire: '#d4483e', power: '#e8a13c' };
function renderCalendar() {
  const grid = $('#calGrid');
  const dows = ['一', '二', '三', '四', '五', '六', '日'].map((d) => `<span class="cal-dow">${d}</span>`).join('');
  // 2026 年 12 月 1 日是周二（周一索引 1），共 31 天
  const firstDow = 1, days = 31, today = 3;
  let cells = '';
  for (let i = 0; i < firstDow; i++) cells += '<div class="cal-cell blank"></div>';
  for (let d = 1; d <= days; d++) {
    const items = schedule[d] || [];
    const dots = items.map(([t]) => `<i style="background:${typeColor[t]}"></i>`).join('');
    cells += `<div class="cal-cell ${d === today ? 'today' : ''}" data-d="${d}">
      <span>${d}</span><span class="cal-dots">${dots}</span>
    </div>`;
  }
  grid.innerHTML = dows + cells;
  grid.addEventListener('click', (e) => {
    const cell = e.target.closest('.cal-cell:not(.blank)');
    if (!cell) return;
    $$('.cal-cell', grid).forEach((c) => c.classList.remove('selected'));
    cell.classList.add('selected');
    showDay(+cell.dataset.d);
  });
  showDay(3);
  $('.cal-cell[data-d="3"]')?.classList.add('selected');
}
function showDay(d) {
  const items = schedule[d] || [];
  $('#calDetailTitle').textContent = `12 月 ${d} 日 · ${items.length ? items.length + ' 项巡检' : '无巡检安排'}`;
  $('#calDetailList').innerHTML = items.length
    ? items.map(([t, desc, time]) => `
      <li><span class="insp-ico ${t}">${inspTypes[t].ico}</span>
      <div><b>${inspTypes[t].name}</b><small>${desc}</small></div>
      <span class="insp-time">${time}</span></li>`).join('')
    : '<li class="cal-empty">当日无计划巡检，设备运行正常</li>';
}

function updateClock() {
  const now = new Date();
  $('#clock').textContent = `${now.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', weekday: 'short' })} ${now.toLocaleTimeString('zh-CN', { hour12: false })} · 银杏里小区 · 今日实时数据`;
}

function init() {
  drawPay(); renderFunnel(); renderTickets(); renderEnergy(); renderCalendar(); updateClock();
  setInterval(updateClock, 1000);
  countUp($('#kpiPay'), 92.1, { decimals: 1, dur: 1200 });
  countUp($('#kpiTicket'), 273, { dur: 1100 });
  countUp($('#kpiComplaint'), 7, { dur: 900 });
  countUp($('#kpiSat'), 4.6, { decimals: 1, dur: 1100 });
  $('#filterTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    $$('#filterTabs button').forEach((b) => b.classList.toggle('active', b === btn));
    filter = btn.dataset.filter; renderTickets($('#search').value);
  });
  $('#search').addEventListener('input', (e) => renderTickets(e.target.value));
  $('#menuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  $('#exportBtn').addEventListener('click', () => toast('11 月服务月报已生成，开始下载'));
  $('#noticeBtn').addEventListener('click', (e) => {
    const btn = e.currentTarget; btn.textContent = '发布中…'; btn.disabled = true;
    setTimeout(() => {
      btn.innerHTML = '✎ 发布公告'; btn.disabled = false;
      $('#statusText').textContent = '公告已推送 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false });
      toast('公告已推送至 2,146 户业主 App');
    }, 800);
  });
}
init();
