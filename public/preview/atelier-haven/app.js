/* Atelier Haven — interactions */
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
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  /* ---------- nav ---------- */
  const topnav = $('#topnav');
  const mnav = $('#mnav');
  const burger = $('#navBurger');
  window.addEventListener('scroll', () => {
    topnav.classList.toggle('scrolled', window.scrollY > 24);
    $('#toTop').classList.toggle('show', window.scrollY > 620);
  }, { passive: true });
  burger.addEventListener('click', () => {
    const open = mnav.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('#mnav a').forEach(a => a.addEventListener('click', () => {
    mnav.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  }));
  $('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  /* scrollspy */
  const spyLinks = $$('.nav-links a');
  const spyTargets = spyLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          spyLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    spyTargets.forEach(t => spy.observe(t));
  }

  /* ---------- reveal ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, { threshold: 0.1 });
  $$('.reveal').forEach(el => revealIO.observe(el));

  /* ---------- count-up ---------- */
  function runCounter(el) {
    const to = parseFloat(el.dataset.to);
    const fmt = v => Math.round(v).toLocaleString('en-US');
    if (reduced) { el.textContent = fmt(to); return; }
    const dur = 1600, t0 = performance.now();
    (function step(t) {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { runCounter(e.target); countIO.unobserve(e.target); } });
  }, { threshold: 0.6 });
  $$('.count').forEach(c => countIO.observe(c));

  /* ---------- hero parallax (three depth layers) ---------- */
  const heroArt = $('#heroArt');
  if (heroArt && !reduced) {
    const layers = [
      { el: $('.px-back', heroArt), d: 5 },
      { el: $('.px-mid', heroArt), d: 13 },
      { el: $('.px-front', heroArt), d: 22 },
    ].filter(l => l.el);
    const hero = $('.hero-inner');
    hero.addEventListener('mousemove', e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      layers.forEach(l => {
        l.el.style.transform = `translate(${(-x * l.d).toFixed(1)}px, ${(-y * l.d * .6).toFixed(1)}px)`;
      });
    });
    hero.addEventListener('mouseleave', () => layers.forEach(l => { l.el.style.transform = ''; }));
  }

  /* ============================================================
     Parametric interior vignettes
     ============================================================ */
  function shell(uid, pal, inner) {
    return `<svg viewBox="0 0 400 310" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="${uid}w" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${pal.wallA}"/><stop offset="1" stop-color="${pal.wallB}"/>
        </linearGradient>
        <linearGradient id="${uid}sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${pal.skyA}"/><stop offset="1" stop-color="${pal.skyB}"/>
        </linearGradient>
        <radialGradient id="${uid}gl" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="#ffedbe" stop-opacity=".75"/><stop offset="1" stop-color="#ffedbe" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="400" height="310" fill="url(#${uid}w)"/>
      <rect x="0" y="226" width="400" height="84" fill="${pal.floor}"/>
      <path d="M0 226h400" stroke="${pal.line}" stroke-width="1.6"/>
      <ellipse cx="200" cy="268" rx="180" ry="26" fill="#ffffff" opacity=".05"/>
      ${inner}
    </svg>`;
  }

  function sceneLiving(pal, uid) {
    return `
      <!-- arched window, right -->
      <path d="M252 226V112a56 56 0 0 1 112 0v114Z" fill="${pal.trim}" opacity=".55"/>
      <path d="M258 226V114a50 50 0 0 1 100 0v112Z" fill="url(#${uid}sky)"/>
      <circle cx="322" cy="142" r="14" fill="${pal.sun}" opacity=".9"/>
      <path d="M258 186c16-8 30-4 44 0s32 6 56-2v42H258z" fill="${pal.vista}" opacity=".7"/>
      <path d="M270 196c10-5 20-3 28 0" stroke="${pal.vista}" stroke-width="4" opacity=".5" fill="none"/>
      <path d="M308 66v160M258 160h100" stroke="#fbf5e8" stroke-width="3.4"/>
      <path d="M258 226V114a50 50 0 0 1 100 0v112" fill="none" stroke="#fbf5e8" stroke-width="4.5"/>
      <path d="M244 226h128" stroke="${pal.trim}" stroke-width="3"/>
      <!-- linen curtain hint -->
      <path d="M238 66c-10 4-15 14-14 32 2 44-6 78-1 128h20c-5-50 1-84-1-128-1-18-1-26-4-32z" fill="${pal.curtain}" opacity=".9"/>
      <!-- sofa, left -->
      <ellipse cx="110" cy="252" rx="96" ry="8" fill="${pal.shadow}" opacity=".3"/>
      <rect x="34" y="164" width="152" height="40" rx="11" fill="${pal.fabric}"/>
      <path d="M34 188h152" stroke="${pal.fabricShade}" stroke-width="1.8"/>
      <rect x="40" y="186" width="68" height="28" rx="8" fill="${pal.cushion}"/>
      <rect x="112" y="186" width="68" height="28" rx="8" fill="${pal.cushion2}"/>
      <rect x="26" y="176" width="16" height="48" rx="7" fill="${pal.fabricShade}"/>
      <rect x="178" y="176" width="16" height="48" rx="7" fill="${pal.fabricShade}"/>
      <rect x="58" y="168" width="26" height="22" rx="7" fill="${pal.accent}" transform="rotate(-4 71 179)"/>
      <rect x="130" y="170" width="24" height="20" rx="7" fill="${pal.accent2}" transform="rotate(5 142 180)"/>
      <rect x="38" y="222" width="6" height="12" rx="2" fill="${pal.wood}"/>
      <rect x="176" y="222" width="6" height="12" rx="2" fill="${pal.wood}"/>
      <!-- travertine coffee table -->
      <path d="M96 240h104v7c0 4-24 6-52 6s-52-2-52-6z" fill="${pal.stone}"/>
      <ellipse cx="148" cy="240" rx="52" ry="6.5" fill="${pal.stoneTop}"/>
      <rect x="128" y="246" width="40" height="16" rx="2" fill="${pal.stone}"/>
      <ellipse cx="120" cy="236" rx="9" ry="3.4" fill="${pal.accent}"/>
      <!-- floor lamp -->
      <ellipse cx="222" cy="142" rx="42" ry="46" fill="url(#${uid}gl)"/>
      <rect x="220" y="138" width="3" height="88" fill="${pal.metal}"/>
      <ellipse cx="221.5" cy="227" rx="12" ry="3" fill="${pal.metal}"/>
      <path d="M209 138h25l-5-20h-15z" fill="${pal.shade}"/>
      <!-- plant -->
      <path d="M20 226c-1-24 3-38 12-50" stroke="${pal.leaf}" stroke-width="2" fill="none"/>
      <ellipse cx="20" cy="198" rx="10" ry="5" fill="${pal.leaf}" transform="rotate(-20 20 198)"/>
      <ellipse cx="34" cy="182" rx="10" ry="5" fill="${pal.leaf2}" transform="rotate(18 34 182)"/>
      <ellipse cx="30" cy="166" rx="9" ry="4.5" fill="${pal.leaf}" transform="rotate(-12 30 166)"/>
      <path d="M12 226h18l-2 14H14z" fill="${pal.pot}"/>
      <!-- rug -->
      <ellipse cx="140" cy="262" rx="98" ry="12" fill="${pal.rug}" opacity=".55"/>
      <ellipse cx="140" cy="262" rx="98" ry="12" fill="none" stroke="${pal.rugLine}" stroke-width="1.2" stroke-dasharray="2 5"/>`;
  }

  function sceneDining(pal, uid) {
    return `
      <!-- tall window, left -->
      <path d="M28 226V96a40 40 0 0 1 80 0v130Z" fill="url(#${uid}sky)"/>
      <path d="M68 56v170M28 150h80" stroke="#fbf5e8" stroke-width="3.4"/>
      <path d="M28 226V96a40 40 0 0 1 80 0v130" fill="none" stroke="#fbf5e8" stroke-width="4.5"/>
      <circle cx="52" cy="112" r="11" fill="${pal.sun}" opacity=".85"/>
      <path d="M28 190c14-7 26-4 38 0s26 5 42-1v37H28z" fill="${pal.vista}" opacity=".65"/>
      <!-- shelving on wall, right -->
      <rect x="286" y="64" width="96" height="5" rx="2" fill="${pal.wood}"/>
      <rect x="292" y="42" width="13" height="22" rx="5" fill="${pal.stone}"/>
      <path d="M315 64V50c0-4 3-7 7-7s7 3 7 7v14z" fill="${pal.accent}"/>
      <rect x="338" y="48" width="10" height="16" rx="4" fill="${pal.leaf2}"/>
      <rect x="286" y="104" width="96" height="5" rx="2" fill="${pal.wood}"/>
      <rect x="298" y="86" width="18" height="18" rx="3" fill="${pal.cushion}"/>
      <rect x="326" y="82" width="24" height="22" rx="3" fill="${pal.fabricShade}"/>
      <!-- pendant lamps -->
      <ellipse cx="186" cy="118" rx="34" ry="30" fill="url(#${uid}gl)"/>
      <path d="M186 0v54" stroke="${pal.metal}" stroke-width="1.6"/>
      <path d="M170 82h32l-6-26h-20z" fill="${pal.metal}"/>
      <path d="M170 82h32" stroke="${pal.accent}" stroke-width="1.6"/>
      <ellipse cx="262" cy="126" rx="30" ry="26" fill="url(#${uid}gl)"/>
      <path d="M262 0v66" stroke="${pal.metal}" stroke-width="1.6"/>
      <path d="M248 92h28l-6-24h-16z" fill="${pal.metal}"/>
      <!-- dining table -->
      <ellipse cx="216" cy="258" rx="118" ry="9" fill="${pal.shadow}" opacity=".3"/>
      <rect x="120" y="182" width="192" height="9" rx="3" fill="${pal.wood}"/>
      <rect x="132" y="191" width="8" height="52" fill="${pal.wood}"/>
      <rect x="292" y="191" width="8" height="52" fill="${pal.wood}"/>
      <path d="M120 185h192" stroke="${pal.woodLight}" stroke-width="1.6" opacity=".7"/>
      <!-- table dressing -->
      <ellipse cx="216" cy="182" rx="20" ry="4" fill="${pal.stone}"/>
      <path d="M206 180v-14c0-5 4-8 10-8s10 3 10 8v14z" fill="${pal.accent2}"/>
      <path d="M216 158c-2-14 2-22 8-28" stroke="${pal.leaf}" stroke-width="1.8" fill="none"/>
      <ellipse cx="228" cy="128" rx="7" ry="3.6" fill="${pal.leaf}" transform="rotate(22 228 128)"/>
      <ellipse cx="238" cy="178" rx="12" ry="3" fill="${pal.stoneTop}"/>
      <ellipse cx="188" cy="178" rx="12" ry="3" fill="${pal.stoneTop}"/>
      <!-- chairs, near side -->
      <rect x="146" y="168" width="28" height="30" rx="7" fill="${pal.fabric}"/>
      <rect x="262" y="168" width="28" height="30" rx="7" fill="${pal.fabric2}"/>
      <g fill="${pal.fabric}">
        <rect x="140" y="196" width="40" height="10" rx="4"/>
        <rect x="256" y="196" width="40" height="10" rx="4"/>
      </g>
      <path d="M144 206v32M174 206v32M260 206v32M290 206v32" stroke="${pal.wood}" stroke-width="4"/>
      <!-- bench at far side -->
      <rect x="172" y="168" width="88" height="8" rx="3" fill="${pal.cushion}"/>
      <rect x="179" y="176" width="6" height="16" fill="${pal.wood}"/>
      <rect x="247" y="176" width="6" height="16" fill="${pal.wood}"/>
      <!-- rug -->
      <ellipse cx="216" cy="272" rx="130" ry="13" fill="${pal.rug}" opacity=".5"/>
      <ellipse cx="216" cy="272" rx="130" ry="13" fill="none" stroke="${pal.rugLine}" stroke-width="1.2" stroke-dasharray="2 5"/>`;
  }

  function sceneBedroom(pal, uid) {
    return `
      <!-- headboard wall paneling -->
      <rect x="60" y="60" width="280" height="120" fill="${pal.panel}" opacity=".5"/>
      <path d="M60 60h280M60 120h280" stroke="${pal.line}" stroke-width="1" opacity=".6"/>
      <path d="M130 60v120M270 60v120" stroke="${pal.line}" stroke-width="1" opacity=".6"/>
      <!-- art above bed -->
      <rect x="168" y="76" width="64" height="44" fill="${pal.artFrame}"/>
      <rect x="173" y="81" width="54" height="34" fill="${pal.artBg}"/>
      <path d="M173 106c10-10 20-12 28-6s16 4 26-4v19h-54z" fill="${pal.accent}" opacity=".7"/>
      <circle cx="192" cy="92" r="6" fill="${pal.accent2}" opacity=".8"/>
      <!-- sconces -->
      <ellipse cx="128" cy="112" rx="18" ry="22" fill="url(#${uid}gl)"/>
      <ellipse cx="272" cy="112" rx="18" ry="22" fill="url(#${uid}gl)"/>
      <path d="M124 112h8l-1.5-12h-5zM268 112h8l-1.5-12h-5z" fill="${pal.metal}"/>
      <!-- bed -->
      <ellipse cx="200" cy="254" rx="140" ry="10" fill="${pal.shadow}" opacity=".3"/>
      <rect x="96" y="128" width="208" height="56" rx="8" fill="${pal.headboard}"/>
      <path d="M96 156h208" stroke="${pal.headboardShade}" stroke-width="1.6" opacity=".8"/>
      <rect x="84" y="176" width="232" height="30" rx="5" fill="${pal.wood}"/>
      <rect x="84" y="196" width="232" height="34" rx="6" fill="${pal.linen}"/>
      <path d="M84 206h232" stroke="${pal.linenShade}" stroke-width="2"/>
      <path d="M110 212c20-4 40 4 60 0s40 4 60 0 40 2 50 0" stroke="${pal.linenShade}" stroke-width="1.4" fill="none" opacity=".7"/>
      <!-- pillows -->
      <rect x="106" y="160" width="52" height="24" rx="8" fill="#fffaf0" transform="rotate(-3 132 172)"/>
      <rect x="164" y="160" width="52" height="24" rx="8" fill="${pal.cushion}" transform="rotate(2 190 172)"/>
      <rect x="222" y="160" width="52" height="24" rx="8" fill="#fffaf0" transform="rotate(-2 248 172)"/>
      <rect x="150" y="170" width="40" height="20" rx="7" fill="${pal.accent}" transform="rotate(-2 170 180)"/>
      <!-- throw -->
      <path d="M84 214h232v14c-30 8-60-4-90 2s-62-2-92 2-40-2-50-4z" fill="${pal.accent2}" opacity=".85"/>
      <!-- bedside tables + lamps -->
      <rect x="48" y="190" width="34" height="34" rx="3" fill="${pal.wood}"/>
      <path d="M57 190v-16h16v16z" fill="${pal.metal}"/>
      <path d="M52 174h26l-4-14H56z" fill="${pal.shade}"/>
      <rect x="318" y="190" width="34" height="34" rx="3" fill="${pal.wood}"/>
      <rect x="328" y="170" width="14" height="20" rx="5" fill="${pal.stone}"/>
      <!-- bed legs -->
      <rect x="92" y="228" width="7" height="14" rx="2" fill="${pal.wood}"/>
      <rect x="301" y="228" width="7" height="14" rx="2" fill="${pal.wood}"/>
      <!-- plant right corner -->
      <path d="M372 226c0-22 4-34 12-44" stroke="${pal.leaf}" stroke-width="2" fill="none"/>
      <ellipse cx="374" cy="202" rx="9" ry="4.6" fill="${pal.leaf}" transform="rotate(-18 374 202)"/>
      <ellipse cx="386" cy="186" rx="9" ry="4.6" fill="${pal.leaf2}" transform="rotate(16 386 186)"/>
      <path d="M364 226h18l-2 14h-14z" fill="${pal.pot}"/>
      <!-- rug -->
      <ellipse cx="200" cy="272" rx="150" ry="14" fill="${pal.rug}" opacity=".5"/>
      <ellipse cx="200" cy="272" rx="150" ry="14" fill="none" stroke="${pal.rugLine}" stroke-width="1.2" stroke-dasharray="2 5"/>`;
  }

  function sceneStudy(pal, uid) {
    const books = [];
    const rows = [[46, 108], [46, 148], [46, 188]];
    const hues = [pal.accent, pal.cushion, pal.leaf, pal.fabricShade, pal.accent2, pal.stone];
    rows.forEach(([x0, y], ri) => {
      let x = x0;
      for (let i = 0; i < 7; i++) {
        const w = 6 + ((i * 7 + ri * 3) % 8);
        const h = 22 + ((i * 5 + ri * 7) % 12);
        const gap = (i + ri) % 4 === 3 ? 8 : 2;
        books.push(`<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="1" fill="${hues[(i + ri) % hues.length]}"/>`);
        x += w + gap;
      }
    });
    return `
      <!-- bookcase wall, left -->
      <rect x="34" y="26" width="170" height="200" fill="${pal.shelfBack}"/>
      <rect x="34" y="26" width="170" height="200" fill="none" stroke="${pal.wood}" stroke-width="5"/>
      <path d="M34 108h170M34 148h170M34 188h170M34 68h170" stroke="${pal.wood}" stroke-width="4"/>
      ${books.join('')}
      <!-- objects on shelves -->
      <rect x="150" y="52" width="16" height="16" rx="6" fill="${pal.stone}"/>
      <path d="M172 68V56c0-4 3-6 6-6s6 2 6 6v12z" fill="${pal.accent}"/>
      <ellipse cx="160" cy="134" rx="10" ry="5" fill="${pal.stoneTop}"/>
      <!-- window right -->
      <path d="M282 200V80a44 44 0 0 1 88 0v120Z" fill="url(#${uid}sky)"/>
      <path d="M282 200V80a44 44 0 0 1 88 0v120" fill="none" stroke="#fbf5e8" stroke-width="4"/>
      <path d="M326 38v162M282 130h88" stroke="#fbf5e8" stroke-width="3"/>
      <circle cx="306" cy="104" r="10" fill="${pal.sun}" opacity=".85"/>
      <!-- desk -->
      <ellipse cx="290" cy="262" rx="102" ry="8" fill="${pal.shadow}" opacity=".3"/>
      <rect x="212" y="196" width="156" height="8" rx="3" fill="${pal.wood}"/>
      <rect x="222" y="204" width="7" height="48" fill="${pal.wood}"/>
      <rect x="352" y="204" width="7" height="48" fill="${pal.wood}"/>
      <!-- desk objects -->
      <rect x="232" y="182" width="30" height="14" rx="2" fill="${pal.accent2}"/>
      <rect x="236" y="176" width="24" height="8" rx="1.6" fill="${pal.cushion}"/>
      <path d="M330 196v-24c0-8 5-12 10-12" stroke="${pal.metal}" stroke-width="2.4" fill="none"/>
      <path d="M334 162h14l-3-12h-8z" fill="${pal.metal}"/>
      <ellipse cx="340" cy="168" rx="16" ry="14" fill="url(#${uid}gl)"/>
      <!-- chair -->
      <path d="M266 244v-26c0-6 5-10 11-10h16c6 0 11 4 11 10v26" fill="none" stroke="${pal.fabric}" stroke-width="10" stroke-linecap="round"/>
      <path d="M272 248v14M298 248v14" stroke="${pal.wood}" stroke-width="4"/>
      <!-- rug -->
      <ellipse cx="290" cy="276" rx="110" ry="12" fill="${pal.rug}" opacity=".5"/>
      <ellipse cx="290" cy="276" rx="110" ry="12" fill="none" stroke="${pal.rugLine}" stroke-width="1.2" stroke-dasharray="2 5"/>`;
  }

  function sceneBath(pal, uid) {
    return `
      <!-- stone wall slabs -->
      <path d="M100 0v226M200 0v226M300 0v226" stroke="${pal.line}" stroke-width="1.1" opacity=".7"/>
      <path d="M0 80h400M0 160h400" stroke="${pal.line}" stroke-width="1" opacity=".45"/>
      <!-- round window, right -->
      <circle cx="330" cy="96" r="42" fill="url(#${uid}sky)"/>
      <circle cx="330" cy="96" r="42" fill="none" stroke="${pal.metal}" stroke-width="4"/>
      <path d="M296 110c12-8 24-5 34-1s24 3 34-3v32a42 42 0 0 1-68 0z" fill="${pal.vista}" opacity=".6"/>
      <circle cx="318" cy="82" r="8" fill="${pal.sun}" opacity=".85"/>
      <!-- vanity, left -->
      <rect x="30" y="150" width="110" height="10" rx="3" fill="${pal.stone}"/>
      <rect x="38" y="160" width="94" height="44" fill="${pal.wood}"/>
      <path d="M38 182h94" stroke="${pal.woodLight}" stroke-width="1.4" opacity=".7"/>
      <circle cx="85" cy="171" r="4" fill="${pal.metal}"/>
      <circle cx="85" cy="193" r="4" fill="${pal.metal}"/>
      <!-- vessel sink + tap -->
      <ellipse cx="85" cy="146" rx="24" ry="7" fill="${pal.stoneTop}"/>
      <path d="M64 146c0 6 9 10 21 10s21-4 21-10" fill="${pal.stone}"/>
      <path d="M85 138v-18c0-5 4-8 9-8" stroke="${pal.metal}" stroke-width="3" fill="none"/>
      <!-- mirror -->
      <rect x="52" y="52" width="66" height="78" rx="30" fill="${pal.mirror}"/>
      <rect x="52" y="52" width="66" height="78" rx="30" fill="none" stroke="${pal.metal}" stroke-width="3"/>
      <path d="M64 118c8-16 16-24 30-30" stroke="#ffffff" stroke-width="3" opacity=".5" fill="none"/>
      <!-- freestanding tub, center-right -->
      <ellipse cx="230" cy="254" rx="96" ry="9" fill="${pal.shadow}" opacity=".3"/>
      <path d="M158 196h144v18c0 22-24 38-72 38s-72-16-72-38z" fill="${pal.tub}"/>
      <path d="M158 196h144" stroke="${pal.tubShade}" stroke-width="2"/>
      <ellipse cx="230" cy="196" rx="72" ry="9" fill="${pal.tubInner}"/>
      <ellipse cx="230" cy="196" rx="60" ry="6" fill="${pal.water}"/>
      <!-- brass floor tap -->
      <path d="M316 226v-66c0-7 5-11 12-11" stroke="${pal.accent}" stroke-width="3.6" fill="none"/>
      <path d="M322 149h14" stroke="${pal.accent}" stroke-width="4.5" stroke-linecap="round"/>
      <!-- stool with towel -->
      <rect x="150" y="228" width="34" height="8" rx="3" fill="${pal.wood}"/>
      <rect x="155" y="236" width="5" height="18" fill="${pal.wood}"/>
      <rect x="174" y="236" width="5" height="18" fill="${pal.wood}"/>
      <path d="M154 224h26v6h-26z" fill="${pal.linen}"/>
      <path d="M158 218h20v6h-20z" fill="${pal.linenShade}"/>
      <!-- plant -->
      <path d="M382 226c0-20 3-30 10-40" stroke="${pal.leaf}" stroke-width="2" fill="none"/>
      <ellipse cx="384" cy="204" rx="8" ry="4.4" fill="${pal.leaf}" transform="rotate(-18 384 204)"/>
      <ellipse cx="394" cy="190" rx="8" ry="4.4" fill="${pal.leaf2}" transform="rotate(14 394 190)"/>
      <path d="M376 226h16l-2 12h-12z" fill="${pal.pot}"/>`;
  }

  function sceneHall(pal, uid) {
    return `
      <!-- arched niche, center -->
      <path d="M150 226V104a50 50 0 0 1 100 0v122Z" fill="${pal.niche}"/>
      <path d="M150 226V104a50 50 0 0 1 100 0v122" fill="none" stroke="${pal.trim}" stroke-width="3.4"/>
      <!-- sculpture in niche -->
      <ellipse cx="200" cy="214" rx="26" ry="4" fill="${pal.shadow}" opacity=".3"/>
      <path d="M186 214v-30c0-14 6-24 14-24s14 10 14 24v30z" fill="${pal.stone}"/>
      <ellipse cx="200" cy="170" rx="13" ry="9" fill="${pal.stoneTop}"/>
      <!-- hooks rail left -->
      <rect x="34" y="96" width="86" height="7" rx="3" fill="${pal.wood}"/>
      <circle cx="52" cy="110" r="3.4" fill="${pal.accent}"/>
      <circle cx="77" cy="110" r="3.4" fill="${pal.accent}"/>
      <circle cx="102" cy="110" r="3.4" fill="${pal.accent}"/>
      <!-- hanging coat -->
      <path d="M70 113c-6 4-10 10-10 20v52c0 5 4 8 9 8h16c5 0 9-3 9-8v-52c0-10-4-16-10-20-3 4-11 4-14 0z" fill="${pal.fabricShade}"/>
      <path d="M72 128v56M82 128v56" stroke="${pal.fabric}" stroke-width="1.4" opacity=".6"/>
      <!-- console table right -->
      <ellipse cx="330" cy="246" rx="62" ry="6" fill="${pal.shadow}" opacity=".3"/>
      <rect x="288" y="164" width="88" height="7" rx="2" fill="${pal.stone}"/>
      <rect x="294" y="171" width="6" height="62" fill="${pal.wood}"/>
      <rect x="364" y="171" width="6" height="62" fill="${pal.wood}"/>
      <!-- objects on console -->
      <path d="M306 164v-20c0-6 4-9 9-9s9 3 9 9v20z" fill="${pal.accent2}"/>
      <path d="M315 135c-1-12 2-19 7-24" stroke="${pal.leaf}" stroke-width="1.6" fill="none"/>
      <ellipse cx="325" cy="110" rx="6" ry="3.2" fill="${pal.leaf}" transform="rotate(20 325 110)"/>
      <rect x="336" y="152" width="26" height="12" rx="2" fill="${pal.cushion}"/>
      <ellipse cx="349" cy="150" rx="13" ry="3" fill="${pal.stoneTop}"/>
      <!-- round mirror above console -->
      <circle cx="332" cy="94" r="34" fill="${pal.mirror}"/>
      <circle cx="332" cy="94" r="34" fill="none" stroke="${pal.accent}" stroke-width="3"/>
      <path d="M314 110c8-14 16-20 28-24" stroke="#ffffff" stroke-width="2.6" opacity=".5" fill="none"/>
      <!-- bouclé bench -->
      <ellipse cx="110" cy="252" rx="56" ry="6" fill="${pal.shadow}" opacity=".3"/>
      <rect x="64" y="212" width="92" height="18" rx="9" fill="${pal.fabric}"/>
      <path d="M64 224h92" stroke="${pal.fabricShade}" stroke-width="1.6"/>
      <rect x="72" y="230" width="6" height="18" rx="2" fill="${pal.wood}"/>
      <rect x="142" y="230" width="6" height="18" rx="2" fill="${pal.wood}"/>
      <!-- umbrella stand -->
      <path d="M40 218h20l-3 26H43z" fill="${pal.pot}"/>
      <path d="M46 218v-32M54 218v-26" stroke="${pal.wood}" stroke-width="2.4"/>
      <path d="M42 186c2-4 6-4 8 0" stroke="${pal.accent}" stroke-width="2" fill="none"/>
      <!-- runner rug -->
      <ellipse cx="210" cy="270" rx="150" ry="13" fill="${pal.rug}" opacity=".5"/>
      <ellipse cx="210" cy="270" rx="150" ry="13" fill="none" stroke="${pal.rugLine}" stroke-width="1.2" stroke-dasharray="2 5"/>
      <path d="M96 270h228" stroke="${pal.rugLine}" stroke-width="1" stroke-dasharray="1 6" opacity=".8"/>`;
  }

  const SCENES = {
    living: sceneLiving, dining: sceneDining, bedroom: sceneBedroom,
    study: sceneStudy, bath: sceneBath, hall: sceneHall,
  };

  const BASE_PAL = {
    shadow: '#8f7c58', line: 'rgba(60,55,45,.16)',
    skyA: '#f7ecdb', skyB: '#ecd9bd', sun: '#f6d9a0', curtain: '#ece2cf',
  };

  const PROJECTS = [
    {
      name: 'The Wukang Penthouse', cat: 'penthouse', catLabel: 'Penthouse',
      scene: 'living',
      meta: 'Xuhui, Shanghai · 320 m²',
      facts: [['Location', 'Xuhui, Shanghai'], ['Area', '320 m²'], ['Year', '2026'], ['Scope', 'Full home design'], ['Duration', '34 weeks']],
      lede: 'A duplex above the plane trees, composed around a single axis of morning light.',
      paras: [
        'The owners — a couple who collect ceramics and read more than they entertain — asked for a home that would feel complete with very little in it. We answered with a restrained shell of lime-washed plaster and white oak, letting the treetop light do the decorating.',
        'A monolithic travertine table anchors the living room, quarried as a single block and left unfilled, its pits and veining accepted as the record of the stone. Bespoke joinery hides every appliance; nothing in the main rooms hums, blinks or shines.',
      ],
      tags: ['travertine', 'white oak', 'brushed brass', 'bouclé'],
      pal: {
        wallA: '#f3eee4', wallB: '#e7dfcf', floor: '#c9b28c', vista: '#a9a488',
        trim: '#b49a72', fabric: '#efe6d2', fabricShade: '#ddd0b6', cushion: '#f4edde', cushion2: '#ece2cd',
        accent: '#a8862c', accent2: '#b3a488', stone: '#cbb48e', stoneTop: '#e0cfb0',
        wood: '#6e5a3d', woodLight: '#a98c66', metal: '#7d6420', shade: '#f0e3c8',
        leaf: '#7d8a6e', leaf2: '#93a086', pot: '#b98f6a', rug: '#d9cbae', rugLine: '#c3b292',
      },
    },
    {
      name: 'Lakeside Villa, Suzhou', cat: 'villa', catLabel: 'Villa',
      scene: 'dining',
      meta: 'Jinji Lake, Suzhou · 540 m²',
      facts: [['Location', 'Jinji Lake, Suzhou'], ['Area', '540 m²'], ['Year', '2025'], ['Scope', 'Full home design'], ['Duration', '52 weeks']],
      lede: 'A family villa where the dining room, not the living room, is the heart of the house.',
      paras: [
        'Three generations eat together here every evening, so the plan gives the dining room the best light and the longest view of the lake. A five-metre oak table was built on site — too large to carry in — and will outlive us all.',
        'Pendant lights in brushed brass hang low and warm over the table, kept deliberately dimmable to candlelight levels. The stone floor continues out to the terrace without a threshold, so summer dinners spill outside without ceremony.',
      ],
      tags: ['limestone', 'white oak', 'brushed brass', 'linen'],
      pal: {
        wallA: '#f0ece1', wallB: '#e3dac6', floor: '#c2a982', vista: '#98a084',
        trim: '#ad9268', fabric: '#e9e0cc', fabric2: '#e2d7c0', fabricShade: '#d4c6ab', cushion: '#f1e9d8',
        accent: '#7d6420', accent2: '#c9b48e', stone: '#c4ae87', stoneTop: '#ddcda9',
        wood: '#75603f', woodLight: '#a3895f', metal: '#7d6420', shade: '#efe2c6',
        leaf: '#75826a', leaf2: '#8d9a80', pot: '#b58a66', rug: '#d5c6a6', rugLine: '#bfae8c',
      },
    },
    {
      name: 'The Riverlight Apartment', cat: 'apartment', catLabel: 'Apartment',
      scene: 'bedroom',
      meta: 'North Bund, Shanghai · 168 m²',
      facts: [['Location', 'North Bund, Shanghai'], ['Area', '168 m²'], ['Year', '2026'], ['Scope', 'Partial renovation'], ['Duration', '22 weeks']],
      lede: 'A pied-à-terre for a writer, tuned for early nights and slow river mornings.',
      paras: [
        'The brief was one sentence long: "I want to sleep better here than anywhere else." We treated the bedroom as the centre of gravity — a deep headboard wall in walnut and plaster, blackout joinery that disappears by day, and not one object that asks for attention.',
        'Light was the renovation. We widened the east opening by forty centimetres, replaced reflective surfaces with matte lime wash, and positioned the bed so the river arrives in the room as a moving band of silver rather than a view to be framed.',
      ],
      tags: ['micro-cement', 'walnut', 'lime wash', 'linen'],
      pal: {
        wallA: '#edeae2', wallB: '#ddd6c6', floor: '#bda37e', vista: '#9aa18c',
        trim: '#a8906a', panel: '#e4dcc9', fabric: '#e6dcc8', fabricShade: '#d5c7ac', cushion: '#efe7d5',
        accent: '#a8862c', accent2: '#9c8a6a', stone: '#c2ad86', stoneTop: '#d9c8a4',
        wood: '#6b5638', woodLight: '#9d8259', metal: '#7d6420', shade: '#eee1c4',
        leaf: '#6f7d66', leaf2: '#889578', pot: '#ad8562', rug: '#d2c3a2', rugLine: '#bdaa88',
        headboard: '#8a7350', headboardShade: '#74603f', linen: '#f4edde', linenShade: '#ddd0b6',
        artFrame: '#6b5638', artBg: '#ece4d0', mirror: '#dfe4e0', tub: '#f0ead9', tubShade: '#d5c9ad', tubInner: '#e4dcc6', water: '#c9cfd0',
      },
    },
    {
      name: 'The Lane House Renovation', cat: 'renovation', catLabel: 'Renovation',
      scene: 'study',
      meta: 'Former French Concession · 210 m²',
      facts: [['Location', 'Xuhui, Shanghai'], ['Area', '210 m²'], ['Year', '2025'], ['Scope', 'Full renovation'], ['Duration', '40 weeks']],
      lede: 'A 1932 lane house stripped back to its bones, then persuaded to be quiet again.',
      paras: [
        'Ninety years of renovations had buried the house under false ceilings and laminate. We spent the first month simply removing things — and found brick worth keeping, joists worth showing, and a stair that only needed to be left alone.',
        'The study occupies the old front parlour, its shelves built from the floorboards we lifted elsewhere in the house. Every new element is oak, lime plaster or blackened steel, chosen to recede beside the original brick rather than compete with it.',
      ],
      tags: ['reclaimed brick', 'white oak', 'blackened steel', 'lime wash'],
      pal: {
        wallA: '#efe9db', wallB: '#e0d5c0', floor: '#b99f79', vista: '#9aa18c',
        trim: '#a8906a', fabric: '#d9cbb0', fabricShade: '#c9b898', cushion: '#e9dfca',
        accent: '#a8862c', accent2: '#8f7a5c', stone: '#c4ae87', stoneTop: '#d9c8a4',
        wood: '#7a6242', woodLight: '#a3895f', metal: '#4c4a42', shade: '#ece0c3',
        leaf: '#75826a', leaf2: '#8d9a80', pot: '#a8835f', rug: '#d0c1a0', rugLine: '#b8a684',
        shelfBack: '#e6dcc6', mirror: '#dfe4e0', tub: '#f0ead9', tubShade: '#d5c9ad', tubInner: '#e4dcc6', water: '#c9cfd0',
      },
    },
    {
      name: 'The West Lake Villa', cat: 'villa', catLabel: 'Villa',
      scene: 'bath',
      meta: 'Hangzhou · 460 m²',
      facts: [['Location', 'West Lake, Hangzhou'], ['Area', '460 m²'], ['Year', '2024'], ['Scope', 'Full home design'], ['Duration', '48 weeks']],
      lede: 'A bathing room carved from a single vein of grey stone, facing the water.',
      paras: [
        'The owners asked for one extraordinary room rather than ten good ones. We gave them the bath: walls of book-matched silver travertine, a tub carved in the same quarry, and a round window that frames nothing but sky and the far shore.',
        'Everything mechanical is hidden in a walnut service wall. The brass floor-standing tap was machined as a single piece and left unlacquered, already deepening in colour — the client sends us photographs of its patina every few months, which we consider the best review we have received.',
      ],
      tags: ['silver travertine', 'walnut', 'brushed brass', 'plaster'],
      pal: {
        wallA: '#e9e7e0', wallB: '#d8d4c8', floor: '#b8ab90', vista: '#8f9a90',
        trim: '#a39070', fabric: '#e2d9c6', fabricShade: '#d1c4aa', cushion: '#ece4d2',
        accent: '#a8862c', accent2: '#9c8a6a', stone: '#beb096', stoneTop: '#d6cab2',
        wood: '#6b5638', woodLight: '#9d8259', metal: '#7d6420', shade: '#ece0c3',
        leaf: '#6f7d66', leaf2: '#889578', pot: '#a8835f', rug: '#cdc0a2', rugLine: '#b5a786',
        mirror: '#e2e7e4', tub: '#f2ecdd', tubShade: '#d8cdaf', tubInner: '#e6dfcb', water: '#c4ccd0',
        linen: '#f4edde', linenShade: '#ddd0b6',
      },
    },
    {
      name: 'The Conservatory Apartment', cat: 'apartment', catLabel: 'Apartment',
      scene: 'hall',
      meta: 'Nanjing · 145 m²',
      facts: [['Location', 'Gulou, Nanjing'], ['Area', '145 m²'], ['Year', '2026'], ['Scope', 'Furniture & styling'], ['Duration', '14 weeks']],
      lede: 'No construction at all — proof that furniture, light and editing can remake a home.',
      paras: [
        'The apartment was structurally fine and atmospherically empty. Rather than renovate, we were asked to compose: a complete furniture, lighting and object scheme delivered in a single week of installation.',
        'The entrance sets the register for the whole home — a travertine console, a round brass mirror, a bench in undyed bouclé. Nothing was bought in sets; each piece was chosen slowly over four months, several from workshops we have used for a decade.',
      ],
      tags: ['white oak', 'bouclé', 'rattan', 'unlacquered brass'],
      pal: {
        wallA: '#f1ebdd', wallB: '#e2d7c2', floor: '#c0a880', vista: '#9aa18c',
        trim: '#b49a72', niche: '#e7dcc4', fabric: '#eee5d2', fabricShade: '#dcd0b6', cushion: '#e6dbc4',
        accent: '#a8862c', accent2: '#9c8a6a', stone: '#c9b48e', stoneTop: '#e0cfb0',
        wood: '#75603f', woodLight: '#a3895f', metal: '#7d6420', shade: '#ece0c3',
        leaf: '#75826a', leaf2: '#8d9a80', pot: '#b58a66', rug: '#d5c6a6', rugLine: '#bfae8c',
        mirror: '#e2e7e4', tub: '#f0ead9', tubShade: '#d5c9ad', tubInner: '#e4dcc6', water: '#c9cfd0',
      },
    },
  ];

  function roomSVG(p, idx) {
    const uid = 'rm' + idx;
    const pal = Object.assign({}, BASE_PAL, p.pal);
    return shell(uid, pal, SCENES[p.scene](pal, uid));
  }

  /* ---------- render project cards + filtering ---------- */
  const projGrid = $('#projGrid');
  let activeFilter = 'all';
  let visibleList = [];

  function renderProjects() {
    projGrid.innerHTML = '';
    visibleList = PROJECTS.map((p, i) => ({ p, i })).filter(({ p }) => activeFilter === 'all' || p.cat === activeFilter);
    if (!visibleList.length) {
      projGrid.innerHTML = '<p class="proj-empty">No residences in this category yet — the archive grows slowly, by design.</p>';
      return;
    }
    visibleList.forEach(({ p, i }, vi) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'proj-card';
      card.style.animationDelay = (reduced ? 0 : vi * 70) + 'ms';
      card.setAttribute('aria-label', `Open project: ${p.name}`);
      card.innerHTML = `
        <div class="proj-art">
          ${roomSVG(p, i)}
          <span class="proj-veil">View case study — ${p.catLabel}</span>
        </div>
        <div class="proj-body">
          <h3>${p.name}</h3>
          <p class="proj-meta">${p.meta} · ${p.catLabel}</p>
        </div>`;
      card.addEventListener('click', () => openProject(i));
      projGrid.appendChild(card);
    });
  }
  renderProjects();

  $$('.chip').forEach(chip => chip.addEventListener('click', () => {
    if (chip.dataset.filter === activeFilter) return;
    activeFilter = chip.dataset.filter;
    $$('.chip').forEach(c => {
      const on = c.dataset.filter === activeFilter;
      c.classList.toggle('on', on);
      c.setAttribute('aria-selected', String(on));
    });
    renderProjects();
  }));

  /* ---------- project drawer ---------- */
  const drawerRoot = $('#drawerRoot');
  const drawer = $('.drawer', drawerRoot);
  let drawerIndex = -1;
  let lastFocus = null;

  function fillDrawer(i) {
    drawerIndex = i;
    const p = PROJECTS[i];
    $('#drawerArt').innerHTML = roomSVG(p, 'd' + i);
    $('#drawerCat').textContent = p.catLabel;
    $('#drawerTitle').textContent = p.name;
    $('#drawerFacts').innerHTML = p.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    $('#drawerLede').textContent = p.lede;
    $('#drawerParas').innerHTML = p.paras.map(t => `<p>${t}</p>`).join('');
    $('#drawerTags').innerHTML = p.tags.map(t => `<span>${t}</span>`).join('');
    $('.drawer-scroll', drawer).scrollTop = 0;
  }

  function openProject(i) {
    fillDrawer(i);
    if (drawerRoot.hidden) {
      lastFocus = document.activeElement;
      drawerRoot.hidden = false;
      document.body.style.overflow = 'hidden';
      $('#drawerClose').focus();
    }
  }
  function stepProject(dir) {
    if (!visibleList.length) return;
    const pos = visibleList.findIndex(({ i }) => i === drawerIndex);
    const next = visibleList[(pos + dir + visibleList.length) % visibleList.length];
    fillDrawer(next.i);
  }
  function closeDrawer() {
    drawerRoot.hidden = true;
    document.body.style.overflow = '';
    drawerIndex = -1;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $('#drawerClose').addEventListener('click', closeDrawer);
  $('.drawer-overlay', drawerRoot).addEventListener('click', closeDrawer);
  $('#drawerPrev').addEventListener('click', () => stepProject(-1));
  $('#drawerNext').addEventListener('click', () => stepProject(1));
  $('#drawerCta').addEventListener('click', () => {
    const name = PROJECTS[drawerIndex] ? PROJECTS[drawerIndex].name : '';
    closeDrawer();
    setTimeout(() => toast(`${name} noted — tell us about your own home below.`), 350);
  });
  document.addEventListener('keydown', e => {
    if (drawerRoot.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closeDrawer(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepProject(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stepProject(1); }
  });

  /* ---------- process timeline growth ---------- */
  const timeline = $('#timeline');
  if (timeline) {
    const tlIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { timeline.classList.add('grown'); tlIO.unobserve(timeline); }
      });
    }, { threshold: 0.15 });
    tlIO.observe(timeline);
    if (reduced) timeline.classList.add('grown');
  }

  /* ---------- journal demo cards ---------- */
  $$('.j-card').forEach(card => card.addEventListener('click', e => {
    e.preventDefault();
    toast(card.dataset.toast || 'Journal entries are illustrative in this demo.');
  }));

  /* ============================================================
     Enquiry form — validation, draft persistence, confirmation
     ============================================================ */
  const form = $('#enquireForm');
  const DRAFT_KEY = 'ah-enquiry-draft';
  const fields = {
    name: $('#fName'), email: $('#fEmail'), type: $('#fType'),
    area: $('#fArea'), desc: $('#fDesc'),
  };
  let budgetChoice = '';

  /* budget pills */
  const budgetRow = $('#budgetRow');
  $$('.pill', budgetRow).forEach(pill => pill.addEventListener('click', () => {
    budgetChoice = pill.dataset.budget;
    $$('.pill', budgetRow).forEach(p2 => p2.classList.toggle('on', p2 === pill));
    budgetRow.classList.remove('err');
    $('#eBudget').textContent = '';
    saveDraft();
  }));

  /* draft persistence */
  const draftNote = $('#draftNote');
  let draftTimer;
  function saveDraft() {
    clearTimeout(draftTimer);
    draftTimer = setTimeout(() => {
      try {
        const data = {
          name: fields.name.value, email: fields.email.value, type: fields.type.value,
          area: fields.area.value, desc: fields.desc.value, budget: budgetChoice,
        };
        const empty = !data.name && !data.email && !data.type && !data.area && !data.desc && !data.budget;
        if (empty) { localStorage.removeItem(DRAFT_KEY); draftNote.hidden = true; return; }
        localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
        draftNote.hidden = false;
      } catch (err) { /* private mode — draft silently unavailable */ }
    }, 350);
  }
  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      fields.name.value = data.name || '';
      fields.email.value = data.email || '';
      fields.type.value = data.type || '';
      fields.area.value = data.area || '';
      fields.desc.value = data.desc || '';
      if (data.budget) {
        budgetChoice = data.budget;
        $$('.pill', budgetRow).forEach(p2 => p2.classList.toggle('on', p2.dataset.budget === data.budget));
      }
      if (data.name || data.email || data.desc || data.type || data.area || data.budget) draftNote.hidden = false;
    } catch (err) { /* ignore corrupt draft */ }
  }
  loadDraft();
  Object.values(fields).forEach(inp => inp.addEventListener('input', () => {
    inp.classList.remove('err');
    const errEl = inp.closest('.ef-field') ? inp.closest('.ef-field').querySelector('.ef-err') : null;
    if (errEl) errEl.textContent = '';
    saveDraft();
  }));
  fields.type.addEventListener('change', saveDraft);
  fields.area.addEventListener('change', saveDraft);

  /* validation */
  function setErr(input, errId, msg) {
    const errEl = $(errId);
    errEl.textContent = msg || '';
    input.classList.toggle('err', !!msg);
    return !msg;
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    ok = setErr(fields.name, '#eName', fields.name.value.trim().length >= 2 ? '' : 'Please tell us your name.') && ok;
    ok = setErr(fields.email, '#eEmail', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fields.email.value.trim()) ? '' : 'That email does not look quite right.') && ok;
    ok = setErr(fields.type, '#eType', fields.type.value ? '' : 'Please choose a project type — even a rough guess.') && ok;
    ok = setErr(fields.area, '#eArea', fields.area.value ? '' : 'An approximate range is enough.') && ok;
    if (!budgetChoice) {
      $('#eBudget').textContent = 'A rough budget helps us advise honestly.';
      budgetRow.classList.add('err');
      ok = false;
    }
    ok = setErr(fields.desc, '#eDesc', fields.desc.value.trim().length >= 20 ? '' : 'A few sentences help us understand the project — twenty characters at least.') && ok;
    if (!ok) { toast('A few details need attention before we can receive this.'); return; }

    /* success */
    const ref = 'AH-2027-' + String(Math.floor(100 + Math.random() * 900));
    $('#refCode').textContent = ref;
    form.hidden = true;
    $('#efSuccess').hidden = false;
    try { localStorage.removeItem(DRAFT_KEY); } catch (err) { /* ignore */ }
    draftNote.hidden = true;
    toast('Enquiry received — we reply within 48 hours.');
  });
  $('#efAgain').addEventListener('click', () => {
    $('#efSuccess').hidden = true;
    form.hidden = false;
    Object.values(fields).forEach(inp => { inp.value = ''; inp.classList.remove('err'); });
    budgetChoice = '';
    $$('.pill', budgetRow).forEach(p2 => p2.classList.remove('on'));
    $$('.ef-err', form).forEach(el => { el.textContent = ''; });
    fields.name.focus();
  });
})();
