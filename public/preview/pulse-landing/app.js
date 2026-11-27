/* ============ Pulse 启明 · 落地页交互 ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 主题 ---------- */
const themeBtn = $('#themeToggle');
if (localStorage.getItem('pulse-theme') === 'dark')
  document.documentElement.dataset.theme = 'dark';
themeBtn.addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme === 'dark';
  document.documentElement.dataset.theme = dark ? '' : 'dark';
  localStorage.setItem('pulse-theme', dark ? '' : 'dark');
});

/* ---------- Toast ---------- */
const toastEl = $('#toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1900);
}

/* ---------- 导航 ---------- */
const nav = $('#topnav');
const mnav = $('#mnav');
const burger = $('#navBurger');
addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', scrollY > 8);
  $('#backTop').classList.toggle('show', scrollY > 620);
}, { passive: true });
$('#backTop').addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

burger.addEventListener('click', () => {
  const open = mnav.classList.toggle('open');
  burger.textContent = open ? '✕' : '☰';
});
$$('a', mnav).forEach(a => a.addEventListener('click', () => {
  mnav.classList.remove('open');
  burger.textContent = '☰';
}));

/* scrollspy */
const spy = new IntersectionObserver(es => {
  es.forEach(e => {
    if (!e.isIntersecting) return;
    $$('.nav-links a').forEach(a =>
      a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-38% 0px -55% 0px' });
$$('section[id]').forEach(s => spy.observe(s));

/* ---------- 滚动显现 ---------- */
const reveal = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); reveal.unobserve(e.target); } });
}, { threshold: .12 });
$$('.reveal').forEach(el => reveal.observe(el));

/* ---------- Hero 轮换词 ---------- */
const rotor = $('#rotorList');
const rotorCount = rotor.children.length;
let rotorIdx = 0;
if (!reduced) setInterval(() => {
  rotorIdx = (rotorIdx + 1) % rotorCount;
  rotor.style.transform = `translateY(-${rotorIdx * 1.12}em)`;
  if (rotorIdx === rotorCount - 1) // 末帧与首帧相同，回跳
    setTimeout(() => {
      rotor.style.transition = 'none';
      rotor.style.transform = 'translateY(0)';
      rotorIdx = 0;
      requestAnimationFrame(() => rotor.style.transition = '');
    }, 520);
}, 2600);

/* ---------- 数字滚动 ---------- */
function countUp(el) {
  const target = parseFloat(el.dataset.count);
  const dec = +(el.dataset.decimals || 0);
  const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
  if (reduced) { el.textContent = pre + target.toLocaleString('zh-CN', { maximumFractionDigits: dec }) + suf; return; }
  const t0 = performance.now(), dur = 1400;
  (function tick(t) {
    const p = Math.min((t - t0) / dur, 1);
    const v = target * (1 - Math.pow(1 - p, 3));
    el.textContent = pre + v.toLocaleString('zh-CN', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
const numIO = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) { countUp(e.target); numIO.unobserve(e.target); } });
}, { threshold: .4 });
$$('[data-count]').forEach(el => numIO.observe(el));

