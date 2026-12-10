/* ============================================================
   装算 ZHUANGSUAN · 装修预算计算器
   六项参数实时联动 → 六项费用明细
   ============================================================ */
'use strict';
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, c) => (c || document).querySelector(s);
const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const r10 = (n) => Math.round(n / 10) * 10;

/* ---------------- 数据模型 ---------------- */
const GRADES = {
  jian: {
    name: '简装', ref: 750,
    design: 30, elec: 68, weak: 700, waterproof: 28,
    tileLabor: 82, leveling: 30, ceiling: 118, carpentry: 165, aux: 42, misc: 1200, mf: 14,
    base: 7, putty: 11, paint: 15,
    tile: 58, floor: 78, cabinet: 950, sanitary: 4200, door: 780, panel: 18, lamp: 1300, soft: 15, custom: 480,
  },
  jing: {
    name: '精装', ref: 1300,
    design: 68, elec: 85, weak: 900, waterproof: 34,
    tileLabor: 95, leveling: 34, ceiling: 128, carpentry: 210, aux: 48, misc: 1500, mf: 20,
    base: 8, putty: 15, paint: 22,
    tile: 110, floor: 165, cabinet: 1500, sanitary: 8000, door: 1280, panel: 28, lamp: 2400, soft: 30, custom: 720,
  },
  she: {
    name: '轻奢', ref: 2000,
    design: 128, elec: 105, weak: 1200, waterproof: 42,
    tileLabor: 118, leveling: 40, ceiling: 148, carpentry: 290, aux: 58, misc: 1800, mf: 28,
    base: 10, putty: 21, paint: 34,
    tile: 210, floor: 320, cabinet: 2400, sanitary: 15000, door: 1900, panel: 45, lamp: 4200, soft: 55, custom: 1150,
  },
};
const LAYOUTS = {
  1: { name: '一居', baths: 1, factor: 1.0, hint: '一居 · 1 厨 1 卫' },
  2: { name: '两居', baths: 1, factor: 1.08, hint: '两居 · 1 厨 1 卫' },
  3: { name: '三居', baths: 2, factor: 1.16, hint: '三居 · 1 厨 2 卫' },
  4: { name: '四居', baths: 2, factor: 1.24, hint: '四居 · 1 厨 2 卫' },
};
const CONTRACTS = {
  qing: { name: '清包', laborScale: 1.02, matScale: 0.68, note: '清包：业主自购全部主材，施工方只出人工与辅料，最省钱也最费心。' },
  ban: { name: '半包', laborScale: 1.1, matScale: 0.85, note: '半包：施工方包人工与辅料，主材自购——性价比与掌控感的折中。' },
  quan: { name: '全包', laborScale: 1.18, matScale: 1.0, note: '全包：人工、辅料、主材全交给装修公司，省心但溢价最高。' },
};
const DEMOS = {
  none: { name: '不动结构', rate: 0 },
  part: { name: '局部拆改', rate: 40 },
  big: { name: '大改格局', rate: 90 },
};
const AGES = {
  new: { name: '新房毛坯', old: false, peel: false },
  mid: { name: '10 年内', old: false, peel: true },
  old: { name: '10 年以上', old: true, peel: true },
};
const CATS = [
  { key: 'design', name: '设计费', icon: 'i-ruler', color: '#b39d7c', desc: '量房、平面方案与施工图，好设计是省钱的第一步' },
  { key: 'demo', name: '拆改新建', icon: 'i-hammer', color: '#8f7154', desc: '拆墙建墙、铲墙皮、垃圾清运与成品保护' },
  { key: 'water', name: '水电改造', icon: 'i-bolt', color: '#c05f33', desc: '隐蔽工程的重头，点位越多费用越高' },
  { key: 'mason', name: '泥木工程', icon: 'i-brick', color: '#9a4a28', desc: '贴砖找平吊顶木作，工人手艺全在这里' },
  { key: 'paint', name: '油漆工程', icon: 'i-roller', color: '#dda36b', desc: '墙顶面基层、腻子与乳胶漆一底两面' },
  { key: 'mats', name: '主材软装', icon: 'i-sofa', color: '#3f3a30', desc: '砖地板橱柜卫浴门类，预算的最大头' },
];

