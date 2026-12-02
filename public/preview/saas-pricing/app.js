/* ============ 灯塔 Dengta · 定价页交互 ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/* ---------- 月付 / 年付切换（价格翻转动画） ---------- */
let cycle = 'month';
const toggle = $('.billing-toggle');
const priceNums = $$('.plan-num');

function applyCycle(animate) {
  priceNums.forEach(num => {
    const target = num.dataset[cycle === 'year' ? 'yearly' : 'monthly'];
    if (num.textContent === target) return;
    num.textContent = target;
    if (animate && !reduced) {
      num.classList.remove('flip');
      void num.offsetWidth; // 重启动画
      num.classList.add('flip');
    }
  });
  $('[data-note-pro]').textContent = cycle === 'year'
    ? '按年付费 · 原价 ¥29，立省 20%'
    : '按月付费，随时取消';
  $('[data-note-ent]').textContent = cycle === 'year'
    ? '按年签约 · 原价 ¥99，立省 20%'
    : '按月付费 · 年付享专属服务';
  $('#estCycleHint').textContent = cycle === 'year'
    ? '按当前「按年付费」价格估算 · 已含 20% 折扣'
    : '按当前「按月付费」价格估算';
  updateEstimator(false);
}

$$('.bt-opt').forEach(b => b.addEventListener('click', () => {
  if (b.dataset.cycle === cycle) return;
  cycle = b.dataset.cycle;
  toggle.classList.toggle('year', cycle === 'year');
  $$('.bt-opt').forEach(x => x.classList.toggle('on', x === b));
  applyCycle(true);
}));

/* ---------- 定价卡 CTA ---------- */
const planNames = { free: '免费版', pro: '专业版', ent: '企业版' };
$$('.plan-cta').forEach(btn => btn.addEventListener('click', () => {
  const key = btn.dataset.planCta;
  if (key === 'ent') toast('商务团队将在 1 个工作日内联系你（演示）');
  else if (key === 'pro') toast('已为你开通 14 天专业版试用（演示）');
  else toast('免费版工作区创建成功（演示）');
}));

/* ---------- 用量估算器 ---------- */
const teamRange = $('#teamRange');
const estRight = $('#estResult');

function priceOf(rate) {
  return cycle === 'year' ? Math.round(rate * .8) : rate;
}

function recommend(n) {
  if (n <= 10) return {
    key: 'free', name: '免费版', unit: 0,
    reason: '10 人以内可以免费使用全部基础功能，看板与列表视图开箱即用，零成本起步。',
    cta: '免费开始使用',
  };
  if (n <= 100) return {
    key: 'pro', name: '专业版', unit: priceOf(29),
    reason: '不限项目数，支持自动化与甘特图，适合 11–100 人的成长团队。',
    cta: '开始试用专业版',
  };
  return {
    key: 'ent', name: '企业版', unit: priceOf(99),
    reason: '超过 100 人的组织需要 SSO、审计日志与 99.99% SLA，企业版还配专属客户成功经理。',
    cta: '联系商务咨询',
  };
}

let lastPlanKey = null;
function updateEstimator(flash = true) {
  const n = +teamRange.value;
  const r = recommend(n);
  $('#teamNum').textContent = n;
  $('#estPlanName').textContent = r.name;
  $('#estCost').textContent = (r.unit * n).toLocaleString('zh-CN');
  $('#estSeats').textContent = n;
  $('#estReason').textContent = r.reason;
  $('#estCta').textContent = r.cta;
  // 滑块填充进度
  const pct = ((n - 1) / 199 * 100).toFixed(1) + '%';
  teamRange.style.setProperty('--fill', pct);
  // 换档时高亮闪烁 + 高亮对应定价卡
  if (flash && r.key !== lastPlanKey && !reduced) {
    estRight.classList.remove('flash');
    void estRight.offsetWidth;
    estRight.classList.add('flash');
  }
  lastPlanKey = r.key;
  $$('.plan-card').forEach(card => {
    card.style.outline = card.dataset.plan === r.key ? '2px solid rgba(5,150,105,.55)' : '';
    card.style.outlineOffset = card.dataset.plan === r.key ? '3px' : '';
  });
}
teamRange.addEventListener('input', () => updateEstimator(true));
$('#estCta').addEventListener('click', () => {
  const n = $('#estPlanName').textContent;
  toast(n === '企业版' ? '商务团队将尽快联系你（演示）' : `已按 ${$('#teamNum').textContent} 人创建试用（演示）`);
});
updateEstimator(false);

