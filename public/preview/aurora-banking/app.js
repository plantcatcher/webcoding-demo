/* Aurora Bank — fintech dashboard interactions
   Animated balance, SVG donut & bar charts, live transaction search/filter,
   full multi-step transfer flow with real state updates, card freeze. */

'use strict';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const fmt = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const fmt0 = (n) => `$${Math.round(n).toLocaleString('en-US')}`;

/* ================= state ================= */
const state = {
  balance: 8241.37,
  hidden: false,
  frozen: false,
  txCategory: 'all',
  txSearch: '',
};

/* ================= data ================= */
const CATEGORIES = {
  groceries: { label: 'Groceries', color: '#38e0c8', ico: '🛒' },
  dining: { label: 'Dining', color: '#8b7cff', ico: '🍜' },
  transport: { label: 'Transport', color: '#ffc46b', ico: '🚇' },
  shopping: { label: 'Shopping', color: '#ff7d9c', ico: '🛍' },
  income: { label: 'Income', color: '#7dd68a', ico: '↓' },
  transfer: { label: 'Transfer', color: '#6bb4ff', ico: '⇄' },
};

let transactions = [
  { id: 1, name: 'Blue Bottle Coffee', meta: 'Today · 8:14 AM', cat: 'dining', amount: -6.40 },
  { id: 2, name: 'Salary — Northwind Studio', meta: 'Today · 6:00 AM', cat: 'income', amount: 3850.00 },
  { id: 3, name: 'Whole Foods Market', meta: 'Yesterday', cat: 'groceries', amount: -84.12 },
  { id: 4, name: 'Metro Card refill', meta: 'Yesterday', cat: 'transport', amount: -33.00 },
  { id: 5, name: 'Uniqlo — winter layer', meta: 'Dec 1', cat: 'shopping', amount: -59.90 },
  { id: 6, name: 'Otis Ramen', meta: 'Nov 30', cat: 'dining', amount: -24.50 },
  { id: 7, name: 'Trader Joe’s', meta: 'Nov 28', cat: 'groceries', amount: -61.37 },
  { id: 8, name: 'Uber — airport run', meta: 'Nov 27', cat: 'transport', amount: -42.80 },
  { id: 9, name: 'Muji — desk organizer', meta: 'Nov 25', cat: 'shopping', amount: -18.25 },
  { id: 10, name: 'Freelance — logo sprint', meta: 'Nov 24', cat: 'income', amount: 480.00 },
  { id: 11, name: 'Pastaria Nonna', meta: 'Nov 22', cat: 'dining', amount: -38.60 },
  { id: 12, name: 'Citibike annual', meta: 'Nov 20', cat: 'transport', amount: -19.00 },
];

const CONTACTS = [
  { name: 'Jonah Reyes', initials: 'JR', color: '#8b7cff', note: 'rent split' },
  { name: 'Priya Anand', initials: 'PA', color: '#38e0c8', note: 'dinner debt' },
  { name: 'Sam Whitfield', initials: 'SW', color: '#ffc46b', note: 'concert tickets' },
  { name: 'Lena Ortiz', initials: 'LO', color: '#ff7d9c', note: 'sister' },
  { name: 'Theo Bakker', initials: 'TB', color: '#6bb4ff', note: 'climbing buddy' },
  { name: 'Ada Nwosu', initials: 'AN', color: '#7dd68a', note: 'coworker' },
  { name: 'Mom', initials: 'MO', color: '#e09cd4', note: 'family' },
  { name: 'Rafi Klein', initials: 'RK', color: '#f0996b', note: 'landlord' },
];

const GOALS = [
  { name: 'Japan trip', emoji: '🗾', saved: 1450, target: 2400, color: '#8b7cff' },
  { name: 'Emergency fund', emoji: '🛟', saved: 5200, target: 6000, color: '#38e0c8' },
  { name: 'New camera', emoji: '📷', saved: 310, target: 900, color: '#ffc46b' },
];

const WEEKLY = [
  { label: 'W1', amount: 412 }, { label: 'W2', amount: 388 }, { label: 'W3', amount: 521 },
  { label: 'W4', amount: 346 }, { label: 'W5', amount: 274, current: true },
];

