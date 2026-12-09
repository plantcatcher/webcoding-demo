/* ============================================================
   橙舍 CHENGSHE · 青年长租公寓品牌官网 交互脚本
   ============================================================ */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ---------- toast ---------- */
  var toastEl = $('#toast');
  var toastTimer = null;
  function toast(msg, ms) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 2600);
  }

  /* ---------- 顶栏 ---------- */
  var top = $('#top');
  var nav = $('#nav');
  function onScroll() {
    top.classList.toggle('scrolled', window.scrollY > 30);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var burger = $('#burger');
  burger.addEventListener('click', function () {
    nav.classList.toggle('open');
    burger.textContent = nav.classList.contains('open') ? '✕' : '☰';
  });
  $$('#nav a').forEach(function (a) {
    a.addEventListener('click', function () {
      nav.classList.remove('open');
      burger.textContent = '☰';
    });
  });

  /* ---------- 滚动数字 ---------- */
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduced) {
      el.textContent = target.toLocaleString('zh-CN') + suffix;
      return;
    }
    var dur = 1800;
    var t0 = null;
    function tick(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1);
      var ease = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * ease).toLocaleString('zh-CN') + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var counted = false;
  var stripEl = $('.hero-strip');
  var stripIO = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting && !counted) {
      counted = true;
      $$('[data-count]').forEach(countUp);
      stripIO.disconnect();
    }
  }, { threshold: 0.3 });
  if (stripEl) stripIO.observe(stripEl);

  /* ---------- reveal ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(function (el) { io.observe(el); });

  /* ---------- HERO 公寓楼窗户 ---------- */
  var windowsBox = $('#windows');
  var whoEmojis = ['💻', '📺', '🎮', '🐈', '🌱', '🍜', '', '', '🎸', '', '📚', ''];
  if (windowsBox) {
    for (var i = 0; i < 16; i++) {
      var w = document.createElement('div');
      w.className = 'win';
      w.innerHTML = '<span class="who">' + whoEmojis[i % whoEmojis.length] + '</span>';
      windowsBox.appendChild(w);
    }
    var wins = $$('.win', windowsBox);
    // 随机亮灯循环：夜深了，楼里有的房间亮着灯
    function randomLight() {
      var w = wins[Math.floor(Math.random() * wins.length)];
      w.classList.toggle('lit');
    }
    if (!reduced) {
      // 初始随机点亮一半
      wins.forEach(function (w) { if (Math.random() > 0.5) w.classList.add('lit'); });
      setInterval(randomLight, 900);
    } else {
      // reduced-motion：静态点亮一半
      wins.forEach(function (w, idx) { if (idx % 2 === 0) w.classList.add('lit'); });
    }
    // 点击窗户：敲敲邻居的窗
    var knocks = ['嘘——有人在家', '这屋的猫看了你一眼 🐈', '里面正在煮火锅 🍲', '打游戏呢，别催 🎮', '在加班，勿 cue 💻', '追剧到第 8 集了 📺'];
    wins.forEach(function (w) {
      w.addEventListener('click', function () {
        w.classList.toggle('lit');
        toast(knocks[Math.floor(Math.random() * knocks.length)], 1800);
      });
    });
  }

  /* ---------- 房型数据 ---------- */
  var ROOMS = {
    studio: { name: '阳光开间', price: 2380, area: '28-32㎡' },
    onebed: { name: '暖阳一居', price: 3680, area: '40-45㎡' },
    twobed: { name: '友伴两居', price: 5200, area: '62-68㎡' },
    loft: { name: '星空LOFT', price: 4580, area: '48-55㎡' }
  };

  /* ---------- 房型卡点击 → 预约表单 ---------- */
  $$('.room-card').forEach(function (card) {
    function pick() {
      var key = card.getAttribute('data-room');
      var sel = $('#vRoomType');
      if (sel) sel.value = key;
      // 房型卡选择时切回整租模式
      setRentMode('whole');
      document.getElementById('visit').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      toast('已为你选中「' + ROOMS[key].name + '」，留个联系方式就能看房');
    }
    card.addEventListener('click', pick);
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); }
    });
  });

  /* ---------- 找房向导 ---------- */
  var wiz = { city: null, commute: null, budget: 3800, share: null };
  var wizStep = 1;
  var TOTAL = 4;
  var steps = $$('.wz-step');
  var bar = $('#wzBar');
  var stepLabel = $('#wzStepLabel');
  var prevBtn = $('#wzPrev');
  var nextBtn = $('#wzNext');

  function showStep(n) {
    steps.forEach(function (s) {
      s.classList.remove('active');
      if (s.getAttribute('data-step') === String(n)) s.classList.add('active');
    });
    if (n === 'result') {
      bar.style.width = '100%';
      stepLabel.textContent = '找房完成';
    } else {
      wizStep = n;
      bar.style.width = (n / TOTAL * 100) + '%';
      stepLabel.textContent = '第 ' + n + ' 步 / 共 ' + TOTAL + ' 步';
    }
    prevBtn.disabled = n === 1 || n === 'result';
    nextBtn.style.display = n === 'result' ? 'none' : '';
    updateNext();
  }

  function stepValid() {
    if (wizStep === 1) return !!wiz.city;
    if (wizStep === 2) return !!wiz.commute;
    if (wizStep === 3) return true;
    if (wizStep === 4) return !!wiz.share;
    return false;
  }
  function updateNext() {
    nextBtn.disabled = !stepValid();
    nextBtn.textContent = wizStep === TOTAL ? '帮我找房 ✨' : '下一步 →';
  }

  // 选项点击
  $$('.wz-opts').forEach(function (group) {
    var key = group.getAttribute('data-key');
    $$('button', group).forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('button', group).forEach(function (b) { b.classList.remove('picked'); });
        btn.classList.add('picked');
        wiz[key] = btn.getAttribute('data-v');
        updateNext();
        // 单选步骤短暂停顿后自动前进，增强"向导"感
        if (!reduced && (wizStep === 1 || wizStep === 2 || wizStep === 4)) {
          setTimeout(function () {
            if (stepValid() && $('.wz-step.active').getAttribute('data-step') === String(wizStep)) goNext();
          }, 420);
        }
      });
    });
  });

  // 预算滑块
  var range = $('#budgetRange');
  var budgetVal = $('#budgetVal');
  function syncRange() {
    wiz.budget = parseInt(range.value, 10);
    budgetVal.textContent = wiz.budget.toLocaleString('zh-CN');
    var pct = (wiz.budget - 1800) / (8000 - 1800) * 100;
    range.style.setProperty('--fill', pct + '%');
  }
  range.addEventListener('input', syncRange);
  syncRange();

  function goNext() {
    if (wizStep < TOTAL) showStep(wizStep + 1);
    else finishWizard();
  }
  nextBtn.addEventListener('click', function () {
    if (!stepValid()) return;
    goNext();
  });
  prevBtn.addEventListener('click', function () {
    if (wizStep > 1) showStep(wizStep - 1);
  });

  // 推荐逻辑
  function recommend() {
    var key;
    if (wiz.share === 'share') {
      key = 'twobed';
    } else if (wiz.budget < 3000) {
      key = 'studio';
    } else if (wiz.budget < 4300) {
      key = 'onebed';
    } else if (wiz.budget < 6000) {
      key = 'loft';
    } else {
      key = 'twobed';
    }
    var room = ROOMS[key];
    var storeMap = {
      '上海': '橙舍 · 上海张江晨光店', '北京': '橙舍 · 北京望京风筝店',
      '深圳': '橙舍 · 深圳南山荔枝店', '杭州': '橙舍 · 杭州西溪柿子店',
      '成都': '橙舍 · 成都玉林小酒馆店', '广州': '橙舍 · 广州珠江骑楼店'
    };
    var commuteTxt = { '15': '步行 15 分钟内直达公司', '30': '地铁通勤约 30 分钟', '45': '地铁通勤约 45 分钟', '60': '通勤 1 小时内，租金更划算' };
    var inBudget = wiz.share === 'share' ? room.price / 2 : room.price;
    var feats = [room.area, '押一付一', '0 中介费'];
    if (wiz.share === 'share') feats.push('人均 ¥' + Math.round(inBudget / 100) * 100 + '/月');
    feats.push(commuteTxt[wiz.commute] || '通勤便利');
    var why;
    if (wiz.share === 'share') {
      why = '你想找室友一起住，友伴两居的双卧都朝南，房租对半之后只要人均 ' + Math.round(inBudget).toLocaleString('zh-CN') + ' 元，完全在你的预算内。';
    } else if (inBudget <= wiz.budget) {
      why = '预算 ¥' + wiz.budget.toLocaleString('zh-CN') + ' 以内、一个人住——' + room.name + '每月 ' + room.price.toLocaleString('zh-CN') + ' 元起，还能省下 ' + (wiz.budget - room.price).toLocaleString('zh-CN') + ' 元当火锅基金。';
    } else {
      why = '这间 ' + room.name + ' 略超一点预算，但落地窗和挑高真的值——很多租客看完都说「就它了」。';
    }
    return {
      key: key, room: room,
      store: storeMap[wiz.city] || ('橙舍 · ' + wiz.city + '旗舰店'),
      feats: feats, why: why
    };
  }

  function finishWizard() {
    var r = recommend();
    var card = $('#resultCard');
    card.innerHTML =
      '<div class="rc-head"><div><h4>' + r.room.name + '</h4>' +
      '<p class="rc-store">📍 ' + r.store + ' · 距地铁口 380m</p></div>' +
      '<div class="rc-price"><b>¥' + r.room.price.toLocaleString('zh-CN') + '</b><span>/月起</span></div></div>' +
      '<div class="rc-feats">' + r.feats.map(function (f) { return '<span>' + f + '</span>'; }).join('') + '</div>' +
      '<p class="rc-why">💡 ' + r.why + '</p>';
    showStep('result');
    // 预约按钮：跳转表单并联动字段
    $('#resultBook').onclick = function () {
      setRentMode(wiz.share === 'share' ? 'share' : 'whole');
      var sel = $('#vRoomType');
      if (sel) sel.value = r.key;
      var citySel = $('#vCity');
      if (citySel && wiz.city) citySel.value = wiz.city;
      document.getElementById('visit').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      toast('已按你的找房结果预填表单，约个时间看房吧');
    };
  }

  $('#wzRestart').addEventListener('click', function () {
    wiz.city = wiz.commute = wiz.share = null;
    $$('.wz-opts button').forEach(function (b) { b.classList.remove('picked'); });
    nextBtn.style.display = '';
    showStep(1);
  });
  showStep(1);

  /* ---------- 公区设施墙 ---------- */
  var FACS = [
    { e: '🏋️', n: '24h 健身房', d: '器械区+瑜伽室，私教课租户 8 折', open: '全天开放' },
    { e: '🍳', n: '共享厨房', d: '双开门冰箱 + 烤箱，周末烘焙局常驻地', open: '6:00-24:00' },
    { e: '🎬', n: '观影室', d: '120 寸投影 + 懒人沙发，片单租客投票定', open: '全天开放' },
    { e: '📚', n: '自习室', n2: '', d: '静音舱 + 站立工位，备考加班都合适', open: '全天开放' },
    { e: '🎱', n: '游戏区', d: '台球、桌游、Switch，输了的人请奶茶', open: '10:00-23:00' },
    { e: '🌿', n: '天台花园', d: '晾被子、种小番茄、夏夜看星星', open: '全天开放' },
    { e: '📦', n: '快递驿站', d: '前台代收 + 智能柜，再也不用请假等快递', open: '全天开放' },
    { e: '🧺', n: '洗衣房', d: '洗烘一体，APP 查看空位不用排队', open: '全天开放' }
  ];
  var facWall = $('#facWall');
  if (facWall) {
    FACS.forEach(function (f) {
      var div = document.createElement('div');
      div.className = 'fac-item reveal';
      div.innerHTML = '<span class="fac-ico">' + f.e + '</span><h3>' + f.n + '</h3><p>' + f.d + '</p><span class="fac-open">' + f.open + '</span>';
      facWall.appendChild(div);
      io.observe(div);
    });
  }

  /* ---------- 租客评价 marquee：复制一份实现无缝 ---------- */
  var voiceTrack = $('#voiceTrack');
  if (voiceTrack && !reduced) {
    voiceTrack.innerHTML += voiceTrack.innerHTML;
  }

  /* ---------- 入住流程步骤条 ---------- */
  var FLOW = [
    { t: '第一步 · 预约看房', x: '在下方表单留下联系方式，或者直接点「30 秒找房」。管家会在 30 分钟内回电，帮你锁定 2-3 套最匹配的房源，约好时间。', e: '📞' },
    { t: '第二步 · 实地 / 视频看房', x: '管家一对一陪看，房间采光、隔音、收纳带你看个遍。不在本地？视频直播看房，连床底都给你照到。', e: '🔑' },
    { t: '第三步 · 签约付款', x: '电子合同手机签，条款逐条讲解。押一付一、0 中介费，支持月付。毕业生凭证明再减 300 元。', e: '📝' },
    { t: '第四步 · 拎包入住', x: '床品四件套已铺好，Wi-Fi 密码贴在冰箱上。当天签约当天入住，晚上就能在新家点第一顿外卖。', e: '🎒' }
  ];
  var flowSteps = $$('.flow-step');
  var flowDetail = $('#flowDetail');
  var flowFill = $('#flowFill');
  var curFlow = 0;
  function setFlow(i) {
    curFlow = i;
    flowSteps.forEach(function (s, idx) {
      s.classList.toggle('active', idx === i);
      s.classList.toggle('done', idx < i);
    });
    flowFill.style.width = (i / (FLOW.length - 1) * 100) + '%';
    $('#fdTitle').textContent = FLOW[i].t;
    $('#fdText').textContent = FLOW[i].x;
    $('#fdEmoji').textContent = FLOW[i].e;
    flowDetail.classList.remove('swap');
    void flowDetail.offsetWidth; // 重启动画
    flowDetail.classList.add('swap');
  }
  flowSteps.forEach(function (s) {
    s.addEventListener('click', function () { setFlow(parseInt(s.getAttribute('data-step'), 10)); });
  });
  setFlow(0);

  /* ---------- 预约表单：合租/整租切换 ---------- */
  var rentToggle = $('#rentToggle');
  function setRentMode(mode) {
    $$('button', rentToggle).forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-mode') === mode);
    });
    rentToggle.classList.toggle('share', mode === 'share');
    $('#rowWhole').style.display = mode === 'share' ? 'none' : '';
    $('#rowShare').hidden = mode !== 'share';
  }
  $$('button', rentToggle).forEach(function (b) {
    b.addEventListener('click', function () { setRentMode(b.getAttribute('data-mode')); });
  });

  // 看房日期 min = 今天
  var vDate = $('#vDate');
  if (vDate) {
    var today = new Date();
    vDate.min = today.toISOString().slice(0, 10);
  }

  /* ---------- 表单校验与提交 ---------- */
  var form = $('#visitForm');
  var fError = $('#fError');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#vName');
    var phone = $('#vPhone');
    var errs = [];
    name.classList.remove('err');
    phone.classList.remove('err');
    if (!name.value.trim()) {
      errs.push('告诉我们怎么称呼你吧');
      name.classList.add('err');
    }
    if (!/^1[3-9]\d{9}$/.test(phone.value.trim())) {
      errs.push('手机号格式不太对，检查一下？');
      phone.classList.add('err');
    }
    if (errs.length) {
      fError.textContent = '⚠ ' + errs.join('；');
      fError.hidden = false;
      return;
    }
    fError.hidden = true;
    var mode = $('.rent-toggle button.active').getAttribute('data-mode');
    var extra = mode === 'share' ? '合租' : '整租 · ' + ROOMS[$('#vRoomType').value].name;
    var dateTxt = vDate.value ? vDate.value : '尽快';
    toast('预约成功！' + name.value.trim() + '，管家将在 30 分钟内回电，' + dateTxt + ' 带你看' + $('#vCity').value + '的' + extra + '房源 🎉', 4200);
    form.reset();
    syncRangeReset();
  });
  function syncRangeReset() {
    setRentMode('whole');
    if (vDate) vDate.value = '';
  }

  /* ---------- FAQ 手风琴 ---------- */
  var FAQS = [
    { q: '租金包含哪些费用？还会有别的收费吗？', a: '房租包含物业费、网络费和公区使用费，水电费按实际使用民用价结算，App 里每月账单看得明明白白。除此之外没有任何隐藏收费——没有中介费、没有服务费、没有「看房费」。' },
    { q: '可以养宠物吗？', a: '猫咪友好！大部分门店可以养猫，签约时登记即可。狗狗因门店而异，合租需要室友一致同意。天台花园是宠物社交的好去处，每月还有「毛孩子下午茶」活动。' },
    { q: '最短租多久？退租麻烦吗？', a: '最短 3 个月起租，租期越长单价越低。退租提前 30 天在 App 申请即可，验房后押金 3 个工作日内原路退回——我们是行业内退押金最快的品牌之一，不信看租客评价。' },
    { q: '合租室友是怎么匹配的？', a: '签约前会填一份生活习惯问卷（作息、卫生、宠物、访客频率），系统按匹配度推荐室友。入住后实在合不来，支持一次免费换房——室友合拍，日子才合拍。' },
    { q: '毕业生有优惠吗？', a: '有！毕业两年内的同学凭毕业证或学信网证明，签约立减 300 元/月，连续减 3 个月，还可以申请押零付一。每年的「毕业季租房计划」已经帮 12,000+ 应届生在城市里安了第一个家。' },
    { q: '维修和安保靠谱吗？', a: '水电家具坏了，App 一键报修，30 分钟内响应，48 小时内修好，超时赔你一杯奶茶（认真的，写在服务承诺里）。门禁刷脸、24 小时前台、全楼监控，晚归的姑娘小伙都安心。' }
  ];
  var faqList = $('#faqList');
  FAQS.forEach(function (f, idx) {
    var item = document.createElement('div');
    item.className = 'faq-item' + (idx === 0 ? ' open' : '');
    item.innerHTML =
      '<button class="faq-q" type="button"><span class="q-num">' + ('0' + (idx + 1)).slice(-2) + '</span>' +
      f.q + '<span class="q-plus">+</span></button>' +
      '<div class="faq-a"><p>' + f.a + '</p></div>';
    faqList.appendChild(item);
  });
  function syncFaqHeights() {
    $$('.faq-item').forEach(function (item) {
      var a = $('.faq-a', item);
      a.style.maxHeight = item.classList.contains('open') ? a.scrollHeight + 'px' : '0px';
    });
  }
  $$('.faq-item').forEach(function (item) {
    $('.faq-q', item).addEventListener('click', function () {
      var wasOpen = item.classList.contains('open');
      $$('.faq-item').forEach(function (i2) { i2.classList.remove('open'); });
      if (!wasOpen) item.classList.add('open');
      syncFaqHeights();
    });
  });
  syncFaqHeights();
  window.addEventListener('resize', syncFaqHeights);

})();