/* ---------- 功能对比表 ---------- */
const CMP = [
  { cat: '项目管理' },
  { f: '项目数量', free: '3 个', pro: '不限', ent: '不限' },
  { f: '团队成员', free: '10 人', pro: '100 人', ent: '不限' },
  { f: '看板与列表视图', free: 1, pro: 1, ent: 1 },
  { f: '甘特图与时间线', free: 0, pro: 1, ent: 1 },
  { f: '日历视图', free: 0, pro: 1, ent: 1 },
  { f: '自定义字段', free: 0, pro: 1, ent: 1 },
  { cat: '自动化与集成' },
  { f: '自动化规则', free: 0, pro: '1,000 次/月', ent: '不限' },
  { f: '第三方集成（钉钉 / 飞书等）', free: '5 个', pro: '不限', ent: '不限' },
  { f: '开放 API 与 Webhook', free: 0, pro: 1, ent: 1 },
  { cat: '协作与存储' },
  { f: '文件存储空间', free: '200MB', pro: '50GB', ent: '1TB' },
  { f: '文档协作', free: 0, pro: 1, ent: 1 },
  { f: '访客（只读）账号', free: 0, pro: 1, ent: 1 },
  { cat: '安全与支持' },
  { f: 'SAML SSO 单点登录', free: 0, pro: 0, ent: 1 },
  { f: '审计日志', free: 0, pro: 0, ent: 1 },
  { f: '数据备份频率', free: '每周', pro: '每日', ent: '每小时' },
  { f: '服务可用性 SLA', free: 0, pro: '99.9%', ent: '99.99%' },
  { f: '客服支持', free: '社区论坛', pro: '优先工单', ent: '专属客户经理' },
];

function cellVal(v) {
  if (v === 1) return '<span class="cmp-yes">✓</span>';
  if (v === 0) return '<span class="cmp-no">×</span>';
  return `<span class="cmp-val">${v}</span>`;
}

$('#cmpBody').innerHTML = CMP.map(row => {
  if (row.cat) return `<tr class="cmp-cat"><td colspan="4">${row.cat}</td></tr>`;
  return `<tr>
    <td>${row.f}</td>
    <td>${cellVal(row.free)}</td>
    <td class="pro-cell">${cellVal(row.pro)}</td>
    <td>${cellVal(row.ent)}</td>
  </tr>`;
}).join('');

/* ---------- FAQ ---------- */
const FAQS = [
  { q: '免费版真的不限时间吗？有什么限制？', a: '真的不限时间，也不需要绑定信用卡。免费版的限制主要在规模上：最多 3 个项目、10 名成员、200MB 存储。超出后系统会提醒你升级，数据不会丢失。' },
  { q: '年付的 20% 折扣是怎么算的？', a: '年付按「月价 × 12 × 80%」一次性收取，相当于每年少付约 2.4 个月的费用。以专业版为例：月付 ¥29/人/月，年付折合 ¥23/人/月，一个 20 人的团队一年能省 ¥1,440。' },
  { q: '中途可以增加或减少成员吗？', a: '可以，随时增减。增加成员按剩余计费周期折算补差价；减少成员后差额会自动转为账户余额，在下次续费时抵扣。' },
  { q: '支持哪些付款方式？能开发票吗？', a: '支持支付宝、微信支付、银联以及对公转账。所有订单均可开具增值税普通发票，企业版支持开具专用发票，开票信息在「设置 - 账单」中自助申请。' },
  { q: '如果不满意可以退款吗？', a: '可以。所有付费方案均享受 30 天无理由退款保证，在「设置 - 账单」中一键申请，无需说明理由，3-5 个工作日原路退回。' },
  { q: '从其他工具迁移过来麻烦吗？', a: '不麻烦。灯塔内置 Trello、Jira、飞书项目的迁移工具，任务、成员、标签和历史记录都能保留，大多数团队半天内即可完成迁移，企业版客户还可享受免费的迁移协助服务。' },
];

$('#faqList').innerHTML = FAQS.map((f, i) => `
  <div class="faq-item ${i === 0 ? 'open' : ''}">
    <button class="faq-q" aria-expanded="${i === 0}"><span>${f.q}</span><span class="fi">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">${f.a}</div></div>
  </div>`).join('');

function setFaqHeight(item) {
  const a = $('.faq-a', item);
  a.style.maxHeight = item.classList.contains('open') ? $('.faq-a-inner', item).offsetHeight + 'px' : '0px';
}
$$('.faq-item').forEach(item => setFaqHeight(item));
addEventListener('load', () => $$('.faq-item').forEach(item => setFaqHeight(item)));
addEventListener('resize', () => $$('.faq-item').forEach(item => setFaqHeight(item)));

$('#faqList').addEventListener('click', e => {
  const btn = e.target.closest('.faq-q');
  if (!btn) return;
  const item = btn.parentElement;
  const willOpen = !item.classList.contains('open');
  $$('.faq-item', $('#faqList')).forEach(i => {
    i.classList.remove('open');
    $('.faq-q', i).setAttribute('aria-expanded', 'false');
    setFaqHeight(i);
  });
  if (willOpen) {
    item.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    setFaqHeight(item);
  }
});

/* ---------- 其他 CTA ---------- */
const scrollToPlans = () => $('#plans').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
$('#navCta').addEventListener('click', scrollToPlans);
$('#mnavCta').addEventListener('click', () => {
  mnav.classList.remove('open');
  burger.textContent = '☰';
  scrollToPlans();
});
$('#ctaTrial').addEventListener('click', () => {
  toast('已为你创建免费工作区（演示）');
});
$('#ctaContact').addEventListener('click', () => {
  toast('演示预约成功，顾问将尽快联系你（演示）');
});
