/* 夜市计划 · 市集活动落地页 */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 1900);
}

/* ---------- 摊位地图筛选 + 集章打卡 ---------- */
const stalls = [
  { id: 1, name: '铁板烧串', kind: 'food', emoji: '🍢', x: 18, y: 28, hot: true, owner: '老陈 · 摆摊第 11 年', desc: '摊主老陈以前是食堂厨师，招牌是孜然五花肉串。他说「火候到了，肉自己会说话」。', seal: '烟火气\n第一名' },
  { id: 2, name: '手作柠檬茶', kind: 'drink', emoji: '🍋', x: 44, y: 22, hot: false, owner: '小满 · 大学生创业', desc: '现锤香水柠檬，茶底每天现泡。杯子自带减 2 元，是夜市最早做环保的摊。', seal: '一口\n夏天' },
  { id: 3, name: '套圈游戏', kind: 'game', emoji: '🎯', x: 72, y: 30, hot: true, owner: '豆豆 · 夜市老玩家', desc: '十元十个圈，奖品是摊主自己捏的陶艺小物。据说有人一晚上套走三只陶瓷猫。', seal: '手气\n之王' },
  { id: 4, name: '旧物改造铺', kind: 'shop', emoji: '🧵', x: 88, y: 60, hot: false, owner: '林姐 · 旧衣再造', desc: '把旧牛仔裤改成托特包，把碎布拼成杯垫。每一件都只有一个，卖完就没了。', seal: '旧物\n新生' },
  { id: 5, name: '糖画摊', kind: 'food', emoji: '🍭', x: 64, y: 72, hot: false, owner: '吴叔 · 非遗手艺人', desc: '一勺糖浆在石板上几秒画出生肖。小朋友排最长的队，画坏了吴叔会重画一个。', seal: '甜到\n心里' },
  { id: 6, name: '精酿小酒馆', kind: 'drink', emoji: '🍺', x: 34, y: 76, hot: false, owner: '阿森 · 本地酿酒师', desc: '三款自酿：桂花小麦、陈皮世涛、荔枝酸啤。杯子印着夜市编号，可以带走。', seal: '微醺\n刚刚好' },
  { id: 7, name: '拍贴纸相机', kind: 'game', emoji: '📸', x: 12, y: 62, hot: false, owner: '咔嚓小队 · 两人组', desc: '当场拍照当场打印，贴纸边框是夜市手绘的灯笼图案。五分钟出片，当天限量 200 张。', seal: '留下\n这一夜' },
  { id: 8, name: '独立杂志摊', kind: 'shop', emoji: '📚', x: 80, y: 86, hot: false, owner: '小北 · 独立出版', desc: '六本本地创作者的小杂志，内容从城中村散步到菜市场观察。可以翻，可以聊。', seal: '纸上\n夜市' },
];
const kindName = { food: '吃', drink: '喝', game: '玩', shop: '买' };
let mapFilter = 'all', pickedStall = null, lastStallClick = { id: null, at: 0 };
const collected = new Set();

function renderMap() {
  const list = stalls.filter((s) => mapFilter === 'all' || s.kind === mapFilter);
  $('#bazaarMap').innerHTML = `<div class="map-path"></div>` + list.map((s, i) => `
    <div class="map-stall ${s.hot ? 'hot' : ''} ${pickedStall === s.id ? 'picked' : ''}" data-id="${s.id}" style="left:${s.x}%;top:${s.y}%;animation-delay:${REDUCED ? 0 : i * 45}ms" role="button" tabindex="0">
      <span class="m-emoji">${s.emoji}</span><b>${s.name}</b><small>${kindName[s.kind]}${collected.has(s.id) ? ' · 已盖章' : ''}</small>
    </div>`).join('');
  $$('.map-stall').forEach((el) => {
    const open = () => selectStall(+el.dataset.id);
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
}
function selectStall(id) {
  const s = stalls.find((x) => x.id === id); if (!s) return;
  // 同一摊位 1.2 秒内连点两次 = 盖章
  const now = Date.now();
  if (lastStallClick.id === id && now - lastStallClick.at < 1200) {
    lastStallClick = { id: null, at: 0 };
    collect(id);
    return;
  }
  lastStallClick = { id, at: now };
  pickedStall = id;
  renderMap();
  $('#stallDetail').innerHTML = `<div class="detail-box"><span class="d-emoji">${s.emoji}</span><div><h3>${s.name} · ${kindName[s.kind]}</h3><p>${s.desc}</p></div><span class="d-owner">主理人：${s.owner}</span></div>`;
  toast(collected.has(id) ? `「${s.name}」已盖章，这是它的故事` : `点开了「${s.name}」，再点一次即可盖章`);
}
function initMap() {
  $('#mapFilters').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    mapFilter = b.dataset.v;
    $$('#mapFilters button').forEach((n) => n.classList.toggle('active', n === b));
    renderMap();
  });
  renderMap();
}