/* ---------- 图表（SVG 折线） ---------- */
const RANGES = {
  7:  { data: [9, 12, 10, 14, 13, 17, 15, 19, 22, 21], labels: ['周一', '周日'],   delta: '▲ 18%', done: 14 },
  30: { data: [8, 10, 9, 12, 15, 13, 16, 18, 17, 20], labels: ['4周前', '本周'],  delta: '▲ 23%', done: 52 },
  90: { data: [6, 8, 11, 9, 13, 15, 14, 17, 19, 23],  labels: ['9月初', '本周'], delta: '▲ 41%', done: 187 },
};
let curRange = '7';
const svgNS = 'http://www.w3.org/2000/svg';
function drawChart(animate) {
  const { data, labels, delta, done } = RANGES[curRange];
  const svg = $('#chartSvg');
  svg.innerHTML = '';
  const W = 560, H = 150, pad = 6;
  const max = Math.max(...data) * 1.15, min = Math.min(...data) * .7;
  const xs = i => pad + i * (W - pad * 2) / (data.length - 1);
  const ys = v => H - pad - (v - min) / (max - min) * (H - pad * 2);
  const pts = data.map((v, i) => `${xs(i).toFixed(1)},${ys(v).toFixed(1)}`).join(' ');

  // 网格线
  [.25, .5, .75].forEach(f => {
    const l = document.createElementNS(svgNS, 'line');
    l.setAttribute('x1', pad); l.setAttribute('x2', W - pad);
    l.setAttribute('y1', H * f); l.setAttribute('y2', H * f);
    l.setAttribute('stroke', 'var(--line)'); l.setAttribute('stroke-dasharray', '3 5');
    svg.appendChild(l);
  });
  // 面积
  const area = document.createElementNS(svgNS, 'polygon');
  area.setAttribute('points', `${pad},${H - pad} ${pts} ${W - pad},${H - pad}`);
  area.setAttribute('fill', 'color-mix(in srgb, var(--lime) 28%, transparent)');
  svg.appendChild(area);
  // 折线
  const line = document.createElementNS(svgNS, 'polyline');
  line.setAttribute('points', pts);
  line.setAttribute('fill', 'none');
  line.setAttribute('stroke', 'var(--accent)');
  line.setAttribute('stroke-width', '2.5');
  line.setAttribute('stroke-linecap', 'round');
  line.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(line);
  if (animate && !reduced) {
    const len = line.getTotalLength();
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = len;
    requestAnimationFrame(() => {
      line.style.transition = 'stroke-dashoffset .9s ease';
      line.style.strokeDashoffset = 0;
    });
  }
  // 端点
  const dot = document.createElementNS(svgNS, 'circle');
  dot.setAttribute('cx', xs(data.length - 1));
  dot.setAttribute('cy', ys(data.at(-1)));
  dot.setAttribute('r', '4.5');
  dot.setAttribute('fill', 'var(--accent)');
  dot.setAttribute('stroke', 'var(--panel)');
  dot.setAttribute('stroke-width', '2');
  svg.appendChild(dot);

  $('#chartX').innerHTML = `<span>${labels[0]}</span><span>${labels[1]}</span>`;
  $('#chartDelta').textContent = delta;
  $('#tileDone').textContent = done;
}
$$('#rangeSeg button').forEach(b => b.addEventListener('click', () => {
  $$('#rangeSeg button').forEach(x => x.classList.toggle('on', x === b));
  curRange = b.dataset.range;
  drawChart(true);
}));
$('#tileOpen').textContent = '26';
$('#tileAvg').textContent = '3.4天';
drawChart(false);

/* ---------- 看板：拖拽 + 添加 ---------- */
const kanbanData = {
  todo:  ['移动端导航改版评审', '定价页 A/B 方案定稿'],
  doing: ['支付流程可用性测试', 'v2.0 发布说明文案'],
  done:  ['自动化引擎压测', '帮助中心 SEO 优化'],
};
const ktags = ['设计', '研发', '运营', '市场'];
function cardTag(t) {
  const c = ktags[t.length % ktags.length];
  return `<span class="ktag" style="--kc:${{ 设计: '#c9662f', 研发: '#5a6ea8', 运营: '#4a7a5e', 市场: '#a85a7a' }[c]}">${c}</span>`;
}
function renderBoard() {
  $$('.kcol').forEach(col => {
    const list = $('.klist', col);
    list.innerHTML = '';
    kanbanData[col.dataset.col].forEach(t => {
      const d = document.createElement('div');
      d.className = 'kcard';
      d.draggable = true;
      d.innerHTML = `${cardTag(t)}<p></p>`;
      $('p', d).textContent = t;
      d.addEventListener('dragstart', () => { dragItem = { el: d, col: col.dataset.col, t }; d.classList.add('dragging'); });
      d.addEventListener('dragend', () => { d.classList.remove('dragging'); $$('.kcol').forEach(c => c.classList.remove('over')); });
      list.appendChild(d);
    });
    $('.kcount', col).textContent = kanbanData[col.dataset.col].length;
  });
}
let dragItem = null;
$$('.kcol').forEach(col => {
  const list = $('.klist', col);
  col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('over'); });
  col.addEventListener('dragleave', () => col.classList.remove('over'));
  col.addEventListener('drop', e => {
    e.preventDefault();
    col.classList.remove('over');
    if (!dragItem || dragItem.col === col.dataset.col) return;
    kanbanData[dragItem.col] = kanbanData[dragItem.col].filter(x => x !== dragItem.t);
    kanbanData[col.dataset.col].push(dragItem.t);
    dragItem = null;
    renderBoard();
    toast('任务已移动（演示）');
  });
  $('.kform', col).addEventListener('submit', e => {
    e.preventDefault();
    const input = $('input', e.target);
    const v = input.value.trim();
    if (!v) return;
    kanbanData[col.dataset.col].push(v);
    input.value = '';
    renderBoard();
    toast(`已添加「${v.length > 12 ? v.slice(0, 12) + '…' : v}」`);
  });
  $('.kadd', col).addEventListener('click', () => $('input', $('.kform', col)).focus());
});
renderBoard();

