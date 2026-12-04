/* Stellarpath — interactions */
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

  /* ---------- hero sky canvas ---------- */
  const canvas = $('#skyCanvas');
  const hero = $('#hero');
  const skyHint = $('#skyHint');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1;

    // deterministic pseudo-random starfield
    let seed = 88188;
    const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    const bgStars = [];
    for (let i = 0; i < 130; i++) {
      bgStars.push({
        x: rand(), y: rand() * 0.82,
        r: 0.5 + rand() * 1.2,
        a: 0.25 + rand() * 0.5,
        ph: rand() * Math.PI * 2,
        sp: 0.6 + rand() * 1.4,
      });
    }

    // constellations: normalized coordinates, edges as index pairs
    const CONS = [
      {
        name: 'Orion', sub: 'the Hunter',
        stars: [[.62,.18],[.70,.14],[.655,.30],[.665,.315],[.675,.33],[.63,.46],[.70,.47]],
        edges: [[0,1],[0,2],[1,4],[2,3],[3,4],[2,5],[4,6]],
      },
      {
        name: 'Ursa Major', sub: 'the Great Bear',
        stars: [[.08,.09],[.15,.11],[.16,.19],[.09,.18],[.24,.145],[.31,.13],[.38,.165]],
        edges: [[0,1],[1,2],[2,3],[3,0],[1,4],[4,5],[5,6]],
      },
      {
        name: 'Cassiopeia', sub: 'the Vain Queen',
        stars: [[.78,.085],[.835,.155],[.885,.09],[.93,.16],[.97,.095]],
        edges: [[0,1],[1,2],[2,3],[3,4]],
      },
      {
        name: 'Cygnus', sub: 'the Swan',
        stars: [[.47,.38],[.50,.46],[.435,.44],[.565,.43],[.53,.57]],
        edges: [[0,1],[1,2],[1,3],[1,4]],
      },
    ];
    CONS.forEach(c => { c.prog = 0; });

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // pixel positions + centroids
      CONS.forEach(c => {
        c.pts = c.stars.map(([x, y]) => [x * W, y * H]);
        const cx = c.pts.reduce((s, p) => s + p[0], 0) / c.pts.length;
        const cy = c.pts.reduce((s, p) => s + p[1], 0) / c.pts.length;
        c.centroid = [cx, cy];
      });
      if (reduced) drawFrame(0, true);
    }

    function drawStar(x, y, r, alpha, color, glow) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      if (glow) { ctx.shadowColor = color; ctx.shadowBlur = glow; }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawFrame(time) {
      ctx.clearRect(0, 0, W, H);
      const t = time / 1000;

      // background stars, gently twinkling
      for (const s of bgStars) {
        const tw = reduced ? 1 : 0.68 + 0.32 * Math.sin(t * s.sp + s.ph);
        drawStar(s.x * W, s.y * H, s.r, s.a * tw, '#e8e4ff', 0);
      }

      // constellations
      for (const c of CONS) {
        const p = c.prog;
        if (p <= 0.01) continue;
        // lines: sequential draw-in across edges
        ctx.save();
        ctx.strokeStyle = 'rgba(99, 233, 198, .9)';
        ctx.lineWidth = 1.4;
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(99, 233, 198, .8)';
        ctx.shadowBlur = 7 * p;
        const total = c.edges.length;
        c.edges.forEach(([ai, bi], i) => {
          const local = Math.max(0, Math.min(1, p * total - i));
          if (local <= 0) return;
          const [ax, ay] = c.pts[ai];
          const [bx, by] = c.pts[bi];
          ctx.globalAlpha = Math.min(1, p * 1.6);
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax + (bx - ax) * local, ay + (by - ay) * local);
          ctx.stroke();
        });
        ctx.restore();
        // stars brightening
        for (const [x, y] of c.pts) {
          drawStar(x, y, 2 + 1.4 * p, 0.5 + 0.5 * p, '#ffd98a', 10 * p);
        }
        // label once mostly drawn
        if (p > 0.55) {
          const lx = Math.max(60, Math.min(W - 60, c.centroid[0]));
          const ly = Math.max(30, c.centroid[1] - 34);
          ctx.save();
          ctx.globalAlpha = Math.min(1, (p - 0.55) * 2.4);
          ctx.textAlign = 'center';
          ctx.shadowColor = 'rgba(255, 217, 138, .8)';
          ctx.shadowBlur = 12;
          ctx.fillStyle = '#ffd98a';
          ctx.font = '700 15px Inter, sans-serif';
          ctx.fillText(c.name, lx, ly);
          ctx.shadowBlur = 0;
          ctx.fillStyle = 'rgba(234, 233, 255, .75)';
          ctx.font = 'italic 11.5px Fraunces, serif';
          ctx.fillText(c.sub, lx, ly + 15);
          ctx.restore();
        }
      }
    }

    let activeIdx = -1;
    let lastInteract = 0;
    let autoIdx = 0;
    let autoTimer = null;
    let rafRunning = false;

    function setActive(idx) {
      activeIdx = idx;
      if (skyHint && idx !== -1) skyHint.classList.add('faded');
    }

    function nearestConstellation(mx, my) {
      let best = -1, bestD = Infinity;
      CONS.forEach((c, i) => {
        // distance to nearest star, not centroid — feels more responsive
        let d = Infinity;
        for (const [x, y] of c.pts) d = Math.min(d, Math.hypot(x - mx, y - my));
        if (d < bestD) { bestD = d; best = i; }
      });
      return { idx: best, dist: bestD };
    }

    function frame() {
      const now = performance.now();
      // ease progress toward targets
      CONS.forEach((c, i) => {
        const target = i === activeIdx ? 1 : 0;
        const speed = target > c.prog ? 0.055 : 0.04;
        c.prog += (target - c.prog) * speed;
        if (Math.abs(target - c.prog) < 0.004) c.prog = target;
      });
      drawFrame(now);
      if (!reduced) requestAnimationFrame(frame);
    }

    if (reduced) {
      // static final state: first constellation fully lit
      CONS[0].prog = 1;
      resize();
      drawFrame(0, true);
    } else {
      resize();
      requestAnimationFrame(frame);

      const thresh = () => Math.max(90, Math.min(W, H) * 0.16);
      hero.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left, my = e.clientY - rect.top;
        lastInteract = nowMs();
        const { idx, dist } = nearestConstellation(mx, my);
        setActive(dist < thresh() ? idx : -1);
      });
      hero.addEventListener('pointerleave', () => {
        lastInteract = nowMs();
        setActive(-1);
      });
      canvas.addEventListener('click', e => {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left, my = e.clientY - rect.top;
        lastInteract = nowMs();
        const { idx, dist } = nearestConstellation(mx, my);
        if (dist < thresh() * 1.4) {
          setActive(idx);
          const c = CONS[idx];
          toast(c.name + ', ' + c.sub + ' — night ' + (idx + 3) + ' on your path.');
        }
      });

      function nowMs() { return Date.now(); }
      // idle auto-cycle: show a constellation every few seconds until the user engages
      autoTimer = setInterval(() => {
        if (document.hidden) return;
        if (nowMs() - lastInteract < 6000) return;
        setActive(autoIdx % CONS.length);
        autoIdx++;
      }, 4200);
    }

    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
    resize();
  }

  /* ---------- zodiac path ---------- */
  const ZODIAC = [
    { glyph: '♈', name: 'Aries', latin: 'the Ram', season: 'Best in November', intro: 'A modest little zig-zag of stars — but it once marked the spring equinox itself, the zero-point of the whole ancient sky.' },
    { glyph: '♉', name: 'Taurus', latin: 'the Bull', season: 'Best in January', intro: 'Home to the Pleiades cluster and the orange eye of Aldebaran — a bull charging the hunter Orion all winter long.' },
    { glyph: '♊', name: 'Gemini', latin: 'the Twins', season: 'Best in February', intro: 'Two bright heads, Castor and Pollux, stand shoulder to shoulder — twin brothers who chose to share one immortality.' },
    { glyph: '♋', name: 'Cancer', latin: 'the Crab', season: 'Best in March', intro: 'The faintest sign of the zodiac — a shy crab that nipped Hercules’ toe and was rewarded with a place among the stars.' },
    { glyph: '♌', name: 'Leo', latin: 'the Lion', season: 'Best in April', intro: 'A backward question mark forms the mane, with bright Regulus at its heart — the lion every ancient hero had to wrestle.' },
    { glyph: '♍', name: 'Virgo', latin: 'the Maiden', season: 'Best in May', intro: 'The second-largest constellation in the sky, holding the blue-white star Spica — a single ear of wheat in her left hand.' },
    { glyph: '♎', name: 'Libra', latin: 'the Scales', season: 'Best in June', intro: 'The only zodiac sign that is an object rather than a creature — these faint stars were once the claws of the scorpion next door.' },
    { glyph: '♏', name: 'Scorpius', latin: 'the Scorpion', season: 'Best in July', intro: 'A true S-curve of stars ending in a hooked stinger — the beast that humbled Orion, with red supergiant Antares at its heart.' },
    { glyph: '♐', name: 'Sagittarius', latin: 'the Archer', season: 'Best in August', intro: 'Look for the teapot, not the centaur — the steam rising from its spout points straight at the center of the Milky Way.' },
    { glyph: '♑', name: 'Capricornus', latin: 'the Sea-Goat', season: 'Best in September', intro: 'Half goat, half fish — a wide, faint triangle that ancient sailors watched anxiously as the storm season returned.' },
    { glyph: '♒', name: 'Aquarius', latin: 'the Water-Bearer', season: 'Best in October', intro: 'A delicate cascade of dim stars pouring from a jar — find it by the little Y-shaped asterism of the Water Jar itself.' },
    { glyph: '♓', name: 'Pisces', latin: 'the Fishes', season: 'Best in November', intro: 'Two fish tied together by a ribbon of stars, fleeing a sea monster in opposite directions — the sky’s quietest chase.' },
  ];
  const track = $('#zodiacTrack');
  const zd = {
    glyph: $('#zdGlyph'), name: $('#zdName'), latin: $('#zdLatin'),
    season: $('#zdSeason'), intro: $('#zdIntro'), detail: $('#zodiacDetail'),
  };
  if (track) {
    ZODIAC.forEach((z, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'znode' + (i === 0 ? ' active' : '');
      b.setAttribute('role', 'option');
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      b.setAttribute('aria-label', z.name + ', ' + z.latin);
      b.innerHTML = `<span class="zdot" aria-hidden="true">${z.glyph}</span><span class="zname">${z.name}</span>`;
      b.addEventListener('click', () => {
        $$('.znode', track).forEach(n => {
          n.classList.remove('active');
          n.setAttribute('aria-selected', 'false');
        });
        b.classList.add('active');
        b.setAttribute('aria-selected', 'true');
        zd.glyph.textContent = z.glyph;
        zd.name.textContent = z.name;
        zd.latin.textContent = z.latin;
        zd.season.textContent = z.season;
        zd.intro.textContent = z.intro;
        zd.detail.classList.remove('swap');
        void zd.detail.offsetWidth;
        zd.detail.classList.add('swap');
      });
      track.appendChild(b);
    });
  }

  /* ---------- flashcards ---------- */
  $$('.flip-card').forEach(card => {
    function toggle() {
      const on = card.classList.toggle('flipped');
      card.setAttribute('aria-pressed', String(on));
    }
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });

  /* ---------- reviews marquee ---------- */
  const reviews = [
    { t: 'Forty years of looking up and seeing a blur. Two months of Stellarpath and I navigate by the stars on dog walks now.', n: 'Margaret Ellison', r: 'Retired teacher', c: 'linear-gradient(135deg,#ffd98a,#e87b4f)' },
    { t: 'The myth-first approach is cheating, honestly. I cannot unsee the vain queen hanging upside down. Cassiopeia is mine forever.', n: 'Dev Ramachandran', r: 'Software engineer', c: 'linear-gradient(135deg,#63e9c6,#34bd9c)' },
    { t: 'My daughter and I do one card every night before bed. She found Orion’s belt before I did and has never let it go.', n: 'Sofia Marchetti', r: 'Parent of a 7-year-old astronomer', c: 'linear-gradient(135deg,#ff9d6e,#ffd98a)' },
    { t: 'I live in a city with terrible light pollution and it still works. The missions adjust — I started with just the seven brightest patterns.', n: 'Andre Boateng', r: 'Nurse, night shifts', c: 'linear-gradient(135deg,#7a63e8,#a78bfa)' },
    { t: 'The review timing is spooky. A constellation pops back up in the app the exact week I realize I’m starting to lose it.', n: 'Yuki Tanaka', r: 'Photographer', c: 'linear-gradient(135deg,#63e9c6,#7a63e8)' },
    { t: 'Bought a telescope years ago, used it twice. Turns out I needed to learn the sky first. Now the telescope actually gets out.', n: 'Colm O’Sullivan', r: 'Amateur astronomer, finally', c: 'linear-gradient(135deg,#ffd98a,#63e9c6)' },
  ];
  const rtrack = $('#reviewTrack');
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
  [...reviews, ...reviews].forEach(rv => rtrack.appendChild(reviewCard(rv)));

  /* ---------- pricing ---------- */
  const plans = [
    {
      name: 'Stargazer', desc: 'Your first season of nights, free forever.', monthly: 0, annual: 0,
      cta: 'Start free', cls: 'btn-plan-free',
      feats: ['The 12 zodiac constellations', 'Myth-first flashcards', 'Tonight’s sky mission', 'Basic review schedule'],
    },
    {
      name: 'Pathfinder', desc: 'The full sky, scheduled to memory.', monthly: 8, annual: 4.8,
      cta: 'Go Pathfinder', cls: 'btn-primary pro-btn', pro: true,
      feats: ['All 88 constellations', 'Full spaced-repetition engine', 'Light-pollution aware missions', 'Moon-phase & planet alerts', 'Sky journal + streak stats'],
    },
    {
      name: 'Lifetime', desc: 'One payment. Every night sky, forever.', monthly: 179, annual: 139,
      cta: 'Buy lifetime', cls: 'btn-plan-dark',
      feats: ['Everything in Pathfinder, forever', 'All future constellation packs', 'Astrophotography mini-course', 'No subscription, ever'],
    },
  ];
  let annual = false;
  const plansWrap = $('#plans');
  function priceHtml(p) {
    if (p.monthly === 0) return '$0<small>/ forever</small>';
    if (p.name === 'Lifetime') {
      return `$${annual ? p.annual : p.monthly}<small>${annual ? ' once (save 22%)' : ' once'}</small>`;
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
        if (p.name === 'Lifetime') toast('Lifetime access — one payment, endless night skies.');
        else focusCta(p.name === 'Stargazer' ? 'The first seven nights are free. Drop your email to begin.' : 'Nice choice. Add your email to unlock the full sky.');
      });
      plansWrap.appendChild(card);
    });
  }
  function morphPrice(el, from, to, suffix, once) {
    if (reduced || from === to) { el.innerHTML = `$${to}${suffix}`; return; }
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
        ? `<small>${annual ? ' once (save 22%)' : ' once'}</small>`
        : '<small>/ mo</small>';
      morphPrice(priceEl, from, to, suffix, p.name === 'Lifetime');
      noteEl.textContent = noteFor(p);
    });
    $('#plansNote').textContent = annual
      ? 'Annual billing · Pathfinder works out to $4.80/mo — 40% off. Cancel anytime.'
      : 'Prices in USD. Cancel anytime — the sky isn’t going anywhere.';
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
      ctaMsg.textContent = v ? 'Hmm, that email looks a little off — mind checking it?' : 'Add your email so we can pick tonight’s constellation.';
      ctaMsg.className = 'cta-msg bad';
      ctaSuccess.hidden = true;
      ctaEmail.focus();
      return;
    }
    ctaEmail.classList.remove('err');
    ctaMsg.textContent = '';
    ctaMsg.className = 'cta-msg';
    ctaBtn.textContent = 'See you at dusk ✓';
    ctaBtn.classList.add('sent');
    ctaBtn.disabled = true;
    ctaSuccess.hidden = false;
    toast('Welcome to Stellarpath — check your inbox!');
    ctaTimer = setTimeout(() => {
      ctaBtn.textContent = 'Start night one';
      ctaBtn.classList.remove('sent');
      ctaBtn.disabled = false;
      ctaEmail.value = '';
    }, 4000);
  });
  ctaEmail.addEventListener('input', () => {
    ctaEmail.classList.remove('err');
    if (ctaMsg.classList.contains('bad')) { ctaMsg.textContent = ''; ctaMsg.className = 'cta-msg'; }
  });
})();
