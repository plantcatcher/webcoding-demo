/* ============================================================
   灯火上元 · 2027 新春灯会 — app.js
   ============================================================ */
(function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },
    set(key, val) {
      try {
        localStorage.setItem(key, JSON.stringify(val));
      } catch {
        /* 隐私模式等场景下静默失败 */
      }
    },
  };

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer = 0;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2300);
  }

  /* ============================================================
     1. 夜空星点 & 孔明灯
     ============================================================ */
  function buildStars() {
    const wrap = $('#stars');
    if (!wrap) return;
    const frag = document.createDocumentFragment();
    const count = 78;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      const size = (Math.random() * 1.8 + 1).toFixed(1);
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (Math.random() * 72).toFixed(2) + '%';
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.setProperty('--o', (Math.random() * 0.55 + 0.35).toFixed(2));
      s.style.setProperty('--dur', (Math.random() * 2.8 + 2.2).toFixed(2) + 's');
      s.style.setProperty('--del', (-Math.random() * 5).toFixed(2) + 's');
      if (i % 6 === 0) s.style.background = '#ffe9b0';
      frag.appendChild(s);
    }
    wrap.appendChild(frag);
  }

  function buildSkyLanterns() {
    const wrap = $('#skyLanterns');
    if (!wrap || reduceMotion) return;
    const list = [
      { x: 8, s: 23, dur: 25, dl: -3, dx: 28, o: 0.8 },
      { x: 24, s: 17, dur: 31, dl: -14, dx: -22, o: 0.62 },
      { x: 47, s: 26, dur: 28, dl: -9, dx: 18, o: 0.72 },
      { x: 66, s: 18, dur: 34, dl: -20, dx: -26, o: 0.6 },
      { x: 84, s: 22, dur: 26, dl: -6, dx: 20, o: 0.78 },
      { x: 93, s: 15, dur: 36, dl: -25, dx: -16, o: 0.55 },
    ];
    const svg =
      '<svg viewBox="0 0 40 54" aria-hidden="true">' +
      '<path d="M8 6Q20 0 32 6L36 38Q20 46 4 38Z" fill="#ffb85c"/>' +
      '<path d="M12 8Q20 4 28 8L30 34Q20 39 10 34Z" fill="#ffe08a" opacity=".85"/>' +
      '<path d="M4 38Q20 46 36 38L34 44Q20 50 6 44Z" fill="#c95a2a"/>' +
      '<circle cx="20" cy="45" r="3.4" fill="#fff3c4"/>' +
      '</svg>';
    wrap.innerHTML = list
      .map(
        (k) =>
          `<span class="sky-lantern" style="--x:${k.x}%;--s:${k.s}px;--dur:${k.dur}s;--dl:${k.dl}s;--dx:${k.dx}px;--o:${k.o}">${svg}</span>`
      )
      .join('');
  }

  /* ============================================================
     2. 导航：滚动态 / 汉堡菜单
     ============================================================ */
  function initNav() {
    const nav = $('#nav');
    const links = $('#navLinks');
    const burger = $('#hamburger');
    if (!nav) return;

    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    if (burger && links) {
      const closeMenu = () => {
        links.classList.remove('open');
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      };
      burger.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = !links.classList.contains('open');
        links.classList.toggle('open', open);
        burger.classList.toggle('open', open);
        burger.setAttribute('aria-expanded', String(open));
      });
      links.addEventListener('click', (e) => {
        if (e.target.closest('a')) closeMenu();
      });
      document.addEventListener('click', (e) => {
        if (!nav.contains(e.target)) closeMenu();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeMenu();
      });
    }
  }

  /* ============================================================
     3. 滚动入场
     ============================================================ */
  function initReveal() {
    const items = $$('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );
    items.forEach((el) => io.observe(el));
  }

  /* ============================================================
     4. 开灯倒计时
     ============================================================ */
  function initCountdown() {
    const target = new Date(2027, 1, 6, 18, 0, 0); // 2027-02-06 18:00 本地时间
    const end = new Date(2027, 1, 20, 22, 30, 0);
    const dEl = $('#cdDays');
    const hEl = $('#cdHours');
    const mEl = $('#cdMins');
    const sEl = $('#cdSecs');
    const label = $('.cd-label');
    if (!dEl || !hEl || !mEl || !sEl) return;
    const pad = (n) => String(n).padStart(2, '0');

    function tick() {
      const now = Date.now();
      let diff = target.getTime() - now;
      if (diff <= 0) {
        dEl.textContent = '0';
        hEl.textContent = '00';
        mEl.textContent = '00';
        sEl.textContent = '00';
        if (label) label.textContent = now <= end.getTime() ? '灯会进行中 · 每晚 17:30 亮灯' : '灯火已亮 · 期待明年再会';
        return;
      }
      const sec = Math.floor(diff / 1000);
      dEl.textContent = String(Math.floor(sec / 86400));
      hEl.textContent = pad(Math.floor((sec % 86400) / 3600));
      mEl.textContent = pad(Math.floor((sec % 3600) / 60));
      sEl.textContent = pad(sec % 60);
    }
    tick();
    window.setInterval(tick, 1000);
  }

  /* ============================================================
     5. 灯会亮点筛选
     ============================================================ */
  function initHighlights() {
    const filter = $('#hlFilter');
    const grid = $('#hlGrid');
    if (!filter || !grid) return;
    const cards = $$('.hl-card', grid);
    filter.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;
      $$('.filter-btn', filter).forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      const key = btn.dataset.filter || 'all';
      cards.forEach((card) => {
        const show = key === 'all' || card.dataset.filter === key;
        card.classList.toggle('is-hidden', !show);
        if (show) {
          card.style.animation = 'none';
          void card.offsetWidth;
          card.style.animation = '';
        }
      });
    });
  }

  /* ============================================================
     6. 猜灯谜
     ============================================================ */
  const RIDDLES = [
    {
      char: '福',
      color: '#e0392b',
      name: '第一盏',
      kind: '打一字',
      text: '一口咬掉牛尾巴',
      options: ['告', '先', '牛', '口'],
      answer: '告',
      hint: '把「牛」字下面那一竖去掉，再添上一个「口」。',
      explain: '「牛」字去掉尾巴（下面一竖），底下添一个「口」，合成「告」字。',
    },
    {
      char: '禄',
      color: '#f2a93b',
      name: '第二盏',
      kind: '打一字',
      text: '十五天',
      options: ['胖', '明', '望', '圆'],
      answer: '胖',
      hint: '十五天，正好是「半个月」。',
      explain: '十五天即半个月，「半」字加「月」字，合成「胖」。',
    },
    {
      char: '寿',
      color: '#2fa89a',
      name: '第三盏',
      kind: '打一物',
      text: '一物生来真奇怪，身穿三百多件衣，每天脱一件，年底剩张皮。',
      options: ['日历', '毛笔', '竹笋', '烟花'],
      answer: '日历',
      hint: '它挂在墙上，每过一天就少一页。',
      explain: '日历一天撕去一页，一年三百多页，到年底只剩下封皮。',
    },
    {
      char: '喜',
      color: '#8e6be0',
      name: '第四盏',
      kind: '打一物',
      text: '红娘子，上高楼，心里疼，眼泪流。',
      options: ['蜡烛', '灯笼', '辣椒', '烟花'],
      answer: '蜡烛',
      hint: '过生日和停电的时候，常常会用到它。',
      explain: '红蜡烛立在烛台上燃烧，烛身一点点变短，烛泪顺着往下流。',
    },
    {
      char: '财',
      color: '#e85a7e',
      name: '第五盏',
      kind: '打一物',
      text: '有面没有口，有脚没有手，虽有四只脚，自己不会走。',
      options: ['桌子', '椅子', '书柜', '灯笼'],
      answer: '桌子',
      hint: '吃饭、写字都离不开它，通常是四条腿。',
      explain: '桌子有桌面却没有嘴，有四条腿却不会走路，正合谜面。',
    },
    {
      char: '春',
      color: '#ff7a3d',
      name: '第六盏',
      kind: '打一字',
      text: '三人同日来，喜见百花开。',
      options: ['春', '花', '众', '明'],
      answer: '春',
      hint: '把「三」「人」「日」三个字叠在一起想想。',
      explain: '「三」「人」「日」三部分相合，正是「春」字；春回大地，百花盛开。',
    },
  ];
  const RIDDLE_KEY = 'lantern-fair:riddles:v1';

  let attempts = store.get(RIDDLE_KEY, {});
  if (!attempts || typeof attempts !== 'object' || Array.isArray(attempts)) attempts = {};
  let currentRiddle = null;

  function initRiddles() {
    const els = {
      lanterns: $('#riddleLanterns'),
      solved: $('#rSolved'),
      perfect: $('#rPerfect'),
      score: $('#rScore'),
      reset: $('#rReset'),
      done: $('#rDone'),
      modal: $('#riddleModal'),
      no: $('#rqNo'),
      kind: $('#rqKind'),
      text: $('#rqText'),
      options: $('#rqOptions'),
      feedback: $('#rqFeedback'),
      explain: $('#rqExplain'),
      hint: $('#rqHint'),
      next: $('#rqNext'),
      confetti: $('#rqConfetti'),
    };
    if (!els.lanterns || !els.modal) return;

    const getAtt = (i) => {
      const a = attempts[i];
      if (a && typeof a === 'object') {
        return { solved: !!a.solved, wrong: Number(a.wrong) || 0, hint: !!a.hint };
      }
      return { solved: false, wrong: 0, hint: false };
    };
    const saveAttempts = () => store.set(RIDDLE_KEY, attempts);
    const isPerfect = (a) => a.solved && a.wrong === 0 && !a.hint;
    const stats = () => {
      let solved = 0;
      let perfect = 0;
      let score = 0;
      RIDDLES.forEach((_, i) => {
        const a = getAtt(i);
        if (a.solved) {
          solved++;
          if (isPerfect(a)) {
            perfect++;
            score += 15;
          } else {
            score += 10;
          }
        }
      });
      return { solved, perfect, score };
    };

    function renderBoard() {
      els.lanterns.innerHTML = RIDDLES.map((r, i) => {
        const a = getAtt(i);
        const label = `${r.name}灯谜，${a.solved ? '已点亮' : '未解'}，点击${a.solved ? '查看' : '作答'}`;
        return (
          `<button type="button" class="riddle-lantern${a.solved ? ' solved' : ''}" data-id="${i}" style="--c:${r.color}" aria-label="${label}">` +
          '<span class="rl-body">' +
          '<svg class="rl-svg" viewBox="0 0 80 136" aria-hidden="true"><use href="#lant"/></svg>' +
          `<span class="rl-char" aria-hidden="true">${r.char}</span>` +
          '<span class="rl-check" aria-hidden="true">✓</span>' +
          '</span>' +
          `<span class="rl-name">${r.name}</span>` +
          '</button>'
        );
      }).join('');
      const s = stats();
      els.solved.textContent = String(s.solved);
      els.perfect.textContent = String(s.perfect);
      els.score.textContent = String(s.score);
      els.done.hidden = s.solved < RIDDLES.length;
    }

    function showNextIfAny(from) {
      let next = null;
      for (let k = 1; k <= RIDDLES.length; k++) {
        const idx = (from + k) % RIDDLES.length;
        if (!getAtt(idx).solved) {
          next = idx;
          break;
        }
      }
      if (next === null) {
        els.next.hidden = true;
        els.next.dataset.next = '';
      } else {
        els.next.hidden = false;
        els.next.dataset.next = String(next);
        els.next.textContent = '下一盏 →';
      }
    }

    function burstConfetti() {
      if (reduceMotion || !els.confetti) return;
      els.confetti.innerHTML = '';
      const colors = ['#f2c14e', '#ffd98a', '#ff5a3c', '#5fc9b8', '#ffe6a3', '#e0392b'];
      for (let i = 0; i < 28; i++) {
        const piece = document.createElement('span');
        piece.className = 'confetti-piece';
        const angle = Math.random() * Math.PI * 2;
        const dist = 70 + Math.random() * 150;
        piece.style.setProperty('--dx', (Math.cos(angle) * dist).toFixed(1) + 'px');
        piece.style.setProperty('--dy', (Math.sin(angle) * dist - 70).toFixed(1) + 'px');
        piece.style.setProperty('--rot', Math.round(Math.random() * 540 - 270) + 'deg');
        piece.style.setProperty('--cc', colors[i % colors.length]);
        piece.style.animationDelay = (Math.random() * 0.08).toFixed(2) + 's';
        if (i % 3 === 0) {
          piece.style.width = '6px';
          piece.style.height = '6px';
          piece.style.borderRadius = '50%';
        }
        els.confetti.appendChild(piece);
      }
      window.setTimeout(() => {
        if (els.confetti) els.confetti.innerHTML = '';
      }, 1150);
    }

    function lockOptions(answer, solved) {
      $$('.rq-opt', els.options).forEach((b) => {
        b.disabled = true;
        if (b.textContent === answer) b.classList.add('correct');
        else if (solved) b.classList.add('dim');
      });
    }

    function openRiddle(index) {
      currentRiddle = index;
      const r = RIDDLES[index];
      const a = getAtt(index);
      els.no.textContent = `${r.name} · 第 ${index + 1} 盏`;
      els.kind.textContent = r.kind;
      els.text.textContent = r.text;
      els.feedback.className = 'rq-feedback';
      els.feedback.textContent = '';
      els.explain.hidden = true;
      els.explain.innerHTML = '';
      els.confetti.innerHTML = '';
      els.next.hidden = true;
      els.hint.hidden = false;
      els.hint.disabled = false;
      els.hint.textContent = '求个提示';
      els.options.innerHTML = r.options
        .map((opt, i) => `<button type="button" class="rq-opt" data-opt="${i}">${opt}</button>`)
        .join('');

      if (a.solved) {
        lockOptions(r.answer, true);
        els.feedback.className = 'rq-feedback good';
        els.feedback.textContent = '这盏灯已经点亮啦，换个谜题试试吧。';
        els.explain.innerHTML = `<b>谜底：</b>${r.answer}　${r.explain}`;
        els.explain.hidden = false;
        els.hint.hidden = true;
        showNextIfAny(index);
      } else if (a.wrong > 0 || a.hint) {
        els.hint.disabled = true;
        els.hint.textContent = '提示已展示';
        els.feedback.className = a.wrong > 0 ? 'rq-feedback bad' : 'rq-feedback warn';
        els.feedback.innerHTML =
          (a.wrong > 0 ? '<span>差一点，再想想～</span>' : '') +
          `<span class="hint-msg">提示：${r.hint}</span>`;
      }
      openModal(els.modal);
    }

    function chooseOption(btn) {
      if (currentRiddle === null || !btn || btn.disabled) return;
      const r = RIDDLES[currentRiddle];
      const idx = Number(btn.dataset.opt);
      const chosen = r.options[idx];
      const a = getAtt(currentRiddle);

      if (chosen === r.answer) {
        const perfect = a.wrong === 0 && !a.hint;
        attempts[currentRiddle] = { solved: true, wrong: a.wrong || 0, hint: !!a.hint };
        saveAttempts();
        $$('.rq-opt', els.options).forEach((b) => {
          b.disabled = true;
          if (b === btn) b.classList.add('correct');
          else if (!b.classList.contains('wrong')) b.classList.add('dim');
        });
        const s = stats();
        const allDone = s.solved === RIDDLES.length;
        els.feedback.className = 'rq-feedback good';
        els.feedback.textContent =
          (perfect ? '首答即中！这盏灯亮了，+15 分。' : '答对了！这盏灯亮了，+10 分。') +
          (allDone ? ' 六灯全亮，好彩头！' : '');
        els.explain.innerHTML = `<b>谜底：</b>${r.answer}　${r.explain}`;
        els.explain.hidden = false;
        els.hint.hidden = true;
        burstConfetti();
        renderBoard();
        showNextIfAny(currentRiddle);
        if (allDone) showToast('六灯全亮！截图本页到游客中心领取小灯笼');
        else showToast(`第 ${currentRiddle + 1} 盏灯亮啦！`);
      } else {
        attempts[currentRiddle] = { solved: false, wrong: (a.wrong || 0) + 1, hint: !!a.hint };
        saveAttempts();
        btn.classList.add('wrong', 'shake');
        btn.disabled = true;
        window.setTimeout(() => btn.classList.remove('shake'), 460);
        els.feedback.className = 'rq-feedback bad';
        els.feedback.innerHTML =
          '<span>差一点，再想想～</span>' + `<span class="hint-msg">提示：${r.hint}</span>`;
        els.hint.disabled = true;
        els.hint.textContent = '提示已展示';
        renderBoard();
      }
    }

    els.lanterns.addEventListener('click', (e) => {
      const btn = e.target.closest('.riddle-lantern');
      if (!btn) return;
      openRiddle(Number(btn.dataset.id));
    });

    els.options.addEventListener('click', (e) => {
      const btn = e.target.closest('.rq-opt');
      if (btn) chooseOption(btn);
    });

    els.hint.addEventListener('click', () => {
      if (currentRiddle === null) return;
      const a = getAtt(currentRiddle);
      if (a.solved || els.hint.disabled) return;
      const r = RIDDLES[currentRiddle];
      attempts[currentRiddle] = { ...a, hint: true };
      saveAttempts();
      els.hint.disabled = true;
      els.hint.textContent = '提示已展示';
      els.feedback.className = 'rq-feedback warn';
      els.feedback.innerHTML = `<span class="hint-msg">提示：${r.hint}</span>`;
    });

    els.next.addEventListener('click', () => {
      const next = els.next.dataset.next;
      if (next === '' || next === undefined) return;
      openRiddle(Number(next));
    });

    els.reset.addEventListener('click', () => {
      attempts = {};
      saveAttempts();
      currentRiddle = null;
      renderBoard();
      const modal = els.modal;
      if (modal.classList.contains('open')) closeModal(modal);
      showToast('已重置，六盏灯等你重新点亮');
    });

    // 弹窗关闭
    $$('[data-close="riddle"]', els.modal).forEach((el) => {
      el.addEventListener('click', () => {
        closeModal(els.modal);
        currentRiddle = null;
      });
    });

    renderBoard();
  }

  /* ============================================================
     7. 节目单
     ============================================================ */
  const SCHEDULE = [
    {
      day: '正月初一',
      date: '2 月 6 日 · 周六',
      theme: '开灯夜',
      shows: [
        { time: '17:30', name: '开灯仪式 · 千灯齐亮', venue: '南广场主舞台', tag: '仪式', desc: '十八米生肖主灯与全园六十组花灯同步点亮，千盏孔明灯升空。' },
        { time: '18:30', name: '舞龙巡游《金龙贺岁》', venue: '东门长街 → 南广场', tag: '巡游', desc: '十八条金龙穿街而过，沿途派发新春福字与糖果。' },
        { time: '19:30', name: '国风民乐《上元雅集》', venue: '临水戏台', tag: '演出', desc: '琵琶、古筝与笛箫合奏《春江花月夜》等八首经典曲目。' },
        { time: '20:00', name: '非遗打铁花 · 火树银花', venue: '湖心拱桥', tag: '非遗', desc: '1600℃ 铁水击向夜空化作漫天星雨，约 15 分钟。' },
        { time: '20:30', name: '无人机孔明灯秀《万家灯火》', venue: '中心湖上空', tag: '光影', desc: '八百架无人机依次组成孔明灯、祥羊与「新春快乐」字样。' },
      ],
    },
    {
      day: '正月初五',
      date: '2 月 10 日 · 周三',
      theme: '迎财神',
      shows: [
        { time: '18:00', name: '迎财神巡游', venue: '东门长街 → 市集', tag: '巡游', desc: '「财神」携五路福星沿途派发金币巧克力与开运签。' },
        { time: '19:00', name: '国风民乐《步步高》', venue: '临水戏台', tag: '演出', desc: '热闹喜庆的丝竹专场，适合全家一起听。' },
        { time: '19:30', name: '水上灯组光影秀《鱼跃运河》', venue: '中心湖面', tag: '光影', desc: '二十六组鱼灯随音乐起伏，湖面投影讲述运河故事。' },
        { time: '20:00', name: '偶剧《羊羊得意》', venue: '市集小舞台', tag: '亲子', desc: '为小朋友准备的生肖羊提线偶剧，时长 30 分钟。' },
        { time: '21:00', name: '皮影戏《年兽来了》', venue: '市集小舞台', tag: '非遗', desc: '老艺人现场演绎传统年俗故事，可到后台体验操纵皮影。' },
      ],
    },
    {
      day: '正月初十',
      date: '2 月 15 日 · 周一',
      theme: '祈愿夜',
      shows: [
        { time: '18:30', name: '汉服巡游《灯火霓裳》', venue: '百米灯廊 → 南广场', tag: '巡游', desc: '百位汉服同好提灯巡游，游客可现场租借花灯同走灯廊。' },
        { time: '19:00', name: '曲艺专场《说年味儿》', venue: '临水戏台', tag: '演出', desc: '相声、快板与评书轮番登台，一小时笑不停。' },
        { time: '19:30', name: '水上灯组光影秀《鱼跃运河》', venue: '中心湖面', tag: '光影', desc: '水上灯组整点光影秀，配合水雾与倒影效果。' },
        { time: '20:00', name: '国风舞蹈《青绿山水》', venue: '南广场主舞台', tag: '演出', desc: '以山水画为灵感的群舞，衣袂与灯光相映成画。' },
        { time: '20:30', name: '猜灯谜擂台赛', venue: '百米灯廊入口', tag: '互动', desc: '现场报名上台猜谜，连胜三题可赢走一盏宫灯。' },
      ],
    },
    {
      day: '正月十五',
      date: '2 月 20 日 · 周六',
      theme: '元宵夜',
      shows: [
        { time: '17:30', name: '元宵开灯 · 万灯祈愿', venue: '南广场主舞台', tag: '仪式', desc: '元宵夜特别亮灯仪式，主灯羊角挂上百盏祈愿小灯。' },
        { time: '18:30', name: '灯王巡游《百鸟朝凤》', venue: '全园巡游', tag: '巡游', desc: '今年的「灯王」首次亮相，十二人抬灯绕园一周。' },
        { time: '19:30', name: '元宵晚会《灯火上元》', venue: '南广场主舞台', tag: '演出', desc: '歌舞、戏曲与民乐合编晚会，压轴为千人合唱《难忘今宵》。' },
        { time: '20:00', name: '非遗打铁花 · 元宵加场', venue: '湖心拱桥', tag: '非遗', desc: '元宵夜唯一一场打铁花，规模为全期最大，约 20 分钟。' },
        { time: '21:00', name: '河灯祈福《一盏灯，一年安》', venue: '中心湖畔', tag: '互动', desc: '凭元宵夜场票领取河灯一盏，写下心愿放入湖中。' },
      ],
    },
  ];

  function initSchedule() {
    const tabsEl = $('#schedTabs');
    const listEl = $('#schedList');
    if (!tabsEl || !listEl) return;
    let active = 0;

    tabsEl.innerHTML = SCHEDULE.map(
      (d, i) =>
        `<button type="button" class="sched-tab${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" data-day="${i}">` +
        `<span class="st-day">${d.day} · ${d.theme}</span>` +
        `<span class="st-date">${d.date}</span>` +
        '</button>'
    ).join('');

    function renderList() {
      const day = SCHEDULE[active];
      listEl.innerHTML = day.shows
        .map(
          (s, i) =>
            `<li class="show-item" style="--i:${i}">` +
            `<span class="show-time">${s.time}</span>` +
            '<span class="show-rail" aria-hidden="true"><span class="show-dot"></span></span>' +
            '<div class="show-info">' +
            `<h3>${s.name}<span class="show-tag">${s.tag}</span></h3>` +
            `<p class="show-venue">${s.venue}</p>` +
            `<p class="show-desc">${s.desc}</p>` +
            '</div>' +
            '</li>'
        )
        .join('');
    }

    tabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.sched-tab');
      if (!btn) return;
      const idx = Number(btn.dataset.day);
      if (idx === active) return;
      active = idx;
      $$('.sched-tab', tabsEl).forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      renderList();
    });

    renderList();
  }

  /* ============================================================
     8. 购票
     ============================================================ */
  const TICKETS = {
    adult: { name: '平日成人票', price: 68, unit: '人' },
    concession: { name: '优待票', price: 38, unit: '人' },
    family: { name: '亲子套票', price: 98, unit: '套' },
    lantern: { name: '元宵夜场票', price: 128, unit: '人', onlyDate: '2027-02-20' },
  };
  const LUNAR = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五'];
  const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  function buildDates() {
    const list = [];
    for (let i = 0; i < 15; i++) {
      const d = new Date(2027, 1, 6 + i);
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const value = `2027-${mm}-${dd}`;
      list.push({
        value,
        lunar: LUNAR[i],
        day: d.getDate(),
        week: WEEKDAYS[d.getDay()],
        full: `正月${LUNAR[i]} · 2 月 ${d.getDate()} 日 · ${WEEKDAYS[d.getDay()]}`,
        short: `2 月 ${d.getDate()} 日 · 正月${LUNAR[i]}`,
      });
    }
    return list;
  }
  const DATES = buildDates();

  function initTickets() {
    const typesEl = $('#ticketTypes');
    const dateSel = $('#ticketDate');
    const dateNote = $('#dateNote');
    const qtyMinus = $('#qtyMinus');
    const qtyPlus = $('#qtyPlus');
    const qtyVal = $('#qtyVal');
    const sumType = $('#sumType');
    const sumDate = $('#sumDate');
    const sumUnit = $('#sumUnit');
    const sumQty = $('#sumQty');
    const sumTotal = $('#sumTotal');
    const notice = $('#ticketNotice');
    const buyBtn = $('#buyBtn');
    const modal = $('#ticketModal');
    const qrEl = $('#etQr');
    if (!typesEl || !dateSel || !buyBtn || !modal) return;

    let selected = 'adult';
    let date = DATES[0].value;
    let qty = 1;

    dateSel.innerHTML = DATES.map((d) => `<option value="${d.value}">${d.full}</option>`).join('');
    dateSel.value = date;

    const dateOf = (v) => DATES.find((d) => d.value === v) || DATES[0];

    function setDateNote(text, warn) {
      if (!dateNote) return;
      dateNote.textContent = text || '';
      dateNote.classList.toggle('warn', !!warn);
    }

    function updateCards() {
      $$('.ticket-card', typesEl).forEach((card) => {
        const on = card.dataset.id === selected;
        card.classList.toggle('is-selected', on);
        card.setAttribute('aria-checked', String(on));
      });
    }

    function updateOrder() {
      const t = TICKETS[selected];
      const d = dateOf(date);
      sumType.textContent = t.name;
      sumDate.textContent = d.short;
      sumUnit.textContent = `¥${t.price}${t.unit === '套' ? ' / 套' : ''}`;
      sumQty.textContent = `× ${qty}`;
      sumTotal.textContent = `¥${t.price * qty}`;
      qtyVal.textContent = String(qty);
      qtyMinus.disabled = qty <= 1;
      qtyPlus.disabled = qty >= 6;

      let msg = '';
      if (selected === 'concession') msg = '入园时请出示学生证、老年证等有效证件原件，证件不符需补差价。';
      else if (selected === 'family') msg = '套票含 1 名成人与 1 名 1.2–1.5 米儿童，入园时赠送儿童手提小灯笼 1 只。';
      else if (selected === 'lantern') msg = '元宵夜场票含河灯祈福 1 盏，仅限 2 月 20 日（正月十五）使用，限量 5000 张。';
      if (notice) {
        notice.textContent = msg;
        notice.hidden = !msg;
      }
    }

    function selectTicket(id, opts) {
      if (!TICKETS[id]) return;
      selected = id;
      const t = TICKETS[id];
      if (t.onlyDate) {
        date = t.onlyDate;
        dateSel.value = date;
        dateSel.disabled = true;
        setDateNote('仅限正月十五（2 月 20 日）使用，已为您锁定日期。', false);
      } else {
        dateSel.disabled = false;
        // 平日成人票不适用于元宵夜：若当前停在 2 月 20 日则自动改回 2 月 6 日
        if (id === 'adult' && date === '2027-02-20') {
          date = DATES[0].value;
          dateSel.value = date;
          if (!opts || !opts.silent) showToast('平日成人票不适用于元宵夜，已为您改期至 2 月 6 日');
        }
        if (date === '2027-02-20') setDateNote('元宵夜凭票可参与 21:00 河灯祈福，亲子套票与优待票同样适用。', false);
        else setDateNote('', false);
      }
      updateCards();
      updateOrder();
    }

    typesEl.addEventListener('click', (e) => {
      const card = e.target.closest('.ticket-card');
      if (!card) return;
      selectTicket(card.dataset.id);
    });

    dateSel.addEventListener('change', () => {
      date = dateSel.value;
      if (date === '2027-02-20' && selected === 'adult') {
        selectTicket('lantern', { silent: true });
        showToast('正月十五仅售元宵夜场票，已为您切换票种');
        return;
      }
      if (date === '2027-02-20') setDateNote('元宵夜凭票可参与 21:00 河灯祈福，亲子套票与优待票同样适用。', false);
      else setDateNote('', false);
      updateOrder();
    });

    qtyMinus.addEventListener('click', () => {
      if (qty > 1) {
        qty--;
        updateOrder();
      }
    });
    qtyPlus.addEventListener('click', () => {
      if (qty < 6) {
        qty++;
        updateOrder();
      } else {
        showToast('单笔订单最多购买 6 张');
      }
    });

    /* --- 电子票二维码（装饰性，确定性图案） --- */
    function hashSeed(str) {
      let h = 2166136261;
      for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return h >>> 0;
    }
    function mulberry32(a) {
      return function () {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    function renderQr(seedStr) {
      if (!qrEl) return;
      const n = 17;
      const cell = 10;
      const rand = mulberry32(hashSeed(seedStr));
      const grid = Array.from({ length: n }, () => Array(n).fill(false));
      const inFinder = (x, y) => (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
      const drawFinder = (ox, oy) => {
        for (let y = 0; y < 7; y++) {
          for (let x = 0; x < 7; x++) {
            const ring = x === 0 || x === 6 || y === 0 || y === 6;
            const core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
            grid[oy + y][ox + x] = ring || core;
          }
        }
      };
      drawFinder(0, 0);
      drawFinder(n - 7, 0);
      drawFinder(0, n - 7);
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          if (inFinder(x, y)) continue;
          if (x === 8 || y === 8) {
            grid[y][x] = (x + y) % 2 === 0;
            continue;
          }
          grid[y][x] = rand() > 0.52;
        }
      }
      let html = '<rect width="170" height="170" fill="#fff"/>';
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          if (grid[y][x]) html += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="#231512"/>`;
        }
      }
      qrEl.innerHTML = html;
    }

    buyBtn.addEventListener('click', () => {
      const t = TICKETS[selected];
      const d = dateOf(date);
      const total = t.price * qty;
      const mmdd = date.slice(5).replace('-', '');
      const ticketNo = `LH${mmdd}-${String(Math.floor(1000 + Math.random() * 9000))}`;
      $('#etNo').textContent = ticketNo;
      $('#etDate').textContent = d.full;
      $('#etType').textContent = t.name;
      $('#etQty').textContent = `${qty} ${t.unit === '套' ? '套' : '人'}`;
      $('#etTotal').textContent = `¥${total}`;
      renderQr(ticketNo);
      openModal(modal);
    });

    $$('[data-close="ticket"]', modal).forEach((el) => {
      el.addEventListener('click', () => closeModal(modal));
    });

    selectTicket('adult', { silent: true });
  }

  /* ============================================================
     9. FAQ 手风琴
     ============================================================ */
  function initFaq() {
    const items = $$('.faq-item');
    items.forEach((item) => {
      const btn = $('.faq-q', item);
      if (!btn) return;
      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');
        items.forEach((other) => {
          other.classList.remove('open');
          const q = $('.faq-q', other);
          if (q) q.setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ============================================================
     10. 弹窗通用：打开 / 关闭 / Esc
     ============================================================ */
  let lastFocused = null;
  function openModal(modal) {
    if (!modal) return;
    lastFocused = document.activeElement;
    // 同一时间只保留一个弹窗
    $$('.modal.open').forEach((m) => {
      if (m !== modal) {
        m.classList.remove('open');
        m.setAttribute('aria-hidden', 'true');
      }
    });
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => {
      const target = modal.querySelector('.rq-opt:not(:disabled), .rq-opt.correct') || modal.querySelector('.modal-x');
      if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
    }, 30);
  }
  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal.open')) document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function' && document.contains(lastFocused)) {
      lastFocused.focus({ preventScroll: true });
    }
    lastFocused = null;
  }
  function initModalGlobals() {
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const open = document.querySelector('.modal.open');
      if (open) {
        closeModal(open);
        currentRiddle = null;
        const btn = $('#rqNext');
        if (btn) btn.hidden = true;
      }
    });
  }

  /* ============================================================
     启动
     ============================================================ */
  buildStars();
  buildSkyLanterns();
  initNav();
  initReveal();
  initCountdown();
  initHighlights();
  initRiddles();
  initSchedule();
  initTickets();
  initFaq();
  initModalGlobals();
})();
