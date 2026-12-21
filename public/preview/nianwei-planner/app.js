(() => {
  'use strict';

  /* ==================== 常量与工具 ==================== */
  const STORAGE_KEY = 'nianwei-planner:v1';
  const CHUXI_TS = new Date(2027, 1, 5, 0, 0, 0).getTime(); // 2027-02-05 除夕
  const VIEWS = { overview: '总览', checklist: '筹备清单', budget: '年货预算', ledger: '红包账本' };
  const STAGES = [
    { id: 'xiaonian', name: '腊月廿三 · 小年', sub: '1 月 30 日 · 祭灶扫尘，辞旧迎新' },
    { id: 'buzhi', name: '腊月廿四 – 廿八', sub: '1 月 31 日 – 2 月 4 日 · 采买备年' },
    { id: 'chuxi-eve', name: '腊月廿八 · 除夕前', sub: '2 月 4 日 · 收尾布置' },
    { id: 'chuxi', name: '除夕 · 腊月廿九', sub: '2 月 5 日 · 团圆守岁' },
    { id: 'zhengyue', name: '正月里', sub: '2 月 6 日 – 20 日 · 拜年闹元宵' },
  ];
  const STAGE_MAP = Object.fromEntries(STAGES.map((s) => [s.id, s]));
  const CHECK_SVG = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 8.5l3 3 7-7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  function fmtMoney(v) {
    const n = num(v);
    const isInt = Math.abs(n - Math.round(n)) < 0.005;
    return n.toLocaleString('zh-CN', isInt ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  const yuan = (v) => '¥' + fmtMoney(v);
  const signedYuan = (v) => {
    const rounded = Math.round(v);
    return (rounded < 0 ? '-' : '+') + '¥' + Math.abs(rounded).toLocaleString('zh-CN');
  };
  function fmtDate(iso) {
    if (!iso) return '';
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
    if (!m) return iso;
    return `${Number(m[2])} 月 ${Number(m[3])} 日`;
  }
  function todayISO() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==================== 默认数据 ==================== */
  function createDefaultState() {
    return {
      view: 'overview',
      ui: { expenseFilter: 'all', ledgerType: 'in' },
      tasks: [
        { id: 't1', title: '祭灶扫尘，把屋子里外彻底清一遍', stage: 'xiaonian', due: '2027-01-30', done: false, custom: false },
        { id: 't2', title: '整理旧物，列出要送人的年礼', stage: 'xiaonian', due: '2027-01-30', done: true, custom: false },
        { id: 't3', title: '采买年货干货：坚果、糖果、腊味', stage: 'buzhi', due: '2027-01-31', done: false, custom: false },
        { id: 't4', title: '给爸妈和孩子添新衣', stage: 'buzhi', due: '2027-02-01', done: true, custom: false },
        { id: 't5', title: '网购春联福字，确认发货时间', stage: 'buzhi', due: '2027-02-02', done: true, custom: false },
        { id: 't6', title: '预订年夜饭，或列好除夕菜单', stage: 'buzhi', due: '2027-02-02', done: false, custom: false },
        { id: 't7', title: '理发、洗车，清清爽爽过年', stage: 'buzhi', due: '2027-02-03', done: false, custom: false },
        { id: 't8', title: '寄出给外地亲友的年礼', stage: 'buzhi', due: '2027-02-04', done: false, custom: false },
        { id: 't9', title: '贴春联、贴福字、挂灯笼', stage: 'chuxi-eve', due: '2027-02-04', done: false, custom: false },
        { id: 't10', title: '取新钞，装好压岁钱红包', stage: 'chuxi-eve', due: '2027-02-04', done: false, custom: false },
        { id: 't11', title: '备好饺子馅与年夜饭食材', stage: 'chuxi-eve', due: '2027-02-04', done: false, custom: false },
        { id: 't12', title: '包饺子、准备年夜饭', stage: 'chuxi', due: '2027-02-05', done: false, custom: false },
        { id: 't13', title: '给长辈拜年，发压岁钱', stage: 'chuxi', due: '2027-02-05', done: false, custom: false },
        { id: 't14', title: '全家一起看春晚守岁', stage: 'chuxi', due: '2027-02-05', done: false, custom: false },
        { id: 't15', title: '规划初一到初三的拜年路线', stage: 'zhengyue', due: '2027-02-06', done: true, custom: false },
        { id: 't16', title: '走亲访友，带上年礼', stage: 'zhengyue', due: '2027-02-07', done: false, custom: false },
        { id: 't17', title: '拍一张全家福', stage: 'zhengyue', due: '2027-02-06', done: false, custom: false },
        { id: 't18', title: '元宵节看灯会、吃汤圆', stage: 'zhengyue', due: '2027-02-20', done: false, custom: false },
      ],
      budget: {
        total: 5000,
        categories: [
          { id: 'food', name: '年货食品', color: '#c4261e', budget: 900 },
          { id: 'gift', name: '烟酒茶礼', color: '#d9a441', budget: 1000 },
          { id: 'clothes', name: '衣饰新装', color: '#7c5a8a', budget: 1000 },
          { id: 'decor', name: '装饰布置', color: '#4f8a76', budget: 500 },
          { id: 'social', name: '走亲礼品', color: '#4d6fa8', budget: 800 },
          { id: 'fun', name: '交通娱乐', color: '#c06a78', budget: 800 },
        ],
      },
      expenses: [
        { id: 'e1', cat: 'food', name: '坚果糖果礼盒', amount: 268, date: '2026-12-18' },
        { id: 'e2', cat: 'gift', name: '两瓶白酒（送岳父）', amount: 528, date: '2026-12-19' },
        { id: 'e3', cat: 'clothes', name: '孩子的羽绒服', amount: 429, date: '2026-12-19' },
        { id: 'e4', cat: 'decor', name: '春联福字灯笼套装', amount: 89, date: '2026-12-20' },
        { id: 'e5', cat: 'social', name: '外婆的羊毛围巾', amount: 168, date: '2026-12-20' },
        { id: 'e6', cat: 'fun', name: '春节电影票预售', amount: 98, date: '2026-12-20' },
        { id: 'e7', cat: 'food', name: '腊味干货礼包', amount: 186, date: '2026-12-20' },
        { id: 'e8', cat: 'gift', name: '龙井茶叶礼盒', amount: 238, date: '2026-12-20' },
        { id: 'e9', cat: 'clothes', name: '爸妈的保暖内衣', amount: 199, date: '2026-12-20' },
        { id: 'e10', cat: 'decor', name: '年宵花 · 银柳', amount: 68, date: '2026-12-20' },
        { id: 'e11', cat: 'social', name: '侄子的乐高', amount: 129, date: '2026-12-21' },
        { id: 'e12', cat: 'fun', name: '加油卡充值', amount: 200, date: '2026-12-21' },
        { id: 'e13', cat: 'food', name: '车厘子与砂糖橘', amount: 158, date: '2026-12-21' },
      ],
      ledger: [
        { id: 'l1', type: 'in', name: '奶奶', amount: 800, note: '压岁钱', date: '2026-12-20' },
        { id: 'l2', type: 'out', name: '表妹', amount: 200, note: '新年礼物', date: '2026-12-20' },
        { id: 'l3', type: 'in', name: '外婆', amount: 200, note: '压岁钱', date: '2026-12-20' },
        { id: 'l4', type: 'out', name: '爸妈', amount: 1000, note: '孝敬长辈', date: '2026-12-19' },
        { id: 'l5', type: 'out', name: '侄子', amount: 200, note: '压岁钱', date: '2026-12-19' },
        { id: 'l6', type: 'in', name: '舅舅', amount: 500, note: '新年红包', date: '2026-12-18' },
      ],
    };
  }

  function normalize(raw) {
    const def = createDefaultState();
    if (!raw || typeof raw !== 'object') return def;
    const s = { ...def, ...raw };
    if (!VIEWS[s.view]) s.view = 'overview';
    s.ui = { ...def.ui, ...(raw.ui && typeof raw.ui === 'object' ? raw.ui : {}) };
    const catIds = def.budget.categories.map((c) => c.id);
    if (!['all', ...catIds].includes(s.ui.expenseFilter)) s.ui.expenseFilter = 'all';
    if (!['in', 'out'].includes(s.ui.ledgerType)) s.ui.ledgerType = 'in';

    s.tasks = Array.isArray(raw.tasks)
      ? raw.tasks
          .filter((t) => t && typeof t.title === 'string' && STAGE_MAP[t.stage])
          .map((t, i) => ({
            id: String(t.id ?? `t-${i}`),
            title: t.title,
            stage: t.stage,
            due: typeof t.due === 'string' ? t.due : '',
            done: !!t.done,
            custom: !!t.custom,
          }))
      : def.tasks;

    const rb = raw.budget && typeof raw.budget === 'object' ? raw.budget : {};
    const rawCats = Array.isArray(rb.categories) ? rb.categories : [];
    s.budget = {
      total: Number.isFinite(Number(rb.total)) && Number(rb.total) >= 0 ? num(Number(rb.total)) : def.budget.total,
      categories: def.budget.categories.map((dc) => {
        const found = rawCats.find((c) => c && c.id === dc.id);
        return {
          ...dc,
          budget: found && Number.isFinite(Number(found.budget)) && Number(found.budget) >= 0 ? num(Number(found.budget)) : dc.budget,
        };
      }),
    };
    const validCats = new Set(s.budget.categories.map((c) => c.id));
    s.expenses = Array.isArray(raw.expenses)
      ? raw.expenses
          .filter((e) => e && validCats.has(e.cat) && typeof e.name === 'string' && Number.isFinite(Number(e.amount)))
          .map((e, i) => ({
            id: String(e.id ?? `e-${i}`),
            cat: e.cat,
            name: e.name,
            amount: num(Math.max(0, Number(e.amount))),
            date: typeof e.date === 'string' ? e.date : '',
          }))
      : def.expenses;
    s.ledger = Array.isArray(raw.ledger)
      ? raw.ledger
          .filter((r) => r && ['in', 'out'].includes(r.type) && typeof r.name === 'string' && Number.isFinite(Number(r.amount)))
          .map((r, i) => ({
            id: String(r.id ?? `l-${i}`),
            type: r.type,
            name: r.name,
            amount: num(Math.max(0, Number(r.amount))),
            note: typeof r.note === 'string' ? r.note : '',
            date: typeof r.date === 'string' ? r.date : '',
          }))
      : def.ledger;
    return s;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return normalize(JSON.parse(raw));
    } catch {
      return createDefaultState();
    }
  }
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* 隐私模式或存储受限时静默降级 */
    }
  }

  let state = loadState();
  let hoverCat = null;
  let pinnedCat = null;
  let donutPayload = { items: [], spentTotal: 0, totalBudget: 0 };

  /* ==================== 计算 ==================== */
  function calcTime() {
    let diff = CHUXI_TS - Date.now();
    const passed = diff <= 0;
    if (diff < 0) diff = 0;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor(diff / 3600000) % 24;
    const mins = Math.floor(diff / 60000) % 60;
    return { passed, days, hours, mins };
  }

  function calc() {
    const spentByCat = {};
    state.budget.categories.forEach((c) => (spentByCat[c.id] = 0));
    let spent = 0;
    state.expenses.forEach((e) => {
      if (spentByCat[e.cat] !== undefined) {
        spentByCat[e.cat] += e.amount;
        spent += e.amount;
      }
    });
    spent = num(spent);
    const total = state.budget.total;
    const remaining = num(total - spent);
    const budgetPct = total > 0 ? (spent / total) * 100 : spent > 0 ? 100 : 0;

    const taskTotal = state.tasks.length;
    const done = state.tasks.filter((t) => t.done).length;
    const taskPct = taskTotal ? (done / taskTotal) * 100 : 0;

    let income = 0;
    let outgo = 0;
    let inCount = 0;
    let outCount = 0;
    state.ledger.forEach((r) => {
      if (r.type === 'in') {
        income += r.amount;
        inCount++;
      } else {
        outgo += r.amount;
        outCount++;
      }
    });
    income = num(income);
    outgo = num(outgo);

    return {
      spentByCat,
      spent,
      total,
      remaining,
      budgetPct,
      taskTotal,
      done,
      taskLeft: taskTotal - done,
      taskPct,
      income,
      outgo,
      net: num(income - outgo),
      inCount,
      outCount,
      ...calcTime(),
    };
  }

  /* ==================== 数字滚动与环形进度 ==================== */
  const animFrames = new WeakMap();
  function setAnimatedNumber(el, target, formatter) {
    if (!el) return;
    const prev = Number(el.dataset.val ?? 0);
    el.dataset.val = String(target);
    const running = animFrames.get(el);
    if (running) cancelAnimationFrame(running);
    const fmt = (v) => (formatter ? formatter(v) : String(Math.round(v)));
    if (reducedMotion() || !Number.isFinite(prev) || Math.abs(target - prev) < 0.005) {
      el.textContent = fmt(target);
      return;
    }
    const start = performance.now();
    const dur = 680;
    const step = (t) => {
      const p = Math.min(1, (t - start) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(prev + (target - prev) * e);
      if (p < 1) animFrames.set(el, requestAnimationFrame(step));
      else el.textContent = fmt(target);
    };
    animFrames.set(el, requestAnimationFrame(step));
  }
  function moneyAnimator(target) {
    const showCents = Math.abs(num(target) - Math.round(target)) >= 0.005;
    return (v) => fmtMoney(showCents ? v : Math.round(v));
  }

  const RING_C = 2 * Math.PI * 26;
  function setRing(ring, pct) {
    if (!ring) return;
    const clamped = Math.max(0, Math.min(100, pct));
    ring.style.strokeDasharray = String(RING_C);
    ring.style.strokeDashoffset = String(RING_C * (1 - clamped / 100));
  }

  /* ==================== 顶部日期 / 倒计时 ==================== */
  function renderToday() {
    const d = new Date();
    const wd = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][d.getDay()];
    const el = $('#todayText');
    if (el) el.textContent = `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 · ${wd}`;
  }

  let lastTickDay = -1;
  function tickCountdown() {
    const t = calcTime();
    const pad = (n) => String(n).padStart(2, '0');
    const sd = $('#sideDays');
    const sh = $('#sideHours');
    const sm = $('#sideMins');
    if (sd) sd.textContent = String(t.days);
    if (sh) sh.textContent = pad(t.hours);
    if (sm) sm.textContent = pad(t.mins);

    const kd = $('#kpiDays');
    if (kd) {
      kd.dataset.val = String(t.days);
      kd.textContent = String(t.days);
    }
    const sub = $('#kpiCountdownSub');
    if (sub) sub.textContent = t.passed ? '新春已至 · 万事顺意' : `还有 ${t.days} 天 ${pad(t.hours)} 时 ${pad(t.mins)} 分`;
    const hero = $('#heroSub');
    if (hero) {
      hero.innerHTML = t.passed
        ? '新春已至，愿你把日子过成一桩桩喜事。'
        : `距离除夕还有 <b>${t.days}</b> 天，年货、清单和红包都替你记在这本簿子里。`;
    }
    // 跨天时刷新顶栏日期与“接下来要做”的排序
    const todayIdx = new Date().getDate();
    if (lastTickDay !== -1 && lastTickDay !== todayIdx) {
      lastTickDay = todayIdx;
      renderToday();
      renderOverview();
    }
    lastTickDay = todayIdx;
  }

  /* ==================== 空态 ==================== */
  function emptyState(title, sub) {
    return `<div class="empty-state"><b>${esc(title)}</b><span>${esc(sub)}</span></div>`;
  }

  /* ==================== 视图切换 ==================== */
  function setView(view, opts = {}) {
    if (!VIEWS[view]) view = 'overview';
    state.view = view;
    $$('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${view}`));
    $$('.nav-item').forEach((b) => {
      const on = b.dataset.view === view;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    });
    const title = $('#pageTitle');
    if (title) title.textContent = VIEWS[view];
    const crumb = $('#crumbView');
    if (crumb) crumb.textContent = VIEWS[view];
    if (!opts.initial) {
      try {
        window.scrollTo(0, 0);
      } catch {
        /* noop */
      }
    }
    save();
  }

  /* ==================== 环形图 ==================== */
  function donutPayloadNow() {
    const c = calc();
    donutPayload = {
      spentTotal: c.spent,
      totalBudget: c.total,
      items: state.budget.categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        color: cat.color,
        value: num(c.spentByCat[cat.id] || 0),
        budget: cat.budget,
      })),
    };
    return donutPayload;
  }

  function renderDonut(container) {
    if (!container) return;
    const payload = donutPayloadNow();
    const spentTotal = payload.spentTotal;
    const R = 84;
    const C = 2 * Math.PI * R;
    const items = payload.items;
    let cum = 0;
    let segments = '';
    if (spentTotal > 0) {
      items.forEach((it) => {
        if (it.value <= 0) return;
        const len = (it.value / spentTotal) * C;
        const dash = len > 8 ? len - 3 : Math.max(len, 1.2);
        const share = (it.value / spentTotal) * 100;
        const shareText = share >= 10 ? Math.round(share) : share.toFixed(1);
        segments += `<circle class="donut-seg" data-cat="${esc(it.id)}" cx="120" cy="120" r="${R}" fill="none" stroke="${it.color}" stroke-width="28" stroke-dasharray="${dash.toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${(-cum).toFixed(2)}" tabindex="0" role="button" aria-label="${esc(it.name)}：支出 ${yuan(it.value)}，占 ${shareText}%"/>`;
        cum += len;
      });
    } else {
      segments = `<circle cx="120" cy="120" r="${R}" fill="none" stroke="#efe2cc" stroke-width="28"/>`;
    }
    const legend = items
      .map((it) => {
        const share = spentTotal > 0 ? (it.value / spentTotal) * 100 : 0;
        const shareText = share >= 10 ? Math.round(share) : share.toFixed(1);
        return `<button type="button" class="legend-item" data-cat="${esc(it.id)}"><i style="background:${it.color}"></i><span class="lg-name">${esc(it.name)}</span><span class="lg-val">${yuan(it.value)} · ${shareText}%</span></button>`;
      })
      .join('');
    container.innerHTML = `
      <div class="donut-wrap">
        <svg class="donut-svg" viewBox="0 0 240 240" role="img" aria-label="年货支出分类环形图">
          <g transform="rotate(-90 120 120)">${segments}</g>
        </svg>
        <div class="donut-center">
          <span class="dc-label">已花 / 预算</span>
          <b class="dc-value">¥0</b>
          <small class="dc-sub">—</small>
        </div>
      </div>
      <div class="donut-legend">${legend}</div>`;

    // 逐元素绑定悬停 / 聚焦 / 点击固定
    $$('[data-cat]', container).forEach((el) => {
      const catId = el.dataset.cat;
      const enter = () => {
        hoverCat = catId;
        applyDonutHighlight();
      };
      const leave = () => {
        if (hoverCat === catId) hoverCat = null;
        applyDonutHighlight();
      };
      const togglePin = () => {
        pinnedCat = pinnedCat === catId ? null : catId;
        applyDonutHighlight();
      };
      el.addEventListener('mouseenter', enter);
      el.addEventListener('mouseleave', leave);
      el.addEventListener('focus', enter);
      el.addEventListener('blur', leave);
      el.addEventListener('click', togglePin);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          togglePin();
        }
      });
    });
    applyDonutHighlight();
  }

  function applyDonutHighlight() {
    const eff = hoverCat || pinnedCat;
    const payload = donutPayload;
    $$('[data-donut]').forEach((root) => {
      const svg = $('.donut-svg', root);
      if (!svg) return;
      const segs = $$('.donut-seg', svg);
      const legends = $$('.legend-item', root);
      svg.classList.toggle('has-active', !!eff);
      segs.forEach((s) => s.classList.toggle('active', s.dataset.cat === eff));
      legends.forEach((l) => l.classList.toggle('active', l.dataset.cat === eff));
      const label = $('.dc-label', root);
      const value = $('.dc-value', root);
      const sub = $('.dc-sub', root);
      if (!label || !value || !sub) return;
      if (!eff || !payload.spentTotal) {
        if (payload.spentTotal > 0) {
          label.textContent = '已花 / 预算';
          value.textContent = yuan(payload.spentTotal);
          const pct = payload.totalBudget > 0 ? Math.round((payload.spentTotal / payload.totalBudget) * 100) : 0;
          sub.textContent = `占预算 ${pct}%`;
        } else {
          label.textContent = '尚未支出';
          value.textContent = '¥0';
          sub.textContent = '记一笔支出试试';
        }
        return;
      }
      const it = payload.items.find((i) => i.id === eff);
      if (!it) return;
      const share = payload.spentTotal > 0 ? (it.value / payload.spentTotal) * 100 : 0;
      const shareText = share >= 10 ? Math.round(share) : share.toFixed(1);
      const usePct = it.budget > 0 ? Math.round((it.value / it.budget) * 100) : it.value > 0 ? 100 : 0;
      label.textContent = it.name + ' / 预算 ' + yuan(it.budget);
      value.textContent = yuan(it.value);
      sub.textContent = `占支出 ${shareText}% · 预算已用 ${usePct}%`;
    });
  }

  /* ==================== 红包收支图表 ==================== */
  function renderLedgerChart() {
    const c = calc();
    $$('[data-legend="ledger"]').forEach((el) => {
      el.innerHTML = `<span><i class="dot dot-in"></i>收到 ${yuan(c.income)}</span><span><i class="dot dot-out"></i>送出 ${yuan(c.outgo)}</span>`;
    });
    const targets = $$('[data-ledger-chart]');
    if (!targets.length) return;
    if (!state.ledger.length) {
      targets.forEach((t) => (t.innerHTML = emptyState('还没有红包记录', '记一笔后，这里会出现往来对象图表。')));
      return;
    }

    const map = new Map();
    state.ledger.forEach((r) => {
      const g = map.get(r.name) || { name: r.name, in: 0, out: 0 };
      g[r.type] += r.amount;
      map.set(r.name, g);
    });
    const groups = Array.from(map.values())
      .sort((a, b) => b.in + b.out - (a.in + a.out) || a.name.localeCompare(b.name, 'zh-CN'))
      .slice(0, 5);
    const rawMax = Math.max(1, ...groups.flatMap((g) => [g.in, g.out]));
    const rawStep = rawMax / 4;
    const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((v) => v >= rawStep) || 10 * mag;
    const top = step * 4;

    const W = 440;
    const H = 236;
    const L = 56;
    const R = 54;
    const T = 12;
    const B = 26;
    const pw = W - L - R;
    const ph = H - T - B;
    const rowH = ph / groups.length;
    const xOf = (v) => L + pw * (v / top);
    const tickText = (v) => '¥' + Number(v.toFixed(1)).toLocaleString('zh-CN');

    let svg = `<svg class="bars-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="红包往来对象横向条形图">`;
    for (let i = 0; i <= 4; i++) {
      const v = step * i;
      const x = xOf(v);
      svg += `<line x1="${x.toFixed(1)}" y1="${T}" x2="${x.toFixed(1)}" y2="${T + ph}" stroke="${i === 0 ? '#dcc9ab' : '#efe3d0'}" stroke-width="1"${i ? ' stroke-dasharray="3 4"' : ''}/>`;
      svg += `<text x="${x.toFixed(1)}" y="${T + ph + 16}" text-anchor="${i === 0 ? 'start' : i === 4 ? 'end' : 'middle'}" class="axis-label">${tickText(v)}</text>`;
    }
    groups.forEach((g, i) => {
      const rowTop = T + rowH * i;
      const cy = rowTop + rowH / 2;
      const label = g.name.length > 4 ? g.name.slice(0, 4) + '…' : g.name;
      svg += `<text x="${L - 8}" y="${(cy + 3.5).toFixed(1)}" text-anchor="end" class="axis-name">${esc(label)}</text>`;

      const drawBar = (val, type, y, delay) => {
        if (val <= 0) return '';
        const w = Math.max(3, xOf(val) - L);
        const fill = type === 'in' ? '#4f8a5b' : '#c4261e';
        const txt = type === 'in' ? '#3c7249' : '#a3221b';
        const valText = '¥' + val.toLocaleString('zh-CN', { maximumFractionDigits: 2 });
        return `<rect class="bar-rect" x="${L}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="8" rx="3" fill="${fill}" style="animation-delay:${delay}ms"/>` +
          `<text x="${(L + w + 5).toFixed(1)}" y="${(y + 7).toFixed(1)}" class="bar-value" fill="${txt}">${valText}</text>`;
      };
      if (g.in > 0 && g.out > 0) {
        svg += drawBar(g.in, 'in', cy - 10, i * 55);
        svg += drawBar(g.out, 'out', cy + 2, i * 55 + 80);
      } else if (g.in > 0) {
        svg += drawBar(g.in, 'in', cy - 4, i * 55);
      } else {
        svg += drawBar(g.out, 'out', cy - 4, i * 55);
      }
    });
    svg += '</svg>';
    targets.forEach((t) => (t.innerHTML = svg));
  }

  /* ==================== 总览 ==================== */
  function renderOverview() {
    const c = calc();

    setAnimatedNumber($('#kpiSpent'), c.spent, moneyAnimator(c.spent));
    $('#kpiBudgetPct').textContent = `${Math.round(c.budgetPct)}%`;
    $('#kpiBudgetTotal').textContent = yuan(c.total);
    const kpiBar = $('#kpiBudgetBar');
    if (kpiBar) {
      kpiBar.style.width = `${Math.min(100, c.budgetPct)}%`;
      kpiBar.parentElement.classList.toggle('over', c.spent > c.total);
    }

    setAnimatedNumber($('#kpiTaskDone'), c.done, (v) => String(Math.round(v)));
    $('#kpiTaskTotal').textContent = `/ ${c.taskTotal} 项`;
    $('#kpiTaskPct').textContent = `${Math.round(c.taskPct)}%`;
    $('#kpiTaskLeft').textContent = c.taskLeft > 0 ? `${c.taskLeft} 项` : '全部搞定';
    setRing($('#kpiTaskRing'), c.taskPct);
    $('#kpiRingLabel').textContent = `${Math.round(c.taskPct)}%`;

    const kpiNet = $('#kpiNet');
    setAnimatedNumber(kpiNet, c.net, (v) => signedYuan(v));
    kpiNet.classList.toggle('pos', c.net >= 0);
    kpiNet.classList.toggle('neg', c.net < 0);
    $('#kpiLedgerCount').textContent = `收到 ${c.inCount} 笔 · 送出 ${c.outCount} 笔`;
    $('#kpiIn').textContent = yuan(c.income);
    $('#kpiOut').textContent = yuan(c.outgo);

    // 接下来要做
    const next = state.tasks
      .filter((t) => !t.done)
      .sort((a, b) => (a.due || '9999-12-31').localeCompare(b.due || '9999-12-31'))
      .slice(0, 3);
    $('#nextTasks').innerHTML = next.length
      ? next
          .map(
            (t) => `<li class="mini-task">
        <button type="button" class="task-check" role="checkbox" aria-checked="false" aria-label="完成：${esc(t.title)}" data-toggle-task="${esc(t.id)}">${CHECK_SVG}</button>
        <div class="mini-body"><p class="mini-title">${esc(t.title)}</p><p class="mini-meta">${esc(STAGE_MAP[t.stage].name)}</p></div>
        <span class="due-chip">${t.due ? fmtDate(t.due) : '待定'}</span>
      </li>`
          )
          .join('')
      : emptyState('清单全部完成', '年事都安顿好了，安心等过年吧。');

    // 最近红包往来
    const recent = state.ledger.slice(0, 4);
    $('#recentLedger').innerHTML = recent.length
      ? recent
          .map(
            (r) => `<li class="mini-ledger">
        <span class="type-pill ${r.type}">${r.type === 'in' ? '收到' : '送出'}</span>
        <div class="mini-body"><p class="mini-title">${esc(r.name)}</p><p class="mini-meta">${esc(r.note || '红包往来')}${r.date ? ` · ${fmtDate(r.date)}` : ''}</p></div>
        <strong class="ledger-amt ${r.type}">${r.type === 'in' ? '+' : '-'}${yuan(r.amount)}</strong>
      </li>`
          )
          .join('')
      : emptyState('还没有红包往来', '记下第一笔，把人情往来理清楚。');

    const chip = $('#donutChip');
    if (chip) chip.textContent = `已花 ${yuan(c.spent)} / 预算 ${yuan(c.total)}`;

    renderDonut($('[data-donut="overview"]'));
    renderLedgerChart();
  }

  /* ==================== 筹备清单 ==================== */
  function renderChecklist() {
    const c = calc();
    $('#checkSummaryText').textContent = `${c.done} / ${c.taskTotal} 项`;
    const bar = $('#checkSummaryBar');
    if (bar) bar.style.width = `${c.taskPct}%`;

    $('#checklistGroups').innerHTML = STAGES.map((st) => {
      const tasks = state.tasks.filter((t) => t.stage === st.id);
      const done = tasks.filter((t) => t.done).length;
      const pct = tasks.length ? (done / tasks.length) * 100 : 0;
      const list = tasks.length
        ? `<ul class="task-list">${tasks
            .map(
              (t) => `<li class="task-row ${t.done ? 'done' : ''}">
          <button type="button" class="task-check ${t.done ? 'checked' : ''}" role="checkbox" aria-checked="${t.done}" aria-label="${t.done ? '取消完成' : '完成'}：${esc(t.title)}" data-toggle-task="${esc(t.id)}">${CHECK_SVG}</button>
          <div class="task-body">
            <p class="task-title">${esc(t.title)}</p>
            <div class="task-meta">
              ${t.due ? `<span class="due-chip">${fmtDate(t.due)}</span>` : '<span class="due-chip">不设日期</span>'}
              ${t.custom ? '<span class="tag-custom">自定义</span>' : ''}
              ${t.done ? '<span class="tag-done">已完成</span>' : ''}
            </div>
          </div>
          ${t.custom ? `<button type="button" class="del-btn" data-del-task="${esc(t.id)}" aria-label="删除任务：${esc(t.title)}">×</button>` : ''}
        </li>`
            )
            .join('')}</ul>`
        : '<p class="stage-empty">这个阶段还没有安排，可以在上方添加一件年事。</p>';
      return `<section class="stage-card card">
      <header class="stage-head">
        <div class="stage-title"><h3>${esc(st.name)}</h3><p>${esc(st.sub)}</p></div>
        <div class="stage-progress"><div class="bar"><i style="width:${pct}%"></i></div><span>${done} / ${tasks.length}</span></div>
      </header>
      ${list}
    </section>`;
    }).join('');
  }

  /* ==================== 年货预算 ==================== */
  function renderBudget() {
    const c = calc();
    const totalInput = $('#budgetTotalInput');
    if (totalInput && document.activeElement !== totalInput) totalInput.value = String(state.budget.total);

    const catBudgetSum = num(state.budget.categories.reduce((s, x) => s + x.budget, 0));
    const diff = num(catBudgetSum - state.budget.total);
    $('#budgetTotalSub').textContent =
      Math.abs(diff) < 0.01 ? `6 个分类预算合计 ${yuan(catBudgetSum)}` : `分类预算合计 ${yuan(catBudgetSum)} · 与总预算相差 ${yuan(Math.abs(diff))}`;

    setAnimatedNumber($('#bSpent'), c.spent, moneyAnimator(c.spent));
    $('#bSpentSub').textContent = `共 ${state.expenses.length} 笔 · 占预算 ${Math.round(c.budgetPct)}%`;
    const spentBar = $('#bSpentBar');
    if (spentBar) {
      spentBar.style.width = `${Math.min(100, c.budgetPct)}%`;
      spentBar.parentElement.classList.toggle('over', c.spent > c.total);
    }

    const overAmt = c.remaining < 0 ? -c.remaining : 0;
    const remainCard = $('#bRemainCard');
    remainCard.classList.toggle('over', overAmt > 0);
    $('#bRemainLabel').textContent = overAmt > 0 ? '超出预算' : '剩余预算';
    const remainEl = $('#bRemain');
    setAnimatedNumber(remainEl, Math.abs(c.remaining), moneyAnimator(c.remaining));
    remainEl.classList.toggle('neg', overAmt > 0);
    $('#bRemainSub').textContent =
      overAmt > 0 ? `已超出总预算 ${yuan(overAmt)}，后面收着点花` : c.remaining === 0 && c.total > 0 ? '预算刚好用完，一分不差' : '预算充足，年货可以慢慢挑';

    const overCats = state.budget.categories.filter((cat) => (c.spentByCat[cat.id] || 0) > cat.budget);
    const alertEl = $('#budgetAlert');
    if (c.spent > c.total || overCats.length) {
      const parts = [];
      if (c.spent > c.total) parts.push(`总支出已超出总预算 ${yuan(c.spent - c.total)}`);
      if (overCats.length) parts.push(`${overCats.map((x) => x.name).join('、')} 已超支`);
      alertEl.textContent = '⚠ ' + parts.join('；');
      alertEl.hidden = false;
    } else {
      alertEl.hidden = true;
    }

    $('#catGrid').innerHTML = state.budget.categories
      .map((cat) => {
        const spent = num(c.spentByCat[cat.id] || 0);
        const rem = num(cat.budget - spent);
        const usePct = cat.budget > 0 ? (spent / cat.budget) * 100 : spent > 0 ? 100 : 0;
        const cls = spent > cat.budget ? 'over' : usePct > 80 ? 'warn' : '';
        const count = state.expenses.filter((e) => e.cat === cat.id).length;
        return `<article class="cat-card ${cls}">
        <div class="cat-top">
          <span class="cat-name"><i style="background:${cat.color}"></i>${esc(cat.name)}</span>
          <label class="cat-budget-wrap">预算 ¥<input class="cat-budget-input" type="number" min="0" step="50" inputmode="decimal" value="${cat.budget}" data-cat-budget="${cat.id}" aria-label="${esc(cat.name)}预算"></label>
        </div>
        <div class="cat-figures"><strong>${yuan(spent)}</strong><span>${rem >= 0 ? `余 ${yuan(rem)}` : `超支 ${yuan(-rem)}`}</span></div>
        <div class="bar ${cls}"><i style="width:${Math.min(100, usePct)}%"></i></div>
        <div class="cat-foot"><span>${count} 笔支出</span><span>预算已用 ${Math.round(usePct)}%</span></div>
      </article>`;
      })
      .join('');

    // 支出流水
    const filter = state.ui.expenseFilter;
    const list = filter === 'all' ? state.expenses : state.expenses.filter((e) => e.cat === filter);
    $('#expenseFilters').innerHTML = [{ id: 'all', name: '全部' }, ...state.budget.categories]
      .map((cat) => `<button type="button" class="pill ${filter === cat.id ? 'active' : ''}" data-expense-filter="${cat.id}" aria-pressed="${filter === cat.id}">${esc(cat.name)}</button>`)
      .join('');
    $('#expenseCountChip').textContent = filter === 'all' ? `共 ${state.expenses.length} 笔` : `筛选 ${list.length} / ${state.expenses.length} 笔`;
    $('#expenseList').innerHTML = list.length
      ? list
          .map((e) => {
            const cat = state.budget.categories.find((x) => x.id === e.cat);
            return `<li class="expense-row">
          <span class="exp-cat"><i style="background:${cat.color}"></i>${esc(cat.name)}</span>
          <span class="exp-name">${esc(e.name)}</span>
          <span class="exp-date">${fmtDate(e.date)}</span>
          <span class="exp-amt">${yuan(e.amount)}</span>
          <button type="button" class="del-btn" data-del-expense="${esc(e.id)}" aria-label="删除支出：${esc(e.name)}">×</button>
        </li>`;
          })
          .join('')
      : emptyState(
          filter === 'all' ? '还没有支出记录' : '这个分类还没有支出',
          filter === 'all' ? '在「记一笔支出」里记下第一笔吧。' : '换个分类看看，或者在上方记一笔。'
        );

    const chip2 = $('#donutChip2');
    if (chip2) chip2.textContent = `已花 ${yuan(c.spent)} / 预算 ${yuan(c.total)}`;
    renderDonut($('[data-donut="budget"]'));
  }

  /* ==================== 红包账本 ==================== */
  function renderLedger() {
    const c = calc();
    setAnimatedNumber($('#lIn'), c.income, moneyAnimator(c.income));
    $('#lInSub').textContent = `共 ${c.inCount} 笔 · 收下的是心意`;
    setAnimatedNumber($('#lOut'), c.outgo, moneyAnimator(c.outgo));
    $('#lOutSub').textContent = `共 ${c.outCount} 笔 · 送出去的是祝福`;
    const lNet = $('#lNet');
    setAnimatedNumber(lNet, c.net, (v) => signedYuan(v));
    lNet.classList.toggle('pos', c.net >= 0);
    lNet.classList.toggle('neg', c.net < 0);
    $('#lNetCard').classList.toggle('neg-card', c.net < 0);
    $('#lNetSub').textContent =
      c.net > 0
        ? `今年净收入 ${yuan(c.net)}，礼尚往来有结余`
        : c.net < 0
          ? `今年净支出 ${yuan(-c.net)}，人情往来记在心上`
          : '收支持平，礼尚往来刚刚好';

    $('#ledgerCountChip').textContent = `共 ${state.ledger.length} 笔`;
    $('#ledgerList').innerHTML = state.ledger.length
      ? state.ledger
          .map(
            (r) => `<li class="ledger-row">
        <span class="type-pill ${r.type}">${r.type === 'in' ? '收到' : '送出'}</span>
        <div class="ledger-info">
          <p class="ledger-name">${esc(r.name)}</p>
          <p class="ledger-meta">${esc(r.note || '红包往来')}${r.date ? ` · ${fmtDate(r.date)}` : ''}</p>
        </div>
        <strong class="ledger-amt ${r.type}">${r.type === 'in' ? '+' : '-'}${yuan(r.amount)}</strong>
        <button type="button" class="del-btn" data-del-ledger="${esc(r.id)}" aria-label="删除记录：${esc(r.name)}">×</button>
      </li>`
          )
          .join('')
      : emptyState('账本还是空的', '在右侧记下第一笔红包往来吧。');

    $$('#ledgerTypeToggle [data-ledger-type]').forEach((b) => {
      const on = b.dataset.ledgerType === state.ui.ledgerType;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });

    renderLedgerChart();
  }

  /* ==================== 统一渲染 ==================== */
  function renderAll() {
    renderOverview();
    renderChecklist();
    renderBudget();
    renderLedger();
  }

  /* ==================== 表单与提示 ==================== */
  let toastTimer = 0;
  function showToast(msg) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2100);
  }

  function showFormError(errId, msg, field) {
    const el = $('#' + errId);
    if (el) {
      el.textContent = msg;
      el.hidden = false;
    }
    if (field) {
      field.classList.remove('invalid');
      void field.offsetWidth;
      field.classList.add('invalid');
      try {
        field.focus();
      } catch {
        /* noop */
      }
    }
  }
  function hideFormError(errId) {
    const el = $('#' + errId);
    if (el) {
      el.hidden = true;
      el.textContent = '';
    }
  }
  function clearOnInput(fields, errId) {
    fields.forEach((f) => {
      if (!f) return;
      f.addEventListener('input', () => {
        f.classList.remove('invalid');
        hideFormError(errId);
      });
    });
  }

  function populateSelects() {
    const stageSel = $('#taskStage');
    if (stageSel) {
      stageSel.innerHTML = STAGES.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
    }
    const catSel = $('#expenseCat');
    if (catSel) {
      catSel.innerHTML = state.budget.categories.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
    }
  }

  function resetForms() {
    ['taskName', 'taskDate', 'expenseName', 'expenseAmount', 'ledgerName', 'ledgerAmount', 'ledgerNote'].forEach((id) => {
      const el = $('#' + id);
      if (el) {
        el.value = '';
        el.classList.remove('invalid');
      }
    });
    ['taskError', 'expenseError', 'ledgerError'].forEach(hideFormError);
  }

  function bindForms() {
    // 添加任务
    const taskForm = $('#taskForm');
    taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = $('#taskName');
      const stageEl = $('#taskStage');
      const dateEl = $('#taskDate');
      const title = nameEl.value.trim();
      if (!title) {
        showFormError('taskError', '先写下一件要做的年事吧', nameEl);
        return;
      }
      const stage = STAGE_MAP[stageEl.value] ? stageEl.value : STAGES[0].id;
      state.tasks.push({ id: uid('t'), title, stage, due: dateEl.value || '', done: false, custom: true });
      save();
      nameEl.value = '';
      dateEl.value = '';
      hideFormError('taskError');
      renderAll();
      showToast(`已加入「${STAGE_MAP[stage].name}」`);
    });
    clearOnInput([$('#taskName'), $('#taskDate')], 'taskError');

    // 记一笔支出
    const expenseForm = $('#expenseForm');
    expenseForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const catEl = $('#expenseCat');
      const nameEl = $('#expenseName');
      const amtEl = $('#expenseAmount');
      const name = nameEl.value.trim();
      const amt = parseFloat(amtEl.value);
      if (!name) {
        showFormError('expenseError', '给这笔支出起个名字吧', nameEl);
        return;
      }
      if (!Number.isFinite(amt) || amt <= 0) {
        showFormError('expenseError', '金额需要是大于 0 的数字', amtEl);
        return;
      }
      if (amt > 9999999) {
        showFormError('expenseError', '金额也太大啦，检查一下有没有多输一位', amtEl);
        return;
      }
      const cat = state.budget.categories.some((c) => c.id === catEl.value) ? catEl.value : state.budget.categories[0].id;
      const amount = num(amt);
      state.expenses.unshift({ id: uid('e'), cat, name, amount, date: todayISO() });
      save();
      nameEl.value = '';
      amtEl.value = '';
      hideFormError('expenseError');
      renderAll();
      showToast(`已记一笔 · ${name} ${yuan(amount)}`);
    });
    clearOnInput([$('#expenseName'), $('#expenseAmount')], 'expenseError');

    // 记一笔红包
    const ledgerForm = $('#ledgerForm');
    ledgerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = $('#ledgerName');
      const amtEl = $('#ledgerAmount');
      const noteEl = $('#ledgerNote');
      const name = nameEl.value.trim();
      const amt = parseFloat(amtEl.value);
      if (!name) {
        showFormError('ledgerError', '写一下对象称呼吧，比如「舅舅」', nameEl);
        return;
      }
      if (!Number.isFinite(amt) || amt <= 0) {
        showFormError('ledgerError', '红包金额需要是大于 0 的数字', amtEl);
        return;
      }
      if (amt > 9999999) {
        showFormError('ledgerError', '金额也太大啦，检查一下有没有多输一位', amtEl);
        return;
      }
      const type = state.ui.ledgerType === 'out' ? 'out' : 'in';
      const amount = num(amt);
      state.ledger.unshift({ id: uid('l'), type, name, amount, note: noteEl.value.trim(), date: todayISO() });
      save();
      nameEl.value = '';
      amtEl.value = '';
      noteEl.value = '';
      hideFormError('ledgerError');
      renderAll();
      showToast(`已记入：${type === 'in' ? '收到' : '送出'} ${name} ${yuan(amount)}`);
    });
    clearOnInput([$('#ledgerName'), $('#ledgerAmount'), $('#ledgerNote')], 'ledgerError');

    // 预算输入（change 时落库）
    document.addEventListener('change', (e) => {
      const totalInput = e.target.closest('#budgetTotalInput');
      if (totalInput) {
        const v = parseFloat(totalInput.value);
        if (!Number.isFinite(v) || v < 0) {
          totalInput.value = String(state.budget.total);
          showToast('总预算请输入不小于 0 的数字');
          return;
        }
        state.budget.total = num(v);
        save();
        renderAll();
        showToast(`总预算已更新为 ${yuan(state.budget.total)}`);
        return;
      }
      const catInput = e.target.closest('[data-cat-budget]');
      if (catInput) {
        const cat = state.budget.categories.find((c) => c.id === catInput.dataset.catBudget);
        if (!cat) return;
        const v = parseFloat(catInput.value);
        if (!Number.isFinite(v) || v < 0) {
          catInput.value = String(cat.budget);
          showToast('分类预算请输入不小于 0 的数字');
          return;
        }
        cat.budget = num(v);
        save();
        renderAll();
        showToast(`${cat.name}预算已更新为 ${yuan(cat.budget)}`);
      }
    });
  }

  /* ==================== 增删改操作 ==================== */
  function toggleTask(id) {
    const t = state.tasks.find((x) => x.id === id);
    if (!t) return;
    t.done = !t.done;
    save();
    renderAll();
    showToast(t.done ? `已完成：${t.title}` : `已恢复待办：${t.title}`);
  }
  function deleteTask(id) {
    const t = state.tasks.find((x) => x.id === id);
    if (!t || !t.custom) return;
    state.tasks = state.tasks.filter((x) => x.id !== id);
    save();
    renderAll();
    showToast('已删除自定义任务');
  }
  function deleteExpense(id) {
    const target = state.expenses.find((x) => x.id === id);
    if (!target) return;
    state.expenses = state.expenses.filter((x) => x.id !== id);
    save();
    renderAll();
    showToast('已删除这笔支出');
  }
  function deleteLedger(id) {
    const target = state.ledger.find((x) => x.id === id);
    if (!target) return;
    state.ledger = state.ledger.filter((x) => x.id !== id);
    save();
    renderAll();
    showToast('已删除这条红包记录');
  }

  /* ==================== 重置弹窗 ==================== */
  function openResetModal() {
    const m = $('#resetModal');
    if (!m) return;
    m.hidden = false;
    const confirmBtn = $('#resetConfirm');
    if (confirmBtn) confirmBtn.focus();
  }
  function closeResetModal() {
    const m = $('#resetModal');
    if (m) m.hidden = true;
  }
  function doReset() {
    state = createDefaultState();
    hoverCat = null;
    pinnedCat = null;
    save();
    closeResetModal();
    populateSelects();
    resetForms();
    renderAll();
    setView('overview', { silent: true });
    tickCountdown();
    showToast('已恢复到初始示例数据');
  }

  /* ==================== 全局事件 ==================== */
  function bindGlobalEvents() {
    document.addEventListener('click', (e) => {
      const target = e.target;
      const closest = (sel) => target.closest(sel);

      const nav = closest('.nav-item[data-view]');
      if (nav) {
        setView(nav.dataset.view);
        return;
      }
      const goto = closest('[data-goto]');
      if (goto) {
        setView(goto.dataset.goto);
        return;
      }
      const tog = closest('[data-toggle-task]');
      if (tog) {
        toggleTask(tog.dataset.toggleTask);
        return;
      }
      const delTask = closest('[data-del-task]');
      if (delTask) {
        deleteTask(delTask.dataset.delTask);
        return;
      }
      const delExp = closest('[data-del-expense]');
      if (delExp) {
        deleteExpense(delExp.dataset.delExpense);
        return;
      }
      const delLed = closest('[data-del-ledger]');
      if (delLed) {
        deleteLedger(delLed.dataset.delLedger);
        return;
      }
      const filter = closest('[data-expense-filter]');
      if (filter) {
        state.ui.expenseFilter = filter.dataset.expenseFilter;
        save();
        renderBudget();
        return;
      }
      const ltype = closest('[data-ledger-type]');
      if (ltype) {
        state.ui.ledgerType = ltype.dataset.ledgerType === 'out' ? 'out' : 'in';
        save();
        $$('#ledgerTypeToggle [data-ledger-type]').forEach((b) => {
          const on = b.dataset.ledgerType === state.ui.ledgerType;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        return;
      }
      if (closest('#resetBtn')) {
        openResetModal();
        return;
      }
      if (closest('#resetCancel') || target.id === 'resetModal') {
        closeResetModal();
        return;
      }
      if (closest('#resetConfirm')) {
        doReset();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const m = $('#resetModal');
        if (m && !m.hidden) closeResetModal();
      }
    });
  }

  /* ==================== 启动 ==================== */
  function init() {
    renderToday();
    populateSelects();
    bindForms();
    bindGlobalEvents();
    renderAll();
    setView(state.view, { initial: true });
    tickCountdown();
    setInterval(tickCountdown, 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
