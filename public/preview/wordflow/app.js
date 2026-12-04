/* Wordflow — interactions */
(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- toast ---------- */
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2300);
  }

  /* ---------- nav ---------- */
  const topnav = $('#topnav');
  const burger = $('#navBurger');
  const mnav = $('#mnav');
  function closeMenu() {
    mnav.hidden = true;
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }
  window.addEventListener('scroll', () => {
    topnav.classList.toggle('scrolled', window.scrollY > 8);
    $('#toTop').classList.toggle('show', window.scrollY > 640);
  }, { passive: true });
  burger.addEventListener('click', () => {
    const open = mnav.hidden;
    mnav.hidden = !open;
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('#mnav a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('click', e => {
    if (!mnav.hidden && !mnav.contains(e.target) && !burger.contains(e.target)) closeMenu();
  });
  $('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  // scrollspy
  const spyLinks = $$('.nav-link');
  const spyTargets = spyLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        spyLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-42% 0px -52% 0px' });
  spyTargets.forEach(t => spy.observe(t));

  /* ---------- reveal on scroll ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => revealIO.observe(el));

  /* ---------- count-up ---------- */
  function fmt(el, v) {
    const dec = +(el.dataset.decimals || 0);
    let out = v.toFixed(dec);
    if (!dec) out = out.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return out + (el.dataset.suffix || '');
  }
  function runCounter(el) {
    const to = parseFloat(el.dataset.to);
    if (reduced) { el.textContent = fmt(el, to); return; }
    const dur = 1500, t0 = performance.now();
    function step(t) {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(el, to * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { runCounter(e.target); countIO.unobserve(e.target); } });
  }, { threshold: 0.5 });
  $$('.count').forEach(c => countIO.observe(c));

  /* ---------- word deck ---------- */
  const WORDS = [
    { word: 'serendipity', pos: 'noun', phon: '/ˌser.ənˈdɪp.ə.ti/', def: 'Finding something wonderful by accident — like discovering your new favorite café on the wrong street.', ex: '“Meeting her at that tiny bookstore was pure serendipity.”' },
    { word: 'ephemeral', pos: 'adjective', phon: '/ɪˈfem.ər.əl/', def: 'Lasting for a very short time. Beautiful precisely because it does not stay.', ex: '“The cherry blossoms are ephemeral — two weeks, then gone.”' },
    { word: 'resilient', pos: 'adjective', phon: '/rɪˈzɪl.i.ənt/', def: 'Able to recover quickly after setbacks. Bounces back, like a good trampoline.', ex: '“She stayed resilient through a brutal first year of freelancing.”' },
    { word: 'luminous', pos: 'adjective', phon: '/ˈluː.mɪ.nəs/', def: 'Giving off light; glowing. Can describe a lamp, a sky, or a person’s mood.', ex: '“The whole room felt luminous after the good news.”' },
    { word: 'wanderlust', pos: 'noun', phon: '/ˈwɒn.də.lʌst/', def: 'A strong, restless urge to travel and see the world.', ex: '“One scroll through flight deals and the wanderlust kicks in.”' },
    { word: 'eloquent', pos: 'adjective', phon: '/ˈel.ə.kwənt/', def: 'Fluent and persuasive in speech or writing — saying a lot, beautifully.', ex: '“His toast was short but unexpectedly eloquent.”' },
    { word: 'candid', pos: 'adjective', phon: '/ˈkæn.dɪd/', def: 'Honest and direct, especially about something difficult or awkward.', ex: '“She gave a candid answer instead of the polite one.”' },
    { word: 'euphoria', pos: 'noun', phon: '/juːˈfɔː.ri.ə/', def: 'A feeling of intense happiness and excitement.', ex: '“Crossing the finish line brought a wave of euphoria.”' },
  ];

  const stage = $('#cardStage');
  const ringFill = $('#ringFill');
  const goalDoneEl = $('#goalDone');
  const streakEl = $('#streakNum');
  const hudBadge = $('#hudBadge');
  const RING_C = 2 * Math.PI * 34;
  const GOAL = 20;
  let goalDone = 7;
  let streak = 12;
  let deckIdx = 0;
  let flipped = false;
  let busy = false;

  function cardParts() {
    return {
      front: $('.wc-front', stage),
      back: $('.wc-back', stage),
      top: $('.word-card[data-depth="0"]', stage),
    };
  }

  function renderCard() {
    const w = WORDS[deckIdx];
    const { front, back } = cardParts();
    $('[data-word]', front).textContent = w.word;
    $('[data-phon]', front).textContent = w.phon;
    $('[data-pos]', front).textContent = w.pos;
    $('[data-pos]', back).textContent = w.pos;
    $('[data-def]', back).textContent = w.def;
    $('[data-ex]', back).textContent = w.ex;
  }

  function setRing(value) {
    const pct = Math.max(0, Math.min(1, value / GOAL));
    const target = RING_C * (1 - pct);
    if (reduced) { ringFill.style.strokeDashoffset = target; return; }
    const start = parseFloat(ringFill.style.strokeDashoffset || RING_C);
    const t0 = performance.now(), dur = 650;
    function step(t) {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      ringFill.style.strokeDashoffset = start + (target - start) * eased;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function refreshHud() {
    goalDoneEl.textContent = goalDone;
    setRing(goalDone);
    streakEl.textContent = streak;
    const done = goalDone >= GOAL;
    hudBadge.textContent = done ? 'Goal smashed!' : 'On track';
    hudBadge.classList.toggle('done', done);
  }

  function flip() {
    const { top } = cardParts();
    flipped = !flipped;
    top.classList.toggle('flipped', flipped);
  }

  function speak(word) {
    try {
      if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
        toast('Audio isn’t available here — but you nailed the spelling.');
        return;
      }
      const synth = window.speechSynthesis;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(word);
      u.lang = 'en-US';
      u.rate = 0.9;
      const btn = $('[data-speak]', stage);
      btn.classList.add('speaking');
      const done = () => btn.classList.remove('speaking');
      u.onend = done;
      u.onerror = done;
      synth.speak(u);
      // safety: clear the pulse even if the engine never fires events
      setTimeout(done, 2600);
    } catch (err) {
      /* silently degrade — pronunciation is a bonus, not a requirement */
    }
  }

  function advance(grade) {
    if (busy) return;
    busy = true;
    const { top } = cardParts();
    top.classList.remove('flipped');
    flipped = false;
    const flyCls = 'fly-' + grade;
    if (reduced) {
      top.style.opacity = '0';
    } else {
      top.classList.add(flyCls);
    }
    goalDone = Math.min(GOAL, goalDone + 1);
    if (goalDone === GOAL) {
      streak += 1;
      toast('Daily goal complete — streak up to ' + streak + ' 🔥');
    } else {
      const msgs = {
        again: 'Back in your queue in a minute.',
        good: 'Nice — see it again in 2 days.',
        easy: 'Locked in. That one’s yours for 6 days.',
      };
      toast(msgs[grade]);
    }
    refreshHud();
    const delay = reduced ? 60 : 460;
    setTimeout(() => {
      top.classList.remove(flyCls);
      top.style.opacity = '';
      deckIdx = (deckIdx + 1) % WORDS.length;
      renderCard();
      // reset any tilt from dragging
      top.style.transform = '';
      busy = false;
    }, delay);
  }

  // speak button
  stage.addEventListener('click', e => {
    if (e.target.closest('[data-speak]')) speak(WORDS[deckIdx].word);
  });
  $$('.grade').forEach(b => b.addEventListener('click', () => advance(b.dataset.grade)));

  // pointer tilt / drag + tap-to-flip (resolved on pointerup so capture can't eat clicks)
  let dragStart = null;
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('[data-speak]')) return;
    dragStart = { x: e.clientX, y: e.clientY, moved: false, target: e.target };
  });
  stage.addEventListener('pointermove', e => {
    if (!dragStart) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (Math.abs(dx) + Math.abs(dy) > 7) dragStart.moved = true;
    if (reduced || busy) return;
    const top = $('.word-card[data-depth="0"]', stage);
    if (top) {
      const rx = Math.max(-12, Math.min(12, -dy * 0.06));
      const ry = Math.max(-16, Math.min(16, dx * 0.08));
      top.style.transform = `translateZ(0) rotateX(${rx}deg) rotateY(${ry}deg) translateX(${dx * 0.12}px)`;
    }
  });
  function endDrag(e) {
    if (!dragStart) return;
    const { moved, target } = dragStart;
    dragStart = null;
    if (!reduced) {
      const top = $('.word-card[data-depth="0"]', stage);
      if (top) {
        top.style.transition = 'transform .4s cubic-bezier(.34,1.4,.64,1)';
        top.style.transform = '';
        setTimeout(() => { if (top) top.style.transition = ''; }, 420);
      }
    }
    if (!moved && !busy && target && target.closest('.word-card') && stage.contains(target)) {
      if (e && e.pointerType === 'mouse' && e.button !== 0) return;
      flip();
    }
  }
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', () => { dragStart = null; });

  renderCard();
  refreshHud();

  /* ---------- heatmap ---------- */
  const heatmap = $('#heatmap');
  const heatMonths = $('#heatMonths');
  const WEEKS = 20, DAYS = 7;
  const today = new Date();
  // align so the grid ends on today's weekday
  const totalDays = WEEKS * DAYS;
  const cells = [];
  let activeDays = 0;
  // deterministic pseudo-random so it looks organic but stable
  let seed = 20261204;
  const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const start = new Date(today);
  start.setDate(today.getDate() - (totalDays - 1 - today.getDay()));
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthSeen = new Set();
  for (let w = 0; w < WEEKS; w++) {
    let firstOfWeek = null;
    for (let d = 0; d < DAYS; d++) {
      const idx = w * DAYS + d;
      const date = new Date(start);
      date.setDate(start.getDate() + idx);
      if (d === 0) firstOfWeek = date;
      const isFuture = date > today;
      let level = 0;
      if (!isFuture) {
        const r = rand();
        const weekend = date.getDay() === 0 || date.getDay() === 6;
        // recent weeks more active; weekends lighter
        const recency = 0.35 + (w / WEEKS) * 0.5;
        const bias = weekend ? recency * 0.55 : recency;
        if (r < bias * 0.42) level = 1;
        else if (r < bias * 0.7) level = 2;
        else if (r < bias * 0.9) level = 3;
        else if (r < bias) level = 4;
      }
      const words = level === 0 ? 0 : level * 8 + Math.floor(rand() * 7);
      if (level > 0) activeDays++;
      const tip = level === 0
        ? `${monthNames[date.getMonth()]} ${date.getDate()} — no reviews`
        : `${monthNames[date.getMonth()]} ${date.getDate()} — ${words} words`;
      const cell = document.createElement('span');
      cell.className = 'heat-cell' + (level ? ' lv' + level : '');
      cell.dataset.tip = tip;
      if (isFuture) cell.style.visibility = 'hidden';
      heatmap.appendChild(cell);
      cells.push(cell);
    }
    const key = monthNames[firstOfWeek.getMonth()];
    if (!monthSeen.has(key)) {
      monthSeen.add(key);
      const m = document.createElement('span');
      m.textContent = key;
      heatMonths.appendChild(m);
    } else {
      const m = document.createElement('span');
      m.textContent = '';
      heatMonths.appendChild(m);
    }
  }
  $('#heatTotal').textContent = activeDays;
  // days active in the most recent (partial) week column
  const lastWeekStart = (WEEKS - 1) * DAYS;
  let weekCount = 0;
  for (let d = 0; d < DAYS; d++) {
    const c = cells[lastWeekStart + d];
    if (c && /lv[1-4]/.test(c.className) && c.style.visibility !== 'hidden') weekCount++;
  }
  $('#heatWeek').textContent = weekCount;
  // longest run of consecutive active days
  let best = 0, run = 0;
  cells.forEach(c => {
    if (/lv[1-4]/.test(c.className) && c.style.visibility !== 'hidden') { run++; best = Math.max(best, run); }
    else if (c.style.visibility !== 'hidden') run = 0;
  });
  $('#heatBest').textContent = best;

  /* ---------- smart review queue ---------- */
  const queueEl = $('#queue');
  const queueWords = [
    { w: 'ubiquitous', decay: 0.92 },
    { w: 'ephemeral', decay: 0.74 },
    { w: 'resilient', decay: 0.61 },
    { w: 'meticulous', decay: 0.48 },
    { w: 'candid', decay: 0.33 },
    { w: 'luminous', decay: 0.19 },
  ];
  function renderQueue() {
    queueEl.innerHTML = '';
    queueWords.forEach((item, i) => {
      const li = document.createElement('li');
      li.className = 'qitem' + (item.decay > 0.8 ? ' urgent' : '');
      const days = item.decay > 0.8 ? 'due now' : item.decay > 0.5 ? 'in ' + Math.round((1 - item.decay) * 6) + 'd' : 'in ' + Math.round((1 - item.decay) * 20) + 'd';
      li.innerHTML = `<span class="qrank">${i + 1}</span><span class="qword">${item.w}</span>
        <span class="qbar"><i style="width:${Math.round(item.decay * 100)}%"></i></span>
        <span class="qmeta">${days}</span>`;
      queueEl.appendChild(li);
    });
  }
  renderQueue();
  let qTimer;
  function shuffleQueue() {
    // simulate the forgetting curve re-sorting: nudge decays, re-sort
    queueWords.forEach(q => {
      q.decay = Math.max(0.08, Math.min(0.98, q.decay + (Math.random() - 0.55) * 0.22));
    });
    queueWords.sort((a, b) => b.decay - a.decay);
    renderQueue();
    if (queueEl.firstElementChild) {
      queueEl.firstElementChild.animate?.(
        [{ transform: 'translateX(-8px)', opacity: .4 }, { transform: 'none', opacity: 1 }],
        { duration: reduced ? 1 : 420, easing: 'ease-out' }
      );
    }
    const foot = $('#queueFoot');
    const top = queueWords[0];
    foot.textContent = `Next up: “${top.w}” — reviewed ${top.decay > 0.8 ? 'just now' : 'recently'}.`;
  }
  if (!reduced) qTimer = setInterval(shuffleQueue, 3200);
  else $('#queueFoot').textContent = 'Sorted by how close each word is to slipping away.';

  /* ---------- offline toggle ---------- */
  const offlineToggle = $('#offlineToggle');
  const offlineLabel = $('#offlineLabel');
  const offlineNote = $('#offlineNote');
  offlineToggle.addEventListener('click', () => {
    const on = offlineToggle.getAttribute('aria-pressed') !== 'true';
    offlineToggle.setAttribute('aria-pressed', String(on));
    offlineLabel.textContent = on ? 'Airplane mode on' : 'Airplane mode off';
    offlineNote.textContent = on
      ? 'You’re offline-ready. 1,240 words cached — keep swiping anywhere.'
      : 'All 1,240 words in your deck are cached on this device.';
    toast(on ? 'Offline mode on — your deck travels with you.' : 'Back online. Syncing your progress…');
  });

  /* ---------- reviews marquee ---------- */
  const reviews = [
    { t: 'I downloaded it to kill time on the subway and now I’m annoyed when my stop comes.', n: 'Maya Okafor', r: 'Product designer', c: 'linear-gradient(135deg,#6c4cf1,#a78bfa)' },
    { t: 'The swipe is stupidly satisfying. I’ve kept a 94-day streak without once feeling like homework.', n: 'Daniel Reyes', r: 'Medical student', c: 'linear-gradient(135deg,#ff8fb1,#ffb3c8)' },
    { t: 'I’m 41 and always thought my vocab was fixed. Wordflow proved that wrong in about six weeks.', n: 'Priya Nair', r: 'Operations lead', c: 'linear-gradient(135deg,#c8f169,#8fce2a)' },
    { t: 'Finally an app that respects my attention span. Review sessions are four minutes and I actually finish them.', n: 'Tomás Ferreira', r: 'Copywriter', c: 'linear-gradient(135deg,#5335d6,#6c4cf1)' },
    { t: 'My TOEFL writing score jumped a full band. The example sentences are the secret weapon.', n: 'Hana Kim', r: 'Exchange student', c: 'linear-gradient(135deg,#ff8fb1,#6c4cf1)' },
    { t: 'The streak flame is genuinely menacing in the best way. I will not break it. I refuse.', n: 'Liam Doyle', r: 'Barista & poet', c: 'linear-gradient(135deg,#a8d93e,#c8f169)' },
  ];
  const track = $('#reviewTrack');
  function reviewCard(rv) {
    const d = document.createElement('article');
    d.className = 'review-card';
    d.innerHTML = `<div class="review-stars" aria-label="5 out of 5 stars">★★★★★</div>
      <p class="review-text">“${rv.t}”</p>
      <div class="review-person">
        <span class="review-av" style="background:${rv.c}">${rv.n[0]}</span>
        <span><span class="review-name">${rv.n}</span><br><span class="review-role">${rv.r}</span></span>
      </div>`;
    return d;
  }
  // duplicate for seamless loop
  [...reviews, ...reviews].forEach(rv => track.appendChild(reviewCard(rv)));

  /* ---------- pricing ---------- */
  const plans = [
    {
      name: 'Free', desc: 'Everything you need to build the habit.', monthly: 0, annual: 0,
      cta: 'Start free', cls: 'btn-plan-free',
      feats: ['1,000-word starter deck', 'Daily goal + streak', 'Spaced repetition', 'Basic listening mode'],
    },
    {
      name: 'Pro', desc: 'For the daily swiper who wants it all.', monthly: 9, annual: 5.4,
      cta: 'Go Pro', cls: 'btn-primary pro-btn', pro: true,
      feats: ['Unlimited decks & words', 'Offline mode everywhere', 'Full listening mode', 'Advanced review stats', 'Exam packs (TOEFL, GRE, IELTS)'],
    },
    {
      name: 'Lifetime', desc: 'Pay once. Learn words forever.', monthly: 199, annual: 149,
      cta: 'Buy lifetime', cls: 'btn-plan-dark',
      feats: ['Everything in Pro, forever', 'All future word packs', 'Early access to new features', 'No subscription, ever'],
    },
  ];
  let annual = false;
  const plansWrap = $('#plans');
  function priceHtml(p) {
    if (p.monthly === 0) return '$0<small>/ forever</small>';
    if (p.name === 'Lifetime') {
      return `$${annual ? p.annual : p.monthly}<small>${annual ? ' once (save 25%)' : ' once'}</small>`;
    }
    const val = annual ? p.annual : p.monthly;
    return `$${val % 1 ? val.toFixed(2) : val}<small>/ mo</small>`;
  }
  function noteFor(p) {
    if (p.monthly === 0) return 'No card required';
    if (p.name === 'Lifetime') return annual ? 'Billed once · lifetime access' : 'One payment · lifetime access';
    return annual ? `Billed annually — $${(p.annual * 12).toFixed(2)}/yr` : 'Switch to annual to save 40%';
  }
  function renderPlans() {
    plansWrap.innerHTML = '';
    plans.forEach(p => {
      const card = document.createElement('div');
      card.className = 'plan' + (p.pro ? ' pro' : '');
      card.innerHTML = `
        ${p.pro ? '<span class="plan-badge">Most popular</span>' : ''}
        <h3 class="plan-name">${p.name}</h3>
        <p class="plan-desc">${p.desc}</p>
        <div class="price" data-price>${priceHtml(p)}</div>
        <p class="price-note">${noteFor(p)}</p>
        <ul class="pfeats">${p.feats.map(f => `<li>${f}</li>`).join('')}</ul>
        <button class="btn ${p.cls}" type="button">${p.cta}</button>`;
      card.querySelector('button').addEventListener('click', () => {
        if (p.name === 'Lifetime') toast('Lifetime access — one payment, endless words.');
        else focusCta(p.name === 'Free' ? 'Let’s build that habit. Drop your email to start.' : 'Nice choice. Add your email to unlock Pro.');
      });
      plansWrap.appendChild(card);
    });
  }
  // smooth number morph for a price element
  function morphPrice(el, from, to, suffix, once) {
    if (reduced || from === to) { el.innerHTML = `${to}${suffix}`; return; }
    const t0 = performance.now(), dur = 380;
    function step(t) {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const v = from + (to - from) * eased;
      const shown = once ? Math.round(v) : (v % 1 ? v.toFixed(2) : Math.round(v));
      el.innerHTML = `$${shown}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function setCycle(isAnnual) {
    annual = isAnnual;
    $('#billMonthly').classList.toggle('active', !annual);
    $('#billAnnual').classList.toggle('active', annual);
    $('#billSwitch').setAttribute('aria-checked', String(annual));
    // morph each plan's price in place
    const cards = $$('.plan', plansWrap);
    plans.forEach((p, i) => {
      const card = cards[i];
      if (!card) return;
      const priceEl = $('[data-price]', card);
      const noteEl = $('.price-note', card);
      if (!priceEl) return;
      if (p.monthly === 0) { priceEl.innerHTML = priceHtml(p); return; }
      const from = parseFloat(priceEl.textContent.replace(/[^0-9.]/g, '')) || 0;
      const to = annual ? p.annual : p.monthly;
      const suffix = p.name === 'Lifetime'
        ? `<small>${annual ? ' once (save 25%)' : ' once'}</small>`
        : '<small>/ mo</small>';
      morphPrice(priceEl, from, to, suffix, p.name === 'Lifetime');
      noteEl.textContent = noteFor(p);
    });
    $('#plansNote').textContent = annual
      ? 'Annual billing · Pro works out to $5.40/mo — 40% off. Cancel anytime.'
      : 'Prices in USD. Cancel anytime — your progress stays yours.';
  }
  renderPlans();
  $('#billSwitch').addEventListener('click', () => setCycle(!annual));
  $('#billMonthly').addEventListener('click', () => setCycle(false));
  $('#billAnnual').addEventListener('click', () => setCycle(true));

  /* ---------- CTA form ---------- */
  const ctaForm = $('#ctaForm');
  const ctaEmail = $('#ctaEmail');
  const ctaMsg = $('#ctaMsg');
  const ctaBtn = $('#ctaBtn');
  const ctaSuccess = $('#ctaSuccess');
  let ctaTimer;
  function focusCta(msg) {
    closeMenu();
    ctaEmail.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => {
      ctaEmail.focus({ preventScroll: true });
      if (msg) { ctaMsg.textContent = msg; ctaMsg.className = 'cta-msg'; }
    }, reduced ? 0 : 560);
  }
  ctaForm.addEventListener('submit', e => {
    e.preventDefault();
    const v = ctaEmail.value.trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    clearTimeout(ctaTimer);
    if (!ok) {
      ctaEmail.classList.add('err');
      ctaMsg.textContent = v ? 'Hmm, that email looks a little off — mind checking it?' : 'Add your email so we can save your streak.';
      ctaMsg.className = 'cta-msg bad';
      ctaSuccess.hidden = true;
      ctaEmail.focus();
      return;
    }
    ctaEmail.classList.remove('err');
    ctaMsg.textContent = '';
    ctaMsg.className = 'cta-msg';
    ctaBtn.textContent = 'You’re on the list ✓';
    ctaBtn.classList.add('sent');
    ctaBtn.disabled = true;
    ctaSuccess.hidden = false;
    toast('Welcome to Wordflow — check your inbox!');
    ctaTimer = setTimeout(() => {
      ctaBtn.textContent = 'Get started free';
      ctaBtn.classList.remove('sent');
      ctaBtn.disabled = false;
      ctaEmail.value = '';
    }, 4000);
  });
  ctaEmail.addEventListener('input', () => {
    ctaEmail.classList.remove('err');
    if (ctaMsg.classList.contains('bad')) { ctaMsg.textContent = ''; ctaMsg.className = 'cta-msg'; }
  });

  /* ---------- pause queue when offscreen (perf) ---------- */
  if (qTimer) {
    const qIO = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          if (!qTimer) qTimer = setInterval(shuffleQueue, 3200);
        } else {
          clearInterval(qTimer); qTimer = null;
        }
      });
    }, { threshold: 0 });
    qIO.observe(queueEl);
  }
})();
