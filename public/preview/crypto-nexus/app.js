/* ══ CryptoNexus — Terminal logic ══ */
"use strict";

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ── Data ── */
const TOKENS = [
  { sym: "BTC",  name: "Bitcoin",   price: 97412.50, change: 2.18,  volume: 42.8e9, holding: 1.42,    color: "#f7931a", seed: 3 },
  { sym: "ETH",  name: "Ethereum",  price: 3847.12,  change: 4.62,  volume: 21.4e9, holding: 18.5,    color: "#a78bfa", seed: 7 },
  { sym: "SOL",  name: "Solana",    price: 238.44,   change: -1.83, volume: 4.9e9,  holding: 96.2,    color: "#2be3c8", seed: 11 },
  { sym: "AVAX", name: "Avalanche", price: 47.91,    change: 6.12,  volume: 890e6,  holding: 412,     color: "#f87171", seed: 5 },
  { sym: "LINK", name: "Chainlink", price: 22.67,    change: -0.74, volume: 610e6,  holding: 890,     color: "#5b8def", seed: 13 },
  { sym: "DOT",  name: "Polkadot",  price: 9.83,     change: 1.95,  volume: 320e6,  holding: 2140,    color: "#ff6eb4", seed: 17 },
];

const fmtUSD = (n, dec = 2) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
const fmtBig = (n) =>
  n >= 1e9 ? "$" + (n / 1e9).toFixed(1) + "B" : n >= 1e6 ? "$" + (n / 1e6).toFixed(0) + "M" : fmtUSD(n, 0);

/* seeded pseudo-random walk series */
function makeSeries(seed, points, volatility = 1) {
  let s = seed * 9301 + 49297;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const out = [];
  let v = 50;
  for (let i = 0; i < points; i++) {
    v += (rnd() - 0.46) * 8 * volatility;
    v = Math.max(8, Math.min(95, v));
    out.push(v);
  }
  return out;
}

function sparkPath(series, w, h, pad = 2) {
  const min = Math.min(...series), max = Math.max(...series);
  const stepX = (w - pad * 2) / (series.length - 1);
  const scaleY = (val) => h - pad - ((val - min) / (max - min || 1)) * (h - pad * 2);
  let d = `M${pad},${scaleY(series[0]).toFixed(1)}`;
  series.forEach((v, i) => { if (i) d += ` L${(pad + stepX * i).toFixed(1)},${scaleY(v).toFixed(1)}`; });
  return { d, pts: series.map((v, i) => [pad + stepX * i, scaleY(v)]) };
}

/* ── Clock ── */
const clockEl = document.getElementById("clock");
function tickClock() {
  const d = new Date();
  clockEl.textContent =
    String(d.getUTCHours()).padStart(2, "0") + ":" +
    String(d.getUTCMinutes()).padStart(2, "0") + ":" +
    String(d.getUTCSeconds()).padStart(2, "0") + " UTC";
}
tickClock();
setInterval(tickClock, 1000);

/* ── Ticker marquee ── */
const ticker = document.getElementById("ticker");
function buildTicker() {
  const items = TOKENS.map((t) => {
    const cls = t.change >= 0 ? "up" : "down";
    const sign = t.change >= 0 ? "+" : "";
    return `<span class="tick-item"><b>${t.sym}</b> ${fmtUSD(t.price)} <span class="chip ${cls}">${sign}${t.change.toFixed(2)}%</span></span>`;
  }).join("");
  ticker.innerHTML = prefersReduced ? items : items + items; // duplicate for seamless loop
}
buildTicker();

