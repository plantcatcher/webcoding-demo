/* 澜山著 · 高端新盘落地页交互 */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============ 导航 ============ */
  var nav = document.getElementById('topnav');
  var burger = document.getElementById('navBurger');
  var mnav = document.getElementById('mnav');
  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 8);
    document.getElementById('backTop').classList.toggle('show', window.scrollY > 620);
  }, { passive: true });
  burger.addEventListener('click', function () {
    mnav.classList.toggle('open');
  });
  mnav.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { mnav.classList.remove('open'); });
  });

  /* scrollspy */
  var spySections = ['location', 'plans', 'calc', 'amenity', 'faq'];
  var spyLinks = document.querySelectorAll('.nav-links a');
  var spyIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) {
        spyLinks.forEach(function (l) {
          l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id);
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  spySections.forEach(function (id) {
    var el = document.getElementById(id);
    if (el) spyIO.observe(el);
  });

  /* ============ 滚动淡入 ============ */
  var revealIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(function (el) { revealIO.observe(el); });

  /* ============ 滚动数字 ============ */
  function animateNum(el) {
    var target = parseFloat(el.dataset.count);
    var dec = parseInt(el.dataset.decimals || '0', 10);
    var suffix = el.dataset.suffix || '';
    if (reduced) { el.textContent = target.toFixed(dec) + suffix; return; }
    var start = null, dur = 1500;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(dec) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var numIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { animateNum(e.target); numIO.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(function (el) { numIO.observe(el); });

  /* ============ 户型数据与 SVG 绘制 ============ */
  // 坐标系：viewBox 以建筑毫米/40 为单位的示意比例，纯手绘示意
  function roomRect(x, y, w, h, label, dim, lx, ly) {
    return '<rect class="room-fill" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>' +
      '<text class="room-label" x="' + (lx == null ? x + w / 2 : lx) + '" y="' + (ly == null ? y + h / 2 - 4 : ly) + '" text-anchor="middle">' + label + '</text>' +
      (dim ? '<text class="room-dim" x="' + (lx == null ? x + w / 2 : lx) + '" y="' + (ly == null ? y + h / 2 + 13 : ly + 17) + '" text-anchor="middle">' + dim + '</text>' : '');
  }
  function win(x1, y1, x2, y2) {
    return '<line class="plan-win-line" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>';
  }
  function doorArc(cx, cy, r, sweep) {
    // 简化门弧线
    return '<path class="plan-door-arc" d="M ' + cx + ' ' + cy + ' a ' + r + ' ' + r + ' 0 0 ' + (sweep || 1) + ' ' + r + ' ' + (sweep ? -r : r) + '"/>';
  }

  var PLANS = [
    {
      id: 'yunqi',
      tab: '云栖 · 98㎡',
      tabSub: '三室两厅一卫',
      name: '云栖 · 98㎡ 三室两厅一卫',
      desc: '南向三开间，LDK 一体化横厅连接 6.4 米景观阳台。紧凑而不局促，首置家庭的温柔起点。',
      specs: ['建筑面积 98㎡ · 套内约 79㎡', '朝向：正南 · 三开间朝南', '层高 3.05 米 · 一梯两户', '主卧面宽 3.3 米带飘窗', 'U 型厨房 · 明厨明卫', '得房率约 81%'],
      basePrice: 66500, // 低楼层单价
      svg: function () {
        var s = '<svg viewBox="0 0 420 460" role="img" aria-label="98㎡ 户型图">';
        s += '<rect class="room-wall" x="30" y="20" width="360" height="420"/>';
        // 上排：主卧 / 次卧
        s += roomRect(30, 20, 175, 150, '主卧', '3.3m × 3.9m');
        s += roomRect(205, 20, 185, 150, '次卧', '3.0m × 3.9m');
        // 中排：书房(改卧室) / 卫生间 / 厨房
        s += roomRect(30, 170, 115, 110, '书房', '2.6m × 2.9m');
        s += roomRect(145, 170, 110, 110, '卫生间', '干湿分离');
        s += roomRect(255, 170, 135, 110, '厨房', 'U 型台面');
        // 下部大通厅
        s += roomRect(30, 280, 360, 120, '客厅 · 餐厅', '南向横厅 约 30㎡');
        // 阳台
        s += '<rect x="30" y="400" width="250" height="40" fill="#e3d7ba" stroke="#9a8a63" stroke-width="1.2" stroke-dasharray="5 4"/>';
        s += '<text class="room-label" x="155" y="425" text-anchor="middle">景观阳台 6.4m</text>';
        // 窗线（南侧 = 底部，北窗顶部）
        s += win(60, 442, 250, 442);
        s += win(50, 17, 180, 17); s += win(230, 17, 370, 17);
        // 入户门（右下）
        s += '<line x1="390" y1="330" x2="390" y2="378" stroke="#f6f1e6" stroke-width="5"/>';
        s += doorArc(390, 330, 44, 1);
        s += '<text class="room-dim" x="352" y="392">入户</text>';
        // 指南针
        s += '<g transform="translate(382,46)"><circle r="13" fill="none" stroke="#9a8a63" stroke-width="1"/><path d="M0 -10 L4 4 L0 1 L-4 4 Z" fill="#b8863c"/><text class="room-dim" x="0" y="26" text-anchor="middle">北</text></g>';
        s += '</svg>';
        return s;
      }
    },
    {
      id: 'shanyu',
      tab: '山语 · 128㎡',
      tabSub: '四室两厅两卫',
      name: '山语 · 128㎡ 四室两厅两卫',
      desc: '南向四开间，双套房设计雏形。7.2 米贯通式大阳台把山景引入室内，二孩家庭一步到位的选择。',
      specs: ['建筑面积 128㎡ · 套内约 104㎡', '朝向：正南 · 四开间朝南', '层高 3.05 米 · 两梯两户', '主卧套房带独立卫浴', '7.2 米贯通式大阳台', '得房率约 81%'],
      basePrice: 68200,
      svg: function () {
        var s = '<svg viewBox="0 0 460 470" role="img" aria-label="128㎡ 户型图">';
        s += '<rect class="room-wall" x="30" y="20" width="400" height="430"/>';
        // 上排：主卧套房（含主卫）/ 次卧 / 儿童房
        s += roomRect(30, 20, 160, 130, '主卧套房', '3.6m × 3.6m');
        s += roomRect(30, 150, 90, 80, '主卫', '明卫');
        s += roomRect(190, 20, 120, 130, '次卧', '3.0m × 3.4m');
        s += roomRect(310, 20, 120, 130, '儿童房', '2.8m × 3.4m');
        // 中排：书房 / 公卫 / 厨房
        s += roomRect(120, 150, 110, 90, '书房', '2.7m × 2.6m');
        s += roomRect(230, 150, 80, 90, '公卫', '干湿分离');
        s += roomRect(310, 150, 120, 90, '厨房', 'U 型 · 明厨');
        // 下部横厅
        s += roomRect(30, 240, 400, 150, '客厅 · 餐厅', '南向横厅 约 38㎡');
        // 贯通阳台
        s += '<rect x="30" y="390" width="330" height="40" fill="#e3d7ba" stroke="#9a8a63" stroke-width="1.2" stroke-dasharray="5 4"/>';
        s += '<text class="room-label" x="195" y="415" text-anchor="middle">贯通式景观阳台 7.2m</text>';
        s += win(60, 452, 330, 452);
        s += win(50, 17, 170, 17); s += win(210, 17, 300, 17); s += win(330, 17, 420, 17);
        s += '<line x1="430" y1="300" x2="430" y2="348" stroke="#f6f1e6" stroke-width="5"/>';
        s += doorArc(430, 300, 44, 1);
        s += '<text class="room-dim" x="392" y="362">入户</text>';
        s += '<g transform="translate(414,52)"><circle r="13" fill="none" stroke="#9a8a63" stroke-width="1"/><path d="M0 -10 L4 4 L0 1 L-4 4 Z" fill="#b8863c"/><text class="room-dim" x="0" y="26" text-anchor="middle">北</text></g>';
        s += '</svg>';
        return s;
      }
    },
    {
      id: 'zhujing',
      tab: '著境 · 168㎡',
      tabSub: '四室两厅三卫',
      name: '著境 · 168㎡ 四室两厅三卫',
      desc: '楼王户型，边厅 270° 环幕采光。双套房 + 独立家政间，中西双厨，山高人为峰的人生犒赏。',
      specs: ['建筑面积 168㎡ · 套内约 136㎡', '朝向：南北通透 · 270° 采光', '层高 3.15 米 · 两梯一户', '双套房设计 · 独立家政间', '中西双厨 · 岛台预留', '得房率约 81%'],
      basePrice: 75600,
      svg: function () {
        var s = '<svg viewBox="0 0 480 480" role="img" aria-label="168㎡ 户型图">';
        s += '<rect class="room-wall" x="30" y="20" width="420" height="440"/>';
        // 左上：主卧套房
        s += roomRect(30, 20, 170, 130, '主卧套房', '3.9m × 3.9m');
        s += roomRect(30, 150, 85, 80, '主卫', '双台盆');
        s += roomRect(115, 150, 85, 80, '衣帽间', '');
        // 中上：两次卧
        s += roomRect(200, 20, 125, 130, '次卧', '3.2m × 3.6m');
        s += roomRect(325, 20, 125, 130, '老人房', '套房 · 3.0m');
        s += roomRect(325, 150, 125, 80, '次卫', '明卫');
        // 中：书房 / 家政 / 厨房
        s += roomRect(200, 150, 125, 90, '书房', '山景朝向');
        s += roomRect(30, 230, 100, 90, '家政间', '洗烘收纳');
        s += roomRect(130, 230, 140, 90, '西厨 · 中厨', '双厨联动');
        s += roomRect(270, 230, 180, 90, '餐厅', '岛台位预留');
        // 底部边厅
        s += roomRect(30, 320, 420, 100, '客厅', '270° 环幕边厅 · 约 42㎡');
        // L 型阳台
        s += '<rect x="30" y="420" width="300" height="40" fill="#e3d7ba" stroke="#9a8a63" stroke-width="1.2" stroke-dasharray="5 4"/>';
        s += '<rect x="330" y="320" width="40" height="140" fill="#e3d7ba" stroke="#9a8a63" stroke-width="1.2" stroke-dasharray="5 4" opacity=".9" transform="translate(80,0)" opacity="0"/>';
        s += '<text class="room-label" x="180" y="445" text-anchor="middle">环幕阳台 9.6m</text>';
        s += win(60, 462, 300, 462);
        s += win(452, 330, 452, 430);
        s += win(50, 17, 180, 17); s += win(220, 17, 310, 17); s += win(345, 17, 440, 17);
        s += '<line x1="450" y1="250" x2="450" y2="298" stroke="#f6f1e6" stroke-width="5"/>';
        s += doorArc(450, 250, 44, 1);
        s += '<text class="room-dim" x="410" y="310">入户</text>';
        s += '<g transform="translate(430,52)"><circle r="13" fill="none" stroke="#9a8a63" stroke-width="1"/><path d="M0 -10 L4 4 L0 1 L-4 4 Z" fill="#b8863c"/><text class="room-dim" x="0" y="26" text-anchor="middle">北</text></g>';
        s += '</svg>';
        return s;
      }
    }
  ];

  var planTabs = document.getElementById('planTabs');
  var planSvgWrap = document.getElementById('planSvgWrap');
  var planName = document.getElementById('planName');
  var planDesc = document.getElementById('planDesc');
  var planSpecs = document.getElementById('planSpecs');
  var floorRange = document.getElementById('floorRange');
  var floorLabel = document.getElementById('floorLabel');
  var planUnit = document.getElementById('planUnit');
  var planTotal = document.getElementById('planTotal');
  var curPlan = 0;

  function fmtWan(v) { // 万元 → 中文格式化
    if (v >= 10000) return (v / 10000).toFixed(2).replace(/\.?0+$/, '') + ' 亿元';
    return Math.round(v).toLocaleString('zh-CN') + ' 万';
  }

  function updateRangeFill(input) {
    var pct = (input.value - input.min) / (input.max - input.min) * 100;
    input.style.setProperty('--fill', pct + '%');
  }

  function renderPlanPrice() {
    var p = PLANS[curPlan];
    var floor = parseInt(floorRange.value, 10);
    floorLabel.textContent = floor + 'F';
    // 楼层价差：2 层起每层 +0.4%，14 层以上再溢价，顶层微降
    var factor = 1 + (floor - 2) * 0.004;
    if (floor >= 12) factor += 0.015;
    if (floor === 18) factor -= 0.01;
    var unit = Math.round(p.basePrice * factor / 10) * 10;
    var area = parseInt(p.name.match(/(\d+)㎡/)[1], 10);
    var total = unit * area / 10000; // 万
    planUnit.textContent = unit.toLocaleString('zh-CN') + ' 元/㎡';
    planTotal.textContent = fmtWan(total);
    updateRangeFill(floorRange);
  }

  function renderPlan(i) {
    curPlan = i;
    var p = PLANS[i];
    planSvgWrap.innerHTML = p.svg();
    planName.textContent = p.name;
    planDesc.textContent = p.desc;
    planSpecs.innerHTML = p.specs.map(function (s) { return '<li>' + s + '</li>'; }).join('');
    planTabs.querySelectorAll('.plan-tab').forEach(function (t, j) {
      t.classList.toggle('on', j === i);
      t.setAttribute('aria-selected', j === i ? 'true' : 'false');
    });
    renderPlanPrice();
  }

  PLANS.forEach(function (p, i) {
    var b = document.createElement('button');
    b.className = 'plan-tab';
    b.setAttribute('role', 'tab');
    b.innerHTML = p.tab + '<small>' + p.tabSub + '</small>';
    b.addEventListener('click', function () { renderPlan(i); });
    planTabs.appendChild(b);
  });
  floorRange.addEventListener('input', renderPlanPrice);
  renderPlan(0);

  /* ============ 房贷试算器 ============ */
  var cPrice = document.getElementById('calcPrice');
  var cDown = document.getElementById('calcDown');
  var cYears = document.getElementById('calcYears');
  var cPriceLabel = document.getElementById('calcPriceLabel');
  var cDownLabel = document.getElementById('calcDownLabel');
  var cYearsLabel = document.getElementById('calcYearsLabel');
  var cMonthly = document.getElementById('calcMonthly');
  var cDownAmt = document.getElementById('calcDownAmt');
  var cLoan = document.getElementById('calcLoan');
  var cInterest = document.getElementById('calcInterest');
  var cSum = document.getElementById('calcSum');
  var rate = 3.35;

  function fmtMoney(wan) {
    return '¥ ' + Math.round(wan * 10000).toLocaleString('zh-CN');
  }
  function fmtWanOnly(wan) {
    return Math.round(wan).toLocaleString('zh-CN') + ' 万';
  }

  function calc() {
    var price = parseFloat(cPrice.value);        // 万
    var downPct = parseFloat(cDown.value) / 100;
    var years = parseInt(cYears.value, 10);
    cPriceLabel.textContent = price.toLocaleString('zh-CN') + ' 万';
    cDownLabel.textContent = cDown.value + '%';
    cYearsLabel.textContent = years + ' 年';

    var loan = price * (1 - downPct) * 10000;    // 元
    var downAmt = price * downPct * 10000;
    var r = rate / 100 / 12;
    var n = years * 12;
    var monthly = r === 0 ? loan / n : loan * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
    var total = monthly * n;
    cMonthly.textContent = '¥ ' + Math.round(monthly).toLocaleString('zh-CN');
    cDownAmt.textContent = '¥ ' + Math.round(downAmt).toLocaleString('zh-CN');
    cLoan.textContent = fmtWanOnly(loan / 10000);
    cInterest.textContent = fmtWanOnly((total - loan) / 10000);
    cSum.textContent = fmtWanOnly(total / 10000);
    [cPrice, cDown, cYears].forEach(updateRangeFill);
  }
  [cPrice, cDown, cYears].forEach(function (el) { el.addEventListener('input', calc); });
  document.querySelectorAll('#rateOpts button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('#rateOpts button').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      rate = parseFloat(b.dataset.rate);
      calc();
    });
  });
  calc();

  /* ============ FAQ ============ */
  var FAQS = [
    ['开盘有什么优惠？', '诚意登记客户享开盘 98 折，前 100 名签约再减 3 万元家电基金；一次性付款额外 97 折，老业主推荐成交双方各赠 2 年物业费。具体以开盘当日公示为准。'],
    ['什么时候开盘？什么时候交付？', '预计 2027 年 3 月首开 1#、2#、3#、5#、6#、7# 共 6 栋 216 席。合同约定 2028 年 12 月 31 日前精装交付，装修标准约 5,000 元/㎡，含中央空调、新风与地暖。'],
    ['学区怎么划分？', '项目配建 12 班幼儿园，西侧 800 米为市第二实验小学（西山分校，已开学）。义务教育阶段以当年教育部门划片为准，我们不承诺"学区房"，但欢迎查阅近三年的划片公示。'],
    ['地铁步行真的只要 9 分钟吗？', '从社区东门到望山站 3 号口实测约 800 米，正常步速 9–11 分钟。14 号线二期预计 2027 年中通车，届时可一线直达金融街。'],
    ['精装交付可以选装修风格吗？', '提供「山隐」「溪语」两种精装方案：前者为暖木色系东方风格，后者为浅灰现代风格。认筹客户可在签约后 30 日内免费选定，局部升级包另行计价。'],
    ['现在登记需要什么材料？会泄露隐私吗？', '诚意登记仅需姓名与联系方式，冻结资金登记在购房者本人银行卡内，不开盘随时可退。您的信息仅用于本项目销售联系，可随时要求删除。']
  ];
  var faqList = document.getElementById('faqList');
  FAQS.forEach(function (f, i) {
    var item = document.createElement('div');
    item.className = 'faq-item' + (i === 0 ? ' open' : '');
    item.innerHTML = '<button class="faq-q" type="button"><span>' + f[0] + '</span><span class="fx">+</span></button>' +
      '<div class="faq-a"><p>' + f[1] + '</p></div>';
    faqList.appendChild(item);
  });
  faqList.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q');
    var a = item.querySelector('.faq-a');
    if (item.classList.contains('open')) a.style.maxHeight = a.scrollHeight + 'px';
    q.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');
      faqList.querySelectorAll('.faq-item').forEach(function (x) {
        x.classList.remove('open');
        x.querySelector('.faq-a').style.maxHeight = '0px';
      });
      if (!isOpen) {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });

  /* ============ 预约表单 ============ */
  var form = document.getElementById('visitForm');
  var vfName = document.getElementById('vfName');
  var vfPhone = document.getElementById('vfPhone');
  var vfDate = document.getElementById('vfDate');
  // 日期最小为明天
  var tomorrow = new Date(Date.now() + 86400000);
  vfDate.min = tomorrow.toISOString().split('T')[0];

  document.querySelectorAll('#vfPeople button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('#vfPeople button').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
    });
  });

  function setErr(input, errEl, msg) {
    errEl.textContent = msg || '';
    input.classList.toggle('err', !!msg);
    return !msg;
  }
  vfName.addEventListener('input', function () { setErr(vfName, document.getElementById('errName'), ''); });
  vfPhone.addEventListener('input', function () { setErr(vfPhone, document.getElementById('errPhone'), ''); });
  vfDate.addEventListener('input', function () { setErr(vfDate, document.getElementById('errDate'), ''); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    ok = setErr(vfName, document.getElementById('errName'),
      vfName.value.trim().length >= 2 ? '' : '请填写至少 2 个字的称呼') && ok;
    ok = setErr(vfPhone, document.getElementById('errPhone'),
      /^1[3-9]\d{9}$/.test(vfPhone.value.trim()) ? '' : '请填写正确的 11 位手机号') && ok;
    ok = setErr(vfDate, document.getElementById('errDate'),
      vfDate.value ? '' : '请选择意向看房日期') && ok;
    if (!ok) {
      showToast('请检查表单中标红的项目');
      return;
    }
    document.getElementById('vfOkPhone').textContent = vfPhone.value.trim();
    document.getElementById('vfOk').hidden = false;
    form.querySelector('.vf-submit').textContent = '✓ 已提交预约';
    form.querySelector('.vf-submit').disabled = true;
    showToast('预约成功，顾问稍后将致电确认');
  });

  /* ============ toast / 回到顶部 ============ */
  var toastTimer;
  function showToast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }
  document.getElementById('backTop').addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });
})();
