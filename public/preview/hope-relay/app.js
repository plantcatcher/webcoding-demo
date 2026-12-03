const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}
function animateNum(el, end, prefix = '') {
  if (reduce) { el.textContent = prefix + Math.round(end).toLocaleString('zh-CN'); return; }
  const start = performance.now(), dur = 1200;
  const step = t => {
    const p = Math.min(1, (t - start) / dur), e = 1 - Math.pow(1 - p, 3);
    el.textContent = prefix + Math.round(end * e).toLocaleString('zh-CN');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function observeReveal() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .08 });
  $$('.impact-card,.story,.donate-card').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

// 星空
$('#stars').innerHTML = Array.from({ length: 28 }, (_, i) => {
  const x = 5 + (i * 37) % 92, y = 6 + (i * 23) % 48;
  return `<span class="star" style="left:${x}%;top:${y}%;animation-delay:${-(i % 7)}s"></span>`;
}).join('');

// 筹款进度
const GOAL = 43520;
let raised = 31680, donors = 1204;
function renderCampaign(animate = false) {
  const pct = Math.min(100, Math.round(raised / GOAL * 100));
  if (animate) { animateNum($('#raised'), raised, '¥'); animateNum($('#raised2'), raised, '¥'); }
  else { $('#raised').textContent = '¥' + raised.toLocaleString('zh-CN'); $('#raised2').textContent = '¥' + raised.toLocaleString('zh-CN'); }
  $('#ringPct').textContent = pct + '%';
  $('#ring').style.background = `conic-gradient(var(--amber) ${pct}%,#f2e7d5 ${pct}%)`;
  $('#donors').textContent = donors.toLocaleString('zh-CN') + ' 人';
}
renderCampaign(true);
const feeds = [
  '杭州 王女士 捐赠了 ¥68 · 点亮 1 盏灯',
  '匿名好心人 捐赠了 ¥136 · 点亮 2 盏灯',
  '广州 陈先生 捐赠了 ¥340 · 点亮 5 盏灯',
  '上海 小李 捐赠了 ¥68 · 点亮 1 盏灯',
];
let feedIdx = 0;
function updateFeed() {
  $('#feedText').textContent = feeds[feedIdx % feeds.length];
  feedIdx++;
}
updateFeed();
setInterval(() => {
  updateFeed();
  const add = [68, 136, 68, 340][Math.floor(Math.random() * 4)];
  raised = Math.min(GOAL, raised + add); donors += 1;
  renderCampaign();
  $('#heroGlow').style.opacity = '1';
  setTimeout(() => { $('#heroGlow').style.opacity = '.6'; }, 600);
}, 6000);

const impacts = [
  { icon: '💡', color: '#fff0d6', name: '一盏太阳能阅读灯', desc: '充 4 小时可用 8 小时，无需电网，孩子能在夜里写作业。', num: '¥68 / 盏' },
  { icon: '📚', color: '#e5f1ec', name: '一个班级图书角', desc: '每盏灯配备 20 本适龄读物，由志愿者定期更新。', num: '覆盖 11 所学校' },
  { icon: '🔧', color: '#e8edf7', name: '一次上门安装培训', desc: '当地志愿者教会孩子和老师使用与维护灯具。', num: '共 16 场培训' },
  { icon: '📷', color: '#f8e7e4', name: '一份点亮反馈', desc: '每学期寄回点灯实景照片与孩子写的小纸条。', num: '季度更新' },
];
$('#impactGrid').innerHTML = impacts.map(i => `
  <article class="impact-card"><div class="impact-icon" style="background:${i.color}">${i.icon}</div><h3>${i.name}</h3><p>${i.desc}</p><span class="num">${i.num}</span></article>`).join('');

