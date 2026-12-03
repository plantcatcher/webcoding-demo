/* 绿循 · 城市回收落地页 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 垃圾分类拖拽 ---------- */
const trashItems = [
  { emoji: '📰', name: '旧报纸', bin: 'recyclable' },
  { emoji: '🥬', name: '菜叶', bin: 'kitchen' },
  { emoji: '🔋', name: '废电池', bin: 'hazardous' },
  { emoji: '🥤', name: '塑料瓶', bin: 'recyclable' },
  { emoji: '🍚', name: '剩米饭', bin: 'kitchen' },
  { emoji: '💡', name: '旧灯管', bin: 'hazardous' },
  { emoji: '🗞️', name: '快递纸盒', bin: 'recyclable' },
  { emoji: '🚬', name: '烟蒂', bin: 'other' },
];
const binNames = { recyclable: '可回收物', kitchen: '厨余垃圾', hazardous: '有害垃圾', other: '其他垃圾' };
let sortScore = 0;
let pickedTrash = null;
function renderTrash() {
  $('#trashPool').innerHTML = trashItems.map((t, i) => `
    <div class="trash" data-i="${i}" draggable="true" role="button" tabindex="0" aria-label="${t.name}，拖到对应垃圾桶">
      <span class="emoji">${t.emoji}</span><small>${t.name}</small>
    </div>`).join('');
  $('#sortTotal').textContent = trashItems.length;
  $('#sortScore').textContent = sortScore;
}
function judgeTrash(i, bin) {
  const t = trashItems[i];
  if (!t || t.done) return;
  const feedback = $('#sortFeedback');
  const target = $(`.bin[data-bin="${bin}"]`);
  target.classList.remove('good', 'bad'); void target.offsetWidth;
  const right = t.bin === bin;
  target.classList.add(right ? 'good' : 'bad');
  if (right) {
    t.done = true; sortScore++;
    const el = $(`.trash[data-i="${i}"]`);
    if (el) el.classList.add('done');
    feedback.textContent = `✓ 正确！「${t.name}」属于${binNames[bin]}`;
    feedback.style.color = '';
  } else {
    feedback.textContent = `✗ 「${t.name}」不属于${binNames[bin]}，再试一次`;
    feedback.style.color = '#e07868';
  }
  $('#sortScore').textContent = sortScore;
  if (sortScore === trashItems.length) {
    feedback.textContent = `🎉 全部正确！你是今天的分类高手，得分 ${sortScore}/${trashItems.length}`;
    feedback.style.color = '';
    toast('分类全部正确，环保积分 +50');
  }
  pickedTrash = null;
  $$('.trash.picked').forEach((el) => el.classList.remove('picked'));
}
function initSort() {
  const pool = $('#trashPool');
  pool.addEventListener('dragstart', (e) => {
    const el = e.target.closest('.trash'); if (!el) return;
    e.dataTransfer.setData('text/plain', el.dataset.i);
    e.dataTransfer.effectAllowed = 'move';
    el.classList.add('dragging');
  });
  pool.addEventListener('dragend', (e) => {
    const el = e.target.closest('.trash'); if (el) el.classList.remove('dragging');
  });
  // 点选模式（手机友好）
  pool.addEventListener('click', (e) => {
    const el = e.target.closest('.trash'); if (!el) return;
    $$('.trash.picked').forEach((x) => x.classList.remove('picked'));
    pickedTrash = el.dataset.i;
    el.classList.add('picked');
    $('#sortHint').textContent = `已选中「${trashItems[+el.dataset.i].name}」，点击下方垃圾桶投入`;
  });
  pool.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest('.trash'); if (!el) return;
    e.preventDefault(); el.click();
  });
  $$('.bin').forEach((bin) => {
    bin.addEventListener('dragover', (e) => { e.preventDefault(); bin.classList.add('over'); });
    bin.addEventListener('dragleave', () => bin.classList.remove('over'));
    bin.addEventListener('drop', (e) => {
      e.preventDefault(); bin.classList.remove('over');
      judgeTrash(e.dataTransfer.getData('text/plain'), bin.dataset.bin);
    });
    bin.addEventListener('click', () => {
      if (pickedTrash === null) { toast('先点一个垃圾，再点垃圾桶'); return; }
      judgeTrash(pickedTrash, bin.dataset.bin);
      $('#sortHint').textContent = '按住垃圾拖进桶里，或点选垃圾再点桶';
    });
  });
  $('#sortReset').addEventListener('click', () => {
    sortScore = 0; pickedTrash = null; trashItems.forEach((t) => { t.done = false; });
    renderTrash();
    $('#sortFeedback').textContent = ''; $('#sortHint').textContent = '按住垃圾，拖进下方对应的垃圾桶';
  });
}

