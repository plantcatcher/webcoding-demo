/* Teamflow — interactions */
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
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  /* ---------- nav ---------- */
  const topnav = $('#topnav');
  const burger = $('#navBurger');
  const mnav = $('#mnav');
  window.addEventListener('scroll', () => {
    topnav.classList.toggle('scrolled', window.scrollY > 8);
    $('#toTop').classList.toggle('show', window.scrollY > 620);
  }, { passive: true });
  burger.addEventListener('click', () => mnav.classList.toggle('open'));
  $$('#mnav a').forEach(a => a.addEventListener('click', () => mnav.classList.remove('open')));
  $('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  // scrollspy
  const spyLinks = $$('.nav-links a');
  const spyTargets = spyLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        spyLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  spyTargets.forEach(t => spy.observe(t));

  // CTA scroll-to-form buttons
  ['navTrial', 'mnavTrial', 'heroTrial'].forEach(id => {
    const b = $('#' + id);
    if (!b) return;
    b.addEventListener('click', () => {
      mnav.classList.remove('open');
      $('#ctaEmail').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      setTimeout(() => $('#ctaEmail').focus({ preventScroll: true }), reduced ? 0 : 600);
    });
  });

  /* ---------- reveal on scroll ---------- */
  const revealIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => revealIO.observe(el));

  /* ---------- KANBAN drag & drop ---------- */
  const seedCards = [
    { col: 'todo', tag: 'design', label: 'Homepage hero illustration', who: 'M', av: '#e8834f', due: 'Thu' },
    { col: 'todo', tag: 'copy', label: 'Write pricing page copy', who: 'J', av: '#0f5c52', due: 'Fri' },
    { col: 'todo', tag: 'dev', label: 'Set up staging redirects', who: 'T', av: '#7a5fa8', due: 'Mon' },
    { col: 'doing', tag: 'dev', label: 'Wire up the new checkout', who: 'T', av: '#7a5fa8', due: 'Wed' },
    { col: 'doing', tag: 'design', label: 'Icon set — 24 glyphs', who: 'M', av: '#e8834f', due: 'Wed' },
    { col: 'done', tag: 'copy', label: 'Launch announcement post', who: 'J', av: '#0f5c52', due: 'Done' },
  ];
  const tagNames = { design: 'Design', dev: 'Dev', copy: 'Copy' };
  const kanban = $('#kanban');

  function cardEl(c) {
    const el = document.createElement('div');
    el.className = 'kcard';
    el.innerHTML = `<span class="ktag ${c.tag}">${tagNames[c.tag]}</span>${c.label}
      <div class="kmeta"><span class="kav" style="background:${c.av}">${c.who}</span><span class="kdue">${c.due}</span></div>`;
    return el;
  }
  seedCards.forEach(c => $(`[data-list="${c.col}"]`).appendChild(cardEl(c)));

  function updateCounts() {
    $$('.kcol', kanban).forEach(col => {
      const n = $('.klist', col).children.length;
      $('.kcount', col).textContent = n;
    });
  }
  updateCounts();

  function celebrate(colEl) {
    if (reduced) return;
    const rect = colEl.getBoundingClientRect();
    const bits = ['🎉', '✨', '🎊', '⭐', '💛'];
    for (let i = 0; i < 7; i++) {
      const s = document.createElement('span');
      s.className = 'burst';
      s.textContent = bits[i % bits.length];
      s.style.left = (rect.left + rect.width / 2) + 'px';
      s.style.top = (rect.top + 40) + 'px';
      s.style.position = 'fixed';
      s.style.setProperty('--bx', (Math.random() * 140 - 70) + 'px');
      s.style.setProperty('--by', (-40 - Math.random() * 90) + 'px');
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 850);
    }
  }

  let drag = null; // {el, ghost, dx, dy}
  kanban.addEventListener('pointerdown', e => {
    const card = e.target.closest('.kcard');
    if (!card) return;
    e.preventDefault();
    const r = card.getBoundingClientRect();
    const ghost = card.cloneNode(true);
    ghost.className = card.className.replace('dragging', '') + ' kghost';
    ghost.style.width = r.width + 'px';
    ghost.style.left = r.left + 'px';
    ghost.style.top = r.top + 'px';
    document.body.appendChild(ghost);
    card.classList.add('dragging');
    drag = { card, ghost, dx: e.clientX - r.left, dy: e.clientY - r.top };
    window.addEventListener('pointermove', onDragMove);
    window.addEventListener('pointerup', onDragEnd, { once: true });
  });

  function colAt(x, y) {
    for (const col of $$('.kcol', kanban)) {
      const r = col.getBoundingClientRect();
      if (x >= r.left - 8 && x <= r.right + 8 && y >= r.top - 10 && y <= r.bottom + 10) return col;
    }
    return null;
  }

  function onDragMove(e) {
    if (!drag) return;
    drag.ghost.style.left = (e.clientX - drag.dx) + 'px';
    drag.ghost.style.top = (e.clientY - drag.dy) + 'px';
    $$('.kcol', kanban).forEach(c => c.classList.toggle('drop-target', c === colAt(e.clientX, e.clientY)));
  }

  function onDragEnd(e) {
    window.removeEventListener('pointermove', onDragMove);
    if (!drag) return;
    const col = colAt(e.clientX, e.clientY);
    drag.ghost.remove();
    drag.card.classList.remove('dragging');
    $$('.kcol', kanban).forEach(c => c.classList.remove('drop-target'));
    if (col) {
      const list = $('.klist', col);
      // insert before nearest card below pointer
      const siblings = $$('.kcard', list);
      let before = null;
      for (const sib of siblings) {
        const r = sib.getBoundingClientRect();
        if (e.clientY < r.top + r.height / 2) { before = sib; break; }
      }
      list.insertBefore(drag.card, before);
      if (col.dataset.col === 'done' && !drag.wasDone) celebrate(col);
      if (col.dataset.col === 'done') {
        const msgs = ['Shipped it. Nice.', 'One more for the Done pile!', 'That card is officially history.', 'Done and dusted ✨'];
        toast(msgs[Math.floor(Math.random() * msgs.length)]);
      }
      updateCounts();
    }
    drag = null;
  }

  /* ---------- checklist widget ---------- */
  const tasks = [
    { t: 'Finalize sprint goals', done: true },
    { t: 'Review Marta’s designs', done: true },
    { t: 'Pair on the checkout bug', done: false },
    { t: 'Update the onboarding doc', done: false },
    { t: 'Plan Friday demo — keep it fun', done: false },
  ];
  const taskList = $('#taskList');
  const checkSVG = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"><path d="M5 13l4.5 4.5L19 8"/></svg>';
  tasks.forEach((tk, i) => {
    const li = document.createElement('li');
    li.className = 'w-task' + (tk.done ? ' done' : '');
    li.innerHTML = `<span class="box">${checkSVG}</span><span class="t">${tk.t}</span>`;
    li.addEventListener('click', () => {
      li.classList.toggle('done');
      refreshChecklist();
    });
    taskList.appendChild(li);
  });
  function refreshChecklist() {
    const total = tasks.length;
    const done = $$('.w-task.done', taskList).length;
    $('#checkLabel').textContent = `${done} of ${total} done`;
    $('#checkBar').style.width = (done / total * 100) + '%';
    const foot = $('#checkFoot');
    if (done === total) {
      foot.textContent = 'Sprint cleared — treat yourself to a biscuit. 🍪';
      foot.classList.add('celebrate');
    } else {
      foot.textContent = done ? 'Look at you go.' : 'Check a few off — go on.';
      foot.classList.remove('celebrate');
    }
  }
  refreshChecklist();

  /* ---------- presence widget ---------- */
  const people = [
    { n: 'Marta', init: 'M', c: '#e8834f', doing: 'In Figma — new icon set' },
    { n: 'Theo', init: 'T', c: '#7a5fa8', doing: 'Reviewing pull requests' },
    { n: 'June', init: 'J', c: '#0f5c52', doing: 'Writing the launch post' },
    { n: 'Priya', init: 'P', c: '#c74f6d', doing: 'In a customer call' },
    { n: 'Alex', init: 'A', c: '#3a7d7c', doing: 'Focus mode until 2pm' },
    { n: 'Sam', init: 'S', c: '#e9b44c', doing: 'Grabbing coffee, brb' },
  ];
  const stack = $('#avatarStack');
  people.forEach(p => {
    const a = document.createElement('span');
    a.className = 'w-av';
    a.style.background = p.c;
    a.textContent = p.init;
    a.innerHTML += `<span class="tip">${p.n} · ${p.doing}</span>`;
    stack.appendChild(a);
  });

  const presenceLines = [
    'Marta just moved “Icon set” to Done 🎉',
    'Theo approved 2 pull requests',
    'June is drafting the launch post',
    'Priya added 3 tasks to Sprint 14',
    'Alex finished a focus session — 90 min',
    'Sam reacted with 🧡 to your comment',
  ];
  const msgEl = $('#presenceMsg');
  const nameEl = $('#typerName');
  let plIdx = 0, chIdx = 0, typeTimer;
  function typePresence() {
    if (reduced) { msgEl.textContent = presenceLines[0]; return; }
    const line = presenceLines[plIdx];
    msgEl.textContent = line.slice(0, chIdx);
    chIdx++;
    if (chIdx <= line.length) {
      typeTimer = setTimeout(typePresence, 34);
    } else {
      typeTimer = setTimeout(() => {
        plIdx = (plIdx + 1) % presenceLines.length;
        nameEl.textContent = presenceLines[plIdx].split(' ')[0];
        chIdx = 0;
        typePresence();
      }, 2600);
    }
  }
  typePresence();

  /* ---------- poll widget ---------- */
  const pollData = [
    { label: 'A cabin in the pines', votes: 14 },
    { label: 'Seaside cottage, obviously', votes: 11 },
    { label: 'Stay home and cook together', votes: 6 },
  ];
  let voted = -1;
  const pollOpts = $('#pollOpts');
  function pollTotal() { return pollData.reduce((s, o) => s + o.votes, 0); }
  function renderPoll() {
    const total = pollTotal();
    $('#pollTotal').textContent = total;
    pollOpts.innerHTML = '';
    pollData.forEach((o, i) => {
      const btn = document.createElement('button');
      btn.className = 'poll-opt' + (i === voted ? ' chosen' : '');
      btn.disabled = voted !== -1;
      const pct = Math.round(o.votes / total * 100);
      btn.innerHTML = `<span class="fill"></span><span class="row"><span>${o.label}</span><span class="pct">${voted === -1 ? '' : pct + '%'}</span></span>`;
      btn.addEventListener('click', () => {
        if (voted !== -1) return;
        voted = i;
        o.votes++;
        renderPoll();
        $('#pollFoot').textContent = 'Vote counted — the pines thank you.';
        toast('Vote counted! The team sees it instantly.');
      });
      pollOpts.appendChild(btn);
      if (voted !== -1) {
        requestAnimationFrame(() => requestAnimationFrame(() => {
          btn.querySelector('.fill').style.width = pct + '%';
        }));
      }
    });
  }
  renderPoll();

  /* ---------- count-up stats ---------- */
  const counters = $$('.count');
  function fmtNum(el, v) {
    const dec = +(el.dataset.decimals || 0);
    let out;
    if (el.dataset.fmt === 'k') out = (v / 1000).toFixed(1).replace(/\.0$/, '') + 'k+';
    else out = v.toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return out + (el.dataset.suffix || '');
  }
  function runCounter(el) {
    const to = parseFloat(el.dataset.to);
    if (reduced) { el.textContent = fmtNum(el, to); return; }
    const dur = 1500, t0 = performance.now();
    function step(t) {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmtNum(el, to * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  const countIO = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { runCounter(e.target); countIO.unobserve(e.target); } });
  }, { threshold: 0.5 });
  counters.forEach(c => countIO.observe(c));

  /* ---------- testimonial carousel ---------- */
  const testimonials = [
    { q: '“We cancelled three other tools the month we switched. Teamflow is the first project app our designers and our warehouse team both actually open every morning.”', n: 'Hannah Reyes', r: 'Head of Operations, Biscuit & Co.', c: '#e8834f', glow: 'rgba(232,131,79,.4)' },
    { q: '“The daily digest alone is worth it. My team went from 40 pings a day to one warm little summary with their coffee. Deep work is finally protected.”', n: 'Marcus Hale', r: 'Engineering Lead, Halewood Labs', c: '#0f5c52', glow: 'rgba(15,92,82,.4)' },
    { q: '“Onboarding took one afternoon. No training videos, no consultants — the interns figured it out before lunch and taught the rest of us.”', n: 'Aiko Tanabe', r: 'Studio Manager, Fernhill Studio', c: '#c74f6d', glow: 'rgba(199,79,109,.4)' },
    { q: '“I was the person who hated every PM tool ever made. Teamflow feels like it was designed by someone who has actually been in a standup.”', n: 'Devon Park', r: 'Founder, PebblePay', c: '#7a5fa8', glow: 'rgba(122,95,168,.4)' },
  ];
  const track = $('#carTrack');
  const dots = $('#carDots');
  testimonials.forEach((t, i) => {
    const slide = document.createElement('div');
    slide.className = 'car-slide';
    slide.innerHTML = `<div class="tcard">
      <div class="stars">★★★★★</div>
      <blockquote>${t.q}</blockquote>
      <div class="tperson">
        <span class="tav" style="background:${t.c};--glow:${t.glow}">${t.n[0]}</span>
        <span style="text-align:left"><span class="tn">${t.n}</span><br><span class="tr">${t.r}</span></span>
      </div>
    </div>`;
    track.appendChild(slide);
    const d = document.createElement('i');
    if (i === 0) d.classList.add('on');
    d.addEventListener('click', () => goSlide(i));
    dots.appendChild(d);
  });
  let cur = 0;
  function goSlide(i) {
    cur = (i + testimonials.length) % testimonials.length;
    track.style.transform = `translateX(-${cur * 100}%)`;
    $$('i', dots).forEach((d, j) => d.classList.toggle('on', j === cur));
  }
  $('#carPrev').addEventListener('click', () => { goSlide(cur - 1); restartAuto(); });
  $('#carNext').addEventListener('click', () => { goSlide(cur + 1); restartAuto(); });
  let autoTimer;
  function restartAuto() {
    clearInterval(autoTimer);
    if (!reduced) autoTimer = setInterval(() => goSlide(cur + 1), 6000);
  }
  restartAuto();
  // touch swipe
  let touchX = null;
  $('#carousel').addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  $('#carousel').addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 40) { goSlide(cur + (dx < 0 ? 1 : -1)); restartAuto(); }
    touchX = null;
  }, { passive: true });

  /* ---------- pricing ---------- */
  const plansData = [
    {
      name: 'Sprout', desc: 'For small teams finding their rhythm', monthly: 0, annual: 0,
      cta: 'Start free', cls: 'btn-plain',
      feats: ['Up to 5 teammates', '3 boards + unlimited cards', 'Docs with 30-day history', 'Community support'],
    },
    {
      name: 'Bloom', desc: 'For teams who ship every week', monthly: 12, annual: 9.5,
      cta: 'Try Bloom free', cls: 'btn-coral', popular: true,
      feats: ['Unlimited teammates & boards', 'Automations + WIP limits', 'Focus mode & digest', 'Unlimited version history', 'Priority human support'],
    },
    {
      name: 'Grove', desc: 'For companies with many teams', monthly: 24, annual: 19,
      cta: 'Talk to us', cls: 'btn-teal',
      feats: ['Everything in Bloom', 'SSO & advanced permissions', 'Cross-team portfolio view', 'Dedicated success manager', '99.9% uptime SLA'],
    },
  ];
  let annual = false;
  function renderPlans() {
    const wrap = $('#plans');
    wrap.innerHTML = '';
    plansData.forEach(p => {
      const price = annual ? p.annual : p.monthly;
      const card = document.createElement('div');
      card.className = 'plan' + (p.popular ? ' popular' : '');
      const priceHtml = price === 0
        ? '$0<small> / forever</small>'
        : `$${price.toFixed(price % 1 ? 2 : 0)}<small> / person / mo</small>`;
      let note = '';
      if (price > 0) {
        note = annual
          ? `Billed annually — $${(p.annual * 12).toFixed(0)} per person / year · 20% off applied`
          : 'Switch to annual billing to save 20%';
      } else note = 'No credit card required';
      card.innerHTML = `
        ${p.popular ? '<span class="plan-badge">Most loved</span>' : ''}
        <h3>${p.name}</h3>
        <p class="pdesc">${p.desc}</p>
        <div class="price">${priceHtml}</div>
        <p class="price-note">${note}</p>
        <ul class="pfeats">${p.feats.map(f => `<li>${f}</li>`).join('')}</ul>
        <button class="btn ${p.cls}">${p.cta}</button>`;
      card.querySelector('.btn').addEventListener('click', () => {
        if (p.name === 'Grove') toast('Our (fictional) sales team would love to chat!');
        else { $('#ctaEmail').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); setTimeout(() => $('#ctaEmail').focus({ preventScroll: true }), reduced ? 0 : 600); }
      });
      wrap.appendChild(card);
    });
  }
  renderPlans();
  function setCycle(isAnnual) {
    annual = isAnnual;
    $('#btMonthly').classList.toggle('active', !annual);
    $('#btAnnual').classList.toggle('active', annual);
    $('#btSwitch').classList.toggle('annual', annual);
    renderPlans();
  }
  $('#btSwitch').addEventListener('click', () => setCycle(!annual));
  $('#btMonthly').addEventListener('click', () => setCycle(false));
  $('#btAnnual').addEventListener('click', () => setCycle(true));

  /* ---------- FAQ ---------- */
  const faqs = [
    { q: 'Is the free plan really free forever?', a: 'Yes — Sprout is free for up to 5 teammates with no time limit and no credit card. We think a team should fall in love with the product before anyone reaches for a wallet.' },
    { q: 'How is Teamflow different from other project tools?', a: 'Two things: warmth and quiet. Teamflow is deliberately calm — batched notifications, protected focus time, and a design that feels more like a friendly notebook than an air-traffic control tower. Boards, docs and decisions live in one place instead of three.' },
    { q: 'Can we import from Trello, Asana or Jira?', a: 'Yes, there is a one-click importer for all three. Boards, cards, assignees and due dates come across in about two minutes for a typical workspace, and nothing is deleted on the other side.' },
    { q: 'What happens to our data if we cancel?', a: 'You keep read access for 90 days and can export everything — boards, docs and files — as standard JSON and Markdown at any time, even on the free plan. Your work is yours.' },
    { q: 'Do you offer discounts for nonprofits or education?', a: 'Happily. Registered nonprofits and schools get 50% off any paid plan, and student clubs use Bloom free. Write to us from your organization email and we will sort it out the same day.' },
    { q: 'Is there an API?', a: 'Yes — a REST API and outgoing webhooks are included on every paid plan. Automations can also call your own endpoints, so Teamflow fits into your existing toolchain rather than replacing it.' },
  ];
  const faqList = $('#faqList');
  faqs.forEach((f, i) => {
    const item = document.createElement('div');
    item.className = 'faq-item' + (i === 0 ? ' open' : '');
    item.innerHTML = `
      <button class="faq-q">${f.q}<span class="plus">+</span></button>
      <div class="faq-a"><p>${f.a}</p></div>`;
    const btn = $('.faq-q', item);
    const body = $('.faq-a', item);
    const setH = () => { if (item.classList.contains('open')) body.style.maxHeight = body.scrollHeight + 'px'; };
    btn.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      $$('.faq-item', faqList).forEach(it => {
        it.classList.remove('open');
        $('.faq-a', it).style.maxHeight = '0';
      });
      if (!wasOpen) {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
    if (i === 0) requestAnimationFrame(setH);
    faqList.appendChild(item);
  });

  /* ---------- CTA form ---------- */
  $('#ctaForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#ctaEmail');
    const msg = $('#ctaMsg');
    const v = input.value.trim();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      input.classList.remove('err');
      msg.textContent = 'Welcome aboard! Your workspace is being warmed up…';
      msg.className = 'cta-msg ok';
      toast('Workspace invite sent to ' + v);
      input.value = '';
    } else {
      input.classList.add('err');
      msg.textContent = 'Hmm, that email looks a little off — mind checking it?';
      msg.className = 'cta-msg bad';
    }
  });
})();