const ledger = {
  '全部': [
    { d: '11/28', t: '采购太阳能阅读灯 320 盏', s: '供应商：明光新能源 · 发票 #MG20261128', a: '-¥21,760' },
    { d: '11/25', t: '运输与保险 · 怒江专线', s: '物流单号 YT88934021', a: '-¥3,420' },
    { d: '11/20', t: '志愿者安装培训差旅', s: '16 人次 · 明细见附件', a: '-¥4,180' },
    { d: '11/18', t: '收到捐赠 · 128 笔', s: '微信支付渠道 · 已对账', a: '+¥8,640' },
    { d: '11/15', t: '购买适龄读物 640 册', s: '书店采购 · 发票 #SD20261115', a: '-¥5,120' },
    { d: '11/10', t: '项目启动与公示物料', s: '含海报印刷与网站制作', a: '-¥980' },
  ],
  '支出': [
    { d: '11/28', t: '采购太阳能阅读灯 320 盏', s: '供应商：明光新能源 · 发票 #MG20261128', a: '-¥21,760' },
    { d: '11/25', t: '运输与保险 · 怒江专线', s: '物流单号 YT88934021', a: '-¥3,420' },
    { d: '11/20', t: '志愿者安装培训差旅', s: '16 人次 · 明细见附件', a: '-¥4,180' },
    { d: '11/15', t: '购买适龄读物 640 册', s: '书店采购 · 发票 #SD20261115', a: '-¥5,120' },
  ],
  '收入': [
    { d: '11/18', t: '收到捐赠 · 128 笔', s: '微信支付渠道 · 已对账', a: '+¥8,640' },
    { d: '11/12', t: '收到企业配捐', s: '某科技公司公益基金', a: '+¥20,000' },
    { d: '11/08', t: '收到捐赠 · 86 笔', s: '支付宝渠道 · 已对账', a: '+¥5,840' },
  ],
};
let activeLedger = '全部', ledgerExpanded = false;
$('#ledgerTabs').innerHTML = Object.keys(ledger).map(k => `<button class="${k === activeLedger ? 'active' : ''}" data-k="${k}">${k}</button>`).join('');
function renderLedger() {
  const items = ledger[activeLedger];
  const show = ledgerExpanded ? items : items.slice(0, 4);
  $('#ledgerList').innerHTML = show.map(x => `
    <div class="ledger-item"><span class="ledger-date">${x.d}</span><div><b>${x.t}</b><small>${x.s}</small></div><span class="ledger-amt">${x.a}</span></div>`).join('') +
    (items.length > 4 ? `<div class="ledger-more ${ledgerExpanded ? 'show' : ''}">${ledgerExpanded ? '已显示全部记录' : `还有 ${items.length - 4} 条记录`}</div>` : '');
}
renderLedger();
$('#ledgerTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  activeLedger = b.dataset.k; ledgerExpanded = false;
  $$('#ledgerTabs button').forEach(x => x.classList.toggle('active', x === b));
  renderLedger();
});
$('#ledgerBtn').addEventListener('click', () => {
  ledgerExpanded = !ledgerExpanded; renderLedger();
  $('#ledgerBtn').textContent = ledgerExpanded ? '收起账本 ↑' : '查看完整账本 ↓';
});

const stories = [
  { q: '以前写作业要趴在窗边借路灯，现在我有一张自己的小桌子了。', who: '小芳 · 12 岁 · 福贡县', c: '#e8a13c' },
  { q: '灯装好那天，班里孩子围着它看了很久。有个孩子说：原来夜晚也可以这么亮。', who: '和老师 · 乡村教师', c: '#3f9e8c' },
  { q: '我们核对了每一张发票，也拍下了每一盏灯装好的样子。透明是最基本的尊重。', who: '阿凯 · 项目负责人', c: '#e8785b' },
];
$('#stories').innerHTML = stories.map(s => `
  <article class="story"><div class="quote">“</div><p>${s.q}</p><div class="who"><span style="background:${s.c}">${s.who[0]}</span>${s.who}</div></article>`).join('');

const amounts = [68, 136, 340, 680];
let selected = 68;
$('#amounts').innerHTML = amounts.map(a => `<button type="button" class="amt-btn ${a === selected ? 'active' : ''}" data-a="${a}">¥${a}</button>`).join('');
function updateBtn() { $('#btnAmount').textContent = '¥' + selected; }
$('#amounts').addEventListener('click', e => {
  const b = e.target.closest('.amt-btn'); if (!b) return;
  selected = +b.dataset.a;
  $$('.amt-btn').forEach(x => x.classList.toggle('active', x === b));
  $('[name=custom]').value = ''; updateBtn();
});
$('[name=custom]').addEventListener('input', e => {
  const v = +e.target.value;
  if (v > 0) { selected = v; $$('.amt-btn').forEach(x => x.classList.remove('active')); updateBtn(); }
});
$('#donateForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.currentTarget, err = $('#err');
  if (!selected || selected < 1) { err.textContent = '请选择或输入有效的捐赠金额'; return; }
  err.textContent = '';
  const name = f.name.value.trim() || '匿名好心人';
  const btn = f.querySelector('button'); btn.textContent = '正在确认…'; btn.disabled = true;
  setTimeout(() => {
    raised = Math.min(GOAL, raised + selected); donors += 1;
    renderCampaign();
    btn.innerHTML = `感谢你，${name}！ ✓`; btn.disabled = false;
    toast(`${name} 捐赠 ¥${selected} · 已点亮 ${Math.floor(selected / 68)} 盏灯`);
    setTimeout(() => { btn.innerHTML = '确认捐赠 <b id="btnAmount">¥68</b> <span>→</span>'; f.reset(); selected = 68; $$('.amt-btn').forEach((x, i) => x.classList.toggle('active', i === 0)); updateBtn(); }, 2600);
  }, reduce ? 0 : 800);
});

addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#menu').addEventListener('click', () => $('#links').classList.toggle('open'));
$('#links').addEventListener('click', e => { if (e.target.tagName === 'A') $('#links').classList.remove('open'); });
observeReveal();
