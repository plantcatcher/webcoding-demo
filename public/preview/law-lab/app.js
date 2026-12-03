const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}
function observeReveal() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .08 });
  $$('.service-card,.case,.step,.contact-card').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

const services = [
  { icon: '📄', name: '合同审查与起草', desc: '把看不懂的条款拆成大白话，标出风险点，给你能直接发给对方的修改意见。', detail: '买卖、租赁、劳动、服务、股权各类合同。按份收费，48 小时内出审查意见。', fee: '合同审查（份）' },
  { icon: '💰', name: '债务与欠款追讨', desc: '从律师函到诉讼保全，先算清成本再决定要不要打这一仗。', detail: '整理证据链、发送催告函、起诉与执行。按阶段收费，每个阶段书面报价。', fee: '民事诉讼（阶段）' },
  { icon: '🏢', name: '公司设立与合规', desc: '注册、股权架构、章程与股东协议，把丑话说在前面。', detail: '适合初创团队。合伙协议与股权分配是最能省事的那一笔钱。', fee: '公司设立（次）' },
  { icon: '👷', name: '劳动争议', desc: '被辞退、欠工资、工伤认定——你不需要一个人扛。', detail: '劳动仲裁与诉讼代理。前期免费评估胜诉可能性和执行难度。', fee: '民事诉讼（阶段）' },
  { icon: '⚖️', name: '日常法律咨询', desc: '一件事该不该做、怎么做风险最小，30 分钟说清楚。', detail: '按小时计费，也可以按年聘请顾问。咨询意见可出具书面备忘。', fee: '法律咨询（小时）' },
];
$('#serviceGrid').innerHTML = services.map((s, i) => `
  <article class="service-card" data-i="${i}"><div class="s-icon">${s.icon}</div><h3>${s.name}</h3><p>${s.desc}</p><div class="s-foot">查看详情 → · ${s.fee}</div></article>`).join('');
$('#serviceGrid').addEventListener('click', e => {
  const c = e.target.closest('.service-card'); if (!c) return;
  const s = services[+c.dataset.i];
  $$('.service-card').forEach(x => x.classList.toggle('active', x === c));
  $('#serviceDetail').innerHTML = `<b>${s.name}</b> —— ${s.detail}`;
  const feeOption = [...$('#feeType').options].find(o => o.textContent === s.fee);
  if (feeOption) $('#feeType').value = feeOption.value;
  $('#contactType').value = s.name;
  renderFee();
  $('#fee').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  toast(`已选择「${s.name}」，费用估算已同步`);
});

const steps = [
  { n: '01', t: '先聊 30 分钟', d: '免费。你讲情况，我们判断值不值得继续。' },
  { n: '02', t: '书面报价与方案', d: '费用、周期、风险点白纸黑字，不做口头承诺。' },
  { n: '03', t: '主办律师跟进', d: '谁接案谁办，每周一次书面进度更新。' },
  { n: '04', t: '阶段结算', d: '做完一段付一段，不满意可终止后续委托。' },
];
$('#steps').innerHTML = steps.map(s => `<div class="step"><span class="sn">${s.n}</span><div><b>${s.t}</b><small>${s.d}</small></div></div>`).join('');
$('#steps').addEventListener('click', e => {
  const s = e.target.closest('.step'); if (!s) return;
  toast(s.querySelector('b').textContent + ' · 演示页暂不展开');
});

