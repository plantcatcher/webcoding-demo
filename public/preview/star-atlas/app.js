/* 星野天文社 · 星空科普落地页 */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 月相相位切换器 ---------- */
const phases = [
  { name: '新月', day: '初一', desc: '几乎不可见，是观测深空星云与银河的最佳时机。日落后不见月，整夜黑暗。' },
  { name: '蛾眉月', day: '初三', desc: '日落后西方低空一弯细月，像一枚被剪出的银钩，最适合拍摄月牙与地照。' },
  { name: '上弦月', day: '初七', desc: '半夜前可见，右半边亮。月亮在日落时位于正南，是辨认月面环形山的入门时机。' },
  { name: '盈凸月', day: '十一', desc: '日落时已在东南天空，亮面超过一半。月面明暗界线（晨昏线）细节最丰富。' },
  { name: '满月', day: '十五', desc: '整夜可见，日落后东方升起；月光较亮，适合观测月面细节与环形山阴影。' },
  { name: '亏凸月', day: '十九', desc: '日落后已从东南方升起，午夜后仍高挂天空，左半边逐渐被阴影吞噬。' },
  { name: '下弦月', day: '廿三', desc: '左半边亮，午夜后东方升起，日出时位于正南。凌晨观星的好搭档。' },
  { name: '残月', day: '廿七', desc: '日出前东方低空的一弯残月，晒不到月光的暗面偶尔会出现「旧月抱新月」。' },
];
// CSS 圆锥渐变模拟月相：亮面比例与朝向随相位变化
function moonShadow(i) {
  // i:0新月 1蛾眉 2上弦 3盈凸 4满月 5亏凸 6下弦 7残月
  if (i === 4) return 'none';
  if (i === 0) return 'linear-gradient(90deg,#1b2548,#1b2548)';
  const waxing = i < 4;
  const lit = [0, 0.12, 0.5, 0.82, 1, 0.82, 0.5, 0.12][i];
  const dark = 'rgba(20,28,58,.96)';
  if (lit === 0.5) {
    return waxing
      ? `linear-gradient(90deg,#f7edcd 50%,${dark} 50%)`
      : `linear-gradient(90deg,${dark} 50%,#f7edcd 50%)`;
  }
  // 用椭圆遮罩模拟凸/蛾眉月牙：亮区为椭圆与圆的交集形状
  const w = 100 - lit * 100;
  const left = waxing ? 0 : 100 - w;
  const ellipse = `radial-gradient(ellipse ${Math.max(2, (lit < 0.5 ? lit * 200 : 100 - w / 1.4))}% 50% at ${waxing ? '0% 50%' : '100% 50%'}, transparent 99%, ${dark} 100%)`;
  // 更稳定的做法：用叠加的暗色椭圆覆盖
  if (lit < 0.5) {
    return waxing
      ? `radial-gradient(ellipse ${Math.max(6, lit * 170)}% 50% at 0% 50%, transparent 99%, ${dark} 100%)`
      : `radial-gradient(ellipse ${Math.max(6, lit * 170)}% 50% at 100% 50%, transparent 99%, ${dark} 100%)`;
  }
  return waxing
    ? `linear-gradient(90deg,transparent ${w * 0.55}%,${dark} ${w * 0.55}%)`
    : `linear-gradient(90deg,${dark} ${100 - w * 0.55}%,transparent ${100 - w * 0.55}%)`;
}
function setPhase(i) {
  i = Math.max(0, Math.min(7, Number(i)));
  const p = phases[i];
  $('#moonName').textContent = p.name;
  $('#moonDay').textContent = p.day;
  $('#moonDesc').textContent = p.desc;
  $('#moonDisc').style.background = moonShadow(i);
  $('#phaseRange').value = i;
  $$('#phaseTicks button').forEach((b) => b.classList.toggle('active', +b.dataset.i === i));
}
function initMoon() {
  $('#phaseTicks').innerHTML = phases.map((p, i) => `<button type="button" data-i="${i}">${p.name}</button>`).join('');
  $('#phaseTicks').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    setPhase(b.dataset.i);
  });
  $('#phaseRange').addEventListener('input', (e) => setPhase(e.target.value));
  setPhase(4);
}