/* ================= toast ================= */
const toastEl = $('#toast');
let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

/* ================= greeting ================= */
(function greeting() {
  const h = new Date().getHours();
  const part = h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening';
  $('#greeting').textContent = `Good ${part}, Maya`;
})();

/* ================= sidebar (mobile drawer) ================= */
$('#hamburger').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
document.addEventListener('click', (e) => {
  const sb = $('#sidebar');
  if (sb.classList.contains('open') && !sb.contains(e.target) && !$('#hamburger').contains(e.target)) {
    sb.classList.remove('open');
  }
});

/* ================= balance counter + mask ================= */
const balanceEl = $('#balanceAmount');
function renderBalance(animate) {
  if (state.hidden) {
    balanceEl.textContent = '$ ••••••';
    balanceEl.classList.add('masked');
    return;
  }
  balanceEl.classList.remove('masked');
  const target = state.balance;
  if (!animate || reducedMotion) {
    balanceEl.textContent = fmt(target);
    return;
  }
  const from = parseFloat(balanceEl.dataset.v || '0');
  const start = performance.now();
  const dur = 1200;
  function frame(now) {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = from + (target - from) * eased;
    balanceEl.textContent = fmt(val);
    if (t < 1) requestAnimationFrame(frame);
    else balanceEl.textContent = fmt(target);
  }
  balanceEl.dataset.v = String(target);
  requestAnimationFrame(frame);
}
renderBalance(true);

$('#eyeToggle').addEventListener('click', () => {
  state.hidden = !state.hidden;
  $('#eyeToggle').textContent = state.hidden ? '🙈' : '👁';
  renderBalance(false);
});

/* ================= spending donut ================= */
const SPEND = {};
transactions.forEach((t) => {
  if (t.amount < 0 && t.cat !== 'transfer') {
    SPEND[t.cat] = (SPEND[t.cat] || 0) + Math.abs(t.amount);
  }
});
const spendEntries = Object.entries(SPEND).sort((a, b) => b[1] - a[1]);
const spendTotal = spendEntries.reduce((s, [, v]) => s + v, 0);

