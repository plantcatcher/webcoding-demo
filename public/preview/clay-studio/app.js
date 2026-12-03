const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
function animateNum(el, end) {
  const start = performance.now();
  const step = now => {
    const p = Math.min((now - start) / 1000, 1);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(end * e);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const works = [
  { name: '晨雾茶碗', emoji: '🍵', cat: '茶器', price: '¥168', desc: '薄口沿、浅灰釉，像清晨山间的一层雾。' },
  { name: '歪嘴咖啡杯', emoji: '☕', cat: '杯具', price: '¥128', desc: '故意捏歪的杯口，握起来刚好贴着嘴唇。' },
  { name: '细颈花瓶', emoji: '🏺', cat: '花器', price: '¥268', desc: '细颈宽腹，插一枝也能撑起整个桌面。' },
  { name: '粗陶餐盘', emoji: '🥣', cat: '餐具', price: '¥148', desc: '柴窑烧出斑驳火痕，每一只都独一无二。' },
  { name: '月亮小碟', emoji: '🌙', cat: '茶器', price: '¥98', desc: '釉面留一轮月牙，盛点心也盛晚风。' },
  { name: '双耳汤碗', emoji: '🍲', cat: '餐具', price: '¥188', desc: '两只小耳朵，端起来不烫手。' }
];
const shapeCfg = {
  bowl: { label: '碗', w: 120, h: 92, radius: '45% 45% 50% 50% / 25% 25% 60% 60%' },
  cup: { label: '杯', w: 78, h: 118, radius: '38% 38% 46% 46% / 18% 18% 55% 55%' },
  vase: { label: '瓶', w: 88, h: 158, radius: '42% 42% 38% 38% / 30% 30% 48% 48%' },
  plate: { label: '盘', w: 150, h: 48, radius: '50% 50% 50% 50% / 45% 45% 45% 45%' }
};
const speedNames = { 1: '慢速', 2: '偏慢', 3: '中速', 4: '偏快', 5: '快速' };
let activeFilter = '全部';
let shape = 'bowl';
let clay = '#d9c3ae';
let clayName = '高白陶';
let spinning = false;

function renderFilters() {
  const cats = ['全部', ...new Set(works.map(w => w.cat))];
  $('#filters').innerHTML = cats.map(c =>
    `<button data-cat="${c}" class="${c === activeFilter ? 'active' : ''}">${c}</button>`
  ).join('');
  $$('#filters button').forEach(b => b.addEventListener('click', () => {
    activeFilter = b.dataset.cat;
    renderFilters();
    renderWorks();
  }));
}
function renderWorks() {
  const list = works.filter(w => activeFilter === '全部' || w.cat === activeFilter);
  $('#worksGrid').innerHTML = list.map(w => {
    const i = works.indexOf(w);
    return `<article class="work" data-i="${i}"><div class="work-art">${w.emoji}</div><div class="work-body"><h3>${w.name}</h3><p>${w.desc}</p><div class="work-foot"><span>${w.cat}</span><b>${w.price}</b></div></div></article>`;
  }).join('');
  $$('.work').forEach(c => c.addEventListener('click', () => {
    const w = works[+c.dataset.i];
    toast(`${w.name} · ${w.desc} · ${w.price}`);
  }));
}
function renderStats() {
  ['statYears', 'statPieces', 'statStudents'].forEach((id, i) => animateNum($('#' + id), [6, 860, 240][i]));
}
function toggleSpin(force) {
  spinning = force != null ? force : !spinning;
  $('#heroPot').classList.toggle('spinning', spinning);
  $('#spinBtn').textContent = spinning ? '⏹ 停下看看' : '🌀 转动拉坯机';
  if (spinning) toast('拉坯机转起来了，泥团正在成形');
}
function applyShape(animateIt) {
  const cfg = shapeCfg[shape];
  const pot = $('#simPot');
  pot.style.width = cfg.w + 'px';
  pot.style.height = cfg.h + 'px';
  $('.sim-pot-body', pot).style.borderRadius = cfg.radius;
  $('.sim-pot-body', pot).style.background = `linear-gradient(100deg, ${shade(clay, -18)}, ${shade(clay, 32)} 40%, ${shade(clay, -5)} 75%, ${shade(clay, -25)})`;
  $('.sim-pot-lip', pot).style.background = shade(clay, 18);
  if (animateIt) {
    pot.classList.remove('making');
    void pot.offsetWidth;
    pot.classList.add('making');
  }
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (n >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + amt));
  const b = Math.min(255, Math.max(0, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
$('#spinBtn').addEventListener('click', () => toggleSpin());
$('#shapeChips').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  shape = b.dataset.shape;
  $$('#shapeChips button').forEach(x => x.classList.toggle('active', x === b));
  toast(`已选择器型：${shapeCfg[shape].label}`);
});
$('#clayChips').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  clay = b.dataset.clay;
  clayName = b.textContent;
  $$('#clayChips button').forEach(x => x.classList.toggle('active', x === b));
  toast(`已选择泥料：${clayName}`);
});
$('#speedRange').addEventListener('input', e => {
  const v = +e.target.value;
  $('#speedVal').textContent = speedNames[v];
  if (spinning) toast(`拉坯转速：${speedNames[v]}`);
});
$('#makeBtn').addEventListener('click', () => {
  applyShape(true);
  const v = +$('#speedRange').value;
  const mins = Math.round(90 / v);
  $('#simResult').innerHTML = `🌀 正在用<b>${speedNames[v]}</b>拉一只<b>${shapeCfg[shape].label}</b>（${clayName}）…<br>约 ${mins} 秒后成形，阴干后可预约上釉。`;
  toast('开始拉坯，看泥团慢慢成形');
});
$('#hamburger').addEventListener('click', () => $('#nav').classList.toggle('open'));
$$('.nav a').forEach(a => a.addEventListener('click', () => {
  $$('.nav a').forEach(x => x.classList.remove('active'));
  a.classList.add('active');
  $('#nav').classList.remove('open');
}));
$('#bookingForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#nameInput').value.trim();
  const date = $('#dateInput').value;
  if (!name) { $('#bookingMsg').style.color = 'var(--rust)'; $('#bookingMsg').textContent = '请先告诉我们怎么称呼你'; return; }
  if (!date) { $('#bookingMsg').style.color = 'var(--rust)'; $('#bookingMsg').textContent = '请选择到店日期'; return; }
  const course = $('#courseSelect option:checked').textContent.split(' · ')[0];
  $('#bookingMsg').style.color = 'var(--sage)';
  $('#bookingMsg').textContent = `${name}，${date} 的${course}已预约，工作室会与你确认席位。`;
  toast('预约成功，期待与你见面');
});
$$('#clayChips button').forEach(b => {
  b.style.display = 'inline-flex';
  b.style.alignItems = 'center';
  b.style.gap = '4px';
  const dot = document.createElement('span');
  dot.style.cssText = `display:inline-block;width:8px;height:8px;border-radius:50%;background:${b.dataset.clay}`;
  b.prepend(dot);
});
renderFilters();
renderWorks();
renderStats();
applyShape(false);