/* ── KPI count-up ── */
document.querySelectorAll("[data-count]").forEach((el) => {
  const target = parseFloat(el.dataset.count);
  const dec = parseInt(el.dataset.decimals || "0", 10);
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  const render = (v) => {
    el.textContent = prefix + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
  };
  if (prefersReduced) { render(target); return; }
  const dur = 1400, t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    render(target * (1 - Math.pow(1 - p, 3))); // easeOutCubic
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

/* KPI mini sparklines */
document.querySelectorAll(".kpi-spark").forEach((svg) => {
  const series = makeSeries(parseInt(svg.dataset.seed, 10), 14, 0.9);
  const { d } = sparkPath(series, 120, 36, 2);
  const up = series[series.length - 1] >= series[0];
  const col = up ? "#39ff8f" : "#f87171";
  svg.innerHTML =
    `<path d="${d} L118,36 L2,36 Z" fill="url(#kg${svg.dataset.seed})" opacity=".18"/>` +
    `<defs><linearGradient id="kg${svg.dataset.seed}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${col}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>` +
    `<path d="${d}" fill="none" stroke="${col}" stroke-width="1.6"/>`;
});

/* ── Price chart with crosshair ── */
const chartSvg = document.getElementById("priceChart");
const chartBox = document.getElementById("chartBox");
const crosshair = document.getElementById("crosshair");
const tooltip = document.getElementById("tooltip");
const chartPriceEl = document.getElementById("chartPrice");
const chartDeltaEl = document.getElementById("chartDelta");

let chartState = { token: TOKENS[0], range: 24, series: [], pts: [], times: [] };

function buildTimes(range, n) {
  const now = Date.now();
  const span = range === 24 ? 24 * 3600e3 : range * 24 * 3600e3;
  return Array.from({ length: n }, (_, i) => new Date(now - span + (span / (n - 1)) * i));
}
function fmtTime(d, range) {
  const p = (x) => String(x).padStart(2, "0");
  return range === 24
    ? `${p(d.getHours())}:${p(d.getMinutes())}`
    : `${d.getMonth() + 1}/${d.getDate()} ${p(d.getHours())}:00`;
}

function renderChart(animate = true) {
  const { token, range } = chartState;
  const n = range === 24 ? 48 : range === 7 ? 56 : 60;
  const series = makeSeries(token.seed + range, n, range === 24 ? 0.55 : 1);
  const scale = token.price / series[n - 1];
  const vals = series.map((v) => v * scale);
  chartState.series = vals;
  chartState.times = buildTimes(range, n);

  const W = 640, H = 260, pad = 10;
  const min = Math.min(...vals), max = Math.max(...vals);
  const stepX = (W - pad * 2) / (n - 1);
  const sy = (v) => H - pad - ((v - min) / (max - min || 1)) * (H - pad * 2 - 20);
  const pts = vals.map((v, i) => [pad + stepX * i, sy(v)]);
  chartState.pts = pts;

  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < n; i++) {
    // smooth curve with simple mid-point quadratic
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += ` Q${x0.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${((y0 + y1) / 2).toFixed(1)}`;
  }
  const last = pts[n - 1];
  const first = pts[0];
  const up = vals[n - 1] >= vals[0];
  const col = up ? "#39ff8f" : "#f87171";

  const gridLines = [0.25, 0.5, 0.75].map((f) =>
    `<line x1="${pad}" x2="${W - pad}" y1="${H * f}" y2="${H * f}" stroke="#1d2a41" stroke-width="1" stroke-dasharray="3 5"/>`).join("");

  const areaLen = animate && !prefersReduced ? 'class="area-anim"' : "";
  chartSvg.innerHTML = gridLines +
    `<defs><linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${col}" stop-opacity=".28"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>` +
    `<path ${areaLen} d="${d} L${last[0]},${H - 2} L${first[0]},${H - 2} Z" fill="url(#chartGrad)"/>` +
    `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" id="mainLine"/>` +
    `<circle cx="${last[0]}" cy="${last[1]}" r="4.5" fill="${col}"><animate attributeName="opacity" values="1;.35;1" dur="1.8s" repeatCount="indefinite"/></circle>`;

  if (animate && !prefersReduced) {
    const line = chartSvg.querySelector("#mainLine");
    const len = line.getTotalLength();
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = len;
    line.getBoundingClientRect();
    line.style.transition = "stroke-dashoffset 1.1s cubic-bezier(.4,0,.2,1)";
    line.style.strokeDashoffset = "0";
  }

  // header price / delta
  const pct = ((vals[n - 1] - vals[0]) / vals[0]) * 100;
  chartPriceEl.childNodes[0].textContent = fmtUSD(vals[n - 1]) + " ";
  chartDeltaEl.textContent = (pct >= 0 ? "+" : "") + pct.toFixed(2) + "%";
  chartDeltaEl.className = "delta " + (pct >= 0 ? "up" : "down");
}
renderChart();

/* crosshair hover */
chartBox.addEventListener("mousemove", (e) => {
  const rect = chartBox.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const frac = Math.max(0, Math.min(1, x / rect.width));
  const n = chartState.pts.length;
  const idx = Math.round(frac * (n - 1));
  const [px, py] = chartState.pts[idx];
  const wFrac = px / 640;
  crosshair.style.left = (wFrac * 100) + "%";
  crosshair.style.opacity = "1";
  const price = chartState.series[idx];
  tooltip.style.opacity = "1";
  tooltip.style.left = (wFrac * 100) + "%";
  tooltip.style.top = (py / 260 * rect.height) + "px";
  tooltip.innerHTML = fmtUSD(price) +
    `<span class="tt-time">${fmtTime(chartState.times[idx], chartState.range)}</span>`;
});
chartBox.addEventListener("mouseleave", () => {
  crosshair.style.opacity = "0";
  tooltip.style.opacity = "0";
});

/* range tabs */
document.getElementById("rangeTabs").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-range]");
  if (!btn) return;
  document.querySelectorAll("#rangeTabs button").forEach((b) => b.classList.toggle("active", b === btn));
  chartState.range = parseInt(btn.dataset.range, 10);
  renderChart();
});