(function buildDonut() {
  const svg = $('#donutSvg');
  const legend = $('#donutLegend');
  const R = 62;
  const CIRC = 2 * Math.PI * R;
  let offset = 0;
  const arcs = [];

  spendEntries.forEach(([cat, val]) => {
    const frac = val / spendTotal;
    const len = frac * CIRC;
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', '80'); c.setAttribute('cy', '80'); c.setAttribute('r', String(R));
    c.setAttribute('stroke', CATEGORIES[cat].color);
    c.setAttribute('stroke-dasharray', `${len - 3} ${CIRC - len + 3}`);
    c.setAttribute('stroke-dashoffset', String(-offset));
    c.dataset.cat = cat;
    if (!reducedMotion) {
      c.style.strokeDashoffset = String(-offset);
      c.style.opacity = '0.85';
    }
    svg.appendChild(c);
    arcs.push(c);
    offset += len;

    const li = document.createElement('li');
    li.innerHTML = `<span class="leg-dot" style="background:${CATEGORIES[cat].color}"></span>
      ${CATEGORIES[cat].label}<span class="leg-amt">${fmt0(val)} · ${Math.round(frac * 100)}%</span>`;
    li.dataset.cat = cat;
    legend.appendChild(li);

    const pair = [c, li];
    pair.forEach((el) => {
      el.addEventListener('mouseenter', () => pair.forEach((x) => x.classList.add('hl')));
      el.addEventListener('mouseleave', () => pair.forEach((x) => x.classList.remove('hl')));
    });
  });

  // animate center total
  const totalEl = $('#donutTotal');
  if (reducedMotion) { totalEl.textContent = fmt0(spendTotal); return; }
  const start = performance.now();
  (function frame(now) {
    const t = Math.min(1, (now - start) / 1200);
    totalEl.textContent = fmt0(spendTotal * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(frame);
  })(start);
})();

/* ================= weekly bar chart ================= */
(function buildBars() {
  const wrap = $('#barChart');
  const tip = $('#chartTip');
  const panel = $('.chart-panel');
  const max = Math.max(...WEEKLY.map((w) => w.amount));
  const total = WEEKLY.reduce((s, w) => s + w.amount, 0);
  $('#chartTotal').textContent = `${fmt0(total)} total`;

  WEEKLY.forEach((w, i) => {
    const col = document.createElement('div');
    col.className = 'bar-col' + (w.current ? ' current' : '');
    const hPct = Math.round((w.amount / max) * 100);
    col.innerHTML = `<div class="bar" style="height:${reducedMotion ? hPct : 4}%"></div><span class="bar-label">${w.label}</span>`;
    wrap.appendChild(col);
    const bar = $('.bar', col);
    if (!reducedMotion) {
      setTimeout(() => { bar.style.height = `${hPct}%`; }, 80 + i * 90);
    }
    col.addEventListener('mouseenter', () => {
      tip.hidden = false;
      tip.textContent = `${w.label}${w.current ? ' (this week)' : ''}: ${fmt(w.amount)}`;
      const pr = panel.getBoundingClientRect();
      const br = col.getBoundingClientRect();
      tip.style.left = `${br.left - pr.left + br.width / 2 - 60}px`;
      tip.style.top = `${br.top - pr.top - 34}px`;
    });
    col.addEventListener('mouseleave', () => { tip.hidden = true; });
  });
})();

/* ================= savings goals ================= */
function renderGoals() {
  const list = $('#goalsList');
  list.innerHTML = '';
  GOALS.forEach((g) => {
    const pct = Math.min(1, g.saved / g.target);
    const R = 24;
    const CIRC = 2 * Math.PI * R;
    const row = document.createElement('div');
    row.className = 'goal-row';
    row.innerHTML = `
      <div class="goal-ring">
        <svg viewBox="0 0 58 58">
          <circle class="ring-bg" cx="29" cy="29" r="${R}"/>
          <circle class="ring-fg" cx="29" cy="29" r="${R}" stroke="${g.color}"
            stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC * (1 - pct)}"/>
        </svg>
        <span class="ring-pct">${Math.round(pct * 100)}%</span>
      </div>
      <div class="goal-info">
        <p class="goal-name">${g.emoji} ${g.name}</p>
        <p class="goal-sub">${fmt0(g.saved)} of ${fmt0(g.target)}</p>
      </div>
      <button class="mini-btn goal-add" data-goal="${g.name}">+ $25</button>`;
    list.appendChild(row);
    $('.goal-add', row).addEventListener('click', () => {
      if (g.saved >= g.target) { toast(`${g.name} is fully funded — enjoy it!`); return; }
      if (state.balance < 25) { toast('Not enough balance for that.'); return; }
      g.saved = Math.min(g.target, g.saved + 25);
      state.balance -= 25;
      renderBalance(true);
      renderGoals();
      toast(`$25 moved to “${g.name}”`);
    });
  });
}
renderGoals();
$('#addSavings').addEventListener('click', () => {
  const g = GOALS.find((x) => x.saved < x.target);
  if (!g) { toast('All goals fully funded. Dream bigger!'); return; }
  if (state.balance < 25) { toast('Not enough balance for that.'); return; }
  g.saved = Math.min(g.target, g.saved + 25);
  state.balance -= 25;
  renderBalance(true);
  renderGoals();
  toast(`$25 moved to “${g.name}”`);
});

/* ================= transactions: search + filter ================= */
(function buildTxChips() {
  const wrap = $('#txChips');
  const cats = ['all', ...new Set(transactions.map((t) => t.cat))];
  cats.forEach((cat) => {
    const b = document.createElement('button');
    b.className = 'tx-chip' + (cat === 'all' ? ' active' : '');
    b.textContent = cat === 'all' ? 'All' : `${CATEGORIES[cat].ico} ${CATEGORIES[cat].label}`;
    b.dataset.cat = cat;
    b.addEventListener('click', () => {
      state.txCategory = cat;
      $$('.tx-chip', wrap).forEach((c) => c.classList.toggle('active', c === b));
      renderTx();
    });
    wrap.appendChild(b);
  });
})();

$('#txSearch').addEventListener('input', (e) => {
  state.txSearch = e.target.value.trim().toLowerCase();
  renderTx();
});

function renderTx() {
  const list = $('#txList');
  list.innerHTML = '';
  const visible = transactions.filter((t) => {
    if (state.txCategory !== 'all' && t.cat !== state.txCategory) return false;
    if (state.txSearch && !t.name.toLowerCase().includes(state.txSearch)) return false;
    return true;
  });
  visible.forEach((t, i) => {
    const c = CATEGORIES[t.cat];
    const li = document.createElement('li');
    li.className = 'tx-row';
    li.style.animationDelay = reducedMotion ? '0s' : `${Math.min(i * 40, 320)}ms`;
    const amtText = (t.amount > 0 ? '+$' : '-$') + Math.abs(t.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    li.innerHTML = `
      <span class="tx-ico" style="--tc:${c.color}">${c.ico}</span>
      <div><p class="tx-name">${t.name}</p><p class="tx-meta">${t.meta}</p></div>
      <span class="tx-cat">${c.label}</span>
      <span class="tx-amt ${t.amount > 0 ? 'pos' : 'neg'}">${amtText}</span>`;
    list.appendChild(li);
  });
  $('#txEmpty').hidden = visible.length > 0;
  $('#txCount').textContent = `${visible.length} of ${transactions.length}`;
}
renderTx();

/* ================= freeze card ================= */
$('#freezeToggle').addEventListener('change', (e) => {
  state.frozen = e.target.checked;
  $('#creditCard').classList.toggle('frozen', state.frozen);
  $('#ccFrozenTag').hidden = !state.frozen;
  $('#freezeLabel').textContent = state.frozen ? 'Card frozen' : 'Card active';
  $('#ccHint').textContent = state.frozen
    ? 'This card is frozen solid — all payments decline until you thaw it.'
    : 'Freeze instantly if the card leaves your sight.';
  toast(state.frozen ? 'Card frozen — spending locked ❄' : 'Card thawed — ready to spend');
});

/* quick actions */
$$('.qa-btn').forEach((b) => {
  b.addEventListener('click', () => {
    const qa = b.dataset.qa;
    if (qa === 'send') openSheet();
    if (qa === 'freeze') {
      const t = $('#freezeToggle');
      t.checked = !t.checked;
      t.dispatchEvent(new Event('change'));
    }
    if (qa === 'topup') {
      state.balance += 500;
      renderBalance(true);
      prependTx({ name: 'Top up — linked account', meta: 'Just now', cat: 'income', amount: 500 });
      toast('$500 added from your linked account');
    }
  });
});

function prependTx(tx) {
  transactions.unshift({ id: Date.now(), ...tx });
  renderTx();
}

/* ================= transfer sheet ================= */
const backdrop = $('#sheetBackdrop');
const transfer = { amount: 0, contact: null };

function setStep(n) {
  $$('.sheet-step').forEach((s) => { s.hidden = s.dataset.step !== String(n); });
  $$('#sheetProgress li').forEach((li) => {
    const pip = Number(li.dataset.pip);
    li.classList.toggle('active', pip === n);
    li.classList.toggle('done', pip < n);
  });
}

function openSheet() {
  transfer.amount = 0;
  transfer.contact = null;
  $('#amountInput').value = '';
  $('#toStep2').disabled = true;
  $('#toStep3').disabled = true;
  $('#amountError').hidden = true;
  $$('.amount-chips button').forEach((b) => b.classList.remove('active'));
  $$('.contact-btn').forEach((b) => b.classList.remove('selected'));
  setStep(1);
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  setTimeout(() => $('#amountInput').focus(), 60);
}
function closeSheet() {
  backdrop.hidden = true;
  document.body.style.overflow = '';
}
$('#openTransfer').addEventListener('click', openSheet);
$('#sheetClose').addEventListener('click', closeSheet);
backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeSheet(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !backdrop.hidden) closeSheet();
});

