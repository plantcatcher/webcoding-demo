/* 星云 Nebula · SaaS 产品指标仪表盘 demo（全部数据为模拟） */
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

/* ---------- 数据 ---------- */
const mrrSeries = {
  '30': {
    labels: ['11/04', '11/09', '11/14', '11/19', '11/24', '11/29', '12/03'],
    mrr: [80.1, 80.8, 81.5, 82.0, 82.7, 83.1, 83.5],
    newRev: [0.9, 0.8, 1.0, 0.7, 1.1, 0.6, 0.8],
  },
  '90': {
    labels: ['9月', '10月上', '10月下', '11月上', '11月中', '11月下', '12月'],
    mrr: [69.4, 72.1, 74.8, 77.3, 79.6, 81.9, 83.5],
    newRev: [3.1, 3.4, 3.6, 3.2, 3.0, 2.9, 2.4],
  },
  '365': {
    labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    mrr: [38.2, 41.5, 44.9, 47.8, 51.2, 55.6, 58.9, 62.4, 66.8, 72.5, 78.2, 83.5],
    newRev: [4.2, 4.0, 4.4, 3.6, 4.1, 5.2, 4.0, 4.3, 5.1, 6.4, 6.2, 5.3],
  },
};
let currentRange = '90';

const funnelSteps = [
  { name: '官网访问', val: 48200, color: '#4f46e5' },
  { name: '注册账户', val: 9640, color: '#6d5bf0' },
  { name: '激活使用', val: 3374, color: '#8b5cf6' },
  { name: '付费订阅', val: 1418, color: '#a78bfa' },
];

const customers = [
  { name: '沧浪科技', industry: '智能制造', plan: 'ent', planName: '企业版', seats: '48/50', mrr: 4200, health: 92, status: 'active', color: '#4f46e5' },
  { name: '拾光互娱', industry: '游戏发行', plan: 'ent', planName: '企业版', seats: '36/40', mrr: 3100, health: 88, status: 'active', color: '#0d9488' },
  { name: '白鹭资本', industry: '金融服务', plan: 'pro', planName: '专业版', seats: '12/15', mrr: 890, health: 45, status: 'risk', color: '#d97706' },
  { name: '木禾设计', industry: '设计咨询', plan: 'pro', planName: '专业版', seats: '8/10', mrr: 590, health: 96, status: 'active', color: '#059669' },
  { name: '未名生物', industry: '医疗健康', plan: 'pro', planName: '专业版', seats: '—/15', mrr: 0, health: 62, status: 'trial', color: '#8b5cf6' },
  { name: '山海文旅', industry: '旅游服务', plan: 'free', planName: '免费版', seats: '3/3', mrr: 0, health: 38, status: 'risk', color: '#e11d48' },
  { name: '北辰物流', industry: '供应链', plan: 'pro', planName: '专业版', seats: '9/10', mrr: 590, health: 81, status: 'active', color: '#2563eb' },
  { name: '橘猫电商', industry: '零售电商', plan: 'free', planName: '免费版', seats: '2/3', mrr: 0, health: 70, status: 'trial', color: '#ea580c' },
];
const statusText = { active: '活跃', trial: '试用中', risk: '流失风险' };

const events = [
  { type: 'crit', title: '白鹭资本连续 14 天未登录', desc: '企业管理员已离线两周，账户健康度降至 45，建议客户成功团队介入回访。', time: '09:24' },
  { type: 'good', title: '沧浪科技扩容 +8 席位', desc: '增购产生 $640/月 扩展收入，已自动升级账单。', time: '昨天' },
  { type: 'warn', title: '3 张发票支付失败', desc: '合计 $1,270 待回款，已触发自动重试与邮件提醒流程。', time: '昨天' },
  { type: 'info', title: '未名生物进入试用第 10 天', desc: '核心功能激活率 62%，高于转化基准线，建议安排产品演示。', time: '周一' },
  { type: 'good', title: 'NPS 调研回收破 1,200 份', desc: '净推荐值升至 62，「报表导出」被提及为最喜爱功能。', time: '上周五' },
];

