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
  $$('.photo-card,.gear,.jcard,.contact-card').forEach(el => { el.classList.add('reveal'); io.observe(el); });
}

// 快门交互
$('#clickBtn').addEventListener('click', () => {
  const s = $('#shutter');
  s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash');
  setTimeout(() => toast('咔嚓！这张先欠着，等你预约拍摄再拍 📸'), reduce ? 0 : 500);
});

const works = [
  { title: '傍晚的橘子海', type: '人像', scene: 's1', desc: '在钱塘江边等到 18:47 的那束光。她转头的瞬间，风把头发吹到了脸上，我没喊停。', meta: ['杭州', '2026.05', '人像写真'] },
  { title: '山里的第七天', type: '旅行', scene: 's2', desc: '徒步第四天开始下雨，云一直压在山顶。等到傍晚突然裂开一道缝，整片山谷都亮了。', meta: ['云南', '2025.10', '旅行纪实'] },
  { title: '城市的另一面', type: '街头', scene: 's3', desc: '凌晨一点便利店门口，两个刚下班的年轻人分一支冰淇淋。这张我没给他们看，怕他们觉得不好意思。', meta: ['上海', '2025.08', '街头纪实'] },
  { title: '窗边的下午', type: '人像', scene: 's4', desc: '老房子的木窗框住午后的光。她翻书时说：「你就拍吧，别管我。」那是我最喜欢的一张。', meta: ['苏州', '2025.06', '室内人像'] },
  { title: '粉色错觉', type: '品牌', scene: 's5', desc: '为一个香氛品牌拍的春季主视觉。我们用了整整一面粉色布，最后选了最安静的一张。', meta: ['商业', '2025.04', '品牌视觉'] },
  { title: '画框里的画框', type: '街头', scene: 's6', desc: '美术馆闭馆前十分钟，窗外的建筑和墙上的画刚好重叠成了同一个构图。', meta: ['杭州', '2025.03', '街头纪实'] },
  { title: '林间慢行', type: '旅行', scene: 's7', desc: '晨雾还没散的时候走进这片林子，只听见踩在落叶上的声音。', meta: ['莫干山', '2024.11', '旅行纪实'] },
  { title: '巷口的旧时光', type: '品牌', scene: 's8', desc: '给一家开了三十年的裁缝店拍的纪录照片，老板说照片比他记得的还清楚。', meta: ['上海', '2024.09', '品牌纪录'] },
];
const filters = ['全部', '人像', '旅行', '街头', '品牌'];
let active = '全部';
$('#filters').innerHTML = filters.map(f => `<button class="${f === active ? 'active' : ''}" data-f="${f}">${f}</button>`).join('');
function renderWorks() {
  $('#worksGrid').innerHTML = works.map((w, i) => `
    <article class="photo-card ${active !== '全部' && w.type !== active ? 'hide' : ''}" data-i="${i}">
      <div class="photo-visual"><div class="scene ${w.scene}"></div></div>
      <span class="photo-badge">${w.type}</span>
      <div class="photo-overlay"><h3>${w.title}</h3><span>${w.meta[0]} · ${w.meta[1]}</span></div>
    </article>`).join('');
}
renderWorks();
$('#filters').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  active = b.dataset.f;
  $$('#filters button').forEach(x => x.classList.toggle('active', x === b));
  renderWorks(); observeReveal();
});
$('#worksGrid').addEventListener('click', e => {
  const card = e.target.closest('.photo-card'); if (!card) return;
  const w = works[+card.dataset.i];
  $('#lbContent').innerHTML = `<div class="lb-inner"><div class="lb-art"><div class="scene ${w.scene}" style="position:absolute;inset:0"></div></div><h3>${w.title}</h3><p>${w.desc}</p><div class="lb-meta">${w.meta.map(m => `<span>${m}</span>`).join('')}</div></div>`;
  $('#lightbox').classList.add('open');
});
function closeLb() { $('#lightbox').classList.remove('open'); }
$('#lbClose').addEventListener('click', closeLb);
$('#lightbox').addEventListener('click', e => { if (e.target === $('#lightbox')) closeLb(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });

const gear = [
  { icon: '📷', name: 'Sony A7 IV', sub: '主力机身', desc: '轻便、对焦快，带出门没有负担。' },
  { icon: '🎞️', name: 'Contax T2', sub: '随身胶片', desc: '装一卷 Portra 400，走到哪拍到哪。' },
  { icon: '🔭', name: '35mm f/1.4 GM', sub: '常用镜头', desc: '最接近我眼睛看世界的方式。' },
  { icon: '💡', name: 'Godox AD200', sub: '外闪', desc: '阴天补一点光，不抢自然光的戏。' },
  { icon: '🖥️', name: '校准显示器', sub: '后期', desc: '修图只用一块屏，颜色稳定比参数重要。' },
  { icon: '🎒', name: 'Walker 背包', sub: '装备包', desc: '装得下两台机身，也装得下一天的雨。' },
  { icon: '🧽', name: '镜头笔与气吹', sub: '清洁', desc: '每次收工都擦一遍，像给相机道晚安。' },
  { icon: '📓', name: 'Moleskine 小本', sub: '灵感', desc: '记地点、光线时间和客人无意中说的话。' },
];
$('#gearGrid').innerHTML = gear.map(g => `
  <article class="gear"><div class="gear-icon">${g.icon}</div><b>${g.name}</b><small>${g.sub}</small><p>${g.desc}</p></article>`).join('');

const journals = [
  { d: '2026.10.12', t: '等了四十分钟的一束光', s: '客户说要不今天算了。我说再等十分钟。然后云开了一条缝，那十分钟值一整个下午。' },
  { d: '2026.09.28', t: '为什么我开始带胶片机出门', s: '数码太容易按快门了。胶片逼我每按一次之前先认真看一眼，这个习惯后来救了很多数码照片。' },
  { d: '2026.08.16', t: '镜头之外的沟通', s: '拍摄前我会聊半小时。不是了解「怎么拍」，是了解这个人想被怎样看见。' },
  { d: '2026.07.03', t: '那天下了三场雨', s: '婚纱照客户临时换场地，我们在便利店檐下等雨停。最后照片里最受欢迎的那张，是她甩雨水时笑出来的。' },
  { d: '2026.05.21', t: '关于修图的一点点固执', s: '我会去掉路过的人，但不会去掉眼角的细纹。那是这个人的一部分。' },
  { d: '2026.04.08', t: '给父亲拍的第一张照片', s: '他一直说不上镜。我让他坐在院子里剥毛豆，没喊停，拍了 200 张，他选了那张低头笑的。' },
];
$('#journalGrid').innerHTML = journals.map(j => `
  <article class="jcard"><span class="jdate">${j.d}</span><h3>${j.t}</h3><p>${j.s}</p></article>`).join('');
$('#journalGrid').addEventListener('click', () => toast('演示页面：完整手记暂未接入'));

$('#contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.currentTarget, err = $('#err');
  const name = f.name.value.trim(), contact = f.contact.value.trim();
  [f.name, f.contact, f.date].forEach(x => x.classList.remove('input-error'));
  let bad = null, msg = '';
  if (!name) { bad = f.name; msg = '请填写你的称呼'; }
  else if (!contact) { bad = f.contact; msg = '请留下联系方式'; }
  else if (!f.date.value) { bad = f.date; msg = '请选择期望日期'; }
  if (bad) { bad.classList.add('input-error'); err.textContent = msg; bad.focus(); return; }
  err.textContent = '';
  const btn = f.querySelector('button'); btn.textContent = '正在发送…'; btn.disabled = true;
  setTimeout(() => {
    btn.innerHTML = '收到啦 ✓'; btn.disabled = false;
    toast(`${name}，你的拍摄需求已收到 · ${f.type.value} · ${f.date.value}`);
    setTimeout(() => { btn.innerHTML = '发送预约 <span>→</span>'; f.reset(); }, 2200);
  }, reduce ? 0 : 800);
});

addEventListener('scroll', () => $('#nav').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#menu').addEventListener('click', () => $('#links').classList.toggle('open'));
$('#links').addEventListener('click', e => { if (e.target.tagName === 'A') $('#links').classList.remove('open'); });
observeReveal();