/* ---------- 集章打卡 ---------- */
function collect(id) {
  const s = stalls.find((x) => x.id === id); if (!s) return;
  if (collected.has(id)) { toast(`「${s.name}」的印章已经在你的卡上啦`); return; }
  collected.add(id);
  renderStamps();
  renderMap();
  if (collected.size === 3) toast('已集满 3 枚！解锁隐藏故事：夜市最初只是三个人在路边摆了四张桌子。');
  else if (collected.size === 5) toast('🎉 集满 5 枚！散场后去服务台兑换你的限定手作灯笼。');
  else toast(`盖章成功！「${s.name}」· ${collected.size}/5 枚`);
}
function renderStamps() {
  $('#stampDots').innerHTML = stalls.map((s) => `<i class="${collected.has(s.id) ? 'on' : ''}"></i>`).join('');
  $('#stampText').textContent = collected.size >= 5 ? '已集满 5 枚 · 可兑换手作灯笼！' : `已收集 ${collected.size} / 5 枚`;
  $('#stampGrid').innerHTML = stalls.slice(0, 5).map((s, i) => collected.has(s.id)
    ? `<div class="stamp-slot"><div class="stamp-mark">${s.seal.replace(/\n/g, '<br>')}</div></div>`
    : `<div class="stamp-slot">${i + 1}<br>号空位</div>`).join('');
}
function initStamps() {
  renderStamps();
  // 点击卡上已收集印章可查看是哪一摊
  $('#stampGrid').addEventListener('click', (e) => {
    const slots = $$('#stampGrid .stamp-slot');
    const i = slots.indexOf(e.target.closest('.stamp-slot'));
    if (i < 0) return;
    const s = stalls[i];
    if (collected.has(s.id)) toast(`${i + 1} 号印章来自「${s.name}」`);
    else {
      // 空槽点击直接导航到该摊位并盖章（演示友好）
      collect(s.id);
      mapFilter = 'all';
      $$('#mapFilters button').forEach((n) => n.classList.toggle('active', n.dataset.v === 'all'));
      renderMap();
    }
  });
  $('#resetStamp').addEventListener('click', () => { collected.clear(); pickedStall = null; renderStamps(); renderMap(); $('#stallDetail').innerHTML = ''; toast('打卡卡已重置，再来一轮吧'); });
}