/* ── Donut allocation ── */
const donutSvg = document.getElementById("donut");
const legendEl = document.getElementById("donutLegend");
function renderDonut() {
  const values = TOKENS.map((t) => t.price * t.holding);
  const total = values.reduce((a, b) => a + b, 0);
  const R = 80, C = 2 * Math.PI * R;
  let offset = 0;
  let segs = "";
  let legend = "";
  TOKENS.forEach((t, i) => {
    const frac = values[i] / total;
    const len = frac * C;
    segs += `<circle class="seg" data-i="${i}" cx="100" cy="100" r="${R}" stroke="${t.color}"` +
      ` stroke-dasharray="0 ${C}" stroke-dashoffset="${-offset}" data-len="${len}" data-off="${-offset}"/>`;
    legend += `<li data-i="${i}"><span class="dot" style="background:${t.color}"></span>` +
      `<span class="lg-name">${t.sym}</span>` +
      `<span class="lg-val">${(frac * 100).toFixed(1)}% · ${fmtUSD(values[i] / 1000, 1)}k</span></li>`;
    offset += len;
  });
  donutSvg.innerHTML = segs;
  legendEl.innerHTML = legend;

  // animate segments in
  const circles = donutSvg.querySelectorAll(".seg");
  if (prefersReduced) {
    circles.forEach((c) => c.setAttribute("stroke-dasharray", `${c.dataset.len} ${C}`));
  } else {
    circles.forEach((c, i) => {
      setTimeout(() => c.setAttribute("stroke-dasharray", `${c.dataset.len} ${C}`), 120 + i * 130);
    });
  }

  // hover sync between legend and donut
  const items = legendEl.querySelectorAll("li");
  const sync = (i, on) => {
    circles.forEach((c) => c.classList.toggle("hot", on && +c.dataset.i === i));
    items.forEach((li) => li.classList.toggle("hot", on && +li.dataset.i === i));
  };
  [...items, ...circles].forEach((el) => {
    el.addEventListener("mouseenter", () => sync(+el.dataset.i, true));
    el.addEventListener("mouseleave", () => sync(0, false));
  });
}
renderDonut();

/* ── Watchlist table: render, sort, drag ── */
const tbody = document.getElementById("watchBody");
const emptyState = document.getElementById("emptyState");
const watchCount = document.getElementById("watchCount");
let sortKey = "holding", sortDir = -1;
let rowOrder = TOKENS.map((t) => t.sym);
let query = "";
let userReordered = false;