/* step 1: amount */
const amountInput = $('#amountInput');
function validateAmount() {
  const v = parseFloat(amountInput.value);
  const err = $('#amountError');
  if (Number.isNaN(v) || v <= 0) {
    err.hidden = false; err.textContent = 'Enter an amount above zero.';
    $('#toStep2').disabled = true;
    transfer.amount = 0;
    return false;
  }
  if (v > state.balance) {
    err.hidden = false; err.textContent = `That’s more than your balance (${fmt(state.balance)}).`;
    $('#toStep2').disabled = true;
    transfer.amount = 0;
    return false;
  }
  if (state.frozen) {
    err.hidden = false; err.textContent = 'Your card is frozen — thaw it first.';
    $('#toStep2').disabled = true;
    return false;
  }
  err.hidden = true;
  transfer.amount = Math.round(v * 100) / 100;
  $('#toStep2').disabled = false;
  return true;
}
amountInput.addEventListener('input', () => {
  $$('.amount-chips button').forEach((b) => b.classList.remove('active'));
  validateAmount();
});
$$('.amount-chips button').forEach((b) => {
  b.addEventListener('click', () => {
    amountInput.value = b.dataset.amt;
    $$('.amount-chips button').forEach((x) => x.classList.toggle('active', x === b));
    validateAmount();
  });
});
$('#toStep2').addEventListener('click', () => { if (validateAmount()) setStep(2); });