/* ---------- 活动时间表 ---------- */
const lineup = [
  { time: '18:00', title: '开门 · 灯笼点亮仪式', stage: '主街入口', desc: '二百六十盏灯笼同时亮起，第一盏由今年的小学生手绘设计。' },
  { time: '19:00', title: '烤串摊开火 & 柠檬茶出杯', stage: '美食区', desc: '老陈的炭火炉准时冒烟，同时小满的柠檬茶开始排队。' },
  { time: '19:30', title: '露天电影《重庆森林》', stage: '广场银幕', desc: '自带野餐垫随便坐，声音调到刚好能听见聊天。' },
  { time: '20:30', title: '独立乐队 · 三轮车舞台', stage: '逆时针方向', desc: '三支本地乐队轮番上场，唱到尽兴为止，不设安可规则。' },
  { time: '21:30', title: '集章兑换 & 灯光巡游', stage: '服务台集合', desc: '盖满五枚的朋友提着灯笼加入巡游，绕场一圈再散。' },
  { time: '22:30', title: '深夜食堂时间', stage: '美食区', desc: '收摊前的最后一波：炒粉、烤茄子、热汤，卖完就回家。' },
];
function initLineup() {
  $('#timeline').innerHTML = lineup.map((l, i) => `<div class="tl-item" style="animation-delay:${REDUCED ? 0 : i * 50}ms"><div class="tl-time">${l.time}</div><div class="tl-card"><h3>${l.title}<span class="tl-stage">${l.stage}</span></h3><p>${l.desc}</p></div></div>`).join('');
}

/* ---------- 门票选择 + 下单 ---------- */
let pickedTicket = null;
const ticketPrices = { '夜游票': 0, '灯笼票': 39, '摊主之夜': 88 };
function initTickets() {
  $$('.tk-btn').forEach((b) => b.addEventListener('click', () => {
    pickedTicket = b.dataset.ticket;
    $$('.tk-btn').forEach((n) => n.classList.toggle('picked', n === b));
    $('#orderPicked').textContent = `已选「${pickedTicket}」· ${ticketPrices[pickedTicket] === 0 ? '免费' : '¥' + ticketPrices[pickedTicket] + ' / 张'}`;
    toast(`已选中「${pickedTicket}」，填完信息就锁定名额`);
    $('#orderForm').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  }));
  $('#orderForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#oName'), phone = $('#oPhone'), date = $('#oDate'), num = $('#oNum');
    const err = $('#oError');
    [name, phone, date].forEach((i) => i.classList.remove('err'));
    err.hidden = true;
    const fail = (input, msg) => { if (input) input.classList.add('err'); err.textContent = msg; err.hidden = false; if (input) input.focus(); };
    if (!pickedTicket) return fail(null, '请先在上方选择票档');
    if (!name.value.trim()) return fail(name, '请填写你的称呼');
    if (!/^1[3-9]\d{9}$/.test(phone.value.trim())) return fail(phone, '请输入正确的 11 位手机号');
    if (!date.value) return fail(date, '请选择到场日期');
    const btn = $('.order-submit'); btn.disabled = true; btn.textContent = '提交中…';
    setTimeout(() => {
      btn.disabled = false; btn.textContent = '确认下单 →';
      const total = ticketPrices[pickedTicket] * +num.value;
      $('#successText').innerHTML = `${name.value.trim()}，已为你锁定 <b>${num.value} 张${pickedTicket}</b><br>${date.value} · 合计 <b>${total === 0 ? '免费' : '¥' + total}</b> · 凭手机号入场`;
      $('#successCode').textContent = 'NB' + String(Math.floor(100000 + Math.random() * 900000));
      $('#successMask').hidden = false;
      $('#orderForm').reset();
    }, 800);
  });
  $('#successClose').addEventListener('click', () => { $('#successMask').hidden = true; toast('今晚见，记得带好心情'); });
  $('#successMask').addEventListener('click', (e) => { if (e.target === e.currentTarget) $('#successMask').hidden = true; });
}

/* ---------- 全局 ---------- */
function countUp() {
  $$('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count);
    if (REDUCED) { el.textContent = target; return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        io.unobserve(el);
        const t0 = performance.now();
        (function step(t) {
          const p = Math.min(1, (t - t0) / 1400);
          const v = Math.round(target * (1 - Math.pow(1 - p, 3)));
          el.textContent = v >= 1000 ? v.toLocaleString() + '+' : v;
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
    $$('.sec-head, .about-card, .bazaar-map, .stamp-card, .tl-item, .ticket-card, .order-form').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
  }
}
initMap();
initStamps();
initLineup();
initTickets();
countUp();
initGlobal();
