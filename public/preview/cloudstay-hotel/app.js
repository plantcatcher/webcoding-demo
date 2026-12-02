/* 云栖 Cloudstay · 山间民宿落地页 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------- 房型数据 ---------- */
const rooms = [
  {
    id: 'bamboo', name: '竹径', tag: '最受欢迎', size: 38, guests: '2 位', bed: '1.8m 大床', floor: '一层 · 带小院',
    price: 680, emoji: '🎋', tagline: '性价比之选',
    desc: '推开后院的竹扉就是上山的野径。房间不大，但每一处都收拾得妥帖，雨天坐在檐下喝茶最好。',
    scene: 'bamboo',
  },
  {
    id: 'vista', name: '观云', tag: '山景', size: 45, guests: '2 位', bed: '2m 大床', floor: '二层 · 观景露台',
    price: 880, emoji: '☁️', tagline: '云海景观',
    desc: '整面落地窗对着山谷，晴日的清晨，云从谷底一层层升上来。露台上有一张躺椅和一壶茶的位置。',
    scene: 'vista',
  },
  {
    id: 'star', name: '枕星', tag: '星空', size: 52, guests: '2–3 位', bed: '2m 大床 + 榻榻米', floor: '顶层 · 天窗',
    price: 1080, emoji: '✨', tagline: '屋顶天窗',
    desc: '阁楼斜顶上开了一扇天窗，夜里躺在床上就能看星星。山里光害少，银河清楚得像假的。',
    scene: 'star',
  },
  {
    id: 'suite', name: '山语', tag: '家庭套房', size: 68, guests: '4 位', bed: '双床房 + 客厅', floor: '独栋 · 带泡池',
    price: 1380, emoji: '🏔', tagline: '独栋小院',
    desc: '半山腰的独栋小院，两间卧室一间客厅，院子里有露天泡池。一家人住两天，谁都不愿下山。',
    scene: 'suite',
  },
];

/* 纯 CSS 房间视觉场景 */
function sceneHTML(type) {
  const scenes = {
    bamboo: `<div class="rv-inner" style="background:linear-gradient(#d8e2d2,#a9bfa5)">
      <div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 14px,rgba(58,92,66,.32) 14px 17px,transparent 17px 30px,rgba(74,99,83,.2) 30px 32px)"></div>
      <div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 22px,rgba(58,92,66,.14) 22px 26px);transform:scaleX(1.4);transform-origin:left"></div>
      <div style="position:absolute;bottom:0;left:0;right:0;height:34%;background:linear-gradient(transparent,rgba(246,242,234,.55))"></div></div>`,
    vista: `<div class="rv-inner" style="background:linear-gradient(#e4e9e2 20%,#c3d0c4)">
      <div style="position:absolute;bottom:0;left:-10%;width:120%;height:55%;background:#8fa89a;opacity:.5;clip-path:polygon(0 100%,15% 45%,32% 75%,50% 30%,68% 70%,85% 42%,100% 72%,100% 100%)"></div>
      <div style="position:absolute;bottom:0;left:-10%;width:120%;height:38%;background:#4a6353;opacity:.75;clip-path:polygon(0 100%,18% 50%,40% 80%,58% 38%,78% 72%,100% 55%,100% 100%)"></div>
      <div style="position:absolute;top:22%;left:14%;width:70px;height:13px;border-radius:20px;background:rgba(250,248,242,.9)"></div>
      <div style="position:absolute;top:30%;right:16%;width:52px;height:10px;border-radius:16px;background:rgba(250,248,242,.75)"></div></div>`,
    star: `<div class="rv-inner" style="background:linear-gradient(#1c2b33,#2e4234)">
      <div style="position:absolute;inset:0;background-image:radial-gradient(1.6px 1.6px at 18% 24%,#fff,transparent),radial-gradient(1.2px 1.2px at 36% 12%,#fff,transparent),radial-gradient(2px 2px at 52% 30%,#fffbdf,transparent),radial-gradient(1.3px 1.3px at 68% 16%,#fff,transparent),radial-gradient(1.7px 1.7px at 82% 34%,#fffbdf,transparent),radial-gradient(1.2px 1.2px at 45% 44%,#fff,transparent),radial-gradient(1.4px 1.4px at 75% 48%,#fff,transparent),radial-gradient(1.1px 1.1px at 28% 52%,#fff,transparent),radial-gradient(1.5px 1.5px at 60% 8%,#fff,transparent),radial-gradient(1.2px 1.2px at 88% 12%,#fff,transparent)"></div>
      <div style="position:absolute;top:16%;right:22%;width:26px;height:26px;border-radius:50%;box-shadow:-7px 4px 0 0 #e9e2d0"></div>
      <div style="position:absolute;bottom:0;left:0;right:0;height:30%;background:linear-gradient(transparent,rgba(28,43,51,.6))"></div></div>`,
    suite: `<div class="rv-inner" style="background:linear-gradient(#d9cdb4,#b3a17c)">
      <div style="position:absolute;top:0;left:0;right:0;height:42%;background:repeating-linear-gradient(90deg,rgba(74,52,28,.34) 0 5px,transparent 5px 30px)"></div>
      <div style="position:absolute;top:0;left:50%;width:5px;height:100%;background:rgba(74,52,28,.4);transform:rotate(18deg);transform-origin:top"></div>
      <div style="position:absolute;top:0;left:20%;width:5px;height:100%;background:rgba(74,52,28,.4);transform:rotate(-18deg);transform-origin:top"></div>
      <div style="position:absolute;bottom:18%;left:18%;width:64%;height:26%;border-radius:8px;background:rgba(255,251,240,.32);border:2px solid rgba(74,52,28,.3)"></div>
      <div style="position:absolute;bottom:18%;left:18%;width:64%;height:26%;border-radius:8px;background:radial-gradient(ellipse at 50% 30%,rgba(255,240,200,.4),transparent)"></div></div>`,
  };
  return scenes[type];
}