const state = { area: 96, layout: 2, grade: 'jing', contract: 'quan', demo: 'none', age: 'new' };

/* ---------------- 计算引擎 ---------------- */
function calc() {
  const A = state.area;
  const G = GRADES[state.grade];
  const L = LAYOUTS[state.layout];
  const C = CONTRACTS[state.contract];
  const D = DEMOS[state.demo];
  const AG = AGES[state.age];
  const LF = L.factor; // 厨卫数量系数
  const labor = C.laborScale;
  const mat = C.matScale;
  const B = L.baths;
  const row = (name, note, qty, amt, cls) => ({ name, note, qty, amt: Math.round(amt), cls: cls || '' });

  /* 设计费 */
  const design = [
    row('量房验房', '上门量房、房屋结构与管线勘查记录', '1 项', 300),
    row('平面方案与施工图', '平面布置、水电点位图、立面施工图', `¥${G.design}/㎡ × ${A}㎡ × 72%`, A * G.design * 0.72),
    row('主材软装搭配清单', '按风格输出主材色号与采购清单', `¥${G.design}/㎡ × ${A}㎡ × 28%`, state.grade === 'jian' ? 0 : A * G.design * 0.28),
  ];
  if (state.grade === 'jian') design[2].note = '简装档不含软装搭配，可自行升级';

  /* 拆改新建 */
  const demoRows = [
    row('成品保护与垃圾清运', '电梯楼道保护、建渣袋装清运下楼', `¥25/㎡ × ${A}㎡`, A * 25 * labor),
  ];
  if (D.rate > 0) {
    const big = state.demo === 'big';
    const tearQty = Math.round(A * (big ? 0.22 : 0.12));
    const buildQty = Math.round(A * (big ? 0.16 : 0.08));
    demoRows.push(
      row('墙体拆除', '非承重隔墙拆除，含垃圾装袋', `¥45/㎡ × ${tearQty}㎡`, tearQty * 45 * labor),
      row('新建轻体墙', '轻钢龙骨石膏板隔墙或砌块墙', `¥120/㎡ × ${buildQty}㎡`, buildQty * 120 * labor),
      row('结构拆改清运增项', '拆改产生的额外建渣外运', '1 项', (big ? 900 : 500) * labor),
    );
  }
  if (AG.peel) {
    const peelQty = Math.round(A * 2.3);
    demoRows.push(row('铲除原墙皮', '二手房原腻子层铲除至水泥基层', `¥6/㎡ × ${peelQty}㎡`, peelQty * 6 * labor));
  }
  demoRows.push(row('竣工开荒保洁', '硬装结束后全屋开荒保洁一遍', `¥6/㎡ × ${A}㎡`, A * 6 * labor));

  /* 水电改造 */
  const waterQty = Math.round(B * 12 + 7);
  const elecBase = A * G.elec;
  const waterBase = A * Math.round(G.elec * 0.45);
  const waterRows = [
    row('电路改造', '断点改造，含线管线盒与穿线人工', `¥${G.elec}/㎡ × ${A}㎡`, elecBase * labor),
    row('水路改造', 'PPR 管热熔连接，全屋冷热水管', `¥${Math.round(G.elec * 0.45)}/㎡ × ${A}㎡`, waterBase * labor),
    row('弱电布线与网络', '超六类网线、客厅书房双网口', '1 项', G.weak * labor),
    row('厨卫防水', '墙面上翻 30cm、淋浴区 1.8m，闭水 48h', `¥${G.waterproof}/㎡ × ${waterQty}㎡`, waterQty * G.waterproof * labor),
  ];
  if (AG.old) {
    waterRows.push(row(
      '老房管线全屋更换上浮', '10 年以上老房建议水电全换，按电路水路 +8% 计',
      '上浮 8%', (elecBase + waterBase) * labor * 0.08, 'ar-old',
    ));
  }

  /* 泥木工程 */
  const tileQty = Math.round(A * 0.62 * LF);
  const levelQty = Math.round(A * 0.55);
  const ceilQty = Math.round(A * 0.22);
  const woodQty = Math.round(A * 0.11);
  const mason = [
    row('墙地砖铺贴人工', '水泥砂浆湿贴，含倒角与找平器', `¥${G.tileLabor}/㎡ × ${tileQty}㎡`, tileQty * G.tileLabor * labor),
    row('瓷砖美缝', '环氧彩砂或美缝剂，厨卫阳台全屋', `¥${G.mf}/㎡ × ${tileQty}㎡`, tileQty * G.mf * labor),
    row('地面找平', '卧室客厅地板区自流平或砂浆找平', `¥${G.leveling}/㎡ × ${levelQty}㎡`, levelQty * G.leveling * labor),
    row('轻钢龙骨吊顶', '客餐厅边吊与厨卫外过道吊顶人工', `¥${G.ceiling}/㎡ × ${ceilQty}㎡`, ceilQty * G.ceiling * labor),
    row('柜体木作人工', '现场制作的玄关柜、榻榻米等木作人工', `¥${G.carpentry}/㎡ × ${woodQty}㎡`, woodQty * G.carpentry * labor),
    row('辅料（水泥沙浆胶）', '水泥、河沙、瓷砖胶、填缝底料', `¥${G.aux}/㎡ × ${A}㎡`, A * G.aux * labor),
    row('包管/过门石/杂项', '包立管、门槛石铺贴、开孔加固等', '1 项', G.misc * labor),
  ];

  /* 油漆工程 */
  const paintQty = Math.round(A * 2.45);
  const paint = [
    row('墙顶面基层处理', '挂网防裂、阴阳角找直、石膏找平', `¥${G.base}/㎡ × ${paintQty}㎡`, paintQty * G.base * labor),
    row('耐水腻子两遍', '成品耐水腻子批刮两遍并打磨', `¥${G.putty}/㎡ × ${paintQty}㎡`, paintQty * G.putty * labor),
    row('乳胶漆一底两面', '一遍抗碱底漆加两遍面漆滚涂', `¥${G.paint}/㎡ × ${paintQty}㎡`, paintQty * G.paint * labor),
  ];

  /* 主材软装 */
  const floorQty = Math.round(A * 0.5);
  const cabQty = Math.round((3.4 + A * 0.004) * 10) / 10;
  const doorQty = state.layout + B;
  const ptsQty = Math.round(A * 0.55 * LF);
  const boardQty = Math.round(B * 4 + 5);
  const customQty = Math.round(A * 0.14 * LF * 10) / 10;
  const mats = [
    row('墙地砖', '广东产区通体砖，含 8% 铺贴损耗', `¥${G.tile}/㎡ × ${tileQty}㎡`, tileQty * G.tile * mat),
    row('木地板', '多层实木复合，含防潮垫与踢脚线', `¥${G.floor}/㎡ × ${floorQty}㎡`, floorQty * G.floor * mat),
    row('整体橱柜', '颗粒板柜体加石英石台面，按延米计', `¥${fmt(G.cabinet)}/延米 × ${cabQty}m`, cabQty * G.cabinet * mat),
    row('卫浴洁具', '马桶、浴室柜、花洒、龙头一套', `¥${fmt(G.sanitary)}/套 × ${B} 套`, B * G.sanitary * mat),
    row('室内门', '实木复合免漆门，含门套与五金锁具', `¥${fmt(G.door)}/樘 × ${doorQty} 樘`, doorQty * G.door * mat),
    row('全屋定制柜体', '衣柜鞋柜投影面积，颗粒板一门到顶', `¥${G.custom}/㎡ × ${customQty}㎡`, customQty * G.custom * mat),
    row('厨卫集成吊顶', '铝扣板加电器模块安装位', `¥150/㎡ × ${boardQty}㎡`, boardQty * 150 * mat),
    row('开关插座面板', `约 ${ptsQty} 个点位，含强弱电面板`, `¥${G.panel}/个 × ${ptsQty} 个`, ptsQty * G.panel * mat),
    row('全屋灯具与窗帘杆', '主灯、筒射灯、窗帘杆轨道打包', '1 项', G.lamp * mat),
    row('软装预留', '窗帘、床品、挂画饰品等机动预算', `¥${G.soft}/㎡ × ${A}㎡`, A * G.soft * mat),
  ];

  const cats = [
    { ...CATS[0], rows: design },
    { ...CATS[1], rows: demoRows },
    { ...CATS[2], rows: waterRows },
    { ...CATS[3], rows: mason },
    { ...CATS[4], rows: paint },
    { ...CATS[5], rows: mats },
  ];
  cats.forEach((c) => { c.total = c.rows.reduce((s, r) => s + r.amt, 0); });
  const total = cats.reduce((s, c) => s + c.total, 0);
  return { cats, total, perSqm: total / A, A, G, L, C, D, AG };
}

