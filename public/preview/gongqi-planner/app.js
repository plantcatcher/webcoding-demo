/* 工期通 GONGQITONG · 装修施工工期规划台 demo（数据为演示参考值） */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- 基础工具 ---------------- */
const DAY = 86400000;
function addDays(d, n) { const r = new Date(d.getFullYear(), d.getMonth(), d.getDate()); r.setDate(r.getDate() + n); return r; }
function diffDays(a, b) { return Math.round((stripTime(b) - stripTime(a)) / DAY); }
function stripTime(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
function fmtMD(d) { return `${d.getMonth() + 1}月${d.getDate()}日`; }
function fmtYMD(d) { return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`; }
function fmtInput(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function wd(d) { return '日一二三四五六'[d.getDay()]; }
function nextMonday(from) { const d = stripTime(from); const add = (8 - d.getDay()) % 7 || 7; return addDays(d, add); }

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200);
}
function countUp(el, target, dur = 900) {
  if (REDUCED) { el.textContent = target; return; }
  const from = parseInt(el.textContent, 10) || 0;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min(1, (now - start) / dur);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(from + (target - from) * e);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------------- 数据：8 大施工阶段 ---------------- */
/* base: 90㎡ / 标准队基准天数；min/max: 天数下限上限；crit: 关键路径 */
const PHASES = [
  {
    key: 'chaigai', name: '拆改新建', base: 5, min: 2, max: 10, crit: false,
    tips: ['拆改前确认承重墙与梁柱位置，承重结构严禁拆改', '提前到物业报备并办理施工许可证', '新建墙体每隔 50cm 植入拉结筋，顶部斜砌'],
    subs: [['成品保护与围挡', 1], ['拆除旧墙与铲墙皮', 2], ['新建墙体砌筑', 1.5], ['建筑垃圾清运', 0.5]],
  },
  {
    key: 'shuidian', name: '水电改造', base: 9, min: 5, max: 16, crit: true,
    tips: ['水电走顶不走地，后期维修不砸砖', '拍照留存管线走向图，贴砖前再拍一次', '水管试压 0.8MPa 保压 30 分钟，压降 ≤0.05 为合格'],
    subs: [['弹线定位与交底', 1], ['开槽与打孔', 1.5], ['布管穿线与并线', 4], ['水管试压检测', 1], ['封槽找平', 1.5]],
  },
  {
    key: 'fangshui', name: '防水闭水', base: 5, min: 4, max: 8, crit: false,
    tips: ['卫生间墙面防水至少 1.8m，淋浴区到顶更稳妥', '闭水试验蓄水 48 小时，约楼下邻居共同确认', '门槛石下方做止水墩，阻断水汽外渗'],
    subs: [['基层清理与找平', 1], ['第一遍防水涂刷', 1], ['第二遍交叉涂刷', 1], ['闭水试验 48h', 2]],
  },
  {
    key: 'nimu', name: '泥木工程', base: 16, min: 9, max: 28, crit: true,
    tips: ['瓷砖浸砖 2 小时以上，铺贴留缝 1.5–2mm 便于美缝', '吊顶用轻钢龙骨，转角处整板 L 型切割防开裂', '木地板铺贴前地面含水率需低于 12%'],
    subs: [['墙地砖铺贴', 7], ['地面找平与养护', 3], ['吊顶与隔墙基层', 4], ['门窗套与柜体基层', 2]],
  },
  {
    key: 'youqi', name: '油漆工程', base: 11, min: 7, max: 18, crit: false,
    tips: ['一遍底漆两遍面漆，每遍间隔至少 4 小时', '阴雨天与低温天适当延长干燥时间', '验收时在侧光下检查流坠、刷痕与色差'],
    subs: [['墙固与基层处理', 2], ['三遍腻子批刮', 4], ['打磨修整', 2], ['底漆与两遍面漆', 3]],
  },
  {
    key: 'anzhuang', name: '安装阶段', base: 9, min: 5, max: 15, crit: true,
    tips: ['橱柜安装前完成复尺，误差超过 5mm 返厂调整', '木门安装后开合测试 10 次，无异响无下垂', '开关面板与灯具通电逐一测试，相位不接反'],
    subs: [['橱柜与台面安装', 2], ['木门与地板安装', 3], ['洁具卫浴安装', 2], ['开关面板与灯具', 1], ['五金与收尾', 1]],
  },
  {
    key: 'ruanzhuang', name: '软装进场', base: 4, min: 2, max: 8, crit: false,
    tips: ['家具进场前先做一次粗保洁，避免二次污染', '大型家具核对电梯与楼道转弯尺寸', '窗帘建议在甲醛检测后安装，少吸附'],
    subs: [['家具进场与组装', 2], ['窗帘与灯具调试', 1], ['家电送货安装', 1]],
  },
  {
    key: 'kaihuang', name: '开荒保洁', base: 2, min: 1, max: 4, crit: false,
    tips: ['玻璃胶完全固化后再做保洁，一般需 24 小时', '开荒保洁按建筑面积计价，提前谈好包含项目', '保洁后开窗通风，安排甲醛检测'],
    subs: [['建筑垃圾与粉尘清理', 1], ['玻璃与五金精保洁', 1]],
  },
];

/* ---------------- 数据：主材 ---------------- */
/* anchor: 用料节点（phase 名 + at 该阶段第几天）；lead: 订货周期天数 */
const MATERIALS = [
  { key: 'cabinet', name: '橱柜', icon: '🗄️', lead: 30, custom: true, phase: 'anzhuang', at: 1, note: '泥木贴砖后复尺' },
  { key: 'door', name: '木门', icon: '🚪', lead: 25, custom: true, phase: 'anzhuang', at: 3, note: '门洞找平后复尺' },
  { key: 'tile', name: '瓷砖', icon: '◻️', lead: 7, custom: false, phase: 'nimu', at: 0, note: '含 5% 损耗量' },
  { key: 'latex', name: '乳胶漆', icon: '🪣', lead: 3, custom: false, phase: 'youqi', at: 5, note: '底漆+面漆配套' },
  { key: 'floor', name: '地板', icon: '🪵', lead: 10, custom: false, phase: 'anzhuang', at: 3, note: '到场静置 48h' },
  { key: 'sanitary', name: '洁具卫浴', icon: '🚿', lead: 7, custom: false, phase: 'anzhuang', at: 4, note: '核对坑距与角阀' },
  { key: 'switch', name: '开关面板', icon: '🔘', lead: 5, custom: false, phase: 'anzhuang', at: 6, note: '按点位图下单' },
  { key: 'sealant', name: '美缝剂', icon: '🖊️', lead: 3, custom: false, phase: 'nimu', at: 7, note: '贴砖完工后施工' },
];

/* ---------------- 数据：验收清单 ---------------- */
const CHECKS = {
  chaigai: ['承重墙、梁柱未动，拆改方案与物业报备一致', '新旧墙体交接处挂钢丝网，防止后期开裂', '顶部斜砌压顶，门洞上方加过梁', '建筑垃圾袋装清运，楼道电梯成品保护到位'],
  shuidian: ['水管试压 0.8MPa 保压 30 分钟，压降 ≤0.05MPa', '强弱电分管分色，交叉处包锡纸防干扰', '插座相位正确，漏电保护器试跳正常', '管线走向拍照留档，尺寸标注完整', '封槽用水泥砂浆分层填补，无空鼓'],
  fangshui: ['闭水试验 48 小时，楼下顶面无渗漏', '管根、地漏周边做防水加强层', '门槛石下方止水墩浇筑到位', '墙面防水高度达标，涂刷无漏刷透底'],
  nimu: ['瓷砖平整度误差 ≤2mm，缝宽一致', '空鼓率不超过 5%，边角无崩瓷', '吊顶转角整板 L 型切割，接缝错开', '龙骨间距合规，自攻螺钉做防锈处理', '地面找平含水率达标，无起砂'],
  youqi: ['一遍底漆两遍面漆，遍数不少刷', '腻子干透后打磨，含水率低于 10%', '侧光检查无流坠、刷痕与明显色差', '阴阳角顺直，分色线整齐'],
  anzhuang: ['台面接缝严密，挡水条打胶连续平滑', '木门开合无异响，门缝均匀不刮地', '洁具打胶饱满，通水测试无渗漏', '开关面板通电全测，灯具无频闪', '地板行走无松动异响，伸缩缝预留到位'],
  ruanzhuang: ['家具进场核对清单，包装完好无损', '柜体与墙面固定防倾倒，五金齐全', '窗帘轨道顺滑，遮光度符合约定', '家电通电试机，说明书保修卡归档'],
  kaihuang: ['玻璃无划痕，窗框缝隙无水泥残留', '瓷砖与石材表面无胶渍漆点', '地漏通畅无堵塞，下水速度正常', '全屋通风，预约甲醛检测'],
};

/* ---------------- 数据：FAQ ---------------- */
const FAQS = [
  {
    q: '冬天油漆为什么要多晾几天？',
    a: '乳胶漆的成膜温度一般在 <b>5℃ 以上</b>，温度越低，水分蒸发越慢、成膜越不完整。低温下赶着刷第二遍，容易出现开裂、粉化和色差。冬季施工建议每遍间隔从 4 小时延长到 8–12 小时，腻子也要彻底干透再打磨，必要时用取暖设备把室温维持在 10℃ 左右——但别对着墙面直吹，会开裂。',
  },
  {
    q: '定制橱柜为什么要复尺？复尺晚了会怎样？',
    a: '橱柜下单时量的只是毛坯或半成品的尺寸，<b>贴完砖、找平之后，墙地实际尺寸会变</b>——瓷砖加粘结层能让墙面「长胖」2–3cm。不复尺直接生产，台面可能卡不进墙角、吊柜顶到烟管。正确节奏是：水电交底时初量出图 → 泥木完工后复尺确认 → 下单生产约 30 天。复尺晚一天，橱柜到货就晚一天，整个安装阶段都得往后挪。',
  },
  {
    q: '老房翻新为什么工期更不可控？',
    a: '因为老房的麻烦<b>全藏在墙体里面</b>：拆开才发现的锈蚀水管、铝线老化、墙面空鼓层、预制板结构不能开槽……每一样都要临时变更方案。经验法则是：老房翻新在标准工期上<b>预留 15%–20% 的机动天</b>，拆改阶段多留 3–5 天，并且合同里写清「隐蔽工程变更」的计价方式，避免边干边加价。',
  },
  {
    q: '工期延误了，违约金一般怎么算？',
    a: '主流装修合同约定的是<b>按日赔付，通常是合同总价的 0.3‰–1‰ 每天</b>，并设有上限（多为 5%–10%）。签合同时注意三点：一，工期写「自然日」还是「工作日」，差别约 30%；二，主材由谁供应——你自购的主材迟到，工期顺延责任在你；三，把「延期赔付」和「增项签证」分开写，防止施工方用增项工期抵扣延误天数。',
  },
  {
    q: '主材为什么要「最迟下单日」？提前买不行吗？',
    a: '提前买当然行，但要算好<b>仓储和二次搬运成本</b>：瓷砖提前一个月到场，占地方还容易磕碰；地板早到场受潮变形，责任说不清。真正不能晚的是定制品——橱柜、木门生产周期 25–30 天，<b>下单晚一天，安装就晚一天</b>，而安装阶段在关键路径上，会直接顶到完工日。所以主材表按「到货不早于使用前一周、下单不晚于截止日」来排最经济。',
  },
  {
    q: '水电改造为什么总被说是「利润大头」？',
    a: '因为水电按米计价、<b>单价低但总量模糊</b>：一米线管几十块不起眼，全屋走下来轻松上万。常见套路是横平竖直绕远路、能走顶不走地多计费、报价按「实做实算」留口子。对策：签约前确定点位图并<b>约定总价包干或上浮不超过 10%</b>，验收时对照点位图核量，米数自己拿卷尺复核一遍。',
  },
];

/* ---------------- 状态 ---------------- */
const state = {
  startDate: nextMonday(new Date()),
  area: 90,
  factor: 1,
  phases: [],      // 计算后: {key,name,days,start,end,crit,tips,subs}
  openSub: null,   // 展开的子任务阶段 key
  matStatus: {},   // key -> 0/1/2
  checks: {},      // `${phase}:${i}` -> true
};
try {
  state.matStatus = JSON.parse(localStorage.getItem('gqt_mat_v1') || '{}');
  state.checks = JSON.parse(localStorage.getItem('gqt_check_v1') || '{}');
} catch { /* 忽略损坏的本地数据 */ }

/* ---------------- 排期计算 ---------------- */
function computeSchedule() {
  const scale = (state.area / 90) * state.factor;
  let cursor = 0; // 距开工的天数偏移
  state.phases = PHASES.map((p) => {
    let days = Math.round(p.base * scale);
    days = Math.max(p.min, Math.min(p.max, days));
    let start = cursor;
    if (p.key === 'anzhuang') start = Math.max(0, cursor - 2); // 安装准备与油漆收尾交叠 2 天
    const end = start + days;
    cursor = end;
    return { ...p, days, start, end };
  });
  state.totalDays = cursor;
  state.endDate = addDays(state.startDate, cursor);
}

/* ---------------- KPI ---------------- */
function renderKPI() {
  countUp($('#kpiDays'), state.totalDays);
  countUp($('#kpiMat'), MATERIALS.length);
  $('#kpiEnd').textContent = fmtMD(state.endDate);
  const overlap = Math.max(0, state.phases.reduce((s, p) => s + p.days, 0) - state.totalDays);
  $('#kpiDaysSub').textContent = overlap ? `含工序搭接 ${overlap} 天 · ${Math.ceil(state.totalDays / 7)} 周` : `约 ${Math.ceil(state.totalDays / 7)} 周`;
  $('#kpiEndSub').textContent = `${state.endDate.getFullYear()} 年 · 周${wd(state.endDate)}`;
  $('#kpiMatSub').textContent = `其中 ${MATERIALS.filter(m => m.custom).length} 项为长周期定制品`;
}

/* ---------------- 甘特图 ---------------- */
const GANTT_STICKY_PAD = 8; // 时间轴前后留白天数
function buildGanttSkeleton() {
  // 时间轴范围：开工前 1 天 → 完工后 1 周（便于今日线与周末纹完整显示）
  const axisStart = addDays(state.startDate, -1);
  const axisEnd = addDays(state.endDate, 6);
  const totalAxis = diffDays(axisStart, axisEnd);
  state.axisStart = axisStart;
  state.totalAxis = totalAxis;

  // 周刻度（7 天一列，最后一列按实际剩余天数收窄，保证与轨道宽度对齐）
  const weeks = Math.ceil(totalAxis / 7);
  const weekCols = Array.from({ length: weeks }, (_, w) => Math.min(7, totalAxis - w * 7));

  // 月份分组：逐日累加，边界处换列，与周刻度逐日对齐
  const months = [];
  for (let d = 0; d < totalAxis; d++) {
    const dt = addDays(axisStart, d);
    const label = `${dt.getFullYear()}年${dt.getMonth() + 1}月`;
    if (months.length && months[months.length - 1].label === label) months[months.length - 1].days += 1;
    else months.push({ label, days: 1 });
  }

  const rowsHtml = state.phases.map((p, i) => `
    <div class="g-row" data-key="${p.key}">
      <div class="g-rowhead ${p.crit ? 'crit' : ''}">
        <span class="ph-idx">${i + 1}</span>
        <span class="ph-name">${p.name}</span>
        <span class="ph-days">${p.days} 天</span>
      </div>
      <div class="g-track" data-key="${p.key}"></div>
    </div>
    <div class="g-sub" data-key="${p.key}">
      <div class="g-sub-fill"></div>
      <div class="g-sub-track"></div>
    </div>`).join('');

  $('#ganttInner').innerHTML = `
    <div class="g-row g-headrow">
      <div class="g-rowhead"><span>阶段 / 时间轴</span></div>
      <div style="flex:none">
        <div class="g-months" style="margin-left:0">${months.map(m => `<div class="g-month" style="width:calc(var(--dayw) * ${m.days})">${m.label}</div>`).join('')}</div>
        <div class="g-weeks" style="margin-left:0">${weekCols.map((len, w) => {
          const ws = addDays(axisStart, w * 7);
          return `<div class="g-weekline" style="width:calc(var(--dayw) * ${len})">W${w + 1} · ${ws.getMonth() + 1}/${ws.getDate()}</div>`;
        }).join('')}</div>
      </div>
    </div>
    <div class="g-body">${rowsHtml}</div>`;

  // 各 row track 尺寸 & 周末纹 & 今日线 & 工期条
  const dayW = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dayw')) || 13;
  state.dayW = dayW;
  const trackW = totalAxis * dayW;
  const today = stripTime(new Date());
  const todayOff = diffDays(axisStart, today);

  $$('.g-track').forEach((track) => {
    track.style.width = trackW + 'px';
    // 周末底纹
    let bg = '';
    for (let d = 0; d < totalAxis; d++) {
      const dt = addDays(axisStart, d);
      if (dt.getDay() === 0 || dt.getDay() === 6) {
        bg += `<span class="g-weekend-bg" style="left:${d * dayW}px;width:${dayW}px"></span>`;
      }
    }
    // 今日线
    if (todayOff >= 0 && todayOff <= totalAxis) {
      bg += `<span class="g-todayline" style="left:${todayOff * dayW}px"></span>`;
    }
    const p = state.phases.find((x) => x.key === track.dataset.key);
    const offDays = diffDays(axisStart, addDays(state.startDate, p.start));
    const left = offDays * dayW;
    const width = Math.max(p.days * dayW - 3, 26);
    track.innerHTML = bg + `
      <div class="g-bar ${p.crit ? 'crit' : ''}" role="button" tabindex="0" data-key="${p.key}"
        style="left:${left}px;width:${width}px" aria-label="${p.name}，${p.days}天，点击展开子任务">
        <span class="bar-label">${p.days} 天</span><span class="bar-caret">▾</span>
      </div>`;
  });

  // 子任务轨道宽度
  $$('.g-sub-track').forEach((t) => { t.style.width = trackW + 'px'; });

  // 工期条事件
  $$('.g-bar').forEach((bar) => {
    const key = bar.dataset.key;
    const p = state.phases.find((x) => x.key === key);
    bar.addEventListener('click', () => toggleSub(key));
    bar.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleSub(key); } });
    bar.addEventListener('mouseenter', () => showTip(p, bar));
    bar.addEventListener('mouseleave', hideTip);
  });

  // 入场/重排动画：逐行错峰
  if (!REDUCED) {
    $$('.g-bar').forEach((bar, i) => {
      bar.classList.add('anim-in');
      bar.style.animationDelay = `${i * 55}ms`;
    });
  }

  // 恢复已展开的子任务
  if (state.openSub) renderSub(state.openSub, true);
}

function subSchedule(p) {
  // 子任务天数：按占比分配，至少 1 天（除尾项可舍入），总和=阶段天数
  const total = p.subs.reduce((s, x) => s + x[1], 0);
  const out = [];
  let used = 0;
  p.subs.forEach(([name, w], i) => {
    let d;
    if (i === p.subs.length - 1) d = Math.max(1, p.days - used);
    else d = Math.max(1, Math.round(p.days * w / total));
    used += d;
    out.push({ name, days: d, start: out.length ? out[out.length - 1].end : 0, end: (out.length ? out[out.length - 1].end : 0) + d });
  });
  return out;
}

function renderSub(key, instant = false) {
  const p = state.phases.find((x) => x.key === key);
  const subEl = $(`.g-sub[data-key="${key}"]`);
  const track = $('.g-sub-track', subEl);
  const axisStart = state.axisStart;
  const dayW = state.dayW;
  const subs = subSchedule(p);
  track.innerHTML = subs.map((s) => {
    const absStart = addDays(state.startDate, p.start + s.start);
    const left = diffDays(axisStart, absStart) * dayW;
    const width = Math.max(s.days * dayW - 2, 22);
    return `<div class="sub-row ${p.crit ? 'crit' : ''}">
      <span class="sub-bar" style="left:${left}px;width:${width}px">${s.days}天</span>
      <span class="sub-name" style="left:${left + width + 8}px">${s.name} · ${fmtMD(absStart)}</span>
    </div>`;
  }).join('');
  if (instant) subEl.style.transition = 'none';
  subEl.classList.add('open');
  $(`.g-bar[data-key="${key}"]`)?.classList.add('open');
  if (instant) requestAnimationFrame(() => { subEl.style.transition = ''; });
}

function toggleSub(key) {
  const subEl = $(`.g-sub[data-key="${key}"]`);
  const bar = $(`.g-bar[data-key="${key}"]`);
  if (state.openSub === key) {
    subEl.classList.remove('open'); bar.classList.remove('open');
    state.openSub = null;
    return;
  }
  if (state.openSub) {
    $(`.g-sub[data-key="${state.openSub}"]`)?.classList.remove('open');
    $(`.g-bar[data-key="${state.openSub}"]`)?.classList.remove('open');
  }
  state.openSub = key;
  renderSub(key);
}

/* tooltip */
function showTip(p, bar) {
  const tip = $('#ganttTip');
  const s = addDays(state.startDate, p.start);
  const e = addDays(state.startDate, p.end);
  tip.innerHTML = `<b>${p.name} · ${p.days} 天</b>
    <span class="tip-dates">${fmtYMD(s)}（周${wd(s)}） → ${fmtYMD(e)}（周${wd(e)}）</span>
    <ul>${p.tips.map(t => `<li>${t}</li>`).join('')}</ul>
    ${p.crit ? '<span class="tip-crit">关键路径 · 延误将顺延完工日</span>' : ''}`;
  tip.hidden = false;
  const r = bar.getBoundingClientRect();
  const tw = 264, th = tip.offsetHeight || 200;
  let x = r.left + r.width / 2 - tw / 2;
  x = Math.max(8, Math.min(x, innerWidth - tw - 8));
  let y = r.top - th - 12;
  if (y < 70) y = r.bottom + 12;
  tip.style.left = x + 'px';
  tip.style.top = y + 'px';
  requestAnimationFrame(() => tip.classList.add('show'));
}
function hideTip() {
  const tip = $('#ganttTip');
  tip.classList.remove('show');
  setTimeout(() => { if (!tip.classList.contains('show')) tip.hidden = true; }, 180);
}

/* ---------------- 主材表 ---------------- */
function materialDates(m) {
  const p = state.phases.find((x) => x.key === m.phase);
  const useDate = addDays(state.startDate, p.start + m.at);
  const orderBy = addDays(useDate, -m.lead);
  const arrive = addDays(useDate, -2);
  return { useDate, orderBy, arrive, phaseName: p.name };
}

function renderMaterials() {
  const today = stripTime(new Date());
  const rows = MATERIALS.map((m) => {
    const d = materialDates(m);
    const st = state.matStatus[m.key] || 0;
    const daysToArrive = diffDays(today, d.arrive);
    const urgent = st < 2 && daysToArrive >= 0 && daysToArrive <= 7;
    const stTxt = ['未订', '已订', '已到货'][st];
    return `<tr class="${st === 2 ? 'arrived' : ''}" data-key="${m.key}">
      <td><span class="mat-name"><span class="mat-ico">${m.icon}</span>${m.name}${m.custom ? '<span class="mat-custom">定制</span>' : ''}</span></td>
      <td class="mat-lead">${m.lead} 天</td>
      <td class="mat-date">${fmtMD(d.orderBy)}<small>周${wd(d.orderBy)}${diffDays(today, d.orderBy) < 0 && st === 0 ? ' · 已逾期' : ''}</small></td>
      <td class="mat-date">${fmtMD(d.arrive)}<small>${m.note}${urgent ? '<span class="urge">催单</span>' : ''}</small></td>
      <td class="mat-stage">${d.phaseName}</td>
      <td class="c-status"><button class="st-btn s${st}" data-key="${m.key}">${stTxt}</button></td>
    </tr>`;
  }).join('');
  $('#matBody').innerHTML = rows;

  // 移动端卡片
  $('#matCards').innerHTML = MATERIALS.map((m) => {
    const d = materialDates(m);
    const st = state.matStatus[m.key] || 0;
    const daysToArrive = diffDays(today, d.arrive);
    const urgent = st < 2 && daysToArrive >= 0 && daysToArrive <= 7;
    const stTxt = ['未订', '已订', '已到货'][st];
    return `<div class="matc ${st === 2 ? 'arrived' : ''}">
      <div class="matc-top"><span class="mat-ico">${m.icon}</span><b>${m.name}</b>${m.custom ? '<span class="mat-custom">定制</span>' : ''}${urgent ? '<span class="urge">催单</span>' : ''}
        <button class="st-btn s${st}" data-key="${m.key}">${stTxt}</button></div>
      <div class="matc-grid">
        <span>最迟下单<b>${fmtMD(d.orderBy)} · 周${wd(d.orderBy)}</b></span>
        <span>到货验收<b>${fmtMD(d.arrive)}</b></span>
        <span>订货周期<b>${m.lead} 天</b></span>
        <span>用途阶段<b>${d.phaseName}</b></span>
      </div>
    </div>`;
  }).join('');

  $$('.st-btn').forEach((btn) => btn.addEventListener('click', () => {
    const key = btn.dataset.key;
    const cur = state.matStatus[key] || 0;
    const nxt = (cur + 1) % 3;
    state.matStatus[key] = nxt;
    localStorage.setItem('gqt_mat_v1', JSON.stringify(state.matStatus));
    const name = MATERIALS.find((m) => m.key === key).name;
    toast(`${name} → ${['未订', '已订，等待到货', '已到货 ✓'][nxt]}`);
    renderMaterials();
  }));
}

/* ---------------- 验收清单 ---------------- */
function renderChecklist() {
  $('#checkList').innerHTML = PHASES.map((p, i) => {
    const items = CHECKS[p.key];
    return `<div class="acc" data-key="${p.key}">
      <button class="acc-head" aria-expanded="false">
        <span class="acc-ring">
          <svg viewBox="0 0 40 40"><circle class="ring-bg" cx="20" cy="20" r="16.5"/><circle class="ring-fg" cx="20" cy="20" r="16.5" stroke-dasharray="103.7" stroke-dashoffset="103.7"/></svg>
          <span class="ring-txt">0/${items.length}</span>
        </span>
        <span class="acc-title"><b>${['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧'][i]} ${p.name}</b><small>${items.length} 项验收要点</small></span>
        <span class="acc-badge">已验收</span>
        <span class="acc-caret">▾</span>
      </button>
      <div class="acc-body"><div class="acc-body-in">
        <ul class="acc-items">
          ${items.map((t, j) => `<li><label><input type="checkbox" data-ph="${p.key}" data-i="${j}"><span class="acc-cbox"></span><span class="acc-txt">${t}</span></label></li>`).join('')}
        </ul>
      </div></div>
    </div>`;
  }).join('');

  // 恢复勾选（label 内点击统一手动翻转，避免 label 激活行为与 change 重复触发）
  $$('#checkList input[type=checkbox]').forEach((cb) => {
    cb.checked = !!state.checks[`${cb.dataset.ph}:${cb.dataset.i}`];
    cb.addEventListener('change', () => {
      const k = `${cb.dataset.ph}:${cb.dataset.i}`;
      if (cb.checked) state.checks[k] = true; else delete state.checks[k];
      localStorage.setItem('gqt_check_v1', JSON.stringify(state.checks));
      updateAcc(cb.closest('.acc'));
      if (cb.checked) {
        const ph = PHASES.find((x) => x.key === cb.dataset.ph);
        const items = CHECKS[cb.dataset.ph];
        const done = items.every((_, j) => state.checks[`${cb.dataset.ph}:${j}`]);
        if (done) toast(`${ph.name} 全部验收完成 ✓ 记得拍照留档`);
      }
    });
    const label = cb.closest('label');
    if (label) label.addEventListener('click', (e) => {
      if (e.target === cb) return;
      e.preventDefault();
      cb.checked = !cb.checked;
      cb.dispatchEvent(new Event('change'));
    });
  });
  $$('#checkList .acc').forEach((acc) => {
    $('.acc-head', acc).addEventListener('click', () => {
      const open = acc.classList.toggle('open');
      $('.acc-head', acc).setAttribute('aria-expanded', open);
    });
    updateAcc(acc);
  });
}

function updateAcc(acc) {
  const key = acc.dataset.key;
  const items = CHECKS[key];
  const done = items.filter((_, j) => state.checks[`${key}:${j}`]).length;
  const ring = $('.ring-fg', acc);
  const C = 103.7;
  ring.style.strokeDashoffset = C - (C * done / items.length);
  $('.ring-txt', acc).textContent = `${done}/${items.length}`;
  acc.classList.toggle('done', done === items.length);
}

/* ---------------- FAQ ---------------- */
function renderFAQ() {
  $('#faqList').innerHTML = FAQS.map((f, i) => `
    <div class="faq">
      <button class="faq-q" aria-expanded="false">
        <span class="fq-num">${String(i + 1).padStart(2, '0')}</span>${f.q}<span class="fq-plus"></span>
      </button>
      <div class="faq-a"><div class="faq-a-in"><p>${f.a}</p></div></div>
    </div>`).join('');
  $$('.faq-q').forEach((q) => q.addEventListener('click', () => {
    const faq = q.closest('.faq');
    const open = faq.classList.toggle('open');
    q.setAttribute('aria-expanded', open);
  }));
}

/* ---------------- 控制条 ---------------- */
function syncRangeFill() {
  const r = $('#area');
  const pct = ((r.value - r.min) / (r.max - r.min)) * 100;
  r.style.setProperty('--fill', pct + '%');
  $('#areaOut').textContent = `${r.value} ㎡`;
}

function regenerate(silent = false) {
  computeSchedule();
  renderKPI();
  buildGanttSkeleton();
  renderMaterials();
  hideTip();
  if (!silent) toast(`已生成新排期 · 总工期 ${state.totalDays} 天，${fmtMD(state.endDate)} 完工`);
}

function initControls() {
  const dateInput = $('#startDate');
  dateInput.value = fmtInput(state.startDate);
  dateInput.min = fmtInput(new Date());
  dateInput.addEventListener('change', () => {
    if (!dateInput.value) return;
    const [y, m, d] = dateInput.value.split('-').map(Number);
    state.startDate = new Date(y, m - 1, d);
    regenerate(true);
    toast(`开工日期调整为 ${fmtMD(state.startDate)} · 周${wd(state.startDate)}`);
  });
  $('#area').addEventListener('input', () => {
    state.area = +$('#area').value;
    syncRangeFill();
    regenerate(true);
  });
  syncRangeFill();
  $$('.crew').forEach((btn) => btn.addEventListener('click', () => {
    $$('.crew').forEach((b) => { b.classList.remove('is-active'); b.setAttribute('aria-checked', 'false'); });
    btn.classList.add('is-active');
    btn.setAttribute('aria-checked', 'true');
    state.factor = parseFloat(btn.dataset.f);
    regenerate(true);
    toast(`已切换为「${btn.firstChild.textContent}」· 系数 ×${state.factor}`);
  }));
  $('#regenBtn').addEventListener('click', () => regenerate(false));
}

/* ---------------- 导航 / scrollspy / 入场 ---------------- */
function initNav() {
  const burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });
  $$('#nav a').forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('open'); burger.classList.remove('open');
  }));
  addEventListener('scroll', () => $('#top').classList.toggle('scrolled', scrollY > 8), { passive: true });

  // scrollspy
  const links = $$('#nav a');
  const secs = ['gantt', 'materials', 'checklist', 'faq'].map((id) => document.getElementById(id));
  const spy = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((l) => l.classList.toggle('on', l.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach((s) => s && spy.observe(s));

  // 入场动画
  if (!REDUCED) {
    $$('.sec-head, .ctl-board, .gantt-card, .mat-card, .acc, .faq').forEach((el) => el.classList.add('reveal'));
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12 });
    $$('.reveal').forEach((el) => io.observe(el));
  }
}

/* ---------------- init ---------------- */
function init() {
  initControls();
  computeSchedule();
  renderKPI();
  buildGanttSkeleton();
  renderMaterials();
  renderChecklist();
  renderFAQ();
  initNav();
}
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
