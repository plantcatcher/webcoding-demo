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
  $$('.gear-card,.route,.faq-item,.book-card').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

const gears = [
  { id: 'duo', name: '双人轻野套装', icon: '🏕️', color: '#dce8d5', people: '2 人', price: 128, desc: '双人隧道帐篷 + 防潮垫 + 露营灯，适合第一次出门的新手。', tag: '新手首选' },
  { id: 'family', name: '四人家庭套装', icon: '⛺', color: '#efe2cd', people: '3—4 人', price: 198, desc: '宽敞四角帐篷 + 天幕 + 折叠桌椅，带娃也能舒舒服服。', tag: '人气之选' },
  { id: 'solo', name: '单人徒步套装', icon: '🎒', color: '#d9e4e5', people: '2 人', price: 88, desc: '超轻单人帐 + 睡袋 + 登山杖，走远一点也没负担。', tag: '轻量' },
  { id: 'group', name: '六人聚会套装', icon: '🏕️', color: '#e8dcd3', people: '5—6 人', price: 288, desc: '大天幕 + 六人帐篷 + 炉具套组，朋友聚会刚刚好。', tag: '聚会必备' },
  { id: 'cook', name: '野炊炉具套组', icon: '🔥', color: '#f2e3d2', people: '3—4 人', price: 68, desc: '卡式炉 + 锅具 + 餐具四套，让你在野外也能好好吃饭。', tag: '可加购' },
  { id: 'night', name: '星空观景套装', icon: '🌌', color: '#e0dce9', people: '2 人', price: 168, desc: '透明顶帐篷 + 望远镜 + 暖光串灯，把银河装进帐篷里。', tag: '限定 5 套' },
];
const filters = ['全部', '2 人', '3—4 人', '5—6 人'];
let active = '全部', selected = new Set();
$('#filters').innerHTML = filters.map(f => `<button class="${f === active ? 'active' : ''}" data-f="${f}">${f}</button>`).join('');
function renderGears() {
  $('#gearGrid').innerHTML = gears.map((g, i) => `
    <article class="gear-card ${active !== '全部' && g.people !== active ? 'hide' : ''} ${selected.has(g.id) ? 'selected' : ''}" data-i="${i}">
      <span class="gear-tag">${g.tag}</span>
      <div class="gear-visual" style="background:${g.color}">${g.icon}</div>
      <div class="gear-body"><h3>${g.name}</h3><p>${g.desc}</p><div class="gear-foot"><b>¥${g.price}<small> / 天</small></b><span>${selected.has(g.id) ? '已加入 ✓' : '+ 加入清单'}</span></div></div>
    </article>`).join('');
}
renderGears();
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  active = b.dataset.f;
  $$('#filters button').forEach(x => x.classList.toggle('active', x === b));
  renderGears(); observeReveal();
});
function renderSummary() {
  if (!selected.size) { $('#bookSummary').textContent = '还没有选择装备，去上面挑一套吧 ↑'; return; }
  const items = gears.filter(g => selected.has(g.id));
  const total = items.reduce((s, g) => s + g.price, 0);
  $('#bookSummary').innerHTML = items.map(g => `${g.icon} ${g.name} ¥${g.price}`).join('<br />') + `<br /><b>合计 ¥${total} / 天</b>`;
}
$('#gearGrid').addEventListener('click', e => {
  const c = e.target.closest('.gear-card'); if (!c) return;
  const g = gears[+c.dataset.i];
  if (selected.has(g.id)) { selected.delete(g.id); toast(`已移除「${g.name}」`); }
  else { selected.add(g.id); toast(`「${g.name}」已加入清单`); }
  renderGears(); renderSummary(); observeReveal();
});

// 档期日历（当前月）
const now = new Date(), year = now.getFullYear(), month = now.getMonth();
const weekNames = ['日', '一', '二', '三', '四', '五', '六'];
$('#calHead').innerHTML = weekNames.map(w => `<span>${w}</span>`).join('');
const firstDay = new Date(year, month, 1).getDay();
const days = new Date(year, month + 1, 0).getDate();
let calHtml = '';
for (let i = 0; i < firstDay; i++) calHtml += '<div class="cal-day empty"></div>';
for (let d = 1; d <= days; d++) {
  const past = d < now.getDate();
  const r = (d * 17) % 10;
  const level = past ? 'full' : r < 2 ? 'full' : r < 5 ? 'few' : 'ok';
  const stock = level === 'ok' ? 12 + (d % 9) : level === 'few' ? 3 + (d % 3) : 0;
  calHtml += `<button class="cal-day ${level}" data-d="${d}" data-stock="${stock}">${d}<small>${past ? '已过' : level === 'full' ? '订满' : '余' + stock}</small></button>`;
}
$('#calGrid').innerHTML = calHtml;
$('#calGrid').addEventListener('click', e => {
  const b = e.target.closest('.cal-day'); if (!b || b.classList.contains('empty')) return;
  $$('.cal-day').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  const d = +b.dataset.d, stock = +b.dataset.stock;
  $('#calStat').innerHTML = `<b>${month + 1} 月 ${d} 日</b> · ${stock ? `余 ${stock} 套可租，建议提前 3 天预订` : '已订满，试试其他日期'}`;
  $('#bookForm [name=date]').value = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  toast(`${month + 1}/${d} ${stock ? `余 ${stock} 套` : '已订满'}`);
});