function rowHTML(t) {
  const series = makeSeries(t.seed, 12, 1);
  const { d } = sparkPath(series, 90, 28, 1.5);
  const up = t.change >= 0;
  const sparkCol = up ? "#39ff8f" : "#f87171";
  const val = t.price * t.holding;
  return `<td><span class="grip" title="Drag to reorder">
      <svg viewBox="0 0 24 24" width="14" height="14"><circle cx="8" cy="6" r="1.6" fill="currentColor"/><circle cx="16" cy="6" r="1.6" fill="currentColor"/><circle cx="8" cy="12" r="1.6" fill="currentColor"/><circle cx="16" cy="12" r="1.6" fill="currentColor"/><circle cx="8" cy="18" r="1.6" fill="currentColor"/><circle cx="16" cy="18" r="1.6" fill="currentColor"/></svg>
    </span></td>
    <td><div class="asset-cell">
      <span class="coin-icon" style="background:linear-gradient(135deg,${t.color},${t.color}cc)">${t.sym.slice(0, 2)}</span>
      <div><b>${t.name}</b><small>${t.sym} / USD</small></div>
    </div></td>
    <td class="num"><span class="cell-price mono" data-sym="${t.sym}">${fmtUSD(t.price)}</span></td>
    <td class="num"><span class="chip ${up ? "up" : "down"}">${up ? "+" : ""}${t.change.toFixed(2)}%</span></td>
    <td class="num mono" style="color:var(--muted)">${fmtBig(t.volume)}</td>
    <td class="num"><svg class="mini-spark" viewBox="0 0 90 28"><path d="${d}" fill="none" stroke="${sparkCol}" stroke-width="1.6"/></svg></td>
    <td class="num holdings-cell"><span class="mono">${t.holding.toLocaleString("en-US")} ${t.sym}</span><small>${fmtUSD(val)}</small></td>`;
}

function applyFiltersSort() {
  let list = TOKENS.filter((t) =>
    !query || t.name.toLowerCase().includes(query) || t.sym.toLowerCase().includes(query));
  if (!userReordered || query) {
    list.sort((a, b) => {
      const va = a[sortKey === "name" ? "name" : sortKey] ?? 0;
      const vb = b[sortKey === "name" ? "name" : sortKey] ?? 0;
      const cmp = typeof va === "string" ? va.localeCompare(vb) : va - vb;
      return cmp * sortDir;
    });
  } else {
    list.sort((a, b) => rowOrder.indexOf(a.sym) - rowOrder.indexOf(b.sym));
  }
  tbody.innerHTML = "";
  list.forEach((t) => {
    const tr = document.createElement("tr");
    tr.className = "row";
    tr.draggable = true;
    tr.dataset.sym = t.sym;
    tr.innerHTML = rowHTML(t);
    tbody.appendChild(tr);
  });
  emptyState.hidden = list.length > 0;
  watchCount.textContent = list.length + " / " + TOKENS.length + " assets";
}
applyFiltersSort();

/* column sort */
document.querySelectorAll("th.sortable").forEach((th) => {
  th.addEventListener("click", () => {
    const key = th.dataset.sort;
    userReordered = false;
    if (sortKey === key) sortDir *= -1; else { sortKey = key; sortDir = key === "name" ? 1 : -1; }
    document.querySelectorAll("th.sortable").forEach((h) => h.classList.remove("sorted-asc", "sorted-desc"));
    th.classList.add(sortDir === 1 ? "sorted-asc" : "sorted-desc");
    applyFiltersSort();
  });
});

/* search */
document.getElementById("searchInput").addEventListener("input", (e) => {
  query = e.target.value.trim().toLowerCase();
  applyFiltersSort();
});

/* drag to reorder (HTML5 DnD) */
let dragSym = null;
tbody.addEventListener("dragstart", (e) => {
  const tr = e.target.closest("tr.row");
  if (!tr) return;
  dragSym = tr.dataset.sym;
  tr.classList.add("dragging");
  e.dataTransfer.effectAllowed = "move";
  try { e.dataTransfer.setData("text/plain", dragSym); } catch (_) {}
});
tbody.addEventListener("dragover", (e) => {
  e.preventDefault();
  const tr = e.target.closest("tr.row");
  tbody.querySelectorAll(".drop-target").forEach((r) => r.classList.remove("drop-target"));
  if (tr && tr.dataset.sym !== dragSym) tr.classList.add("drop-target");
});
tbody.addEventListener("drop", (e) => {
  e.preventDefault();
  const tr = e.target.closest("tr.row");
  if (!tr || !dragSym || tr.dataset.sym === dragSym) return;
  const from = rowOrder.indexOf(dragSym);
  const to = rowOrder.indexOf(tr.dataset.sym);
  rowOrder.splice(from, 1);
  rowOrder.splice(to, 0, dragSym);
  userReordered = true;
  applyFiltersSort();
  toast("Watchlist order updated", "info");
});
tbody.addEventListener("dragend", () => {
  dragSym = null;
  tbody.querySelectorAll(".dragging,.drop-target").forEach((r) => r.classList.remove("dragging", "drop-target"));
});