/* ---------- 星座 SVG 连线图 ---------- */
const constellations = [
  {
    key: 'ori', name: '猎户座', latin: 'ORION', season: '冬季 12–2 月', stars: 7,
    desc: '冬夜最容易认出的星座。三颗等距排开的腰带星指向一颗红、一颗蓝：参宿四是即将衰老的红超巨星，参宿七是炽热的蓝超巨星。腰带下方那团模糊的「小云」，就是猎户座大星云 M42——新恒星正在那里诞生。',
    points: [[120, 60], [220, 82], [160, 150], [200, 158], [240, 166], [110, 250], [250, 260]],
    edges: [[0, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]],
  },
  {
    key: 'uma', name: '北斗七星', latin: 'BIG DIPPER', season: '四季可见', stars: 7,
    desc: '它不是独立星座，而是大熊座的一部分。把勺口两颗星连线向外延长五倍，就能找到北极星——古人靠它在夜里辨认方向。西安的秋天，北斗勺子倒扣在西北方低空。',
    points: [[70, 200], [120, 170], [175, 160], [225, 185], [270, 175], [310, 205], [350, 245]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]],
  },
  {
    key: 'cys', name: '天鹅座', latin: 'CYGNUS', season: '夏秋 7–10 月', stars: 6,
    desc: '银河里一只展翅的天鹅。十字形的骨架叫「北十字」，天津四是它的尾羽，也是夏天最亮的星之一。用双筒镜沿银河扫过去，会撞见一连串疏散星团。',
    points: [[200, 30], [200, 100], [200, 175], [110, 110], [290, 105], [200, 250]],
    edges: [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5]],
  },
  {
    key: 'cas', name: '仙后座', latin: 'CASSIOPEIA', season: '秋季 9–11 月', stars: 5,
    desc: '一个横跨银河的 W 形。它的五颗亮星像一把被碰歪的椅子，和北斗分列北极星两侧——一个升起来，另一个就沉下去。1592 年第谷在此记录过一颗超新星。',
    points: [[60, 110], [130, 180], [200, 120], [270, 190], [340, 100]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
];
let currentConstel = 0;
function renderSkyMap() {
  const c = constellations[currentConstel];
  const svg = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet">
    ${c.edges.map(([a, b]) => `<line class="line" x1="${c.points[a][0]}" y1="${c.points[a][1]}" x2="${c.points[b][0]}" y2="${c.points[b][1]}"/>`).join('')}
    ${c.points.map((p, i) => `<circle class="star" data-i="${i}" cx="${p[0]}" cy="${p[1]}" r="${i === 0 ? 5.5 : 4}"/>`).join('')}
    <text class="label" x="14" y="285">${c.latin} · ${c.name}</text>
  </svg><div class="map-caption">✦ 点击星点探索 · 星图比例示意</div><div class="map-toast" id="mapToast"></div>`;
  const box = $('#skyMap');
  box.innerHTML = svg;
  // 触发连线点亮动画
  void box.offsetWidth;
  box.classList.add('lit');
  $$('.star', box).forEach((s) => s.addEventListener('click', () => {
    $$('.star', box).forEach((n) => n.classList.remove('on'));
    s.classList.add('on');
    const t = $('#mapToast');
    t.textContent = `${c.name} · 第 ${+s.dataset.i + 1} 颗星 · ${c.season}`;
    t.classList.add('show');
    clearTimeout(renderSkyMap.timer);
    renderSkyMap.timer = setTimeout(() => t.classList.remove('show'), 1700);
  }));
}
function selectConstel(i) {
  currentConstel = i;
  const c = constellations[i];
  $$('#constelTabs button').forEach((b) => b.classList.toggle('active', +b.dataset.i === i));
  $('#constelDetail').innerHTML = `<h3>${c.name}</h3><div class="latin">${c.latin}</div>
    <div class="facts"><span>✦ ${c.stars} 颗主星</span><span>✦ ${c.season}</span><span>✦ 肉眼可见</span></div>
    <p>${c.desc}</p>`;
  renderSkyMap();
}
function initConstel() {
  $('#constelTabs').innerHTML = constellations.map((c, i) => `<button type="button" data-i="${i}">${c.name}</button>`).join('');
  $('#constelTabs').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (b) selectConstel(b.dataset.i);
  });
  selectConstel(0);
}

/* ---------- 观星活动日历筛选 ---------- */
const events = [
  { date: '12', month: 8, type: 'meteor', title: '英仙座流星雨 · 城墙守夜', desc: '极大期每小时可达百颗，我们准备了躺椅与热姜茶，凌晨两点还有流星计数比赛。', time: '8 月 12 日 22:30 – 次日 03:00', place: '南门城墙观测点', spots: 12, tags: ['流星雨', '新手友好'], hot: true },
  { date: '23', month: 8, type: 'moon', title: '土星冲日 · 看见它的光环', desc: '一年中土星离地球最近的一夜。用 150 倍目镜，光环的卡西尼缝会像一条细线浮出来。', time: '8 月 23 日 21:00 – 23:30', place: '曲江池畔临时观测点', spots: 4, tags: ['行星', '望远镜'], hot: false },
  { date: '07', month: 9, type: 'deep', title: '银河核心 · 深空摄影夜', desc: '赤道仪跟踪两小时，教你把手机也拍出银河。带三脚架的朋友可现场蹭赤道仪。', time: '9 月 7 日 22:00 – 次日 02:00', place: '秦岭北麓 · 环山路集合', spots: 0, tags: ['深空', '摄影'], hot: true },
  { date: '21', month: 9, type: 'talk', title: '星空入门：从定位北极星开始', desc: '室内两小时，用天文软件带认秋季星空。讲完天台实地指星，下雨也不怕。', time: '9 月 21 日 19:00 – 21:00', place: '碑林科技馆三层', spots: 26, tags: ['讲座', '室内'], hot: false },
  { date: '13', month: 10, type: 'meteor', title: '猎户座流星雨 · 秋夜慢直播', desc: '流量不大但火流明亮，常留下持久余迹。适合安静地坐一晚上，等一颗慢慢划过。', time: '10 月 13 日 22:00 – 次日 02:30', place: '沣河生态景区东岸', spots: 18, tags: ['流星雨', '摄影'], hot: false },
  { date: '28', month: 10, type: 'moon', title: '月亮的「皱纹」：环形山观测', desc: '上弦前后晨昏线最立体。手绘一张月面图，带回去就是属于你的第一份观测记录。', time: '10 月 28 日 20:30 – 22:30', place: '南门城墙观测点', spots: 9, tags: ['月球', '手绘'], hot: false },
  { date: '17', month: 11, type: 'talk', title: '黑洞到底长什么样？', desc: '从事件视界到引力波，用三张真实照片讲清楚人类是如何「看见」黑洞的。', time: '11 月 17 日 19:30 – 21:30', place: '线上直播 · 报名后发链接', spots: 60, tags: ['讲座', '线上'], hot: false },
  { date: '22', month: 11, type: 'deep', title: '冬季银河 · 仙女座星系', desc: '肉眼可见的最远天体，光走了 250 万年。我们用大口径望远镜带你找到那团模糊的光斑。', time: '11 月 22 日 21:00 – 23:30', place: '秦岭北麓 · 环山路集合', spots: 6, tags: ['深空', '望远镜'], hot: false },
];
let eventFilter = 'all';
function renderEvents() {
  const month = $('#monthPick').value;
  const list = events.filter((e) => (eventFilter === 'all' || e.type === eventFilter) && (month === 'all' || String(e.month) === month));
  $('#eventEmpty').hidden = list.length > 0;
  $('#eventList').innerHTML = list.map((e, i) => `
    <article class="event-card" style="animation-delay:${REDUCED ? 0 : i * 45}ms">
      <div class="e-date"><b>${e.date}</b><span>${e.month} 月</span></div>
      <div class="e-main"><h3>${e.title}</h3><p>${e.time} · ${e.place}<br>${e.desc}</p>
        <div class="e-tags">${e.tags.map((t, k) => `<span class="${e.hot && k === 0 ? 'hot' : ''}">${t}</span>`).join('')}</div>
      </div>
      <div class="e-side"><span class="spots ${e.spots === 0 ? 'full' : ''}">${e.spots === 0 ? '已满员 · 可候补' : `余位 ${e.spots} 人`}</span>
        <button class="e-book" type="button" data-title="${e.title}" ${e.spots === 0 ? 'disabled' : ''}>${e.spots === 0 ? '加入候补' : '立即报名'}</button>
      </div>
    </article>`).join('');
  $$('.e-book').forEach((b) => b.addEventListener('click', () => {
    if (b.disabled) { toast('已加入候补名单，有空位第一时间通知你'); return; }
    toast(`已选中「${b.dataset.title}」，下滑填表即可锁定名额`);
    $('#join').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  }));
}
function initEvents() {
  $('#eventFilters').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    eventFilter = b.dataset.v;
    $$('#eventFilters button').forEach((n) => n.classList.toggle('active', n === b));
    renderEvents();
  });
  $('#monthPick').addEventListener('change', renderEvents);
  renderEvents();
}

/* ---------- 加入表单 ---------- */
function initForm() {
  $('#joinForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#jName'), phone = $('#jPhone'), city = $('#jCity'), interest = $('#jInterest');
    const err = $('#jError');
    [name, phone, city, interest].forEach((i) => i.classList.remove('err'));
    err.hidden = true;
    const fail = (input, msg) => { if (input) input.classList.add('err'); err.textContent = msg; err.hidden = false; if (input) input.focus(); };
    if (!name.value.trim()) return fail(name, '请填写你的昵称');
    if (!/^1[3-9]\d{9}$/.test(phone.value.trim())) return fail(phone, '请输入正确的 11 位手机号');
    if (!city.value) return fail(city, '请选择所在城市');
    if (!interest.value) return fail(interest, '请选一个最想看的方向');
    const btn = $('.join-submit'); btn.disabled = true; btn.textContent = '提交中…';
    setTimeout(() => {
      btn.disabled = false; btn.innerHTML = '提交申请 <span>✦</span>';
      $('#successText').innerHTML = `${name.value.trim()}，已为你登记「<b>${interest.value}</b>」方向<br>下一场观星夜的报名链接会发到 ${phone.value.slice(0, 3)}****${phone.value.slice(-4)}`;
      $('#successCode').textContent = 'XY' + String(Math.floor(100000 + Math.random() * 900000));
      $('#successMask').hidden = false;
      $('#joinForm').reset();
    }, 800);
  });
  $('#successClose').addEventListener('click', () => { $('#successMask').hidden = true; toast('今夜星光不问赶路人'); });
  $('#successMask').addEventListener('click', (e) => { if (e.target === e.currentTarget) $('#successMask').hidden = true; });
}

/* ---------- 全局：数字滚动、导航、入场 ---------- */
function countUp() {
  $$('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    if (REDUCED) { el.textContent = target >= 1000 ? target.toLocaleString() + '+' : target; return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(el);
        const t0 = performance.now();
        (function step(t) {
          const p = Math.min(1, (t - t0) / 1400);
          const v = target * (1 - Math.pow(1 - p, 3));
          el.textContent = Math.round(v) >= 1000 ? Math.round(v).toLocaleString() + '+' : Math.round(v);
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.4 });
    io.observe(el);
  });
}
function initGlobal() {
  const onScroll = () => $('#top').classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));
  if (!REDUCED) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    $$('.sec-head, .about-card, .event-card, .moon-info, .constel-panel, .join-form').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }
}
initMoon();
initConstel();
initEvents();
initForm();
countUp();
initGlobal();