/* ---------------- 渲染 ---------------- */
let view = 'total'; // total | unit
let openKey = 'mats';
let lastTotal = 0;
const totalNumEl = $('#totalNum');
const unitNumEl = $('#unitNum');
const totalConfEl = $('#totalConf');
const totalLabelEl = $('.total-label');
const accEl = $('#acc');
const stackEl = $('#stack');
const legendEl = $('#stackLegend');

function money(amt, area) {
  return view === 'total' ? `¥${fmt(amt)}` : `¥${(amt / area).toFixed(1)}/㎡`;
}

/* 数字滚动 */
let rollRaf = null;
function rollTo(target) {
  if (rollRaf) cancelAnimationFrame(rollRaf);
  const from = lastTotal;
  lastTotal = target;
  if (REDUCED || Math.abs(target - from) < 2) {
    totalNumEl.textContent = fmt(target);
    return;
  }
  const dur = 800;
  const t0 = performance.now();
  const tick = (t) => {
    const p = Math.min(1, (t - t0) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    totalNumEl.textContent = fmt(from + (target - from) * e);
    if (p < 1) rollRaf = requestAnimationFrame(tick);
  };
  rollRaf = requestAnimationFrame(tick);
}

function render() {
  const r = calc();

  /* 总价区 */
  if (view === 'total') {
    totalLabelEl.textContent = '预估总价（硬装）';
    rollTo(r.total);
    totalNumEl.dataset.mode = 'total';
  } else {
    totalLabelEl.textContent = '折合单价（每建筑平米）';
    if (rollRaf) cancelAnimationFrame(rollRaf);
    lastTotal = r.total;
    totalNumEl.textContent = fmt(r.perSqm);
  }
  unitNumEl.textContent = fmt(view === 'total' ? r.perSqm : r.total);
  $('#metaPre').textContent = view === 'total' ? '折合' : '总价';
  $('#metaSuf').textContent = view === 'total' ? '元/㎡' : '元';
  totalConfEl.textContent = `${r.G.name} · ${r.C.name} · ${r.L.name} · ${state.area}㎡`;

  /* 堆叠条 */
  stackEl.innerHTML = r.cats.map((c) => {
    const pct = (c.total / r.total) * 100;
    return `<span data-key="${c.key}" data-name="${c.name}" data-amt="${c.total}" data-pct="${pct.toFixed(1)}" style="--w:${pct.toFixed(2)};background:${c.color}"></span>`;
  }).join('');
  legendEl.innerHTML = r.cats.map((c) => {
    const pct = (c.total / r.total) * 100;
    return `<span class="lg-item"><i style="background:${c.color}"></i>${c.name} <b>${pct.toFixed(0)}%</b></span>`;
  }).join('');

  /* 明细手风琴 */
  accEl.innerHTML = r.cats.map((c) => {
    const pct = ((c.total / r.total) * 100).toFixed(1);
    const rows = c.rows.map((x) => `
      <div class="acc-row ${x.cls}">
        <span class="ar-name">${x.name}<small>${x.note}</small></span>
        <span class="ar-qty">${x.qty}</span>
        <span class="ar-amt">${money(x.amt, r.A)}</span>
      </div>`).join('');
    const mode = state.contract === 'qing'
      ? (c.key === 'mats' ? '清包口径：主材按自购参考价 ×0.68 估算' : '清包口径：纯人工辅料直雇工长，管理费极少')
      : state.contract === 'ban'
        ? (c.key === 'mats' ? '半包口径：主材按自购参考价 ×0.85 估算' : '半包口径：含施工方管理费 ×1.1')
        : (c.key === 'mats' ? '全包口径：主材含装修公司渠道价与利润' : '全包口径：含装修公司管理费 ×1.18');
    return `
    <div class="acc-item${c.key === openKey ? ' open' : ''}" data-key="${c.key}" id="acc-${c.key}">
      <button class="acc-btn" type="button" aria-expanded="${c.key === openKey}">
        <span class="acc-dot" style="background:${c.color}"></span>
        <span class="acc-name">${c.name}<small>${c.desc.split('，')[0]}</small></span>
        <b class="acc-amt">${money(c.total, r.A)}</b>
        <span class="acc-pct">${pct}%</span>
        <span class="acc-plus" aria-hidden="true"></span>
      </button>
      <div class="acc-detail"><div class="acc-detail-in">
        <div class="acc-mode">${mode}</div>
        <div class="acc-rows">${rows}</div>
      </div></div>
    </div>`;
  }).join('');

  /* 构成卡片的占比同步 */
  r.cats.forEach((c) => {
    const el = $(`#bd-${c.key} .bd-pct`);
    if (el) el.innerHTML = `${((c.total / r.total) * 100).toFixed(0)}<small>%</small>`;
  });

  return r;
}
let current = null;
function recalc() { current = render(); }

/* ---------------- 构成卡片 ---------------- */
function buildCards() {
  $('#bdGrid').innerHTML = CATS.map((c) => `
    <button class="bd-card reveal" id="bd-${c.key}" type="button" data-key="${c.key}">
      <span class="bd-ico"><svg viewBox="0 0 24 24"><use href="#${c.icon}"/></svg></span>
      <b>${c.name}</b>
      <span class="bd-pct">–<small>%</small></span>
      <p>${c.desc}</p>
      <span class="bd-jump">查看明细 ↗</span>
    </button>`).join('');
  $$('.bd-card').forEach((el) => {
    el.addEventListener('click', () => {
      openKey = el.dataset.key;
      recalc();
      const target = $(`#acc-${openKey}`);
      if (target) {
        target.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
      }
    });
  });
}

/* ---------------- 输入联动 ---------------- */
const areaRange = $('#areaRange');
const areaNum = $('#areaNum');
function syncArea(v, fromRange) {
  let n = Math.round(Number(v));
  if (Number.isNaN(n)) n = 96;
  n = Math.max(50, Math.min(180, n));
  state.area = n;
  if (fromRange) areaNum.value = n; else areaRange.value = n;
  areaRange.style.setProperty('--fill', `${((n - 50) / 130) * 100}%`);
  recalc();
}
areaRange.addEventListener('input', () => syncArea(areaRange.value, true));
areaNum.addEventListener('input', () => syncArea(areaNum.value, false));
areaNum.addEventListener('blur', () => { areaNum.value = state.area; });

function bindGroup(rowSel, btnSel, attr, key, after) {
  $$(btnSel, $(rowSel)).forEach((btn) => {
    btn.addEventListener('click', () => {
      $$(btnSel, $(rowSel)).forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      state[key] = attr === 'layout' ? Number(btn.dataset[attr]) : btn.dataset[attr];
      if (after) after();
      recalc();
    });
  });
}
bindGroup('#layoutRow', '.pill', 'layout', 'layout', () => {
  $('#layoutHint').textContent = LAYOUTS[state.layout].hint;
});
bindGroup('#gradeRow', '.grade', 'grade', 'grade');
bindGroup('#contractRow', '.seg-btn', 'contract', 'contract', () => {
  $('#contractNote').textContent = CONTRACTS[state.contract].note;
});
bindGroup('#demoRow', '.seg-btn', 'demo', 'demo');
bindGroup('#ageRow', '.seg-btn', 'age', 'age');

/* ---------------- 手风琴（事件委托） ---------------- */
accEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.acc-btn');
  if (!btn) return;
  const item = btn.closest('.acc-item');
  const key = item.dataset.key;
  openKey = openKey === key ? '' : key;
  $$('.acc-item', accEl).forEach((it) => {
    const on = it.dataset.key === openKey;
    it.classList.toggle('open', on);
    $('.acc-btn', it).setAttribute('aria-expanded', on ? 'true' : 'false');
  });
});