/* ---------- 定价 ---------- */
const PLANS = [
  {
    name: '起步版', kicker: 'Starter', rate: 19, per: '人 / 月',
    feats: ['5 个工作区', '看板与列表视图', '基础自动化（10 条规则）', '社区支持'],
    cta: '开始免费试用', pro: false,
  },
  {
    name: '专业版', kicker: 'Pro', rate: 39, per: '人 / 月',
    feats: ['不限工作区与视图', '自动化不限量 + 自定义触发', '甘特 / 日历 / 工作量报表', '文档协作与权限细分', '优先客服支持'],
    cta: '开始免费试用', pro: true,
  },
  {
    name: '团队版', kicker: 'Team', rate: 59, per: '人 / 月',
    feats: ['专业版全部功能', 'SAML SSO 与审计日志', '专属客户成功经理', '年度顾问工作坊'],
    cta: '开始免费试用', pro: false,
  },
];
let seats = 8, billing = 'month';
const price = p => Math.round(p.rate * (billing === 'year' ? .8 : 1));
function renderPlans() {
  $('#planGrid').innerHTML = PLANS.map(p => `
    <div class="plan ${p.pro ? 'pro' : ''}">
      ${p.pro ? '<span class="pro-badge">最受欢迎</span>' : ''}
      <span class="plan-kicker">${p.kicker}</span>
      <h3 class="plan-name">${p.name}</h3>
      <div class="plan-price"><span class="price">¥${price(p)}</span><span class="price-unit">${p.per}</span></div>
      <p class="plan-total">${seats} 人团队 · 约 ¥${(price(p) * seats).toLocaleString('zh-CN')} / 月</p>
      <ul class="plan-feats">${p.feats.map(f => `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 12.5 9.5 18 20 6.5"/></svg>${f}</li>`).join('')}</ul>
      <button class="btn ${p.pro ? 'btn-lime-ink' : 'btn-ghost'} btn-block plan-cta">${p.cta}</button>
    </div>`).join('');
}
$('#seatRange').addEventListener('input', e => {
  seats = +e.target.value;
  $('#seatNum').textContent = seats;
  renderPlans();
});
$$('.seg-lg button').forEach(b => b.addEventListener('click', () => {
  $$('.seg-lg button').forEach(x => x.classList.toggle('on', x === b));
  billing = b.dataset.billing;
  renderPlans();
}));
$('#planGrid').addEventListener('click', e => {
  if (e.target.closest('.plan-cta')) openTrial();
});
renderPlans();

/* ---------- 评价 ---------- */
const QUOTES = [
  { stars: 5, text: '把站会从 40 分钟缩到了 10 分钟 — 打开 Pulse 看一眼，谁卡在哪里一清二楚。', name: '黄亦舟', role: '产品负责人 · 山河科技', c: '#c9662f' },
  { stars: 5, text: '自动化规则替我们干掉了所有「改状态、拉群通知」的杂活，设计师终于不用当 PM 的闹钟了。', name: '陈霁', role: '设计总监 · 南岸设计', c: '#4a7a5e' },
  { stars: 5, text: '从 Jira 迁过来花了不到一个下午。吞吐报表是意外之喜，复盘终于有数据可依。', name: '林一苇', role: '工程经理 · 白鲸数据', c: '#5a6ea8' },
  { stars: 4, text: '希望报表能再自定义一点；但就「让团队同步」这一件事而言，它是我用过最顺手的。', name: '苏曼', role: '运营负责人 · 拾光文化', c: '#a85a7a' },
  { stars: 5, text: '给甲方开了只读权限后，进度汇报邮件直接消失了。光这一点就值回票价。', name: '赵墨白', role: '创始人 · 霁风工作室', c: '#8a6ec9' },
  { stars: 5, text: '小团队工具最怕重。Pulse 的学习成本几乎为零 — 入职第一天的新人就敢拖卡片。', name: '何之同', role: 'CTO · Loop Lab', c: '#3f8ea8' },
];
$('#quoteGrid').innerHTML = QUOTES.map(q => `
  <div class="quote reveal">
    <span class="stars">${'★'.repeat(q.stars)}${'☆'.repeat(5 - q.stars)}</span>
    <p>「${q.text}」</p>
    <div class="q-who"><span class="av" style="--c:${q.c}">${q.name[0]}</span><div><b>${q.name}</b><span>${q.role}</span></div></div>
  </div>`).join('');
$$('#quoteGrid .reveal').forEach(el => reveal.observe(el));

/* ---------- FAQ ---------- */
const FAQS = [
  { q: '免费试用包含什么？', a: '14 天专业版全部功能，最多可邀请 20 名成员，不需要绑定信用卡。试用期结束后会自动降级为只读，数据完整保留，随时可升级恢复。' },
  { q: '可以按月付吗？后面想换年付呢？', a: '可以。月付年付随时切换：换成年付时立即按剩余天数折算，已付金额自动抵扣；年付整体比月付便宜 20%。' },
  { q: '数据安全吗？能不能导出？', a: '数据加密存储于国内数据中心，每日全量备份。你可以在「设置 - 数据」中一键导出全部任务、文档和附件（JSON + Markdown），我们不搞数据绑架。' },
  { q: '支持从 Trello / Jira / Notion 迁移吗？', a: '支持。内置迁移工具可以保留任务、标签、成员和历史状态映射，大多数团队在一个下午内完成迁移。迁移指南里有逐步教程。' },
  { q: '移动端体验怎么样？', a: 'iOS / Android 客户端与桌面端实时同步，支持离线编辑（联网后自动合并）、推送通知和桌面小组件。Web 端在手机浏览器上也有完整适配。' },
];
$('#faqList').innerHTML = FAQS.map((f, i) => `
  <div class="faq-item ${i === 0 ? 'open' : ''}">
    <button class="faq-q" aria-expanded="${i === 0}"><span>${f.q}</span><span class="fi">+</span></button>
    <div class="faq-a">${f.a}</div>
  </div>`).join('');
$('#faqList').addEventListener('click', e => {
  const btn = e.target.closest('.faq-q');
  if (!btn) return;
  const item = btn.parentElement;
  const willOpen = !item.classList.contains('open');
  $$('.faq-item', $('#faqList')).forEach(i => {
    i.classList.remove('open');
    $('.faq-q', i).setAttribute('aria-expanded', 'false');
  });
  if (willOpen) {
    item.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  }
});

/* ---------- 试用弹窗 ---------- */
const modal = $('#trialModal');
function openTrial() {
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  setTimeout(() => $('#trialEmail').focus(), 60);
}
function closeTrial() {
  modal.hidden = true;
  document.body.style.overflow = '';
}
['#navTrial', '#mnavTrial', '#heroTrial'].forEach(id => $(id).addEventListener('click', () => {
  if (id === '#mnavTrial') { mnav.classList.remove('open'); burger.textContent = '☰'; }
  openTrial();
}));
modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeTrial(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeTrial(); });

const emailOK = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
$('#trialForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = $('#trialEmail').value.trim();
  const msg = $('#trialMsg');
  if (!emailOK(email)) {
    msg.textContent = '请输入有效的工作邮箱';
    msg.className = 'modal-msg err';
    return;
  }
  msg.textContent = '已发送激活邮件，请在收件箱中查收（演示）';
  msg.className = 'modal-msg ok';
  toast('工作区创建成功（演示）');
  setTimeout(() => { closeTrial(); msg.textContent = ''; e.target.reset(); }, 1600);
});

/* ---------- CTA 表单 ---------- */
$('#ctaForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = $('#ctaEmail').value.trim();
  const msg = $('#ctaMsg');
  if (!emailOK(email)) {
    msg.textContent = '邮箱格式看起来不太对，再检查一下？';
    msg.className = 'cta-msg err';
    return;
  }
  msg.textContent = '收到！试用邀请已发往 ' + email + '（演示）';
  msg.className = 'cta-msg ok';
  toast('试用邀请已发送（演示）');
  e.target.reset();
});
