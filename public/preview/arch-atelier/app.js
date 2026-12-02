/* ===== 筑间 ATELIER ZHUJIAN ===== */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer:fine)').matches;

function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('#toastWrap').appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = '.3s'; setTimeout(() => el.remove(), 320); }, 1900);
}

/* ---------- 项目数据 ---------- */
const PROJECTS = [
  {
    id: 'taidi', title: '澄江台地宅', cat: 'house', catLabel: '住宅', year: 2023, loc: '云南 · 抚仙湖', area: '320 ㎡', status: '建成', art: 'pv-taidi',
    desc: '宅基地是一块朝向湖面的台地。我们没有把房子「放」在地上，而是让它成为台地本身的延伸——三段错落的白色体量顺着等高线跌向湖面，每一层屋顶都是上一层的露台。',
    facts: { '项目类型': '私人住宅 / 新建', '建筑面积': '320 ㎡', '设计周期': '14 个月', '主要材料': '白色肌理涂料 / 本地青石 / 柚木' },
    quote: '「傍晚六点的光会从西窗切进来，把楼梯的影子印在青石地上——那是这栋房子一天里最像诗的时刻。」',
  },
  {
    id: 'shushe', title: '四明山书舍', cat: 'house', catLabel: '住宅', year: 2025, loc: '浙江 · 余姚', area: '180 ㎡', status: '建成', art: 'pv-shushe',
    desc: '为一位藏书家设计的山间书屋。拱形的主空间像一枚剖开的竹筒，书架随曲面生长；尽头一扇整圆窗，把四明山的雾借进屋里。 winter 的午后，屋主就在这里校勘他的宋版书。',
    facts: { '项目类型': '私人书舍 / 改造', '建筑面积': '180 ㎡', '设计周期': '11 个月', '主要材料': '烧杉板 / 微水泥 / 黄铜' },
    quote: '「藏书的人不需要大房子，需要一个让时间慢下来的容器。」',
  },
  {
    id: 'banwa', title: '半瓦咖啡', cat: 'commercial', catLabel: '商业', year: 2024, loc: '上海 · 五原路', area: '86 ㎡', status: '建成', art: 'pv-banwa',
    desc: '弄堂口 86 平米的社区咖啡店。半面墙保留了老房子的瓦片肌理——名字由此而来。吧台是一整块回收老榆木，常客们认得出上面每一道裂纹。',
    facts: { '项目类型': '餐饮空间 / 改造', '建筑面积': '86 ㎡', '设计周期': '5 个月', '主要材料': '回收榆木 / 老瓦片 / 水洗石' },
    quote: '「社区店最好的设计，是让街坊觉得它一直就在那里。」',
  },
  {
    id: 'yizhan', title: '临浦驿站', cat: 'public', catLabel: '公共空间', year: 2024, loc: '浙江 · 杭州', area: '1200 ㎡', status: '建成', art: 'pv-yizhan',
    desc: '运河绿道上的一座骑行驿站，也是附近居民的雨天客厅。大挑檐落下四根细柱，下面什么都可以发生：修车、躲雨、下棋、看船。',
    facts: { '项目类型': '公共建筑 / 新建', '建筑面积': '1200 ㎡', '设计周期': '19 个月', '主要材料': '胶合木 / 铝板 / 水磨石' },
    quote: '「公共空间的成败不看获奖名单，看下雨天有没有人愿意进来坐。」',
  },
  {
    id: 'xitang', title: '西棠美术馆', cat: 'public', catLabel: '公共空间', year: 2025, loc: '江苏 · 苏州', area: '4600 ㎡', status: '在建', art: 'pv-xitang',
    desc: '一座小型私人美术馆，三个白色盒体围合出一方水院。展墙全部避光设计，唯独水院留白——观众走累了一回头，天光云影就是馆藏最好的一件作品。',
    facts: { '项目类型': '文化建筑 / 新建', '建筑面积': '4600 ㎡', '设计周期': '进行中 · 预计 2027 竣工', '主要材料': '清水混凝土 / 白洞石 / 超白玻' },
    quote: '「美术馆最珍贵的展品，往往是建筑让出来的那部分空白。」',
  },
  {
    id: 'qitan', title: '栖谭茶室', cat: 'commercial', catLabel: '商业', year: 2023, loc: '福建 · 武夷山', area: '140 ㎡', status: '建成', art: 'pv-qitan',
    desc: '茶山半山腰的岩茶品鉴室。室内几乎全黑，唯一的亮处是茶席上方一枚半球形的「月亮」——光从那里落下来，只照亮茶和水，其余交给黑暗。',
    facts: { '项目类型': '商业空间 / 新建', '建筑面积': '140 ㎡', '设计周期': '8 个月', '主要材料': '黑色烧杉板 / 宣纸 / 铜' },
    quote: '「黑暗不是缺席，是让茶成为主角的谦让。」',
  },
];

/* ---------- 项目网格 ---------- */
function render(filter = 'all') {
  const list = PROJECTS.filter((p) => filter === 'all' || p.cat === filter);
  $('#workGrid').innerHTML = list.map((p, i) => `
    <article class="card" data-id="${p.id}" tabindex="0" style="animation-delay:${i * 70}ms">
      <div class="card-art"><div class="art-inner ${p.art}"></div><span class="card-open">↗</span></div>
      <div class="card-body"><h3>${p.title}</h3><p>${p.catLabel} · ${p.year} · ${p.loc}</p></div>
    </article>`).join('');
  $('#worksCount').textContent = String(list.length).padStart(2, '0') + ' PROJECTS';
  bindCursorTargets();
}
$('#filters').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  $$('#filters button').forEach((x) => x.classList.toggle('active', x === b));
  render(b.dataset.f);
});