const cases = [
  { type: '合同', tag: 'CASE 01', title: '一份看似普通的供货合同', desc: '客户签了 60 万的设备采购合同，验收条款里藏着「视同验收」。我们帮他在发货前补了三条补充约定。', result: '避免 18 万潜在损失' },
  { type: '劳动', tag: 'CASE 02', title: '被调岗后主动离职的员工', desc: '公司想用调岗逼退员工。我们梳理了 11 个月工资流水和沟通记录，证明变相解除事实。', result: '仲裁获赔 9.8 万' },
  { type: '债务', tag: 'CASE 03', title: '拖了三年的货款', desc: '对方一直说下个月还。我们查出其名下两处房产，先申请保全再起诉，案件 4 个月结清。', result: '全额回收 47 万' },
  { type: '公司', tag: 'CASE 04', title: '三个好朋友的股权分配', desc: '出钱、出力、出资源各占多少？我们把贡献拆成三张表，写进股东协议。', result: '避免一次散伙' },
  { type: '合同', tag: 'CASE 05', title: '房东不退的 2 万押金', desc: '墙面有一道划痕，房东扣掉全部押金。我们整理交接照片与入住视频，发了一封律师函。', result: '一周内全额退还' },
  { type: '债务', tag: 'CASE 06', title: '朋友借钱没有借条', desc: '只有转账记录和几句聊天语音。我们把电子证据做了公证，还原了借贷合意。', result: '法院支持本金与利息' },
];
const caseFilters = ['全部', '合同', '劳动', '债务', '公司'];
let activeCase = '全部';
$('#caseTabs').innerHTML = caseFilters.map(f => `<button class="${f === '全部' ? 'active' : ''}" data-f="${f}">${f}</button>`).join('');
function renderCases() {
  $('#caseGrid').innerHTML = cases.map(c => `
    <article class="case ${activeCase !== '全部' && c.type !== activeCase ? 'hide' : ''}"><span class="case-tag">${c.tag} · ${c.type}</span><h3>${c.title}</h3><p>${c.desc}</p><div class="case-foot"><span>${c.result}</span><span>阅读 →</span></div></article>`).join('');
}
renderCases();
$('#caseTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  activeCase = b.dataset.f;
  $$('#caseTabs button').forEach(x => x.classList.toggle('active', x === b));
  renderCases(); observeReveal();
});
$('#caseGrid').addEventListener('click', e => {
  const c = e.target.closest('.case'); if (!c) return;
  toast('演示页面：完整案例分析暂未接入');
});

// 费用估算
const feeRates = {
  consult: { base: 400, unit: '小时' },
  contract: { base: 800, unit: '份' },
  dispute: { base: 6000, unit: '阶段' },
  company: { base: 2800, unit: '次' },
};
let feeLevel = 1;
$('#feeLevel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  feeLevel = +b.dataset.l;
  $$('#feeLevel button').forEach(x => x.classList.toggle('active', x === b));
  renderFee();
});
function renderFee() {
  const type = $('#feeType').value, qty = +$('#feeQty').value;
  const rate = feeRates[type];
  $('#feeQtyVal').textContent = qty + ' ' + rate.unit;
  const low = rate.base * [1, 1.4, 2][feeLevel - 1] * qty;
  const high = low * 1.5;
  $('#feeResult').textContent = `¥${Math.round(low).toLocaleString()} — ¥${Math.round(high).toLocaleString()}`;
}
$('#feeType').addEventListener('change', renderFee);
$('#feeQty').addEventListener('input', renderFee);
renderFee();

$('#contactType').innerHTML = services.map(s => `<option>${s.name}</option>`).join('') + '<option>其他问题</option>';
$('#contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.currentTarget, err = $('#err');
  const name = f.name.value.trim(), contact = f.contact.value.trim(), note = f.note.value.trim();
  [f.name, f.contact, f.note].forEach(x => x.classList.remove('input-error'));
  let bad = null, msg = '';
  if (!name) { bad = f.name; msg = '请填写你的称呼'; }
  else if (!contact) { bad = f.contact; msg = '请留下联系方式'; }
  else if (note.length < 10) { bad = f.note; msg = '再多说几句吧，至少 10 个字'; }
  if (bad) { bad.classList.add('input-error'); err.textContent = msg; bad.focus(); return; }
  err.textContent = '';
  const btn = f.querySelector('button'); btn.textContent = '正在提交…'; btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = '预约成功 ✓'; btn.disabled = false;
    toast(`${name}，已收到你的「${f.type.value}」咨询 · 我们会在 1 个工作日内联系你`);
    setTimeout(() => { btn.innerHTML = '预约免费咨询 <span>→</span>'; f.reset(); }, 2400);
  }, reduce ? 0 : 800);
});

addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#menu').addEventListener('click', () => $('#links').classList.toggle('open'));
$('#links').addEventListener('click', e => { if (e.target.tagName === 'A') $('#links').classList.remove('open'); });
observeReveal();