/* ── Live price simulation ── */
function flashPrices() {
  TOKENS.forEach((t) => {
    const drift = (Math.random() - 0.48) * 0.006;
    const old = t.price;
    t.price = Math.max(0.01, t.price * (1 + drift));
    t.change += drift * 100;
    const cell = tbody.querySelector(`.cell-price[data-sym="${t.sym}"]`);
    if (cell) {
      cell.textContent = fmtUSD(t.price);
      cell.classList.remove("flash-up", "flash-down");
      void cell.offsetWidth;
      cell.classList.add(t.price >= old ? "flash-up" : "flash-down");
    }
  });
  buildTicker();
  checkAlerts();
}
if (!prefersReduced) setInterval(flashPrices, 4000);

/* ── Alerts ── */
const alertForm = document.getElementById("alertForm");
const alertAsset = document.getElementById("alertAsset");
const alertPrice = document.getElementById("alertPrice");
const alertCond = document.getElementById("alertCond");
const alertList = document.getElementById("alertList");
const navAlertCount = document.getElementById("navAlertCount");
const kpiAlerts = document.getElementById("kpiAlerts");
let alerts = [];

TOKENS.forEach((t) => {
  const o = document.createElement("option");
  o.value = t.sym;
  o.textContent = `${t.name} (${t.sym}) — ${fmtUSD(t.price)}`;
  alertAsset.appendChild(o);
});

function renderAlerts() {
  if (!alerts.length) {
    alertList.innerHTML = `<li class="alert-empty" style="display:block">No alerts yet — set one above and it will fire when the price crosses your target.</li>`;
  } else {
    alertList.innerHTML = alerts.map((a) => `
      <li class="${a.triggered ? "triggered" : ""}" data-id="${a.id}">
        <span class="al-icon">
          <svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 3a6 6 0 0 0-6 6v4l-2 4h16l-2-4V9a6 6 0 0 0-6-6zM10 19a2 2 0 0 0 4 0" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
        <span class="al-text">${a.sym} ${a.cond === "above" ? "rises above" : "drops below"} <span class="mono">${fmtUSD(a.price)}</span>
          ${a.triggered ? " — triggered ✓" : ""}</span>
        <button class="al-del" data-del="${a.id}" aria-label="Delete alert">
          <svg viewBox="0 0 24 24" width="14" height="14"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        </button>
      </li>`).join("");
  }
  navAlertCount.textContent = alerts.filter((a) => !a.triggered).length;
  kpiAlerts.dataset.count = alerts.length;
  if (prefersReduced) kpiAlerts.textContent = alerts.length;
}
renderAlerts();

alertForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const errA = document.getElementById("errAsset");
  const errP = document.getElementById("errPrice");
  errA.textContent = ""; errP.textContent = "";
  alertAsset.classList.remove("invalid");
  alertPrice.classList.remove("invalid");

  let ok = true;
  if (!alertAsset.value) {
    errA.textContent = "Pick a token first";
    alertAsset.classList.add("invalid");
    ok = false;
  }
  const price = parseFloat(alertPrice.value.replace(/[,$\s]/g, ""));
  if (!alertPrice.value.trim() || isNaN(price) || price <= 0) {
    errP.textContent = "Enter a positive number";
    alertPrice.classList.add("invalid");
    ok = false;
  } else if (price > 1e9) {
    errP.textContent = "That price is… ambitious";
    alertPrice.classList.add("invalid");
    ok = false;
  }
  if (!ok) return;

  alerts.unshift({ id: Date.now(), sym: alertAsset.value, cond: alertCond.value, price, triggered: false });
  renderAlerts();
  toast(`Alert armed: ${alertAsset.value} ${alertCond.value === "above" ? ">" : "<"} ${fmtUSD(price)}`);
  alertForm.reset();
});

alertList.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-del]");
  if (!btn) return;
  alerts = alerts.filter((a) => a.id !== +btn.dataset.del);
  renderAlerts();
});