const routes = [
  { icon: '🌊', name: '千岛湖 · 湖畔露营', desc: '离杭州 2 小时，湖边草坪看日落。晚上风有点大，记得带件外套。', meta: '周末 2 天1晚 · 适合 4 人' },
  { icon: '⛰️', name: '莫干山 · 竹林野营', desc: '竹林深处的平坦营地，清晨有雾。路线轻，新手也能走。', meta: '1.5 小时车程 · 适合 2—4 人' },
  { icon: '🌾', name: '临安 · 梯田星空', desc: '海拔 800 米，光污染少。我们在这条线放了 5 套观景帐篷。', meta: '2 小时车程 · 观星首选' },
];
$('#routesGrid').innerHTML = routes.map(r => `
  <article class="route"><div class="route-art">${r.icon}</div><div class="route-body"><h3>${r.name}</h3><p>${r.desc}</p><small>${r.meta}</small></div></article>`).join('');
$('#routesGrid').addEventListener('click', e => {
  const c = e.target.closest('.route'); if (!c) return;
  toast(`${c.querySelector('h3').textContent} · 演示页暂不展开路线详情`);
});

const faqs = [
  { q: '装备需要自己清洗吗？', a: '不用。归还后我们会做专业清洗、晾晒和检查，下次租到的都是干净完整的装备。' },
  { q: '可以送到营地吗？', a: '杭州市区免费配送，周边县市按距离收 30—80 元运费。选择「营地门口」即可，最晚出发前一天 18:00 送达。' },
  { q: '装备损坏了怎么办？', a: '正常使用中的磨损由我们承担。人为损坏按实际维修费用收取， renting 前会签署一份简单的责任确认。' },
  { q: '下雨可以取消吗？', a: '出发前 48 小时以上取消全额退款；24—48 小时取消退 50%；24 小时内因天气原因可改期一次。' },
];
$('#faqList').innerHTML = faqs.map((f, i) => `<div class="faq-item ${i === 0 ? 'open' : ''}"><button class="faq-q">${f.q}<span>+</span></button><div class="faq-a">${f.a}</div></div>`).join('');
$('#faqList').addEventListener('click', e => {
  const b = e.target.closest('.faq-q'); if (!b) return;
  const item = b.parentElement, wasOpen = item.classList.contains('open');
  $$('.faq-item').forEach(x => x.classList.remove('open'));
  if (!wasOpen) item.classList.add('open');
});

$('#bookForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.currentTarget, err = $('#err');
  const name = f.name.value.trim(), phone = f.phone.value.trim();
  [f.name, f.phone, f.date].forEach(x => x.classList.remove('input-error'));
  let bad = null, msg = '';
  if (!selected.size) { err.textContent = '请先挑选至少一套装备'; return; }
  if (!name) { bad = f.name; msg = '请填写你的称呼'; }
  else if (!/^1[3-9]\d{9}$/.test(phone)) { bad = f.phone; msg = '请输入正确的 11 位手机号'; }
  else if (!f.date.value) { bad = f.date; msg = '请选择出发日期'; }
  if (bad) { bad.classList.add('input-error'); err.textContent = msg; bad.focus(); return; }
  err.textContent = '';
  const btn = f.querySelector('button'); btn.textContent = '正在确认…'; btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = '预订成功 ✓'; btn.disabled = false;
    toast(`${name}，${selected.size} 套装备已预留 · 编号 WT${Math.floor(100000 + Math.random() * 900000)}`);
    setTimeout(() => { btn.innerHTML = '确认预订 <span>→</span>'; f.reset(); selected.clear(); renderGears(); renderSummary(); }, 2400);
  }, reduce ? 0 : 800);
});

addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#menu').addEventListener('click', () => $('#links').classList.toggle('open'));
$('#links').addEventListener('click', e => { if (e.target.tagName === 'A') $('#links').classList.remove('open'); });
renderSummary(); observeReveal();