/* step 2: contacts */
(function buildContacts() {
  const grid = $('#contactGrid');
  CONTACTS.forEach((c) => {
    const b = document.createElement('button');
    b.className = 'contact-btn';
    b.innerHTML = `<span class="avatar" style="--av:${c.color}">${c.initials}</span>
      <span class="c-name">${c.name}</span>`;
    b.addEventListener('click', () => {
      transfer.contact = c;
      $$('.contact-btn', grid).forEach((x) => x.classList.toggle('selected', x === b));
      $('#toStep3').disabled = false;
    });
    grid.appendChild(b);
  });
})();
$('#toStep3').addEventListener('click', () => {
  if (!transfer.contact) return;
  const fee = 0;
  $('#confirmCard').innerHTML = `
    <div class="confirm-row"><span>To</span>
      <span class="confirm-recip"><span class="avatar" style="--av:${transfer.contact.color};width:30px;height:30px;font-size:.66rem;border-radius:9px">${transfer.contact.initials}</span><b style="font-family:var(--sans)">${transfer.contact.name}</b></span>
    </div>
    <div class="confirm-row"><span>Note</span><b>${transfer.contact.note}</b></div>
    <div class="confirm-row"><span>Fee</span><b>${fmt(fee)} — always</b></div>
    <div class="confirm-row"><span>Arrives</span><b>instantly</b></div>
    <div class="confirm-row big"><span>Total</span><b>${fmt(transfer.amount)}</b></div>`;
  setStep(3);
});
$$('[data-back]').forEach((b) => {
  b.addEventListener('click', () => setStep(Number(b.dataset.back)));
});

/* step 3: send — real state update */
$('#confirmSend').addEventListener('click', function () {
  if (this.classList.contains('sending')) return;
  this.classList.add('sending');
  this.textContent = 'Sending…';
  setTimeout(() => {
    this.classList.remove('sending');
    this.textContent = 'Slide to feel good — Send';
    // mutate real state
    state.balance -= transfer.amount;
    renderBalance(true);
    prependTx({
      name: `To ${transfer.contact.name}`,
      meta: 'Just now',
      cat: 'transfer',
      amount: -transfer.amount,
    });
    $('#successTitle').textContent = `${fmt(transfer.amount)} sent!`;
    $('#successCopy').textContent = `${transfer.contact.name} has it already — Aurora transfers land instantly.`;
    setStep(4);
    $$('#sheetProgress li').forEach((li) => li.classList.add('done'));
  }, 900);
});
$('#successDone').addEventListener('click', closeSheet);