function renderRooms() {
  $('#roomGrid').innerHTML = rooms.map((r) => `
    <article class="room-card reveal" data-id="${r.id}">
      <div class="room-visual">${sceneHTML(r.scene)}
        <span class="rv-emoji">${r.emoji}</span>
        <span class="room-tag">${r.tagline}</span>
      </div>
      <div class="room-body">
        <h3>${r.name}<small>${r.tag}</small></h3>
        <div class="room-meta"><span>◻ ${r.size}㎡</span><span>♟ ${r.guests}</span><span>▤ ${r.bed}</span></div>
        <p>${r.desc}</p>
        <div class="room-foot">
          <span class="room-price"><b>¥${r.price}</b> <i>/晚起</i></span>
          <span class="room-cta">选这个房型 <span>→</span></span>
        </div>
      </div>
    </article>`).join('');
  $$('.room-card').forEach((card) => card.addEventListener('click', () => {
    const r = rooms.find((x) => x.id === card.dataset.id);
    $('#roomType').value = r.id;
    calcPrice();
    $('#book').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
    toast(`已为你选中「${r.name}」`);
  }));
  // 房型下拉
  $('#roomType').innerHTML = rooms.map((r) => `<option value="${r.id}">${r.name} · ¥${r.price}/晚起</option>`).join('');
}