/* ---------- 积分计算器 ---------- */
const pointItems = [
  { key: 'paper', emoji: '📄', name: '废纸', rate: 12, carbon: .9, kg: 3 },
  { key: 'plastic', emoji: '🧴', name: '塑料瓶', rate: 18, carbon: 1.2, kg: 2 },
  { key: 'kitchen', emoji: '🍌', name: '厨余', rate: 8, carbon: .6, kg: 4 },
  { key: 'metal', emoji: '🥫', name: '金属罐', rate: 25, carbon: 2.1, kg: 1 },
];
function renderPointItems() {
  $('#pointItems').innerHTML = pointItems.map((p) => `
    <div class="point-item">
      <div class="pi-top"><b>${p.emoji} ${p.name} <small>${p.rate} 分/kg</small></b><span id="v-${p.key}">${p.kg} kg</span></div>
      <input type="range" data-k="${p.key}" min="0" max="10" value="${p.kg}" step="1" aria-label="${p.name}重量">
    </div>`).join('');
}
function calcPoints() {
  let points = 0, carbon = 0;
  pointItems.forEach((p) => {
    const el = $(`#pointItems input[data-k="${p.key}"]`);
    p.kg = +el.value;
    $(`#v-${p.key}`).textContent = p.kg + ' kg';
    points += p.kg * p.rate;
    carbon += p.kg * p.carbon;
  });
  const animate = (el, target, digits) => {
    const from = parseFloat(el.textContent) || 0;
    if (REDUCED) { el.textContent = target.toFixed(digits); return; }
    const t0 = performance.now(), dur = 380;
    (function step(t) {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = (from + (target - from) * (1 - Math.pow(1 - p, 3))).toFixed(digits);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  };
  animate($('#pointsOut'), points, 0);
  animate($('#carbonOut'), carbon, 1);
  animate($('#monthOut'), points * 4, 0);
  $('.pt-ring').style.background = `radial-gradient(circle,#235c3d 58%,transparent 60%),conic-gradient(var(--yellow) 0 ${Math.min(340, points / 5)}deg,rgba(255,255,255,.12) ${Math.min(340, points / 5)}deg 360deg)`;
}
$('#pointItems').addEventListener('input', calcPoints);

/* ---------- 回收点地图联动 ---------- */
const stations = [
  { id: 's1', name: '滨江社区回收站', addr: '安浦路 615 号 · 社区服务中心旁', time: '09:00–18:00', tag: '可回收 · 有害', ico: '♻️' },
  { id: 's2', name: '宁国路智能回收柜', addr: '宁国路地铁站 2 号口 · 24h 自助', time: '全天开放', tag: '纸类 · 塑料', ico: '🏪' },
  { id: 's3', name: '绿苑厨余处理点', addr: '绿苑路 88 号 · 小区东门内', time: '07:00–20:00', tag: '厨余专用', ico: '🍃' },
  { id: 's4', name: '杨浦再生资源站', addr: '河间路 1200 号 · 桥下停车场', time: '08:30–17:30', tag: '全品类', ico: '🏭' },
];
function renderStations() {
  $('#stationList').innerHTML = stations.map((s, i) => `
    <div class="station ${i === 0 ? 'active' : ''}" data-id="${s.id}">
      <span class="st-ico">${s.ico}</span>
      <div><b>${s.name}</b><small>${s.addr}<br>🕒 ${s.time}</small></div>
      <span class="st-tag">${s.tag}</span>
    </div>`).join('');
}
function selectStation(id) {
  $$('.station').forEach((el) => el.classList.toggle('active', el.dataset.id === id));
  $$('.map-pin').forEach((el) => el.classList.toggle('active', el.dataset.id === id));
  const s = stations.find((x) => x.id === id);
  if (s) toast(`已定位：${s.name}`);
}
$('#stationList').addEventListener('click', (e) => {
  const el = e.target.closest('.station'); if (el) selectStation(el.dataset.id);
});
$('#mapCanvas').addEventListener('click', (e) => {
  const el = e.target.closest('.map-pin'); if (el) selectStation(el.dataset.id);
});

/* ---------- 兑换进度 ---------- */
const rewardLevels = [
  { need: 500, name: '社区农场采摘券', desc: '500 积分 · 周末亲子采摘' },
  { need: 1000, name: '洗衣液 1 桶', desc: '1000 积分 · 社区便利店自提' },
  { need: 1500, name: '保温杯 1 只', desc: '1500 积分 · 绿循定制款' },
];
const basePoints = 860;
function renderReward() {
  const add = +$('#rewardRange').value;
  const total = basePoints + add;
  const level = [...rewardLevels].reverse().find((l) => total >= l.need) || rewardLevels[0];
  const pct = Math.min(100, Math.round(total / level.need * 100));
  $('#memberPoints').textContent = total.toLocaleString();
  $('#rewardName').textContent = level.name;
  $('#rewardDesc').textContent = level.desc;
  $('#progressFill').style.width = pct + '%';
  $('#progressNow').textContent = `${total} / ${level.need}`;
  $('#progressPct').textContent = pct + '%';
  $('#rewardLevels').innerHTML = rewardLevels.map((l) => `<span class="level ${total >= l.need ? 'active' : ''}">${l.need} 分 · ${l.name}</span>`).join('');
  $('#rewardTip').textContent = pct >= 100 ? '已达成！可以去社区站点兑换啦' : `再攒 ${level.need - total} 分，就能换走「${level.name}」`;
}
$('#rewardRange').addEventListener('input', renderReward);

/* ---------- 滚动数字 ---------- */
$$('[data-count]').forEach((el) => {
  const target = parseFloat(el.dataset.count);
  if (REDUCED) { el.textContent = target.toLocaleString() + '+'; return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      io.unobserve(el);
      const t0 = performance.now(), dur = 1300;
      (function step(t) {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString() + '+';
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: .4 });
  io.observe(el);
});

/* ---------- 全局 ---------- */
const onScroll = () => $('#top').classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
$('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));
$$('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));

renderTrash();
initSort();
renderPointItems();
calcPoints();
renderStations();
renderReward();