/* ---------- MRR 面积图 ---------- */
const W = 720, H = 280, PADL = 46, PADR = 20, PADT = 18, PADB = 32;
function smoothPath(pts) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += ` Q${x0 + (mx - x0) * 0.9},${y0} ${mx},${(y0 + y1) / 2} T${x1},${y1}`;
  }
  return d;
}
function drawMrr() {
  const data = mrrSeries[currentRange];
  const n = data.mrr.length;
  const svg = $('#mrrSvg');
  const xAt = (i) => PADL + (n === 1 ? 0 : (i / (n - 1)) * (W - PADL - PADR));
  const min = Math.min(...data.mrr) * 0.94, max = Math.max(...data.mrr) * 1.03;
  const yAt = (v) => PADT + (1 - (v - min) / (max - min)) * (H - PADT - PADB);
  const pts = data.mrr.map((v, i) => [+xAt(i).toFixed(1), +yAt(v).toFixed(1)]);
  const lineD = smoothPath(pts);
  const areaD = `${lineD} L${pts[n - 1][0]},${H - PADB} L${pts[0][0]},${H - PADB} Z`;
  const barMax = Math.max(...data.newRev);
  const bars = data.newRev.map((v, i) => {
    const bh = (v / barMax) * (H - PADT - PADB) * 0.85;
    const bw = Math.min(26, (W - PADL - PADR) / n * 0.4);
    return `<rect x="${(xAt(i) - bw / 2).toFixed(1)}" y="${(H - PADB - bh).toFixed(1)}" width="${bw}" height="${bh.toFixed(1)}" rx="4" fill="#c7d2fe" opacity=".55"/>`;
  }).join('');
  const grid = [0.25, 0.5, 0.75].map((f) => {
    const y = PADT + f * (H - PADT - PADB);
    return `<line x1="${PADL}" x2="${W - PADR}" y1="${y}" y2="${y}" stroke="#f0f0f3"/>`;
  }).join('');
  const labels = data.labels.map((l, i) => `<text x="${xAt(i)}" y="${H - 10}" text-anchor="middle" font-size="10" fill="#a1a1aa">${l}</text>`).join('');
  svg.innerHTML = `
    <defs><linearGradient id="mrrGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4f46e5" stop-opacity=".18"/><stop offset="1" stop-color="#4f46e5" stop-opacity="0"/>
    </linearGradient></defs>
    <line x1="${PADL}" x2="${W - PADR}" y1="${H - PADB}" y2="${H - PADB}" stroke="#e5e5e9"/>
    ${grid}${labels}${bars}
    <path d="${areaD}" fill="url(#mrrGrad)"/>
    <path id="mrrLine" d="${lineD}" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linecap="round"/>
    <g id="hoverUI" opacity="0">
      <line id="crossX" y1="${PADT}" y2="${H - PADB}" x1="0" x2="0" stroke="#c3c3cb" stroke-dasharray="3 3"/>
      <circle id="dotM" r="4.5" fill="#fff" stroke="#4f46e5" stroke-width="2.5"/>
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
    $('#dotM').setAttribute('cx', x); $('#dotM').setAttribute('cy', pts[i][1]);
    tip.hidden = false;
    tip.innerHTML = `<span class="tip-month">${data.labels[i]}</span><br>MRR <b>$${(data.mrr[i] * 1000).toLocaleString('en-US')}</b><br>新增收入 <b>$${(data.newRev[i] * 1000).toLocaleString('en-US')}</b>`;
    const wrapRect = $('#chartWrap').getBoundingClientRect();
    tip.style.left = (rect.left - wrapRect.left + ratio * rect.width) + 'px';
    tip.style.top = (rect.top - wrapRect.top + (pts[i][1] / H) * rect.height) + 'px';
  });
  pad.addEventListener('mouseleave', () => { hoverUI.setAttribute('opacity', '0'); tip.hidden = true; });
  if (!REDUCED) {
    const line = $('#mrrLine');
    const len = line.getTotalLength();
    line.style.strokeDasharray = `${len}`;
    line.style.strokeDashoffset = len;
    line.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(.3,.7,.3,1)';
    requestAnimationFrame(() => requestAnimationFrame(() => { line.style.strokeDashoffset = '0'; }));
    setTimeout(() => { line.style.strokeDasharray = 'none'; }, 1600);
  }
}

/* ---------- 漏斗 ---------- */
function renderFunnel() {
  const max = funnelSteps[0].val;
  $('#funnelBox').innerHTML = funnelSteps.map((s, i) => {
    const pct = (s.val / max * 100).toFixed(1);
    const prevRate = i === 0 ? null : (s.val / funnelSteps[i - 1].val * 100).toFixed(1);
    return `<div class="funnel-step">
      <div class="funnel-bar" style="--w:${REDUCED ? pct : 18}%;background:linear-gradient(90deg,${s.color},${s.color}dd)" data-pct="${pct}">
        <b>${s.name}</b><span class="f-val">${s.val.toLocaleString()}</span>
      </div>
      <div class="funnel-meta"><span>${pct}% 占访问</span>${prevRate ? `<span class="rate">上级转化 ${prevRate}%</span>` : '<span>流量入口</span>'}</div>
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

/* ---------- 客户表格 ---------- */
let filter = 'all';
function healthColor(v) { return v >= 75 ? '#059669' : v >= 50 ? '#d97706' : '#e11d48'; }
function renderCustomers(query = '') {
  const q = query.trim().toLowerCase();
  const list = customers.filter((c) => (filter === 'all' || c.status === filter) &&
    (!q || `${c.name}${c.industry}${c.planName}`.toLowerCase().includes(q)));
  $('#customerRows').innerHTML = list.map((c) => `
    <tr>
      <td><div class="cust"><span class="cust-logo" style="background:${c.color}">${c.name[0]}</span><div><b>${c.name}</b><small>${c.industry}</small></div></div></td>
      <td><span class="plan-tag ${c.plan}">${c.planName}</span></td>
      <td class="mono">${c.seats}</td>
      <td class="mono">${c.mrr ? '$' + c.mrr.toLocaleString() : '—'}</td>
      <td><div class="health"><small>${c.health}</small><div class="health-bar"><i style="width:${c.health}%;background:${healthColor(c.health)}"></i></div></div></td>
      <td><span class="st ${c.status}">${statusText[c.status]}</span></td>
    </tr>`).join('');
  $('#empty').hidden = list.length > 0;
}

/* ---------- 时间线 ---------- */
function renderTimeline() {
  $('#timeline').innerHTML = events.map((e) => `
    <li><span class="tl-dot ${e.type}"></span><div><b>${e.title}</b><small>${e.desc}</small></div><span class="tl-time">${e.time}</span></li>`).join('');
}

function updateClock() {
  const now = new Date();
  $('#clock').textContent = `${now.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', weekday: 'short' })} ${now.toLocaleTimeString('zh-CN', { hour12: false })} · 数据每 15 分钟同步`;
}

function init() {
  drawMrr(); renderFunnel(); renderCustomers(); renderTimeline(); updateClock();
  setInterval(updateClock, 1000);
  countUp($('#kpiMrr'), 83500, { dur: 1300 });
  countUp($('#kpiArr'), 1002000, { dur: 1400 });
  countUp($('#kpiChurn'), 2.4, { decimals: 1, dur: 1000 });
  countUp($('#kpiNps'), 62, { dur: 1000 });
  $('#rangeTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    $$('#rangeTabs button').forEach((b) => b.classList.toggle('active', b === btn));
    currentRange = btn.dataset.range;
    drawMrr();
    toast(`已切换到${btn.textContent}数据`);
  });
  $('#filterTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    $$('#filterTabs button').forEach((b) => b.classList.toggle('active', b === btn));
    filter = btn.dataset.filter; renderCustomers($('#search').value);
  });
  $('#search').addEventListener('input', (e) => renderCustomers(e.target.value));
  $('#menuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  $('#reportBtn').addEventListener('click', (e) => {
    const btn = e.currentTarget; btn.textContent = '生成中…'; btn.disabled = true;
    setTimeout(() => {
      btn.textContent = '生成简报'; btn.disabled = false;
      $('#statusText').textContent = '简报已生成 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false });
      toast('经营简报已生成，已发送至团队频道');
    }, 900);
  });
}
init();