function checkAlerts() {
  let fired = false;
  alerts.forEach((a) => {
    if (a.triggered) return;
    const t = TOKENS.find((x) => x.sym === a.sym);
    if (!t) return;
    if ((a.cond === "above" && t.price >= a.price) || (a.cond === "below" && t.price <= a.price)) {
      a.triggered = true;
      fired = true;
      toast(`Alert triggered: ${a.sym} hit ${fmtUSD(t.price)}`);
    }
  });
  if (fired) renderAlerts();
}

/* ── Activity feed ── */
const actList = document.getElementById("activityList");
const ACT_TYPES = [
  { kind: "buy",   label: "Bought",        cls: "pos" },
  { kind: "sell",  label: "Sold",          cls: "neg" },
  { kind: "stake", label: "Staked",        cls: "pos" },
  { kind: "buy",   label: "Limit fill",    cls: "pos" },
  { kind: "stake", label: "Reward claimed", cls: "pos" },
];
function rndAct() {
  const t = TOKENS[Math.floor(Math.random() * TOKENS.length)];
  const type = ACT_TYPES[Math.floor(Math.random() * ACT_TYPES.length)];
  const amt = +(Math.random() * t.holding * 0.1 + 0.01).toFixed(4);
  const mins = Math.floor(Math.random() * 50) + 2;
  return { t, type, amt, mins };
}
function renderActivity() {
  const items = Array.from({ length: 6 }, rndAct).sort((a, b) => a.mins - b.mins);
  actList.innerHTML = items.map(({ t, type, amt, mins }) => `
    <li>
      <span class="act-dot ${type.kind}"></span>
      <span class="act-text">${type.label} ${amt} ${t.sym}
        <small>${mins} min ago · tx 0x${Math.random().toString(16).slice(2, 8)}…${Math.random().toString(16).slice(2, 6)}</small></span>
      <span class="act-amt ${type.cls}">${type.cls === "pos" ? "+" : "−"}${fmtUSD(amt * t.price, 0)}</span>
    </li>`).join("");
}
renderActivity();

/* ── Sync button ── */
const refreshBtn = document.getElementById("refreshBtn");
refreshBtn.addEventListener("click", () => {
  refreshBtn.disabled = true;
  refreshBtn.style.opacity = ".55";
  setTimeout(() => {
    TOKENS.forEach((t) => {
      t.change = Math.max(-15, Math.min(15, t.change + (Math.random() - 0.5) * 2.5));
    });
    applyFiltersSort();
    renderActivity();
    renderChart(false);
    refreshBtn.disabled = false;
    refreshBtn.style.opacity = "1";
    toast("Market data synced", "info");
  }, 700);
});

/* ── Gas meter jitter ── */
const gasFee = document.getElementById("gasFee");
const gasFill = document.getElementById("gasFill");
const gasEta = document.getElementById("gasEta");
if (!prefersReduced) {
  setInterval(() => {
    const g = Math.floor(Math.random() * 40) + 8;
    gasFee.textContent = g + " Gwei";
    gasFill.style.width = Math.min(100, g * 1.8) + "%";
    gasEta.textContent = Math.max(12, 60 - g);
  }, 5000);
}

/* ── Sidebar drawer ── */
const sidebar = document.getElementById("sidebar");
const scrim = document.getElementById("scrim");
document.getElementById("burger").addEventListener("click", () => {
  sidebar.classList.toggle("open");
  scrim.classList.toggle("show", sidebar.classList.contains("open"));
});
scrim.addEventListener("click", () => {
  sidebar.classList.remove("open");
  scrim.classList.remove("show");
});

/* nav active state */
document.querySelectorAll("[data-nav]").forEach((a) => {
  a.addEventListener("click", (e) => {
    e.preventDefault();
    document.querySelectorAll("[data-nav]").forEach((x) => x.classList.remove("active"));
    a.classList.add("active");
  });
});

/* ── Toasts ── */
function toast(msg, type = "") {
  const zone = document.getElementById("toastZone");
  const el = document.createElement("div");
  el.className = "toast " + type;
  el.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16"><path d="M20 7 9 18l-5-5" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${msg}</span>`;
  zone.appendChild(el);
  setTimeout(() => {
    el.classList.add("out");
    setTimeout(() => el.remove(), 320);
  }, 3600);
}
