/* 航迹 SkyTrace · 航班运营监控台 demo（全部数据为模拟） */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const flights = [
  { no: 'CCA1832', airline: '中国国际航空', from: '上海虹桥', to: '北京首都', status: 'warning', eta: '09:42', delay: 12, progress: 68, alt: '9,200 m', speed: '872 km/h', gate: 'T2 · B18', aircraft: 'A350-900' },
  { no: 'CSN6215', airline: '中国南方航空', from: '广州白云', to: '杭州萧山', status: 'delayed', eta: '10:18', delay: 18, progress: 41, alt: '7,600 m', speed: '821 km/h', gate: 'T4 · C07', aircraft: 'B737-800' },
  { no: 'CES5728', airline: '中国东方航空', from: '南京禄口', to: '成都天府', status: 'normal', eta: '11:05', delay: 0, progress: 55, alt: '10,100 m', speed: '896 km/h', gate: 'T1 · A12', aircraft: 'A320neo' },
  { no: 'CSZ9931', airline: '深圳航空', from: '深圳宝安', to: '上海浦东', status: 'normal', eta: '09:55', delay: 0, progress: 83, alt: '8,400 m', speed: '858 km/h', gate: 'T2 · D21', aircraft: 'A321' },
  { no: 'CHH7862', airline: '海南航空', from: '海口美兰', to: '南京禄口', status: 'normal', eta: '10:36', delay: 0, progress: 29, alt: '9,800 m', speed: '884 km/h', gate: 'T2 · A05', aircraft: 'B787-9' },
  { no: 'CSC4517', airline: '四川航空', from: '重庆江北', to: '杭州萧山', status: 'delayed', eta: '10:52', delay: 9, progress: 37, alt: '8,900 m', speed: '835 km/h', gate: 'T3 · C11', aircraft: 'A330-300' },
  { no: 'CQH8890', airline: '春秋航空', from: '上海浦东', to: '厦门高崎', status: 'normal', eta: '09:38', delay: 0, progress: 91, alt: '6,200 m', speed: '792 km/h', gate: 'T2 · E03', aircraft: 'A320' },
  { no: 'DKH5126', airline: '吉祥航空', from: '合肥新桥', to: '广州白云', status: 'normal', eta: '11:20', delay: 0, progress: 22, alt: '10,400 m', speed: '901 km/h', gate: 'T2 · B09', aircraft: 'A321neo' },
  { no: 'CBJ5288', airline: '北京首都航空', from: '北京大兴', to: '上海虹桥', status: 'delayed', eta: '10:44', delay: 14, progress: 48, alt: '9,100 m', speed: '847 km/h', gate: 'T1 · A17', aircraft: 'A330' },
  { no: 'CXH7736', airline: '华夏航空', from: '贵阳龙洞堡', to: '南京禄口', status: 'normal', eta: '11:48', delay: 0, progress: 16, alt: '8,700 m', speed: '813 km/h', gate: 'T2 · C02', aircraft: 'ARJ21' },
];
const statusText = { normal: '正常', delayed: '延误', warning: '告警' };
const routes = [
  { name: 'SHA ⇄ PEK', pct: 86 }, { name: 'CAN ⇄ HGH', pct: 72 },
  { name: 'NKG ⇄ CTU', pct: 58 }, { name: 'SZX ⇄ PVG', pct: 44 },
  { name: 'CKG ⇄ HGH', pct: 31 },
];

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function countUp(el, target, suffix = '', dur = 1100) {
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = Math.round(target * easeOut(p)).toLocaleString('en-US') + suffix;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function drawSparklines() {
  $$('.spark').forEach((el, idx) => {
    let seed = Number(el.dataset.seed) * 997 + 23;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const pts = Array.from({ length: 18 }, (_, i) => {
      const y = 20 - rnd() * 16 - i * 0.15;
      return `${(i / 17 * 110).toFixed(1)},${Math.max(2, y).toFixed(1)}`;
    }).join(' ');
    el.innerHTML = `<svg viewBox="0 0 110 24" width="100%" height="24"><polyline points="${pts}" fill="none" stroke="${idx === 2 ? '#fbbf24' : '#6ee7b7'}" stroke-width="1.5" opacity=".8"/></svg>`;
  });
}

function drawRadar() {
  const layer = $('#planeLayer');
  const positions = [
    [310, 150], [520, 120], [640, 250], [440, 300], [200, 235], [360, 100], [560, 340], [135, 130], [690, 165], [255, 330],
  ];
  const colors = { normal: '#6ee7b7', delayed: '#fbbf24', warning: '#fb7185' };
  layer.innerHTML = flights.map((f, i) => {
    const [x, y] = positions[i];
    const c = colors[f.status];
    return `<g class="plane" data-i="${i}" style="cursor:pointer">
      <circle cx="${x}" cy="${y}" r="12" fill="${c}" opacity=".08"/>
      <circle cx="${x}" cy="${y}" r="4" fill="${c}"/>
      <text x="${x + 9}" y="${y - 7}" fill="${c}" font-size="10" font-family="JetBrains Mono, monospace">${f.no}</text>
    </g>`;
  }).join('');
  $$('.plane', layer).forEach((g) => g.addEventListener('click', () => openDetail(flights[+g.dataset.i])));
  $('#routeLayer').setAttribute('d', 'M310 150 Q450 170 520 120 M520 120 Q620 160 640 250 M200 235 Q300 220 440 300 M440 300 Q520 340 560 340');
}

let filter = 'all';
function renderFlights(query = '') {
  const q = query.trim().toLowerCase();
  const list = flights.filter((f) => (filter === 'all' || f.status === filter) &&
    (!q || `${f.no} ${f.from} ${f.to} ${f.airline}`.toLowerCase().includes(q)));
  $('#flightRows').innerHTML = list.map((f) => {
    const i = flights.indexOf(f);
    return `<tr data-i="${i}">
      <td><span class="flight-no">${f.no}</span><span class="airline">${f.airline}</span></td>
      <td>${f.from} → ${f.to}</td>
      <td><span class="st ${f.status}">${statusText[f.status]}</span></td>
      <td class="mono">${f.eta}</td>
      <td class="mono ${f.delay ? 'red' : ''}">${f.delay ? '+' + f.delay + 'm' : '—'}</td>
    </tr>`;
  }).join('');
  $('#empty').hidden = list.length > 0;
  $('#navCount').textContent = list.length;
  $$('#flightRows tr').forEach((tr) => tr.addEventListener('click', () => openDetail(flights[+tr.dataset.i])));
}
function openDetail(f) {
  $('#drawerBody').innerHTML = `
    <div class="detail-head"><span class="detail-ico">✈</span><div><span class="st ${f.status}">${statusText[f.status]}</span><h2 class="mono">${f.no}</h2></div></div>
    <p class="sub">${f.airline} · ${f.aircraft}</p>
    <div class="detail-grid">
      <div class="detail-cell"><small>航线</small><b style="font-family:inherit;font-size:13px">${f.from} → ${f.to}</b></div>
      <div class="detail-cell"><small>预计到达</small><b>${f.eta}</b></div>
      <div class="detail-cell"><small>当前高度</small><b>${f.alt}</b></div>
      <div class="detail-cell"><small>地速</small><b>${f.speed}</b></div>
      <div class="detail-cell"><small>登机口</small><b>${f.gate}</b></div>
      <div class="detail-cell"><small>延误</small><b class="${f.delay ? 'red' : 'green'}">${f.delay ? '+' + f.delay + ' min' : '准点'}</b></div>
    </div>
    <div class="progress-title">航程进度 · ${f.progress}%</div>
    <div class="flight-progress"><i style="width:${f.progress}%"></i></div>
    <p class="detail-note">当前管制指令：保持巡航高度，按计划航路飞行。本页面数据为演示模拟，不代表真实航班运行状态。</p>`;
  $('#drawer').classList.add('open'); $('#drawer').setAttribute('aria-hidden', 'false'); $('#mask').hidden = false;
}
function closeDrawer() {
  $('#drawer').classList.remove('open'); $('#drawer').setAttribute('aria-hidden', 'true'); $('#mask').hidden = true;
}

function renderRoutes() {
  $('#routesList').innerHTML = routes.map((r) => `<li><div class="route-head"><b>${r.name}</b><span>${r.pct}%</span></div><div class="route-bar"><i data-pct="${r.pct}"></i></div></li>`).join('');
  requestAnimationFrame(() => $$('.route-bar i').forEach((bar) => bar.style.width = bar.dataset.pct + '%'));
}

function updateClock() {
  const now = new Date();
  $('#clock').textContent = `${now.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit', weekday: 'short' })} ${now.toLocaleTimeString('zh-CN', { hour12: false })} · 华东空域运行总览`;
}

function init() {
  drawSparklines(); drawRadar(); renderRoutes(); renderFlights(); updateClock();
  setInterval(updateClock, 1000);
  countUp($('#kpiAir'), 184); countUp($('#kpiOnTime'), 93, '%');
  countUp($('#kpiDelay'), 12); countUp($('#kpiMovements'), 847);
  $('#filterTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    $$('#filterTabs button').forEach((b) => b.classList.toggle('active', b === btn));
    filter = btn.dataset.filter; renderFlights($('#search').value);
  });
  $('#search').addEventListener('input', (e) => renderFlights(e.target.value));
  $('#menuBtn').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  $('#drawerClose').addEventListener('click', closeDrawer);
  $('#mask').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });
  let sound = true;
  $('#soundBtn').addEventListener('click', (e) => {
    sound = !sound; e.currentTarget.classList.toggle('off', !sound);
    toast(sound ? '声音提示已开启' : '声音提示已静音');
  });
  $('#refreshBtn').addEventListener('click', (e) => {
    const btn = e.currentTarget; btn.textContent = '↻ 同步中…'; btn.disabled = true;
    setTimeout(() => {
      flights.forEach((f) => { f.delay = Math.max(0, f.delay + (Math.random() > .6 ? 1 : -1)); f.progress = Math.min(99, f.progress + Math.floor(Math.random() * 4)); });
      renderFlights($('#search').value); drawRadar();
      $('#statusText').textContent = '数据已同步 ' + new Date().toLocaleTimeString('zh-CN', { hour12: false });
      btn.textContent = '↻ 刷新数据'; btn.disabled = false; toast('航班数据已更新');
    }, 700);
  });
}
init();
