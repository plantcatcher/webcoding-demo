/* 誓约请柬 Vow Invite — 交互脚本 */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============ toast ============ */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  /* ============ 桌面藤蔓叶片（注入 SVG） ============ */
  document.querySelectorAll('.vine-leaves').forEach(function (g) {
    var ns = 'http://www.w3.org/2000/svg';
    for (var i = 0; i < 14; i++) {
      var y = 20 + i * 54;
      var x = 30 + Math.sin(i * 1.7) * 34;
      var leaf = document.createElementNS(ns, 'ellipse');
      leaf.setAttribute('cx', x.toFixed(1));
      leaf.setAttribute('cy', y.toFixed(1));
      leaf.setAttribute('rx', '13');
      leaf.setAttribute('ry', '5');
      leaf.setAttribute('transform', 'rotate(' + ((i % 2 ? 42 : -42) + Math.sin(i) * 10).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
      g.appendChild(leaf);
      if (i % 3 === 1) {
        var bud = document.createElementNS(ns, 'circle');
        bud.setAttribute('cx', (x + 18).toFixed(1));
        bud.setAttribute('cy', (y + 20).toFixed(1));
        bud.setAttribute('r', '4');
        bud.setAttribute('fill', '#d4899a');
        bud.setAttribute('opacity', '.5');
        g.appendChild(bud);
      }
    }
  });

  /* ============ 花瓣雨 ============ */
  var petalField = document.getElementById('petalField');
  if (!reduced && petalField) {
    var cls = ['', 'p-sage', 'p-gold'];
    for (var p = 0; p < 16; p++) {
      var petal = document.createElement('div');
      petal.className = 'petal ' + cls[p % 3];
      var size = 8 + Math.random() * 9;
      petal.style.width = size + 'px';
      petal.style.height = size * 0.82 + 'px';
      petal.style.left = Math.random() * 96 + 'vw';
      petal.style.setProperty('--drift', (Math.random() * 120 - 60) + 'px');
      petal.style.setProperty('--spin', (Math.random() * 540 - 270) + 'deg');
      petal.style.animationDuration = (7 + Math.random() * 8) + 's';
      petal.style.animationDelay = (Math.random() * 9) + 's';
      petalField.appendChild(petal);
    }
  }

  /* ============ 信封开启 ============ */
  var scene = document.getElementById('envScene');
  var envWrap = document.getElementById('envWrap');
  var envelope = document.getElementById('envelope');
  var seal = document.getElementById('waxSeal');
  var opened = false;

  function finishOpen() {
    if (opened) return;
    opened = true;
    document.body.classList.remove('locked');
    scene.classList.add('opened');
    setTimeout(function () {
      scene.classList.add('gone');
      document.getElementById('main').setAttribute('tabindex', '-1');
    }, reduced ? 30 : 750);
    startReveals();
  }

  function openEnvelope() {
    if (opened) return;
    if (reduced) { finishOpen(); return; }
    envelope.classList.add('opening');
    // 盖翻开 + 卡抽出后，信封整体退场
    setTimeout(function () { envWrap.classList.add('vanish'); }, 1500);
    setTimeout(finishOpen, 1900);
  }
  seal.addEventListener('click', openEnvelope);
  // 整个信封都可点（提升移动端命中率），但只在未开时有效
  envelope.addEventListener('click', function (e) {
    if (!opened && e.target.closest('.wax-seal') == null) openEnvelope();
  });

  /* ============ 倒计时 ============ */
  var target = new Date(2027, 4, 20, 11, 28, 0).getTime(); // 2027-05-20 11:28
  var cdD = document.getElementById('cdD');
  var cdH = document.getElementById('cdH');
  var cdM = document.getElementById('cdM');
  var cdS = document.getElementById('cdS');

  function pad(n, len) { return String(n).padStart(len, '0'); }
  function setNum(el, val) {
    if (el.textContent !== val) {
      el.textContent = val;
      if (!reduced) {
        el.classList.remove('tick');
        void el.offsetWidth;
        el.classList.add('tick');
      }
    }
  }
  function tickCountdown() {
    var diff = Math.max(0, target - Date.now());
    var d = Math.floor(diff / 86400000);
    var h = Math.floor(diff % 86400000 / 3600000);
    var m = Math.floor(diff % 3600000 / 60000);
    var s = Math.floor(diff % 60000 / 1000);
    setNum(cdD, pad(d, 3));
    setNum(cdH, pad(h, 2));
    setNum(cdM, pad(m, 2));
    setNum(cdS, pad(s, 2));
  }
  tickCountdown();
  if (!reduced) setInterval(tickCountdown, 1000);

  /* ============ 滚动 reveal（信封开启后才挂载观察器） ============ */
  var revealStarted = false;
  function startReveals() {
    if (revealStarted) return;
    revealStarted = true;
    var items = document.querySelectorAll('.reveal');
    if (reduced || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }
  // 兜底：若脚本加载即非 locked（异常场景），立即挂载
  if (!document.body.classList.contains('locked')) startReveals();

  /* ============ 祝福墙 ============ */
  var WALL_KEY = 'vowInviteWishes';
  var seedWishes = [
    { text: '从你们拼桌那天起我就在现场！这杯喜酒我等了八年，必须坐主桌。', from: '伴娘 · 周雨时' },
    { text: '以默，当年你说「喜欢一个人就带她去吃遍杭州」，记得把欠我的那顿补上。', from: '伴郎 · 陆则明' },
    { text: '小满要幸福呀！桂花糖给我留两罐，一罐根本不够分。', from: '大学室友 · 阿梨' },
    { text: '愿你们柴米油盐里有诗，鸡毛蒜皮里有糖。百年好合，早生贵子（外婆催的）。', from: '表姐 · 陈书意' }
  ];
  var noteColors = ['n-rose', 'n-sage', 'n-gold', 'n-blue'];
  var wallGrid = document.getElementById('wallGrid');

  function loadWishes() {
    try {
      var raw = localStorage.getItem(WALL_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }
  function saveWish(w) {
    var list = loadWishes();
    list.unshift(w);
    try { localStorage.setItem(WALL_KEY, JSON.stringify(list.slice(0, 30))); } catch (e) {}
    return list;
  }
  function noteNode(w, i) {
    var node = document.createElement('div');
    node.className = 'note ' + noteColors[i % noteColors.length];
    node.style.setProperty('--rot', ((i % 2 ? 1 : -1) * (0.6 + (i % 3) * 0.7)) + 'deg');
    var t = document.createElement('p');
    t.className = 'note-text';
    t.textContent = w.text;
    var f = document.createElement('p');
    f.className = 'note-from';
    f.textContent = w.from;
    node.appendChild(t);
    node.appendChild(f);
    return node;
  }
  function renderWall() {
    wallGrid.innerHTML = '';
    var all = loadWishes().concat(seedWishes);
    all.forEach(function (w, i) { wallGrid.appendChild(noteNode(w, i)); });
  }
  renderWall();

  /* ============ RSVP ============ */
  var RSVP_KEY = 'vowInviteRsvp';
  var form = document.getElementById('rsvpForm');
  var receiptWrap = document.getElementById('receiptWrap');
  var attYes = document.getElementById('attYes');
  var attNo = document.getElementById('attNo');
  var partyField = document.getElementById('partyField');
  var dietField = document.getElementById('dietField');
  var stNum = document.getElementById('stNum');
  var dietRow = document.getElementById('dietRow');

  var state = { attend: 'yes', party: 1, diet: ['无特殊'] };

  function syncAttend() {
    attYes.classList.toggle('on', state.attend === 'yes');
    attNo.classList.toggle('on', state.attend === 'no');
    var off = state.attend === 'no';
    partyField.style.opacity = off ? '.38' : '1';
    dietField.style.opacity = off ? '.38' : '1';
    partyField.style.pointerEvents = off ? 'none' : '';
    dietField.style.pointerEvents = off ? 'none' : '';
  }
  attYes.addEventListener('click', function () { state.attend = 'yes'; syncAttend(); });
  attNo.addEventListener('click', function () { state.attend = 'no'; syncAttend(); toast('没关系，心意我们收到了。'); });

  document.getElementById('stMinus').addEventListener('click', function () {
    if (state.party > 1) { state.party--; bump(); }
  });
  document.getElementById('stPlus').addEventListener('click', function () {
    if (state.party < 6) { state.party++; bump(); }
    else toast('超过 6 人请先和我们单独说一声哦');
  });
  function bump() {
    stNum.textContent = state.party;
    stNum.classList.remove('bump');
    void stNum.offsetWidth;
    stNum.classList.add('bump');
  }

  dietRow.addEventListener('click', function (e) {
    var chip = e.target.closest('.diet-chip');
    if (!chip) return;
    var v = chip.dataset.v;
    if (v === '无特殊') {
      state.diet = ['无特殊'];
    } else {
      var idx = state.diet.indexOf(v);
      if (idx > -1) state.diet.splice(idx, 1);
      else state.diet.push(v);
      state.diet = state.diet.filter(function (d) { return d !== '无特殊'; });
      if (!state.diet.length) state.diet = ['无特殊'];
    }
    dietRow.querySelectorAll('.diet-chip').forEach(function (c) {
      c.classList.toggle('on', state.diet.indexOf(c.dataset.v) > -1);
    });
  });

  function loadRsvp() {
    try {
      var raw = localStorage.getItem(RSVP_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function showReceipt(data) {
    form.hidden = true;
    receiptWrap.hidden = false;
    document.getElementById('rcName').textContent = data.name;
    document.getElementById('rcAttend').textContent = data.attend === 'yes' ? '出席 · 婚礼见' : '缺席 · 心意已到';
    var partyRow = document.getElementById('rcPartyRow');
    var dietRowEl = document.getElementById('rcDietRow');
    if (data.attend === 'yes') {
      partyRow.style.display = '';
      dietRowEl.style.display = '';
      document.getElementById('rcParty').textContent = data.party + ' 人';
      document.getElementById('rcDiet').textContent = data.diet.join('、');
    } else {
      partyRow.style.display = 'none';
      dietRowEl.style.display = 'none';
    }
    var msgRow = document.getElementById('rcMsgRow');
    if (data.msg) {
      msgRow.style.display = '';
      document.getElementById('rcMsg').textContent = '「' + data.msg + '」';
    } else {
      msgRow.style.display = 'none';
    }
    document.getElementById('rcDate').textContent = '回执时间 ' + data.time;
    document.querySelector('.rc-thanks').textContent =
      data.attend === 'yes' ? '我们收到啦，婚礼见。' : '收到你的心意，喜糖给你留一份。';
  }

  function showForm() {
    form.hidden = false;
    receiptWrap.hidden = true;
  }

  // 重访恢复
  var saved = loadRsvp();
  if (saved && saved.name) showReceipt(saved);

  document.getElementById('rcEdit').addEventListener('click', function () {
    showForm();
    var old = loadRsvp();
    if (old) {
      document.getElementById('rName').value = old.name || '';
      document.getElementById('rMsg').value = old.msg || '';
      state.attend = old.attend || 'yes';
      state.party = old.party || 1;
      state.diet = (old.diet && old.diet.length) ? old.diet.slice() : ['无特殊'];
      stNum.textContent = state.party;
      dietRow.querySelectorAll('.diet-chip').forEach(function (c) {
        c.classList.toggle('on', state.diet.indexOf(c.dataset.v) > -1);
      });
      syncAttend();
    }
    form.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('rName').value.trim();
    var msg = document.getElementById('rMsg').value.trim();
    var nameField = document.getElementById('rName').closest('.rf-field');
    var msgField = document.getElementById('rMsg').closest('.rf-field');
    var eName = document.getElementById('eName');
    var eMsg = document.getElementById('eMsg');
    var ok = true;

    nameField.classList.remove('invalid');
    msgField.classList.remove('invalid');
    eName.textContent = '';
    eMsg.textContent = '';

    if (!name) {
      ok = false;
      nameField.classList.add('invalid');
      eName.textContent = '告诉我们你的名字，才好给你留席位呀';
    } else if (name.length < 2) {
      ok = false;
      nameField.classList.add('invalid');
      eName.textContent = '名字至少两个字哦';
    }
    if (state.attend === 'no' && !msg) {
      ok = false;
      msgField.classList.add('invalid');
      eMsg.textContent = '不能到场的话，留一句话给我们吧';
    }
    if (!ok) {
      toast('还有一两处没填好，再看看');
      return;
    }

    var now = new Date();
    var data = {
      name: name,
      attend: state.attend,
      party: state.party,
      diet: state.diet.slice(),
      msg: msg,
      time: now.getFullYear() + '.' + pad(now.getMonth() + 1, 2) + '.' + pad(now.getDate(), 2)
    };
    try { localStorage.setItem(RSVP_KEY, JSON.stringify(data)); } catch (err) {}

    if (msg) {
      saveWish({ text: msg, from: name });
      renderWall();
    }
    showReceipt(data);
    toast(state.attend === 'yes' ? '回执已寄出，席位为你留好了' : '回执已寄出，心意我们收下了');
    receiptWrap.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  });

  syncAttend();
})();