/* ---------------- 视图切换 ---------------- */
$$('.vs-btn', $('#viewSwitch')).forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.dataset.view === view) return;
    $$('.vs-btn', $('#viewSwitch')).forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');
    view = btn.dataset.view;
    recalc();
  });
});

/* ---------------- 堆叠条 tooltip ---------------- */
const tip = document.createElement('div');
tip.className = 'stack-tip';
document.body.appendChild(tip);
stackEl.addEventListener('mousemove', (e) => {
  const seg = e.target.closest('span[data-key]');
  if (!seg) { tip.classList.remove('show'); return; }
  tip.innerHTML = `${seg.dataset.name} · <b>¥${fmt(Number(seg.dataset.amt))}</b> · ${seg.dataset.pct}%`;
  tip.style.left = `${e.clientX}px`;
  tip.style.top = `${e.clientY}px`;
  tip.classList.add('show');
});
stackEl.addEventListener('mouseleave', () => tip.classList.remove('show'));

/* ---------------- 复制预算单 ---------------- */
function buildSheet() {
  const r = current || calc();
  const lines = [];
  lines.push('──────── 装算 · 装修预算估算单 ────────');
  lines.push(`建筑面积 ${state.area}㎡ · ${r.L.name}（${r.L.hint.split('·')[1].trim()}）· ${r.G.name} · ${r.C.name} · ${r.D.name} · ${r.AG.name}`);
  lines.push(`生成时间 2026-12 工费行情 · 价格仅供参考`);
  lines.push('');
  r.cats.forEach((c, i) => {
    const pct = ((c.total / r.total) * 100).toFixed(1);
    lines.push(`${'一二三四五六'[i]}、${c.name}　¥${fmt(c.total)}（${pct}%）`);
    c.rows.forEach((x) => {
      lines.push(`　· ${x.name}｜${x.qty}｜¥${fmt(x.amt)}`);
    });
    lines.push('');
  });
  lines.push(`预估总价：¥${fmt(r.total)}（折合 ¥${fmt(r.perSqm)}/㎡）`);
  lines.push('─────────────────────────────');
  lines.push('装算 ZHUANGSUAN · 虚构演示模板，价格仅供参考，实际报价以量房与施工图为准。');
  return lines.join('\n');
}
function copySheet() {
  const text = buildSheet();
  const done = () => toast('预算单已复制到剪贴板，可直接粘贴发送');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else fallbackCopy(text, done);
}
function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;opacity:0;top:0';
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand('copy'); done(); } catch { toast('复制失败，请手动截图保存'); }
  ta.remove();
}
$('#copyBtn').addEventListener('click', copySheet);
$('#copyTop').addEventListener('click', copySheet);

