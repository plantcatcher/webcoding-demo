/* ============ 极光猎人 · aurora-chaser ============ */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 导航：滚动态 / 汉堡 / scrollspy / 回顶 ---------- */
  var nav = document.getElementById('topnav');
  var burger = document.getElementById('navBurger');
  var mnav = document.getElementById('mnav');
  var toTop = document.getElementById('toTop');

  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 8);
    toTop.classList.toggle('show', window.scrollY > 620);
    // scrollspy
    var ids = ['tonight', 'destinations', 'forecast', 'gear', 'faq'];
    var cur = '';
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el && el.getBoundingClientRect().top + window.scrollY - 120 <= window.scrollY) cur = ids[i];
    }
    document.querySelectorAll('.nav-links a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + cur);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  burger.addEventListener('click', function () {
    mnav.classList.toggle('open');
    burger.textContent = mnav.classList.contains('open') ? '✕' : '☰';
  });
  mnav.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      mnav.classList.remove('open');
      burger.textContent = '☰';
    });
  });

  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------- toast ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  /* ---------- 滚动淡入 ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  /* ---------- 星空生成 ---------- */
  function seedRand(seed) {
    var s = seed;
    return function () {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }
  function buildStars(container, count, seed, maxSize) {
    if (!container) return;
    var rnd = seedRand(seed);
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var st = document.createElement('i');
      st.className = 'star';
      var sz = 0.8 + rnd() * maxSize;
      st.style.width = st.style.height = sz.toFixed(1) + 'px';
      st.style.left = (rnd() * 100).toFixed(2) + '%';
      st.style.top = (rnd() * 100).toFixed(2) + '%';
      var cls = rnd();
      if (cls < 0.12) st.classList.add('warm');
      else if (cls < 0.3) st.classList.add('cool');
      st.style.setProperty('--tw', (2 + rnd() * 3.2).toFixed(2) + 's');
      st.style.setProperty('--o1', (0.15 + rnd() * 0.3).toFixed(2));
      st.style.setProperty('--o2', (0.55 + rnd() * 0.45).toFixed(2));
      st.style.animationDelay = (rnd() * 4).toFixed(2) + 's';
      frag.appendChild(st);
    }
    container.appendChild(frag);
  }
  buildStars(document.getElementById('starsA'), 70, 42, 1.6);
  buildStars(document.getElementById('starsB'), 45, 137, 1.0);

  /* ---------- 数字滚动 ---------- */
  function animateCount(el) {
    var to = parseFloat(el.dataset.to);
    var suffix = el.dataset.suffix || '';
    if (reduced) { el.textContent = formatNum(to) + suffix; return; }
    var start = null;
    var dur = 1500;
    function frame(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatNum(to * eased) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  function formatNum(n) {
    if (n >= 1000) return Math.round(n).toLocaleString('en-US');
    return String(Math.round(n));
  }
  var countIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { animateCount(e.target); countIO.unobserve(e.target); }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.count').forEach(function (el) { countIO.observe(el); });

  /* ---------- KP 仪表盘 ---------- */
  var KP_NOW = 4.3;
  var needle = document.getElementById('needle');
  var kpNum = document.getElementById('kpNum');
  if (needle) {
    var targetDeg = -90 + (KP_NOW / 9) * 180;
    if (reduced) {
      needle.setAttribute('transform', 'rotate(' + targetDeg + ' 100 100)');
      kpNum.textContent = KP_NOW.toFixed(1);
    } else {
      needle.setAttribute('transform', 'rotate(-90 100 100)');
      var startT = null;
      var durN = 1700;
      var delay = 350;
      function kpFrame(ts) {
        if (!startT) startT = ts;
        var t = ts - startT - delay;
        if (t < 0) { requestAnimationFrame(kpFrame); return; }
        var p = Math.min(t / durN, 1);
        // easeOutBack 回弹：指针扫过目标后轻微回落
        var c = 1.4;
        var eased = 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2);
        var deg = -90 + (targetDeg + 90) * eased;
        needle.setAttribute('transform', 'rotate(' + deg.toFixed(2) + ' 100 100)');
        kpNum.textContent = (KP_NOW * Math.max(0, Math.min(1, eased))).toFixed(1);
        if (p < 1) requestAnimationFrame(kpFrame);
        else {
          needle.setAttribute('transform', 'rotate(' + targetDeg + ' 100 100)');
          kpNum.textContent = KP_NOW.toFixed(1);
        }
      }
      requestAnimationFrame(kpFrame);
    }
  }

  /* ---------- 观测地对比 ---------- */
  var DESTS = [
    { name: '摩尔曼斯克', en: 'MURMANSK · 俄罗斯', season: '11 月 – 3 月', months: [11, 12, 1, 2, 3], cost: 12000, kp: 2, light: 2, cloud: 45, note: '性价比之王，极光带正下方' },
    { name: '特罗姆瑟', en: 'TROMSØ · 挪威', season: '9 月 – 4 月', months: [9, 10, 11, 12, 1, 2, 3, 4], cost: 28000, kp: 2, light: 2, cloud: 38, note: '城市舒适度高，可出海追光' },
    { name: '冰岛全境', en: 'ICELAND · 冰岛', season: '9 月 – 4 月', months: [9, 10, 11, 12, 1, 2, 3, 4], cost: 26000, kp: 2, light: 1, cloud: 28, note: '风景顶级但云多，拼运气' },
    { name: '费尔班克斯', en: 'FAIRBANKS · 阿拉斯加', season: '8 月 – 4 月', months: [8, 9, 10, 11, 12, 1, 2, 3, 4], cost: 32000, kp: 2, light: 1, cloud: 52, note: '内陆晴天率高，冷得干脆' },
    { name: '黄刀镇', en: 'YELLOWKNIFE · 加拿大', season: '9 月 – 4 月', months: [9, 10, 11, 12, 1, 2, 3, 4], cost: 35000, kp: 2, light: 1, cloud: 60, note: '极光之都，晴天率全球顶级' },
    { name: '罗瓦涅米', en: 'ROVANIEMI · 芬兰', season: '9 月 – 3 月', months: [9, 10, 11, 12, 1, 2, 3], cost: 24000, kp: 3, light: 3, cloud: 34, note: '圣诞老人村，亲子友好' }
  ];
  var LIGHT_NAMES = { 1: '极低', 2: '低', 3: '中', 4: '偏高' };
  var LIGHT_DESC = { 1: '荒野级暗夜', 2: '近郊即可避开', 3: '需驱车远离市区', 4: '光害明显' };

  var destBody = document.getElementById('destBody');
  var sortKey = null, sortDir = 1;

  function renderTable() {
    var rows = DESTS.slice();
    if (sortKey) {
      rows.sort(function (a, b) {
        var va = a[sortKey], vb = b[sortKey];
        if (typeof va === 'string') return sortDir * va.localeCompare(vb, 'zh');
        return sortDir * (va - vb);
      });
    }
    destBody.innerHTML = rows.map(function (d) {
      return '<tr>' +
        '<td><span class="d-name"><b>' + d.name + '</b><small>' + d.en + '</small></span></td>' +
        '<td class="d-season">' + d.season + '</td>' +
        '<td class="num">¥' + d.cost.toLocaleString('en-US') + '</td>' +
        '<td class="num">KP ' + d.kp + '+</td>' +
        '<td><span class="light-tag lv-' + d.light + '">' + LIGHT_NAMES[d.light] + ' · ' + LIGHT_DESC[d.light] + '</span></td>' +
        '<td class="cloud-cell"><span class="num">' + d.cloud + '%</span><span class="cloud-bar"><i style="width:' + d.cloud + '%"></i></span></td>' +
        '<td class="d-note">' + d.note + '</td>' +
        '</tr>';
    }).join('');
  }
  renderTable();

  document.querySelectorAll('#destTable th.sortable').forEach(function (th) {
    th.addEventListener('click', function () {
      var key = th.dataset.key;
      if (sortKey === key) { sortDir *= -1; } else { sortKey = key; sortDir = 1; }
      document.querySelectorAll('#destTable th').forEach(function (h) {
        h.classList.remove('sorted-asc', 'sorted-desc');
      });
      th.classList.add(sortDir === 1 ? 'sorted-asc' : 'sorted-desc');
      renderTable();
    });
  });

  /* ---------- 「最适合你」速选器 ---------- */
  var budgetChips = document.getElementById('budgetChips');
  var monthSel = document.getElementById('monthSel');
  var pickerResult = document.getElementById('pickerResult');
  var curBudget = 'any';
  var pickerTouched = false;

  function pickDestination() {
    if (!pickerTouched) return;
    var month = monthSel.value === 'any' ? null : parseInt(monthSel.value, 10);
    var budget = curBudget;
    var pool = DESTS.filter(function (d) {
      if (budget === 'low' && d.cost >= 15000) return false;
      if (budget === 'mid' && (d.cost < 15000 || d.cost > 30000)) return false;
      if (budget === 'high' && d.cost <= 30000) return false;
      if (month && d.months.indexOf(month) === -1) return false;
      return true;
    });
    if (!pool.length) {
      pickerResult.innerHTML = '<b>这个组合没有合适的目的地</b><span>试试放宽预算，或者换一个月份——极光季很长。</span>';
      return;
    }
    pool.sort(function (a, b) {
      if (a.light !== b.light) return a.light - b.light;
      if (a.cloud !== b.cloud) return b.cloud - a.cloud;
      return a.cost - b.cost;
    });
    var top = pool[0];
    var reason = '晴天率 ' + top.cloud + '%、' + LIGHT_DESC[top.light] +
      (month ? '，' + month + ' 月正处最佳季节' : '，最佳季节 ' + top.season) +
      '，人均约 ¥' + top.cost.toLocaleString('en-US') + '。';
    pickerResult.innerHTML = '<b>推荐：' + top.name + ' · ' + top.note + '</b><span>' + reason + '</span>';
  }
  budgetChips.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      budgetChips.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); });
      chip.classList.add('on');
      curBudget = chip.dataset.v;
      pickerTouched = true;
      pickDestination();
    });
  });
  monthSel.addEventListener('change', function () {
    pickerTouched = true;
    pickDestination();
  });

  /* ---------- 七日预报 ---------- */
  var KP_DAILY = [4.3, 3.7, 5.2, 2.4, 3.1, 4.8, 3.4];
  var CLOUD_DAILY = [18, 42, 25, 67, 55, 12, 38];
  var MOON_DAILY = [78, 72, 65, 57, 48, 39, 30];
  var WINDOWS = ['22:40 – 01:30', '23:10 – 02:00', '21:50 – 00:40', '不推荐出摊', '23:30 – 02:10', '22:20 – 01:00', '00:00 – 02:30'];
  var WEEK_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  function verdictOf(kp, cloud) {
    if (cloud > 60) return 'no';
    var score = (kp >= 4 ? 2 : kp >= 3 ? 1 : 0) + (cloud < 30 ? 2 : cloud < 50 ? 1 : 0);
    if (score >= 3) return 'go';
    if (score >= 2) return 'mid';
    return 'no';
  }
  var VERDICT_TXT = { go: '推荐', mid: '一般', no: '不推荐' };
  var VERDICT_LONG = {
    go: '放心出摊。KP 与云量都在理想区间，提前 40 分钟到机位让眼睛适应黑暗，好运。',
    mid: '可以一搏，但管理预期。重点盯 0 点前后的短时爆发窗口，云缝里常有意想不到的十分钟。',
    no: '建议休整或只做短途尝试。云层或地磁条件不理想，把体力留给后面的爆发夜。'
  };

  function moonIcon(illum, waning) {
    // illum: 0-100；用椭圆 terminator 近似月相
    var r = 11, cx = 13, cy = 13;
    var f = illum / 100;
    var rx = Math.abs(Math.cos(Math.PI * f)) * r;
    var sweepTerm = waning ? (f > 0.5 ? 1 : 0) : (f > 0.5 ? 0 : 1);
    // 亮面：左半球（亏）或右半球（盈）
    var litPath;
    if (waning) {
      litPath = 'M ' + cx + ' ' + (cy - r) +
        ' A ' + r + ' ' + r + ' 0 0 0 ' + cx + ' ' + (cy + r) +
        ' A ' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + (f > 0.5 ? 1 : 0) + ' ' + cx + ' ' + (cy - r) + ' Z';
    } else {
      litPath = 'M ' + cx + ' ' + (cy - r) +
        ' A ' + r + ' ' + r + ' 0 0 1 ' + cx + ' ' + (cy + r) +
        ' A ' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + (f > 0.5 ? 0 : 1) + ' ' + cx + ' ' + (cy - r) + ' Z';
    }
    return '<svg viewBox="0 0 26 26" class="moon-svg" aria-hidden="true">' +
      '<circle cx="13" cy="13" r="' + r + '" fill="#1c2547" stroke="#37436e" stroke-width="1"/>' +
      '<path d="' + litPath + '" fill="#e8e4d2" opacity=".92"/></svg>';
  }

  function kpColor(kp) {
    if (kp < 2) return '#7dd3fc';
    if (kp < 3.5) return '#2dd4bf';
    if (kp < 5) return '#4ade80';
    return '#fbbf24';
  }
  function kpHeight(kp) { return Math.max(8, (kp / 9) * 100); }

  function hourlyKps(dayIdx) {
    // 以当天 KP 为峰值的确定性逐时曲线
    var base = KP_DAILY[dayIdx];
    var shape = [0.55, 0.85, 1.0, 0.9, 0.6, 0.35];
    return shape.map(function (m) {
      return Math.max(0.5, Math.min(9, base * m));
    });
  }
  var HOUR_LABELS = ['20 时', '22 时', '0 时', '2 时', '4 时', '6 时'];

  function moonName(illum) {
    if (illum > 90) return '满月';
    if (illum > 55) return '亏凸月';
    if (illum > 45) return '下弦月';
    if (illum > 10) return '残月';
    return '新月';
  }

  function buildWeek() {
    var strip = document.getElementById('weekStrip');
    var now = new Date();
    var html = '';
    for (var i = 0; i < 7; i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      var kp = KP_DAILY[i], cloud = CLOUD_DAILY[i];
      var v = verdictOf(kp, cloud);
      var bars = [kp * 0.6, kp, kp * 0.8].map(function (x) {
        return '<i style="height:' + kpHeight(x) + '%;--bc:' + kpColor(x) + '"></i>';
      }).join('');
      html += '<button class="day-card' + (i === 0 ? ' active' : '') + '" data-i="' + i + '">' +
        '<div class="dw">' + (i === 0 ? '今天' : WEEK_CN[d.getDay()]) + '</div>' +
        '<div class="dd">' + (d.getMonth() + 1) + '/' + d.getDate() + '</div>' +
        '<div class="dmoon">' + moonIcon(MOON_DAILY[i], true) + '</div>' +
        '<div class="mini-bars">' + bars + '</div>' +
        '<span class="badge ' + v + '">' + VERDICT_TXT[v] + '</span>' +
        '</button>';
    }
    strip.innerHTML = html;
    strip.querySelectorAll('.day-card').forEach(function (card) {
      card.addEventListener('click', function () {
        strip.querySelectorAll('.day-card').forEach(function (c) { c.classList.remove('active'); });
        card.classList.add('active');
        renderDay(parseInt(card.dataset.i, 10), true);
      });
    });
    renderDay(0, false);
  }

  function cloudDesc(c) {
    if (c < 20) return '基本无云';
    if (c < 40) return '零星薄云';
    if (c < 60) return '多云间隙';
    return '云层较厚';
  }

  function renderDay(i, animate) {
    var detail = document.getElementById('dayDetail');
    var now = new Date();
    var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    var kp = KP_DAILY[i], cloud = CLOUD_DAILY[i], moon = MOON_DAILY[i];
    var v = verdictOf(kp, cloud);
    var hkps = hourlyKps(i);
    var cols = hkps.map(function (x, j) {
      return '<div class="kp-col">' +
        '<span class="kp-val">' + x.toFixed(1) + '</span>' +
        '<div class="kp-bar" style="height:' + (animate && !reduced ? 0 : kpHeight(x)) + '%;--bc:' + kpColor(x) + '" data-h="' + kpHeight(x) + '"></div>' +
        '</div>';
    }).join('');
    var hours = HOUR_LABELS.map(function (h) { return '<span>' + h + '</span>'; }).join('');
    detail.innerHTML =
      '<div class="dd-head"><h3>' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 · ' + (i === 0 ? '今天' : WEEK_CN[d.getDay()]) +
      ' <span class="badge ' + v + '">' + VERDICT_TXT[v] + '</span></h3>' +
      '<span class="dd-meta">摩尔曼斯克近郊 · 示例观测点</span></div>' +
      '<div class="kp-chart">' + cols + '</div>' +
      '<div class="kp-hours">' + hours + '</div>' +
      '<div class="dd-facts">' +
      '<div class="dd-fact"><span>云量</span><b>' + cloud + '% · <em>' + cloudDesc(cloud) + '</em></b></div>' +
      '<div class="dd-fact"><span>月相</span><b>' + moonName(moon) + ' · <em>照亮 ' + moon + '%</em></b></div>' +
      '<div class="dd-fact"><span>最佳窗口</span><b>' + WINDOWS[i] + '</b></div>' +
      '<div class="dd-fact"><span>KP 峰值</span><b>KP <em>' + kp.toFixed(1) + '</em> · ' + (kp >= 5 ? '爆发级' : kp >= 4 ? '活跃' : kp >= 3 ? '中等' : '安静') + '</b></div>' +
      '</div>' +
      '<p class="cam-tip" style="margin-top:18px">' + VERDICT_LONG[v] + '</p>';
    if (animate && !reduced) {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          detail.querySelectorAll('.kp-bar').forEach(function (bar) {
            bar.style.height = bar.dataset.h + '%';
          });
        });
      });
    }
  }
  buildWeek();

  /* ---------- 拍摄参数速查 ---------- */
  var kpLevel = document.getElementById('kpLevel');
  var lightLevel = document.getElementById('lightLevel');
  var styleChips = document.getElementById('styleChips');
  var curStyle = 'wide';

  var SHUTTER_TABLE = {
    wide: { 1: '15 秒', 2: '15 秒', 3: '10 秒', 4: '8 秒', 5: '5 秒', 6: '4 秒', 7: '2.5 秒', 8: '1.6 秒', 9: '1 秒' },
    detail: { 1: '8 秒', 2: '6 秒', 3: '5 秒', 4: '3 秒', 5: '2 秒', 6: '1.3 秒', 7: '1 秒', 8: '0.6 秒', 9: '0.4 秒' },
    portrait: { 1: '4 秒', 2: '4 秒', 3: '3.2 秒', 4: '2.5 秒', 5: '2 秒', 6: '1.6 秒', 7: '1.3 秒', 8: '1 秒', 9: '0.8 秒' }
  };

  function syncFill(input) {
    var min = parseFloat(input.min), max = parseFloat(input.max), v = parseFloat(input.value);
    input.style.setProperty('--fill', ((v - min) / (max - min) * 100) + '%');
  }

  function bump(el) {
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  }

  function calcCam() {
    var kp = parseInt(kpLevel.value, 10);
    var lv = parseInt(lightLevel.value, 10);
    // ISO：KP 越高、光害越低，可以开得越从容
    var iso = 3200 - (kp - 4) * 300 + (lv - 1) * 400;
    iso = Math.max(800, Math.min(6400, Math.round(iso / 100) * 100));
    // 快门随风格与强度变化，光害高则收短一档
    var shutter = SHUTTER_TABLE[curStyle][kp];
    if (lv === 3) shutter = shortenShutter(shutter);
    var ap = lv === 1 ? 'f/2.8' : lv === 2 ? 'f/2.0' : 'f/1.8';

    document.getElementById('kpLevelLabel').textContent = 'KP ' + kp;
    document.getElementById('lightLevelLabel').textContent = ['极低 · 荒野', '低 · 近郊', '中 · 城镇边缘'][lv - 1];
    var isoOut = document.getElementById('isoOut');
    var apOut = document.getElementById('apOut');
    var shOut = document.getElementById('shOut');
    isoOut.textContent = iso;
    apOut.textContent = ap;
    shOut.textContent = shutter;
    [isoOut, apOut, shOut].forEach(bump);

    var tips = {
      wide: kp >= 5
        ? '爆发期的极光移动飞快，超过 5 秒就会糊成一团绿雾——宁提 ISO 也要压住快门。'
        : '弱极光移动缓慢，可以用长曝光换取更干净的画面，注意地景不要死黑。',
      detail: '特写取景对准光带边缘与帘幕结构，那里是紫色与粉色最容易出现的位置。',
      portrait: '人像用 2–4 秒曝光 + 最后半秒手电扫补光，人物务必保持完全静止。'
    };
    document.getElementById('camTip').textContent = tips[curStyle];
  }

  function shortenShutter(s) {
    var v = parseFloat(s);
    var nv = Math.max(0.4, v * 0.66);
    return (nv < 1 ? nv.toFixed(1) : Math.round(nv * 10) / 10) + ' 秒';
  }

  [kpLevel, lightLevel].forEach(function (input) {
    syncFill(input);
    input.addEventListener('input', function () {
      syncFill(input);
      calcCam();
    });
  });
  styleChips.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      styleChips.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); });
      chip.classList.add('on');
      curStyle = chip.dataset.v;
      calcCam();
    });
  });
  calcCam();

  /* ---------- 装备清单 ---------- */
  var GEAR = {
    photo: [
      ['相机与备用电池 ×3', '低温下锂电容量暴跌，贴身保暖轮换使用'],
      ['大光圈广角镜头', 'f/2.8 起步，14–24mm 焦段最常用'],
      ['稳固三脚架', '冰面上风大，轻架子长曝必糊'],
      ['快门线或遥控器', '避免手按快门造成的机震'],
      ['备用存储卡 ×2', 'RAW 连拍很能吃容量'],
      ['头灯（红光模式）', '保护夜视，红光下调参数不影响他人'],
      ['镜头防雾带', '极寒夜里前镜片分分钟结霜'],
      ['大容量移动电源', '手机导航、相机救急全靠它']
    ],
    wear: [
      ['速干打底 + 抓绒 + 羽绒', '三层穿衣法是极寒生存的基本功'],
      ['防风外壳衣裤', '极光常常要站在风口等两小时'],
      ['加厚羊毛袜 + 电热袜', '脚暖了，人才撑得住'],
      ['防滑防水雪地靴', '冰面与积雪路面保命装备'],
      ['触屏手套 + 厚手套', '操作相机不冻手，两层叠加'],
      ['护脸面罩与毛线帽', '-30°C 的风刮脸如刀割'],
      ['暖宝宝 ×10', '贴腰、贴脚底、贴手机电池仓']
    ],
    camp: [
      ['保温杯热饮', '零下三十度的续命水，姜茶最佳'],
      ['高热量零食', '巧克力坚果，等待期间补充热量'],
      ['折叠小板凳', '站两小时和坐两小时是两个运动'],
      ['车载逆变器', '车内取暖充电的电力枢纽'],
      ['离线地图 + 纸质行程', '极地很多地方没有信号'],
      ['卫星电话或对讲机', '荒野追光的安全底线'],
      ['简易急救包', '冻伤膏、创可贴、退烧药']
    ]
  };
  var checkTabs = document.getElementById('checkTabs');
  var checkList = document.getElementById('checkList');
  var checkFill = document.getElementById('checkFill');
  var checkProgressTxt = document.getElementById('checkProgressTxt');
  var curTab = 'photo';
  var checkedMap = {};
  try {
    checkedMap = JSON.parse(localStorage.getItem('aurora-gear-v1') || '{}') || {};
  } catch (e) { checkedMap = {}; }

  function saveChecks() {
    try { localStorage.setItem('aurora-gear-v1', JSON.stringify(checkedMap)); } catch (e) { /* file:// 下静默降级 */ }
  }

  function renderChecklist() {
    var items = GEAR[curTab];
    checkList.innerHTML = items.map(function (it, i) {
      var key = curTab + '-' + i;
      var done = checkedMap[key] ? ' done' : '';
      return '<li class="check-item' + done + '" data-key="' + key + '">' +
        '<span class="check-box"><svg viewBox="0 0 12 12"><path d="M1.5 6.5 L4.5 9.5 L10.5 2.5"/></svg></span>' +
        '<span><span class="ci-name">' + it[0] + '</span><br><span class="ci-why">' + it[1] + '</span></span>' +
        '</li>';
    }).join('');
    checkList.querySelectorAll('.check-item').forEach(function (li) {
      li.addEventListener('click', function () {
        var key = li.dataset.key;
        if (checkedMap[key]) { delete checkedMap[key]; li.classList.remove('done'); }
        else { checkedMap[key] = true; li.classList.add('done'); }
        saveChecks();
        updateProgress();
      });
    });
  }

  function updateProgress() {
    var total = 0, done = 0;
    Object.keys(GEAR).forEach(function (tab) {
      GEAR[tab].forEach(function (_, i) {
        total++;
        if (checkedMap[tab + '-' + i]) done++;
      });
    });
    var pct = Math.round(done / total * 100);
    checkFill.style.width = pct + '%';
    checkProgressTxt.textContent = pct + '%';
    if (pct === 100) toast('装备齐了，就差一片好天空');
  }

  checkTabs.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      checkTabs.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); });
      chip.classList.add('on');
      curTab = chip.dataset.v;
      renderChecklist();
    });
  });
  document.getElementById('checkReset').addEventListener('click', function () {
    checkedMap = {};
    saveChecks();
    renderChecklist();
    updateProgress();
    toast('已清空全部勾选');
  });
  renderChecklist();
  updateProgress();

  /* ---------- FAQ 手风琴 ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    item.querySelector('.faq-q').addEventListener('click', function () {
      var wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(function (i) { i.classList.remove('open'); });
      if (!wasOpen) item.classList.add('open');
    });
  });

  /* ---------- 订阅表单 ---------- */
  var subForm = document.getElementById('subForm');
  var subEmail = document.getElementById('subEmail');
  var subMsg = document.getElementById('subMsg');
  subForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = subEmail.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      subEmail.classList.add('err');
      subMsg.textContent = '邮箱格式好像不太对，再检查一下？';
      subMsg.className = 'sub-msg bad';
      return;
    }
    subEmail.classList.remove('err');
    subMsg.textContent = '订阅成功！下一次 KP 爆发前 2 小时，我们叫醒你。';
    subMsg.className = 'sub-msg ok';
    subForm.querySelector('button').textContent = '已订阅 ✓';
    subEmail.value = '';
    toast('预警订阅成功');
  });
  subEmail.addEventListener('input', function () {
    subEmail.classList.remove('err');
  });
})();
