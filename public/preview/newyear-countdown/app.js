/* ============================================================
   跨年盛典 · 2026 新年倒计时
   翻牌时钟 / Canvas 烟花 / 天灯许愿 / 庆祝态
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- 配置 ---------------- */
  var TARGET = new Date(document.body.dataset.target || '2026-01-01T00:00:00').getTime();
  var FX_KEY = 'ny-fx-strong';
  var SOUND_KEY = 'ny-sound-on';
  var WISH_KEY = 'ny-wishes';
  var MAX_LANTERNS = 8;
  var MAX_STORED_WISHES = 20;

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 特效强度：localStorage 有记录用记录，否则尊重系统 prefers-reduced-motion
  var storedFx = localStorage.getItem(FX_KEY);
  var strongFx = storedFx !== null ? storedFx === '1' : !prefersReduced;
  var soundOn = localStorage.getItem(SOUND_KEY) !== '0'; // 默认开（首次交互后才可发声）

  /* ---------------- 右上角开关 ---------------- */
  var fxBtn = document.getElementById('fxToggle');
  var soundBtn = document.getElementById('soundToggle');

  function applyToggles() {
    document.body.classList.toggle('reduced-fx', !strongFx);
    fxBtn.setAttribute('aria-pressed', String(strongFx));
    fxBtn.querySelector('.ctl-text').textContent = strongFx ? '强特效' : '弱特效';
    soundBtn.setAttribute('aria-pressed', String(soundOn));
    soundBtn.querySelector('.ctl-text').textContent = soundOn ? '音效开' : '静音';
  }
  fxBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    strongFx = !strongFx;
    localStorage.setItem(FX_KEY, strongFx ? '1' : '0');
    applyToggles();
  });
  soundBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    soundOn = !soundOn;
    localStorage.setItem(SOUND_KEY, soundOn ? '1' : '0');
    applyToggles();
    if (soundOn) ensureAudio();
  });
  applyToggles();

  /* ---------------- 音效（Web Audio 合成，无外部资源） ---------------- */
  var audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  }
  function popSound(big) {
    if (!soundOn || !audioCtx || audioCtx.state !== 'running') return;
    var t = audioCtx.currentTime;
    var dur = big ? 0.5 : 0.28;
    var bufferSize = Math.floor(audioCtx.sampleRate * dur);
    var buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.4);
    }
    var src = audioCtx.createBufferSource();
    src.buffer = buffer;
    var filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(big ? 900 : 1600, t);
    filter.frequency.exponentialRampToValueAtTime(180, t + dur);
    var gain = audioCtx.createGain();
    gain.gain.setValueAtTime(big ? 0.22 : 0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter).connect(gain).connect(audioCtx.destination);
    src.start(t);
  }
  window.addEventListener('pointerdown', ensureAudio, { passive: true });
  window.addEventListener('keydown', ensureAudio);

  /* ============================================================
     翻牌时钟
     ============================================================ */
  var FLIP_TOP_MS = 240;
  var FLIP_BOTTOM_MS = 260;

  // 为每张卡片构建内部结构：上下静片 + 前后翻叶
  document.querySelectorAll('.card').forEach(function (card) {
    card.innerHTML =
      '<div class="half top"><span class="num">0</span></div>' +
      '<div class="half bottom"><span class="num">0</span></div>' +
      '<div class="leaf leaf-front" style="display:none"><span class="num">0</span></div>' +
      '<div class="leaf leaf-back" style="display:none"><span class="num">0</span></div>';
  });

  function flipCard(card, digit, instant) {
    var topNum = card.querySelector('.half.top .num');
    var botNum = card.querySelector('.half.bottom .num');
    var front = card.querySelector('.leaf-front');
    var back = card.querySelector('.leaf-back');
    var frontNum = front.querySelector('.num');
    var backNum = back.querySelector('.num');
    var cur = card.dataset.value;

    if (cur === digit) return;

    function finalize() {
      topNum.textContent = digit;
      botNum.textContent = digit;
      front.style.display = 'none';
      back.style.display = 'none';
      card.dataset.value = digit;
    }

    // 上一次翻转未结束：直接落定再开始新一轮
    if (card._anims) {
      card._anims.forEach(function (a) { a.cancel(); });
      card._anims = null;
    }

    if (cur === undefined || instant || !strongFx) {
      finalize();
      return;
    }

    // 初始：前叶显示旧数字上半，后叶（90° 折起）准备显示新数字下半
    frontNum.textContent = cur;
    backNum.textContent = digit;
    topNum.textContent = digit;  // 前叶翻下后逐渐露出新数字上半
    botNum.textContent = cur;    // 下半静片保持旧数字，直到后叶盖住
    front.style.display = 'block';
    back.style.display = 'block';
    front.classList.add('shading');

    var a1 = front.animate(
      [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(-90deg)' }],
      { duration: FLIP_TOP_MS, easing: 'ease-in', fill: 'forwards' }
    );
    var a2 = back.animate(
      [{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(0deg)' }],
      { duration: FLIP_BOTTOM_MS, easing: 'ease-out', fill: 'forwards', delay: FLIP_TOP_MS }
    );
    card._anims = [a1, a2];
    a2.finished.then(function () {
      if (card._anims && card._anims.indexOf(a2) !== -1) {
        front.classList.remove('shading');
        finalize();
        card._anims = null;
      }
    }).catch(function () {});
  }

  function setUnit(unitName, valueStr) {
    var unit = document.querySelector('.unit[data-unit="' + unitName + '"]');
    if (!unit) return;
    var cards = unit.querySelectorAll('.card');
    var padded = valueStr.padStart(cards.length, '0').slice(-cards.length);
    for (var i = 0; i < cards.length; i++) {
      flipCard(cards[i], padded.charAt(i));
    }
  }

  function setUnitInstant(unitName, valueStr) {
    var unit = document.querySelector('.unit[data-unit="' + unitName + '"]');
    if (!unit) return;
    var cards = unit.querySelectorAll('.card');
    var padded = valueStr.padStart(cards.length, '0').slice(-cards.length);
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var digit = padded.charAt(i);
      card.querySelector('.half.top .num').textContent = digit;
      card.querySelector('.half.bottom .num').textContent = digit;
      card.dataset.value = digit;
    }
  }

  /* ============================================================
     庆祝态（需在倒计时初始化之前定义，目标时间已过期时立即调用）
     ============================================================ */
  var BLESSINGS = [
    '愿新的一年，万事顺遂',
    '所求皆如愿，所行化坦途',
    '烟火向星辰，所愿皆成真',
    '岁岁常欢愉，年年皆胜意',
    '愿你眼里有光，心中有梦',
    '新年胜旧年，欢愉且胜意',
    '平安喜乐，得偿所愿',
    '前路浩浩荡荡，万事尽可期待'
  ];
  var blessingEl = document.getElementById('blessing');
  var blessingIdx = 0;
  var blessingTimer = null;

  function rotateBlessing() {
    blessingEl.classList.add('swap');
    setTimeout(function () {
      blessingIdx = (blessingIdx + 1) % BLESSINGS.length;
      blessingEl.textContent = BLESSINGS[blessingIdx];
      blessingEl.classList.remove('swap');
    }, 560);
  }

  function enterCelebration() {
    celebrated = true;
    countingSec.hidden = true;
    celebrateSec.hidden = false;
    document.body.classList.remove('final-countdown');
    blessingEl.textContent = BLESSINGS[0];
    if (!blessingTimer) blessingTimer = setInterval(rotateBlessing, 4200);
    // 零点大爆发：两秒内 12 发礼花
    for (var i = 0; i < 12; i++) {
      (function (n) {
        setTimeout(function () {
          launchRocket(null, null, true);
          popSound(true);
        }, n * 170);
      })(i);
    }
  }

  /* ============================================================
     倒计时逻辑
     ============================================================ */
  var countingSec = document.getElementById('countingSec');
  var celebrateSec = document.getElementById('celebrateSec');
  var celebrated = false;
  var inFinal = false;

  function diffParts(ms) {
    var totalSec = Math.max(0, Math.floor(ms / 1000));
    return {
      days: Math.floor(totalSec / 86400),
      hours: Math.floor((totalSec % 86400) / 3600),
      minutes: Math.floor((totalSec % 3600) / 60),
      seconds: totalSec % 60
    };
  }

  function tick() {
    var now = Date.now();
    var diff = TARGET - now;

    if (diff <= 0) {
      if (!celebrated) enterCelebration();
      return;
    }

    // 最后 10 秒：全员聚焦态
    if (diff <= 10000 && !inFinal) {
      inFinal = true;
      document.body.classList.add('final-countdown');
    }

    var p = diffParts(diff);
    setUnit('days', String(p.days));
    setUnit('hours', String(p.hours));
    setUnit('minutes', String(p.minutes));
    setUnit('seconds', String(p.seconds));
  }

  // 初始无动画落定一次
  (function initClock() {
    var diff = TARGET - Date.now();
    if (diff <= 0) { enterCelebration(); return; }
    var p = diffParts(diff);
    setUnitInstant('days', String(p.days));
    setUnitInstant('hours', String(p.hours));
    setUnitInstant('minutes', String(p.minutes));
    setUnitInstant('seconds', String(p.seconds));
    if (diff <= 10000) {
      inFinal = true;
      document.body.classList.add('final-countdown');
    }
    setInterval(tick, 200);
  })();

  /* ============================================================
     烟花引擎（Canvas）
     ============================================================ */
  var canvas = document.getElementById('sky');
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, DPR = 1;

  function resizeCanvas() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildStars();
  }
  window.addEventListener('resize', resizeCanvas);

  /* ---- 星星 ---- */
  var stars = [];
  function buildStars() {
    stars = [];
    var count = strongFx ? Math.min(170, Math.floor(W * H / 9000)) : Math.min(90, Math.floor(W * H / 16000));
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H * 0.82,
        r: Math.random() * 1.3 + 0.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.8
      });
    }
  }

  function drawStars(time) {
    ctx.globalCompositeOperation = 'source-over';
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var alpha;
      if (strongFx) {
        alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time * 0.001 * s.speed + s.phase));
      } else {
        alpha = 0.55;
      }
      ctx.beginPath();
      ctx.fillStyle = 'rgba(235,238,255,' + alpha.toFixed(3) + ')';
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* ---- 火箭与粒子 ---- */
  var rockets = [];
  var particles = [];
  var HUES = [45, 8, 275, 185, 32]; // 金 / 红 / 紫 / 青 / 橙

  function launchRocket(targetX, targetY, big) {
    var x = targetX != null ? targetX : W * (0.12 + Math.random() * 0.76);
    var ty = targetY != null ? targetY : H * (0.10 + Math.random() * 0.32);
    // 从画面底部（天际线内）升空
    var startY = H + 10;
    var flight = Math.max(320, startY - ty);
    var speed = -(flight / 52); // 约 52 帧抵达
    rockets.push({
      x: x,
      y: startY,
      vx: (Math.random() - 0.5) * 0.7,
      vy: speed,
      targetY: ty,
      hue: HUES[Math.floor(Math.random() * HUES.length)] + (Math.random() * 16 - 8),
      big: !!big
    });
  }

  function explode(rk) {
    var count = strongFx ? (rk.big ? 130 : 84) : (rk.big ? 52 : 30);
    var baseHue = rk.hue;
    for (var i = 0; i < count; i++) {
      var angle = (Math.PI * 2 * i) / count + Math.random() * 0.25;
      var speed = (rk.big ? 6.4 : 4.6) * (0.35 + Math.random() * 0.75);
      var ember = Math.random() < 0.22;
      particles.push({
        x: rk.x, y: rk.y,
        px: rk.x, py: rk.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: ember ? 0.006 + Math.random() * 0.005 : 0.010 + Math.random() * 0.009,
        hue: baseHue + (Math.random() * 22 - 11),
        ember: ember,
        size: ember ? 1.4 : 1.9 + Math.random() * 0.9
      });
    }
    popSound(rk.big);
  }

  var GRAVITY = 0.052;
  var DRAG = 0.986;

  function stepFireworks() {
    // 火箭上升
    for (var i = rockets.length - 1; i >= 0; i--) {
      var rk = rockets[i];
      rk.x += rk.vx;
      rk.y += rk.vy;
      rk.vy += GRAVITY * 0.6; // 上升也受一点重力，到顶自然减速
      // 火箭尾迹
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'hsla(' + rk.hue + ',90%,72%,0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rk.x, rk.y);
      ctx.lineTo(rk.x - rk.vx * 2.2, rk.y - rk.vy * 2.2);
      ctx.stroke();
      if (rk.vy >= -1.2 || rk.y <= rk.targetY) {
        rockets.splice(i, 1);
        explode(rk);
      }
    }

    // 爆炸粒子：重力 + 阻力 + 余烬闪烁
    for (var j = particles.length - 1; j >= 0; j--) {
      var p = particles[j];
      p.px = p.x;
      p.py = p.y;
      p.vx *= DRAG;
      p.vy *= DRAG;
      p.vy += p.ember ? GRAVITY * 1.5 : GRAVITY;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0 || p.y > H + 20) {
        particles.splice(j, 1);
        continue;
      }
      var alpha = p.life;
      if (p.ember) alpha *= (0.45 + 0.55 * Math.abs(Math.sin(p.life * 34))); // 余烬闪烁
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'hsla(' + p.hue + ',92%,' + (p.ember ? 58 : 66) + '%,' + alpha.toFixed(3) + ')';
      ctx.lineWidth = p.size * (strongFx ? 1 : 0.8);
      ctx.beginPath();
      ctx.moveTo(p.px, p.py);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
  }

  /* ---- 自动发射调度 ---- */
  var nextAuto = performance.now() + 1500;

  function scheduleAuto(now) {
    if (now < nextAuto) return;
    if (celebrated) {
      // 庆祝态：大规模连发
      launchRocket(null, null, Math.random() < 0.4);
      if (strongFx && Math.random() < 0.5) launchRocket(null, null, false);
      nextAuto = now + (strongFx ? 500 + Math.random() * 700 : 1600 + Math.random() * 1200);
    } else {
      // 倒计时期间：零星小烟花
      launchRocket(null, null, false);
      nextAuto = now + (strongFx ? 2800 + Math.random() * 3200 : 7000 + Math.random() * 5000);
    }
  }

  /* ---- 点击放烟花 ---- */
  document.addEventListener('click', function (e) {
    if (e.target.closest('button, input, a, form, .controls')) return;
    launchRocket(e.clientX, e.clientY, false);
  });

  /* ---- 主循环 ---- */
  function frame(time) {
    ctx.clearRect(0, 0, W, H);
    drawStars(time);
    scheduleAuto(time);
    stepFireworks();
    requestAnimationFrame(frame);
  }
  resizeCanvas();
  requestAnimationFrame(frame);

  /* ============================================================
     城市天际线剪影（程序化生成 SVG）
     ============================================================ */
  (function buildSkyline() {
    var path = document.getElementById('skylinePath');
    var winGroup = document.getElementById('skylineWindows');
    if (!path || !winGroup) return;
    var VW = 1440, VH = 320, BASE = VH; // 底部基线
    var d = 'M0 ' + BASE + ' L0 ' + (BASE - 60);
    var x = 0;
    var windowsHtml = '';
    function rnd(a, b) { return a + Math.random() * (b - a); }

    while (x < VW) {
      var bw = rnd(34, 92);           // 楼宽
      var bh = rnd(48, 190);          // 楼高
      var top = BASE - bh;
      d += ' L' + x.toFixed(1) + ' ' + top.toFixed(1);
      // 部分楼带小尖顶 / 天线
      if (Math.random() < 0.3 && bw > 44) {
        var ax = x + bw / 2;
        d += ' L' + (ax - 4).toFixed(1) + ' ' + top.toFixed(1) +
             ' L' + ax.toFixed(1) + ' ' + (top - rnd(14, 30)).toFixed(1) +
             ' L' + (ax + 4).toFixed(1) + ' ' + top.toFixed(1);
      }
      x += bw;
      d += ' L' + x.toFixed(1) + ' ' + top.toFixed(1);

      // 零星暖色小窗（嵌在楼体顶部区域）
      var winCount = Math.floor(rnd(2, 7));
      for (var w = 0; w < winCount; w++) {
        var wx = x - bw + rnd(6, Math.max(7, bw - 10));
        var wy = top + rnd(8, Math.max(9, bh - 14));
        windowsHtml += '<rect x="' + wx.toFixed(1) + '" y="' + wy.toFixed(1) +
          '" width="3" height="4" fill="rgba(255,190,90,' + rnd(0.25, 0.85).toFixed(2) + ')"/>';
      }
      // 下一栋楼与当前相接或略微错开高度（x 继续前进，下轮循环自动画竖线）
      if (Math.random() < 0.18) x += rnd(6, 26); // 偶尔留小缝隙
    }
    d += ' L' + VW + ' ' + (BASE - 50) + ' L' + VW + ' ' + BASE + ' Z';
    path.setAttribute('d', d);
    winGroup.innerHTML = windowsHtml;
  })();

  /* ============================================================
     许愿墙 · 天灯
     ============================================================ */
  var lanternLayer = document.getElementById('lanternLayer');
  var wishForm = document.getElementById('wishForm');
  var wishInput = document.getElementById('wishInput');
  var wishCount = document.getElementById('wishCount');

  function loadWishes() {
    try {
      var arr = JSON.parse(localStorage.getItem(WISH_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (err) {
      return [];
    }
  }

  function saveWishes(arr) {
    localStorage.setItem(WISH_KEY, JSON.stringify(arr.slice(-MAX_STORED_WISHES)));
  }

  function updateWishCount() {
    var n = loadWishes().length;
    wishCount.textContent = n > 0 ? '夜空中已飘起 ' + n + ' 盏天灯' : '还没有天灯，写下第一个愿望吧';
  }

  function spawnLantern(text, midFlight) {
    // 控制同屏数量
    var existing = lanternLayer.querySelectorAll('.lantern');
    if (existing.length >= MAX_LANTERNS) {
      existing[0].remove();
    }

    var dur = 20 + Math.random() * 10; // 20–30s 上升
    var el = document.createElement('div');
    el.className = 'lantern';
    el.style.setProperty('--x', (6 + Math.random() * 84) + '%');
    el.style.setProperty('--size', Math.round(34 + Math.random() * 26) + 'px');
    el.style.setProperty('--dur', dur.toFixed(1) + 's');
    if (midFlight) {
      // 恢复的历史愿望：随机进度进入上升中段
      el.style.setProperty('--delay', (-(Math.random() * dur * 0.75)).toFixed(1) + 's');
    }
    if (text) el.title = text;

    var sway = document.createElement('div');
    sway.className = 'lantern-sway';
    sway.innerHTML =
      '<svg viewBox="0 0 60 88" aria-hidden="true"><use href="#lanternShape"/></svg>' +
      (text ? '<span class="lantern-wish">' + escapeHtml(text) + '</span>' : '');
    el.appendChild(sway);

    el.addEventListener('animationend', function () { el.remove(); });
    lanternLayer.appendChild(el);
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  wishForm.addEventListener('submit', function (e) {
    e.preventDefault();
    e.stopPropagation();
    var text = wishInput.value.trim();
    if (!text) {
      wishForm.classList.remove('shake');
      void wishForm.offsetWidth; // 重触发动画
      wishForm.classList.add('shake');
      wishInput.focus();
      return;
    }
    var arr = loadWishes();
    arr.push({ t: text, ts: Date.now() });
    saveWishes(arr);
    spawnLantern(text, false);
    updateWishCount();
    wishInput.value = '';
    wishInput.blur();
  });

  // 载入页面时恢复历史愿望的天灯
  (function restoreLanterns() {
    var arr = loadWishes().slice(-MAX_LANTERNS);
    arr.forEach(function (w, i) {
      setTimeout(function () { spawnLantern(w.t, true); }, i * 450);
    });
    updateWishCount();
  })();

})();