/* ---------- FAQ ---------- */
const faqs = [
  { q: '如何到达云栖？山路好开吗？', a: '导航「安吉天荒坪大溪村」即可，最后 4 公里是铺装盘山公路，弯多但路况好，普通轿车没问题。我们在安吉高铁站提供免费接站（需提前一天预约），杭州萧山机场接送可付费安排。' },
  { q: '可以带宠物吗？', a: '可以，我们自己也养了一只叫「云吞」的柴犬。携宠入住请选择「竹径」或「山语」房型（带独立院落），需提前告知并遵守牵绳约定，不额外收费。' },
  { q: '房费包含哪些内容？', a: '房费含双人山野早餐（阿姨现做的笋干烧麦和白粥小菜）、下午茶（一壶老白茶配山核桃）、管家服务与公共区域使用。晚餐可提前预订农家宴，¥128/位。' },
  { q: '下雨天的山里会不会很无聊？', a: '恰恰相反，很多住客专门等雨天来。云雾贴着山腰走，是晴天看不到的景象。民宿里有茶室、书墙、黑胶和壁炉，雨天限定体验是跟着管家去竹林挖雨后新笋。' },
  { q: '冬天冷吗？有暖气吗？', a: '所有客房配地暖与壁炉，被子里是晒过太阳的棉花被。冬天是淡季也是私藏季节——雪后的竹海安静得能听见雪落的声音，房价还下浮 20%。' },
  { q: '取消政策是怎样的？', a: '入住前一天 18:00 前可免费取消并全额退款；此后取消收取首晚房费。如遇暴雨、大雪等恶劣天气影响通行，可随时免费改期一次。' },
];
function renderFaq() {
  $('#faqList').innerHTML = faqs.map((f, i) => `
    <div class="faq-item${i === 0 ? ' open' : ''}">
      <button class="faq-q" type="button" aria-expanded="${i === 0}">
        <span class="faq-num">${String(i + 1).padStart(2, '0')}</span>${f.q}
        <span class="faq-ico">+</span>
      </button>
      <div class="faq-a"><p>${f.a}</p></div>
    </div>`).join('');
  const items = $$('.faq-item');
  items.forEach((item, idx) => {
    const answer = $('.faq-a', item);
    if (idx === 0) answer.style.maxHeight = answer.scrollHeight + 'px';
    $('.faq-q', item).addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      items.forEach((it) => {
        it.classList.remove('open');
        $('.faq-a', it).style.maxHeight = '0';
        $('.faq-q', it).setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = answer.scrollHeight + 'px';
        $('.faq-q', item).setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* ---------- 预订 ---------- */
const DAY = 86400000;
function parseDate(v) { return v ? new Date(v + 'T00:00:00') : null; }
function calcPrice() {
  const inD = parseDate($('#inDate').value);
  const outD = parseDate($('#outDate').value);
  const room = rooms.find((r) => r.id === $('#roomType').value) || rooms[1];
  const est = $('#estPrice'), detail = $('#estDetail'), nights = $('#nightCount');
  if (!inD || !outD || outD <= inD) {
    nights.textContent = '选择日期后自动计算';
    est.textContent = ''; detail.textContent = '';
    return null;
  }
  const n = Math.round((outD - inD) / DAY);
  let weekendNights = 0;
  for (let i = 0; i < n; i++) {
    const d = new Date(inD.getTime() + i * DAY).getDay();
    if (d === 5 || d === 6) weekendNights++;
  }
  const weekNights = n - weekendNights;
  const total = weekNights * room.price + weekendNights * Math.round(room.price * 1.3);
  nights.textContent = `${n} 晚 · 预估合计`;
  est.textContent = '¥' + total.toLocaleString();
  detail.textContent = weekendNights
    ? `${room.name} · 平日 ${weekNights} 晚 × ¥${room.price} + 周末 ${weekendNights} 晚 × ¥${Math.round(room.price * 1.3)}（周五周六上浮 30%）`
    : `${room.name} · ${n} 晚 × ¥${room.price}`;
  return { n, total, inD, outD, room };
}
function initBooking() {
  const inDate = $('#inDate'), outDate = $('#outDate');
  const today = new Date();
  const fmt = (d) => d.toISOString().split('T')[0];
  inDate.min = fmt(today);
  outDate.min = fmt(new Date(today.getTime() + DAY));
  ['inDate', 'outDate', 'roomType'].forEach((id) => $('#' + id).addEventListener('change', () => {
    if (id === 'inDate' && inDate.value) {
      outDate.min = fmt(new Date(parseDate(inDate.value).getTime() + DAY));
    }
    calcPrice();
  }));
  $('#bookForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const err = $('#fError');
    err.hidden = true;
    $('#phone').classList.remove('err'); inDate.classList.remove('err'); outDate.classList.remove('err');
    const fail = (input, msg) => {
      if (input) { input.classList.add('err'); input.focus(); }
      err.textContent = msg; err.hidden = false;
    };
    if (!inDate.value) return fail(inDate, '请选择入住日期');
    if (inDate.value < inDate.min) return fail(inDate, '入住日期不能早于今天');
    if (!outDate.value) return fail(outDate, '请选择离店日期');
    const calc = calcPrice();
    if (!calc) return fail(outDate, '离店日期需晚于入住日期');
    if (!/^1[3-9]\d{9}$/.test($('#phone').value.trim())) return fail($('#phone'), '请输入正确的 11 位手机号');
    const btn = $('.book-submit');
    btn.disabled = true; btn.textContent = '提交中…';
    setTimeout(() => {
      btn.disabled = false; btn.textContent = '提交预订意向';
      const dateStr = `${calc.inD.getMonth() + 1}/${calc.inD.getDate()}`;
      toast(`已为「${calc.room.name}」锁定 ${dateStr} 起 ${calc.n} 晚，管家将在 2 小时内与你确认`);
      $('#bookForm').reset(); calcPrice();
    }, 900);
  });
}

/* ---------- 视差 ---------- */
function initParallax() {
  if (REDUCED || !matchMedia('(pointer:fine)').matches) return;
  const hero = $('#heroHome');
  const layers = $$('[data-depth]');
  let raf = 0;
  hero.addEventListener('mousemove', (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      applyParallax(e.clientX, e.clientY);
    });
  });
  function applyParallax(cx, cy) {
    const rect = hero.getBoundingClientRect();
    const fx = (cx - rect.left) / rect.width - 0.5;
    const fy = (cy - rect.top) / rect.height - 0.5;
    layers.forEach((el) => {
      const depth = +el.dataset.depth;
      const bx = el.classList.contains('m2') ? 'translateX(-52%) ' : el.classList.contains('m3') ? 'translateX(-48%) ' : el.classList.contains('m1') ? 'translateX(-50%) ' : '';
      el.style.transform = `${bx}translate(${(-fx * depth).toFixed(1)}px, ${(-fy * depth * 0.55).toFixed(1)}px)`;
    });
  }
}

/* ---------- 全局 ---------- */
function initGlobal() {
  const onScroll = () => $('#top').classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => $('#nav').classList.remove('open')));
  if (!REDUCED) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.1 });
    $$('.reveal').forEach((el) => io.observe(el));
  } else {
    $$('.reveal').forEach((el) => el.classList.add('in'));
  }
}

renderRooms();
renderFaq();
initBooking();
initParallax();
initGlobal();