/* ---------------- toast ---------------- */
let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
}

/* ---------------- 导航 ---------------- */
const topEl = $('#top');
window.addEventListener('scroll', () => {
  topEl.classList.toggle('scrolled', window.scrollY > 8);
}, { passive: true });
const burger = $('#burger');
const nav = $('#nav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open ? 'true' : 'false');
});
$$('#nav a').forEach((a) => a.addEventListener('click', () => {
  nav.classList.remove('open');
  burger.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
}));

/* scrollspy */
const spyLinks = $$('#nav a');
const spyTargets = spyLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      spyLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${en.target.id}`));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  spyTargets.forEach((t) => spy.observe(t));
}

/* 入场动画 */
if ('IntersectionObserver' in window && !REDUCED) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  const observeReveals = () => $$('.reveal:not(.in)').forEach((el) => io.observe(el));
  observeReveals();
  window.__observeReveals = observeReveals;
} else {
  $$('.reveal').forEach((el) => el.classList.add('in'));
}

/* ---------------- 订阅 ---------------- */
$('#nlForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('#nlEmail');
  const msg = $('#nlMsg');
  const v = input.value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
    msg.textContent = '订阅成功，12 月行情月报将在本周五发出';
    msg.className = 'nl-msg ok';
    input.value = '';
    toast('订阅成功，感谢关注工费行情');
  } else {
    msg.textContent = '邮箱格式好像不太对，再检查一下';
    msg.className = 'nl-msg err';
    input.focus();
  }
});

/* ---------------- 初始化 ---------------- */
buildCards();
areaRange.style.setProperty('--fill', `${((state.area - 50) / 130) * 100}%`);
recalc();
if (window.__observeReveals) window.__observeReveals();
