/* LEONIDA·SIX — GTA VI 演示页交互 */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 导航 ---------- */
  const topnav = $('#topnav');
  const mnav = $('#mnav');
  addEventListener('scroll', () => {
    topnav.classList.toggle('scrolled', scrollY > 24);
  }, { passive: true });
  $('#navBurger').addEventListener('click', () => mnav.classList.toggle('open'));
  $$('.mnav a').forEach(a => a.addEventListener('click', () => mnav.classList.remove('open')));

  /* ---------- 滚动显现 ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- Hero 数字滚动 ---------- */
  const numIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    numIO.unobserve(e.target);
    const target = +e.target.dataset.count, dur = 1200, t0 = performance.now();
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1);
      e.target.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    reduced ? e.target.textContent = target : requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  $$('[data-count]').forEach(el => numIO.observe(el));

  /* ---------- Hero 视差 ---------- */
  if (!reduced) {
    const sun = $('#heroSun'), back = $('#skylineBack'), mid = $('#skylineMid'), vi = $('#heroVI');
    let raf = 0;
    addEventListener('scroll', () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const y = Math.min(scrollY, innerHeight);
        sun.style.transform = `translateX(-50%) translateY(${y * .32}px)`;
        back.style.transform = `translateY(${y * .16}px)`;
        mid.style.transform = `translateY(${y * .07}px)`;
        vi.style.transform = `translateY(${y * -.12}px)`;
        raf = 0;
      });
    }, { passive: true });
  }

  /* ---------- 预告片 facade ---------- */
  $('#trailerFacade').addEventListener('click', function () {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube.com/embed/VQRLujxTm3c?autoplay=1&rel=0';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    f.allowFullscreen = true;
    f.title = 'GTA VI 官方预告片 2';
    this.replaceWith(f);
  });

  /* ---------- 雷奥奈达地图 POI ---------- */
  const POIS = [
    { id: 'vice',   x: 61.5, y: 62.0, name: '罪恶城',      sub: 'Vice City · 东南海岸', img: 'assets/shot-night.jpg',
      desc: '美国霓虹之都的完全体回归。海滩、游艇、帮派与永不打烊的夜店 — 全城的故事都从这里开始。',
      tags: ['霓虹海滩', '游艇码头', '夜店区', '帮派地盘'] },
    { id: 'beach',  x: 81.5, y: 60.0, name: '罪恶海滩',    sub: 'Vice Beach · 东岸障壁岛', img: 'assets/shot-city2.jpg',
      desc: '沿海大道一侧是装饰艺术酒店，另一侧是大西洋 — 白天冲浪，晚上引擎轰鸣。',
      tags: ['海滨大道', '装饰艺术', '滑板公园'] },
    { id: 'cotton', x: 17.5, y: 38.0, name: '卡顿茅斯',    sub: 'Cottonmouth · 西海岸', img: 'assets/shot-port.jpg',
      desc: '工业港城与旧度假区的混合体，走私航线和廉价汽车旅馆是它的名片。',
      tags: ['走私航线', '汽车旅馆', '二手船市'] },
    { id: 'north',  x: 34.5, y: 10.5, name: '北部沼泽',    sub: 'Northern Swamps · 北部', img: 'assets/shot-grass.jpg',
      desc: '一望无际的沼泽与红树林，短吻鳄比人多。气垫船是唯一体面的出行方式。',
      tags: ['沼泽', '气垫船', '短吻鳄', '隐秘据点'] },
    { id: 'grass',  x: 40.0, y: 54.5, name: '常绿原',      sub: 'Evergrass · 中部腹地', img: 'assets/shot-grass.jpg',
      desc: '州内腹地的旷野与河谷，信号塔、狩猎季和不愿被打扰的邻居。',
      tags: ['腹地', '狩猎', '信号塔'] },
    { id: 'keys',   x: 23.0, y: 89.0, name: '雷奥奈达群岛', sub: 'Leonida Keys · 南端群岛', img: 'assets/shot-keys.jpg',
      desc: '一串伸向热带海域的珊瑚岛，布莱恩的「合法生意」都藏在度假屋和钓船之间。',
      tags: ['珊瑚岛', '钓船', '度假屋', '潜水'] },
  ];
  const poiLayer = $('#poiLayer');
  POIS.forEach(p => {
    const b = document.createElement('button');
    b.className = 'poi';
    b.dataset.id = p.id;
    b.style.left = p.x + '%';
    b.style.top = p.y + '%';
    b.setAttribute('aria-label', p.name);
    b.innerHTML = `<span class="poi-pulse"></span><span class="poi-dot"></span><span class="poi-label">${p.name}</span>`;
    poiLayer.appendChild(b);
    b.addEventListener('click', () => selectPOI(p.id));
  });
  function selectPOI(id) {
    const p = POIS.find(v => v.id === id);
    if (!p) return;
    $$('.poi').forEach(el => el.classList.toggle('active', el.dataset.id === id));
    const img = $('#poiImg');
    if (img.src !== location.origin + '/' + p.img) { img.src = p.img; }
    img.alt = p.name;
    $('#poiName').textContent = p.name;
    $('#poiSub').textContent = p.sub;
    $('#poiDesc').textContent = p.desc;
    $('#poiTags').innerHTML = p.tags.map(t => `<li>${t}</li>`).join('');
  }
  selectPOI('vice');

  /* ---------- 截图画廊 ---------- */
  const SHOTS = [
    { src: 'assets/shot-night.jpg',    cap: '罪恶城 · 天际线夜景' },
    { src: 'assets/shot-city2.jpg',    cap: '海滨大道 · 改装车与棕榈' },
    { src: 'assets/shot-duo.jpg',      cap: '日落郊野 · 双主角远眺' },
    { src: 'assets/shot-grass.jpg',    cap: '草河腹地 · 营地生活' },
    { src: 'assets/shot-keys.jpg',     cap: '雷奥奈达群岛 · 珊瑚礁潜水' },
    { src: 'assets/shot-port.jpg',     cap: '卡顿茅斯 · 霓虹卡巴莱' },
    { src: 'assets/shot-beach.jpg',    cap: '纹身店 · 街头日常' },
    { src: 'assets/shot-vicecity.jpg', cap: '罪恶城 · 街头特写' },
  ];
  const grid = $('#shotGrid');
  SHOTS.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'shot reveal';
    b.setAttribute('aria-label', `放大：${s.cap}`);
    b.innerHTML = `<img loading="lazy" src="${s.src}" alt="${s.cap}"
        onerror="this.onerror=null;this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 800 500%22><rect fill=%22%233d1145%22 width=%22800%22 height=%22500%22/><text x=%22400%22 y=%22260%22 fill=%22%23ff4e8a%22 font-size=%2240%22 text-anchor=%22middle%22 font-family=%22sans-serif%22>LEONIDA</text></svg>'">
      <span class="shot-cap">${s.cap}</span>`;
    b.addEventListener('click', () => openLB(i));
    grid.appendChild(b);
    io.observe(b);
  });

  /* ---------- 灯箱 ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), lbCount = $('#lbCount');
  let cur = 0;
  function renderLB() {
    const s = SHOTS[cur];
    lbImg.src = s.src;
    lbImg.alt = lbCap.textContent = s.cap;
    lbCount.textContent = `${cur + 1} / ${SHOTS.length}`;
  }
  function openLB(i) {
    cur = i; renderLB();
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLB() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }
  const step = d => { cur = (cur + d + SHOTS.length) % SHOTS.length; renderLB(); };
  $('#lbClose').addEventListener('click', closeLB);
  $('#lbPrev').addEventListener('click', () => step(-1));
  $('#lbNext').addEventListener('click', () => step(1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLB();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  /* ---------- 发售倒计时 ---------- */
  const cd = $('#countdown');
  const release = new Date(cd.dataset.release).getTime();
  const cells = { D: $('#cdD'), H: $('#cdH'), M: $('#cdM'), S: $('#cdS') };
  function tickCd() {
    const diff = release - Date.now();
    if (diff <= 0) {
      cd.classList.add('done');
      $('#countTitle').textContent = '雷奥奈达，等你上车';
      return;
    }
    cells.D.textContent = Math.floor(diff / 864e5);
    cells.H.textContent = String(Math.floor(diff / 36e5) % 24).padStart(2, '0');
    cells.M.textContent = String(Math.floor(diff / 6e4) % 60).padStart(2, '0');
    cells.S.textContent = String(Math.floor(diff / 1e3) % 60).padStart(2, '0');
    setTimeout(tickCd, 1000);
  }
  tickCd();

  /* ---------- 主角卡片轻微倾斜 ---------- */
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    $$('.tilt').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const dx = (e.clientX - r.left) / r.width - .5;
        const dy = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateY(${dx * 5}deg) rotateX(${-dy * 5}deg)`;
      });
      card.addEventListener('mouseleave', () => card.style.transform = '');
    });
  }
})();