/* ---------- 案例抽屉 ---------- */
function openCase(id) {
  const p = PROJECTS.find((x) => x.id === id);
  $('#caseBody').innerHTML = `
    <div class="case-visual"><div class="art-inner ${p.art}"></div></div>
    <div class="case-info">
      <p class="case-eyebrow">${p.catLabel.toUpperCase()} / ${p.year} / ${p.status}</p>
      <h2>${p.title}</h2>
      <div class="case-meta"><span>${p.loc}</span><span>${p.area}</span><span>${p.status}</span></div>
      <p class="case-desc">${p.desc}</p>
      <div class="case-facts">
        ${Object.entries(p.facts).map(([k, v]) => `<div class="case-fact"><span>${k}</span><b>${v}</b></div>`).join('')}
      </div>
      <div class="case-quote">${p.quote}</div>
    </div>`;
  $('#caseDrawer').classList.add('open');
  $('#caseDrawer').setAttribute('aria-hidden', 'false');
  $('#caseDrawer').scrollTop = 0;
  $('#caseMask').hidden = false;
  document.body.classList.add('locked');
}
function closeCase() {
  $('#caseDrawer').classList.remove('open');
  $('#caseDrawer').setAttribute('aria-hidden', 'true');
  $('#caseMask').hidden = true;
  document.body.classList.remove('locked');
}
$('#workGrid').addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (card) openCase(card.dataset.id);
});
$('#workGrid').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const card = e.target.closest('.card');
  if (card) openCase(card.dataset.id);
});
$('#caseClose').addEventListener('click', closeCase);
$('#caseMask').addEventListener('click', closeCase);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeCase(); });

/* ---------- 自定义光标 ---------- */
function bindCursorTargets() {
  if (!finePointer || reduced) return;
  $$('a, button, .card').forEach((el) => {
    if (el.dataset.cursorBound) return;
    el.dataset.cursorBound = '1';
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('big');
      cursorLabel.textContent = el.classList.contains('card') ? 'VIEW' : '';
    });
    el.addEventListener('mouseleave', () => cursor.classList.remove('big'));
  });
}
const cursor = $('#cursor');
const cursorLabel = $('#cursorLabel');
if (finePointer && !reduced) {
  document.body.classList.add('has-cursor');
  let x = -100, y = -100, cx = -100, cy = -100;
  addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; cursor.style.opacity = 1; });
  (function loop() {
    cx += (x - cx) * 0.18;
    cy += (y - cy) * 0.18;
    cursor.style.left = cx + 'px';
    cursor.style.top = cy + 'px';
    requestAnimationFrame(loop);
  })();
  document.addEventListener('mouseleave', () => { cursor.style.opacity = 0; });
  bindCursorTargets();
}

/* ---------- 导航 ---------- */
addEventListener('scroll', () => $('#siteHeader').classList.toggle('scrolled', scrollY > 8), { passive: true });
$('#burger').addEventListener('click', () => $('#mobileNav').classList.toggle('open'));
$$('#mobileNav a').forEach((a) => a.addEventListener('click', () => $('#mobileNav').classList.remove('open')));

/* ---------- 数字滚动 ---------- */
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    countIO.unobserve(en.target);
    const el = en.target, target = +el.dataset.count;
    if (reduced) { el.textContent = target; return; }
    const t0 = performance.now();
    (function tick(t) {
      const k = Math.min(1, (t - t0) / 1500);
      el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  });
}, { threshold: .5 });
$$('[data-count]').forEach((el) => countIO.observe(el));

/* ---------- 联系表单 ---------- */
$('#contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('#cName'), mail = $('#cMail'), msg = $('#cMsg');
  const check = (input, errEl, valid, text) => {
    errEl.textContent = valid ? '' : text;
    input.closest('.cfield').classList.toggle('invalid', !valid);
    return valid;
  };
  const ok = [
    check(name, $('#errCName'), name.value.trim().length >= 2, '请告诉我们怎么称呼你'),
    check(mail, $('#errCMail'), /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim()), '邮箱格式好像不太对'),
    check(msg, $('#errCMsg'), msg.value.trim().length >= 10, '多写几句吧，至少 10 个字'),
  ].every(Boolean);
  if (!ok) return;
  const btn = $('#cSubmit');
  btn.disabled = true;
  btn.textContent = '寄出中…';
  setTimeout(() => {
    btn.textContent = '已寄出 ✓';
    $('#cSuccess').hidden = false;
    toast('信件已寄出（演示）');
    [name, mail, msg].forEach((el) => { el.disabled = true; });
  }, 900);
});
$('#contactForm').addEventListener('input', (e) => {
  const f = e.target.closest('.cfield');
  if (f && f.classList.contains('invalid')) {
    f.classList.remove('invalid');
    const err = f.querySelector('.cerr');
    if (err) err.textContent = '';
  }
});

/* ---------- 滚动显现 ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('visible');
    io.unobserve(en.target);
  });
}, { threshold: .12 });
$$('.reveal').forEach((el) => io.observe(el));

/* ---------- 初始化 ---------- */
render();
