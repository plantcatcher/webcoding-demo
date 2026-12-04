/* VidVault — fictional creator video portal. All data invented; zero external media. */
'use strict';

/* ---------------- DATA ---------------- */
const VIDEOS = [
  {
    id: 'v01', title: 'Midnight Drive — 45 Minutes of Deep Synthwave', channel: 'Neon Harbor', subs: 842000,
    cat: 'Music', views: 2400000, age: '3 weeks ago', likes: 89400, dislikes: 612, dur: 2707,
    scene: { type: 'grid', c1: '#1b1035', c2: '#e8457a', emoji: '🌆' },
    desc: 'Turn the lights down and the volume up. This continuous mix glides through 45 minutes of analog arps, tape-hiss drums and endless highway synths. Mixed live on hardware, mastered for headphones. Tracklist and gear notes are pinned in the comments.\n\n00:00 Coastline Ignition\n06:12 Chrome Mirage\n14:40 Sodium Lights\n23:05 Terminal Velocity\n31:48 Harbor Lights Reprise',
    comments: [
      { user: 'cassette.kid', time: '2 weeks ago', text: 'The transition at 14:40 is criminal. I have replayed it forty times.', likes: 1204 },
      { user: 'MartaVolt', time: '1 week ago', text: 'Coding to this every night this week. Zero skips.', likes: 318 },
    ],
  },
  {
    id: 'v02', title: 'I Recreated a 90s Console RPG Soundtrack on One Synth', channel: 'Neon Harbor', subs: 842000,
    cat: 'Music', views: 617000, age: '5 days ago', likes: 41200, dislikes: 380, dur: 893,
    scene: { type: 'spectrum', c1: '#2a0f3d', c2: '#7a3bff', emoji: '🎹' },
    desc: 'One synthesizer, sixteen tracks, unlimited nostalgia. I rebuilt every town theme, battle loop and credits roll from my favorite childhood RPG using a single modern mono synth. No samples were harmed.\n\nPatches available for subscribers.',
    comments: [
      { user: 'pixelbard', time: '4 days ago', text: 'The overworld theme at 6:22 actually made me tear up. How is this one synth?', likes: 892 },
    ],
  },
  {
    id: 'v03', title: 'Starlight Ridge: Solo Camping Above the Clouds', channel: 'Moss & Meridian', subs: 1200000,
    cat: 'Travel', views: 3100000, age: '1 month ago', likes: 152000, dislikes: 940, dur: 1432,
    scene: { type: 'terrain', c1: '#0e2b3a', c2: '#2e7d5b', emoji: '⛺' },
    desc: 'Three days alone on the ridge with a tent, a stove and a film camera. The cloud inversion on day two is something I will never forget. Shot in the high country over one long autumn weekend.\n\nRoute map and gear list in the pinned comment. Always check local fire restrictions before you go.',
    comments: [
      { user: 'northfork', time: '3 weeks ago', text: 'That sunrise timelapse is the best thing this channel has ever filmed.', likes: 2310 },
      { user: 'ellie.outdoors', time: '2 weeks ago', text: 'Watching this from a flat in the city and feeling deeply jealous.', likes: 445 },
    ],
  },
  {
    id: 'v04', title: 'The Science of Perfect Espresso — Pressure, Heat, Patience', channel: 'Kilowatt Kitchen', subs: 695000,
    cat: 'Cooking', views: 982000, age: '2 weeks ago', likes: 63400, dislikes: 1210, dur: 1054,
    scene: { type: 'ember', c1: '#2b1408', c2: '#c96a2b', emoji: '☕' },
    desc: 'Nine bars of pressure, ninety-three degrees, twenty-seven seconds. We pulled 200 shots in one week to find out what actually matters in espresso — and what is pure ritual. Featuring a pressure profiler, three grinders and one very caffeinated host.\n\nFull data spreadsheet linked below.',
    comments: [
      { user: 'beanthere', time: '1 week ago', text: 'The grind-size graph at 8:11 settled a two-year argument in our house.', likes: 1567 },
    ],
  },
  {
    id: 'v05', title: 'Speedrunning Glacier Cavern in 11:58 — World Record Breakdown', channel: 'Pixel Forge', subs: 2100000,
    cat: 'Gaming', views: 4700000, age: '4 days ago', likes: 231000, dislikes: 3200, dur: 968,
    scene: { type: 'comet', c1: '#071228', c2: '#2e5aa8', emoji: '🎮' },
    desc: 'After 1,400 attempts, the sub-12 finally happened. This frame-by-frame breakdown covers the ice-clip in chamber 3, the new skip route and exactly how many frames I lost in the final elevator. Commentary recorded the same night, hands still shaking.',
    comments: [
      { user: 'frameperfect', time: '3 days ago', text: 'The chamber 3 clip is absolutely disgusting. Deserved record.', likes: 4521 },
      { user: 'slowrunner', time: '2 days ago', text: 'Casual viewer here — the breakdown made me understand why this is impressive. Subbed.', likes: 738 },
    ],
  },
  {
    id: 'v06', title: 'Ranking Every Boss in Emberfall — From Trash to Terrifying', channel: 'Pixel Forge', subs: 2100000,
    cat: 'Gaming', views: 1300000, age: '2 months ago', likes: 76500, dislikes: 5100, dur: 1234,
    scene: { type: 'rain', c1: '#101426', c2: '#3d5a80', emoji: '⚔️' },
    desc: 'Twenty-three bosses, one tier list, unlimited controversy. The Ashen Choir placement alone will start fights in the comments and honestly — bring it on. Rankings based on design, difficulty and that feeling when the music kicks in.',
    comments: [
      { user: 'hollowknight2when', time: '1 month ago', text: 'Ashen Choir in B tier? We cannot be friends anymore.', likes: 1982 },
    ],
  },
  {
    id: 'v07', title: 'How Deep Does the Ocean Actually Go? A Descent in Data', channel: 'Deep Field', subs: 3400000,
    cat: 'Science', views: 8900000, age: '3 weeks ago', likes: 512000, dislikes: 4100, dur: 1087,
    scene: { type: 'bloom', c1: '#031a2e', c2: '#0a5c8a', emoji: '🐋' },
    desc: 'From sunlit reefs to the hadal zone, this is a continuous descent through every layer of the ocean — rendered to scale with real depth data. You will never look at a beach the same way again.\n\nSources: every dataset we used is listed at the end. Corrections welcome.',
    comments: [
      { user: 'planktonfan', time: '2 weeks ago', text: 'The moment the sunlight disappears at 200m gave me actual chills.', likes: 8934 },
      { user: 'dr.salinity', time: '1 week ago', text: 'Marine biologist here — the scale rendering is impressively accurate. Sharing with my students.', likes: 3201 },
    ],
  },
  {
    id: 'v08', title: 'We Grew a Crystal Garden in a Basement Lab', channel: 'Deep Field', subs: 3400000,
    cat: 'Science', views: 1900000, age: '1 week ago', likes: 98400, dislikes: 870, dur: 891,
    scene: { type: 'radar', c1: '#08281f', c2: '#0e8a6d', emoji: '🔬' },
    desc: 'Six weeks of timelapse, eleven saturated solutions, one unforgettable forest of copper sulfate. A close look at crystal nucleation, why temperature swings ruin everything, and the accidental best result we never planned.',
    comments: [
      { user: 'labratlaura', time: '5 days ago', text: 'The copper sulfate macro shots belong in a museum.', likes: 1245 },
    ],
  },
  {
    id: 'v09', title: 'Sourdough for People Who Have Failed at Sourdough', channel: 'Kilowatt Kitchen', subs: 695000,
    cat: 'Cooking', views: 2800000, age: '2 months ago', likes: 187000, dislikes: 1500, dur: 1161,
    scene: { type: 'waves', c1: '#3a2410', c2: '#d9a441', emoji: '🍞' },
    desc: 'No scales-first lecture, no mystical starter talk. Just a repeatable method that survived every way we tried to ruin it — cold kitchens, dead starters, distracted bakers. If your last loaf was a brick, this one is for you.\n\nPrintable timeline in the description of our channel page.',
    comments: [
      { user: 'flourpower', time: '1 month ago', text: 'Third attempt with this method — first actual loaf. I almost cried.', likes: 2210 },
    ],
  },
  {
    id: 'v10', title: 'One Pan, Fifteen Minutes: Weeknight Noodles Four Ways', channel: 'Kilowatt Kitchen', subs: 695000,
    cat: 'Cooking', views: 1500000, age: '6 days ago', likes: 88900, dislikes: 640, dur: 914,
    scene: { type: 'ember', c1: '#33111a', c2: '#d94f3d', emoji: '🍜' },
    desc: 'Chili crisp, sesame peanut, garlic butter soy and a green herb situation — four pan sauces that share one pan and one rule: nothing takes longer than the noodles themselves. Weeknight dinner is saved.',
    comments: [
      { user: 'hangryhenry', time: '4 days ago', text: 'Made the sesame peanut one tonight. Instant rotation material.', likes: 567 },
    ],
  },
  {
    id: 'v11', title: 'I Built a Mechanical Keyboard From Scrap Wood', channel: 'Workbench Radio', subs: 428000,
    cat: 'DIY', views: 874000, age: '3 weeks ago', likes: 54200, dislikes: 910, dur: 1379,
    scene: { type: 'terrain', c1: '#241a12', c2: '#8a6238', emoji: '⌨️' },
    desc: 'The case, the plate, the wrist rest — all milled from offcuts that were headed for the bin. Includes the wiring disaster at hour nine, the rescue at hour eleven, and a sound test you will want headphones for.',
    comments: [
      { user: 'clackfan', time: '2 weeks ago', text: 'That thock at 21:40. Absolutely worth the wiring disaster.', likes: 1109 },
    ],
  },
  {
    id: 'v12', title: 'Restoring a Rusted 1973 Film Camera — Complete Teardown', channel: 'Workbench Radio', subs: 428000,
    cat: 'DIY', views: 2200000, age: '1 month ago', likes: 143000, dislikes: 1200, dur: 1523,
    scene: { type: 'orbit', c1: '#1c1611', c2: '#a8763e', emoji: '📷' },
    desc: 'Fifty-two years of rust, one seized shutter, zero donor parts. Every screw, spring and curtain documented across four weekends of restoration. The first test roll at the end made it all worth it.',
    comments: [
      { user: 'shutterbugsam', time: '3 weeks ago', text: 'The patience on display here is superhuman. What a satisfying watch.', likes: 2876 },
    ],
  },
  {
    id: 'v13', title: 'The Lost Railway Beneath the City — A Documentary', channel: 'Fernlight Films', subs: 1650000,
    cat: 'Film', views: 5600000, age: '2 months ago', likes: 298000, dislikes: 2300, dur: 2104,
    scene: { type: 'comet', c1: '#160f26', c2: '#5b3a9e', emoji: '🎬' },
    desc: 'In 1908 the city buried its first railway. In 2024 we walked what remains of it. Built from archival maps, new footage and interviews with the historians fighting to preserve it — this is the story of the line that time forgot.\n\nOfficial selection, Harbor Documentary Week.',
    comments: [
      { user: 'urbanista', time: '1 month ago', text: 'The crossfade from the 1912 map to the modern street is masterful editing.', likes: 4412 },
      { user: 'ghoststations', time: '1 month ago', text: 'Grew up three streets from the old terminus and never knew. Incredible work.', likes: 1987 },
    ],
  },
  {
    id: 'v14', title: 'Why Every Map You Have Ever Seen Is Wrong', channel: 'Deep Field', subs: 3400000,
    cat: 'Documentary', views: 7100000, age: '5 months ago', likes: 423000, dislikes: 6900, dur: 1298,
    scene: { type: 'radar', c1: '#0c1f3d', c2: '#2a6bbf', emoji: '🗺️' },
    desc: 'Greenland is not that big. Africa is enormous. And the map on your classroom wall lied to you for years — but so does almost every alternative. A visual tour of projections, compromises and the one question cartographers cannot escape.',
    comments: [
      { user: 'globetruther', time: '4 months ago', text: 'The folding-globe animation finally made projections click for me.', likes: 5543 },
    ],
  },
  {
    id: 'v15', title: 'I Tried Every Sleep Position for 30 Nights', channel: 'Deep Field', subs: 3400000,
    cat: 'Science', views: 1100000, age: '1 week ago', likes: 71800, dislikes: 2100, dur: 966,
    scene: { type: 'orbit', c1: '#101d33', c2: '#3d6a9e', emoji: '😴' },
    desc: 'Side, back, stomach, starfish — thirty nights, one sleep tracker, and some genuinely surprising data about what position does to deep sleep. Spoiler: the worst performer is the one most people prefer.',
    comments: [
      { user: 'napchampion', time: '5 days ago', text: 'Me, a lifelong stomach sleeper, watching my entire life get debunked in 16 minutes.', likes: 3320 },
    ],
  },
  {
    id: 'v16', title: 'Slow TV: Rainy Night Bookshop Ambience (3 Hours)', channel: 'Moss & Meridian', subs: 1200000,
    cat: 'Music', views: 920000, age: '2 weeks ago', likes: 67300, dislikes: 290, dur: 10834,
    scene: { type: 'rain', c1: '#131b2e', c2: '#3a4f7d', emoji: '📚' },
    desc: 'Three uninterrupted hours of rain on a skylight, distant thunder, page turns and the occasional creak of a very old chair. Put it on while you read, write or do absolutely nothing. No ads in the middle, ever.',
    comments: [
      { user: 'quietcorner', time: '1 week ago', text: 'Finished two chapters of my thesis to this. The thunder is perfectly spaced.', likes: 876 },
    ],
  },
];

const CATEGORIES = ['All', 'Music', 'Gaming', 'Cooking', 'Travel', 'Science', 'Film', 'DIY', 'Documentary'];
const SCENE_SHAPES = { waves: 3, orbit: 3, grid: 2, rain: 4, spectrum: 4, comet: 4, bloom: 3, ember: 4, radar: 3, terrain: 3 };

/* ---------------- HELPERS ---------------- */
const $ = (s) => document.querySelector(s);
const compact = (n) => {
  if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(n);
};
const fmtDur = (sec) => {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = Math.floor(sec % 60);
  const mm = h ? String(m).padStart(2, '0') : String(m);
  const ss = String(s).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
};
const hueFor = (str) => {
  let h = 0;
  for (const c of str) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
};
const avatarStyle = (name) => `background:linear-gradient(135deg,hsl(${hueFor(name)},62%,46%),hsl(${(hueFor(name) + 40) % 360},66%,36%))`;

function sceneHTML(v) {
  const n = SCENE_SHAPES[v.scene.type] || 3;
  let shapes = '';
  for (let i = 0; i < n; i++) shapes += '<i></i>';
  return `<div class="scene sc-${v.scene.type}" style="--c1:${v.scene.c1};--c2:${v.scene.c2}">${shapes}<span class="scene-emoji">${v.scene.emoji}</span></div>`;
}

let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

/* ---------------- FILTER STATE ---------------- */
let activeCat = 'All';
let query = '';

function filteredVideos() {
  const q = query.trim().toLowerCase();
  return VIDEOS.filter((v) => {
    const catOk = activeCat === 'All' || v.cat === activeCat;
    const qOk = !q || v.title.toLowerCase().includes(q) || v.channel.toLowerCase().includes(q);
    return catOk && qOk;
  });
}

/* ---------------- GRID RENDER ---------------- */
function renderGrid() {
  const grid = $('#grid');
  const list = filteredVideos();
  const filtering = activeCat !== 'All' || query.trim();
  grid.innerHTML = list.map((v) => `
    <article class="card" data-id="${v.id}" tabindex="0" role="button" aria-label="${v.title.replace(/"/g, '&quot;')}">
      <div class="thumb">
        ${sceneHTML(v)}
        <span class="dur">${fmtDur(v.dur)}</span>
        <div class="scrub"><div class="scrub-fill"></div></div>
      </div>
      <div class="card-meta">
        <span class="card-av" style="${avatarStyle(v.channel)}">${v.channel[0]}</span>
        <div class="card-text">
          <h3 class="card-title">${v.title}</h3>
          <div class="card-sub"><span class="ch">${v.channel}</span><br>${compact(v.views)} views · ${v.age}</div>
        </div>
      </div>
    </article>`).join('');

  $('#emptyState').hidden = list.length > 0;
  grid.style.display = list.length ? '' : 'none';

  const line = $('#resultLine');
  if (filtering) {
    const parts = [];
    if (activeCat !== 'All') parts.push(`category <b>${activeCat}</b>`);
    if (query.trim()) parts.push(`search <b>“${query.trim()}”</b>`);
    line.innerHTML = `${list.length} video${list.length === 1 ? '' : 's'} matching ${parts.join(' + ')}`;
    line.hidden = false;
  } else {
    line.hidden = true;
  }

  if (!list.length) {
    $('#emptyHint').textContent = query.trim()
      ? `Nothing matches “${query.trim()}”${activeCat !== 'All' ? ` in ${activeCat}` : ''}. Try different keywords.`
      : `No videos in ${activeCat} yet — try another category.`;
  }

  grid.querySelectorAll('.card').forEach((card) => {
    const open = () => openWatch(card.dataset.id);
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(); });
  });
}

/* ---------------- CHIPS ---------------- */
function renderChips() {
  const wrap = $('#chips');
  wrap.innerHTML = CATEGORIES.map((c) => {
    const count = c === 'All' ? VIDEOS.length : VIDEOS.filter((v) => v.cat === c).length;
    return `<button class="chip${c === activeCat ? ' active' : ''}" data-cat="${c}">${c}<span class="cnt">${count}</span></button>`;
  }).join('');
  wrap.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      if (chip.dataset.cat === activeCat) return;
      activeCat = chip.dataset.cat;
      renderChips();
      renderGrid();
    });
  });
  updateChipArrows();
}

function updateChipArrows() {
  const el = $('#chips');
  $('#chipLeft').classList.toggle('disabled', el.scrollLeft < 8);
  $('#chipRight').classList.toggle('disabled', el.scrollLeft > el.scrollWidth - el.clientWidth - 8);
}

function initChips() {
  renderChips();
  const el = $('#chips');
  $('#chipLeft').addEventListener('click', () => el.scrollBy({ left: -260, behavior: 'smooth' }));
  $('#chipRight').addEventListener('click', () => el.scrollBy({ left: 260, behavior: 'smooth' }));
  el.addEventListener('scroll', updateChipArrows, { passive: true });

  /* drag-to-scroll */
  let dragging = false, startX = 0, startScroll = 0, moved = false;
  el.addEventListener('pointerdown', (e) => {
    dragging = true; moved = false;
    startX = e.clientX; startScroll = el.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) { moved = true; el.classList.add('dragging'); }
    if (moved) el.scrollLeft = startScroll - dx;
  });
  window.addEventListener('pointerup', () => {
    dragging = false;
    setTimeout(() => el.classList.remove('dragging'), 0);
  });
  /* swallow the click after a real drag so a drag does not switch category */
  el.addEventListener('click', (e) => {
    if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; }
  }, true);
}

/* ---------------- SEARCH ---------------- */
function initSearch() {
  const input = $('#searchInput');
  const clear = $('#searchClear');
  let t = null;
  input.addEventListener('input', () => {
    clear.hidden = !input.value;
    clearTimeout(t);
    t = setTimeout(() => {
      query = input.value;
      renderGrid();
    }, 180);
  });
  clear.addEventListener('click', () => {
    input.value = '';
    clear.hidden = true;
    query = '';
    renderGrid();
    input.focus();
  });
  $('#searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    query = input.value;
    renderGrid();
  });
  $('#resetFilters').addEventListener('click', () => {
    query = '';
    input.value = '';
    clear.hidden = true;
    activeCat = 'All';
    renderChips();
    renderGrid();
  });
}

/* ---------------- SIDEBAR ---------------- */
function isMobileNav() { return window.innerWidth <= 960; }

function initSidebar() {
  const body = document.body;
  const scrim = $('#scrim');
  $('#menuBtn').addEventListener('click', () => {
    if (isMobileNav()) {
      const open = body.classList.toggle('sb-open');
      scrim.hidden = !open;
      requestAnimationFrame(() => scrim.classList.toggle('show', open));
    } else {
      body.classList.toggle('sb-collapsed');
    }
  });
  scrim.addEventListener('click', () => {
    body.classList.remove('sb-open');
    scrim.classList.remove('show');
    setTimeout(() => { scrim.hidden = true; }, 250);
  });
  window.addEventListener('resize', () => {
    if (!isMobileNav()) {
      body.classList.remove('sb-open');
      scrim.classList.remove('show');
      scrim.hidden = true;
    }
  });

  document.querySelectorAll('.side-item').forEach((item) => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.side-item').forEach((i) => i.classList.remove('active'));
      item.classList.add('active');
      if (item.dataset.nav !== 'home') {
        toast(`“${item.querySelector('.side-label').textContent}” is beyond this demo — showing Home.`);
      }
      if (isMobileNav()) {
        body.classList.remove('sb-open');
        scrim.classList.remove('show');
        setTimeout(() => { scrim.hidden = true; }, 250);
      }
    });
  });

  /* subscriptions list */
  const channels = [...new Map(VIDEOS.map((v) => [v.channel, v])).values()].slice(0, 5);
  $('#sideSubs').innerHTML = channels.map((v) =>
    `<div class="side-sub" data-ch="${v.channel}"><span class="sub-av" style="${avatarStyle(v.channel)}">${v.channel[0]}</span><span class="side-label" style="font-size:13.5px">${v.channel}</span></div>`
  ).join('');
  document.querySelectorAll('.side-sub').forEach((el) => {
    el.addEventListener('click', () => {
      query = el.dataset.ch;
      $('#searchInput').value = el.dataset.ch;
      $('#searchClear').hidden = false;
      activeCat = 'All';
      renderChips();
      renderGrid();
      if (isMobileNav()) {
        document.body.classList.remove('sb-open');
        $('#scrim').hidden = true;
      }
    });
  });
}

/* ---------------- WATCH OVERLAY ---------------- */
const player = {
  video: null, playing: false, t: 0, timer: null,
  liked: false, disliked: false, subscribed: {}, saved: {},
};

function openWatch(id) {
  const v = VIDEOS.find((x) => x.id === id);
  if (!v) return;
  player.video = v;
  player.t = 0;
  player.playing = true;
  player.liked = false;
  player.disliked = false;

  /* screen */
  $('#playerScreen').innerHTML = sceneHTML(v);
  $('#playerStage').classList.remove('paused');
  $('#timeTotal').textContent = fmtDur(v.dur);
  $('#playPauseBtn').textContent = '❚❚';

  /* meta */
  $('#watchTitle').textContent = v.title;
  $('#watchMeta').textContent = `${compact(v.views)} views · ${v.age} · ${v.cat}`;
  const av = $('#watchAvatar');
  av.textContent = v.channel[0];
  av.setAttribute('style', avatarStyle(v.channel));
  $('#watchChannel').textContent = v.channel;
  $('#watchSubs').textContent = `${compact(v.subs)} subscribers`;
  $('#descStats').textContent = `${compact(v.views)} views · ${v.age}`;
  $('#descText').textContent = v.desc;
  $('#descPanel').classList.remove('open');
  $('#descToggle').textContent = '…more';

  updateSubBtn();
  updateLikeUI();

  renderComments(v);
  renderUpnext(v);

  $('#watchOverlay').hidden = false;
  document.body.style.overflow = 'hidden';
  $('.watch-main').scrollTop = 0;

  clearInterval(player.timer);
  player.timer = setInterval(tick, 250);
  updateSeekUI();
}

function closeWatch() {
  $('#watchOverlay').hidden = true;
  document.body.style.overflow = '';
  clearInterval(player.timer);
  player.playing = false;
}

function tick() {
  const v = player.video;
  if (!v || !player.playing) return;
  player.t += 0.25;
  if (player.t >= v.dur) player.t = 0; /* loop, demo-style */
  updateSeekUI();
}

function updateSeekUI() {
  const v = player.video;
  if (!v) return;
  const pct = Math.min(100, (player.t / v.dur) * 100);
  $('#seekFill').style.width = pct + '%';
  $('#seekKnob').style.left = pct + '%';
  $('#timeNow').textContent = fmtDur(player.t);
}

function setPlaying(on, flash) {
  player.playing = on;
  $('#playPauseBtn').textContent = on ? '❚❚' : '▶';
  $('#playerStage').classList.toggle('paused', !on);
  if (flash !== false) {
    const cf = $('#centerFlash');
    $('#centerFlashIcon').textContent = on ? '▶' : '❚❚';
    cf.classList.remove('pop');
    void cf.offsetWidth;
    cf.classList.add('pop');
  }
}

function updateSubBtn() {
  const v = player.video;
  const btn = $('#subBtn');
  const subbed = !!player.subscribed[v.channel];
  btn.classList.toggle('subscribed', subbed);
  btn.textContent = subbed ? '🔔 Subscribed' : 'Subscribe';
  $('#watchSubs').textContent = `${compact(v.subs + (subbed ? 1 : 0))} subscribers`;
}

function updateLikeUI() {
  const v = player.video;
  /* full localized numbers here so the +1 increment is visible when toggled */
  $('#likeCount').textContent = (v.likes + (player.liked ? 1 : 0)).toLocaleString('en-US');
  $('#dislikeCount').textContent = (v.dislikes + (player.disliked ? 1 : 0)).toLocaleString('en-US');
  $('#likeBtn').classList.toggle('on', player.liked);
  $('#dislikeBtn').classList.toggle('on', player.disliked);
}

function renderComments(v) {
  const list = $('#commentList');
  $('#commentCount').textContent = v.comments.length;
  list.innerHTML = v.comments.map((c, i) => `
    <div class="comment">
      <span class="c-av" style="${avatarStyle(c.user)}">${c.user[0].toUpperCase()}</span>
      <div class="c-main">
        <div class="c-head"><b>@${c.user}</b><span>${c.time}</span></div>
        <p class="c-body">${c.text}</p>
        <div class="c-foot"><button class="c-like" data-idx="${i}">👍 <span>${compact(c.likes)}</span></button><span>Reply</span></div>
      </div>
    </div>`).join('');
  list.querySelectorAll('.c-like').forEach((btn) => {
    btn.addEventListener('click', () => {
      const c = player.video.comments[+btn.dataset.idx];
      if (btn.classList.contains('on')) {
        c.likes--;
        btn.classList.remove('on');
      } else {
        c.likes++;
        btn.classList.add('on');
      }
      btn.querySelector('span').textContent = compact(c.likes);
    });
  });
}

function renderUpnext(current) {
  const rest = VIDEOS.filter((x) => x.id !== current.id);
  /* same-category first, then the rest */
  rest.sort((a, b) => (b.cat === current.cat) - (a.cat === current.cat));
  $('#upnextList').innerHTML = rest.map((v) => `
    <div class="up-item" data-id="${v.id}">
      <div class="up-thumb">${sceneHTML(v)}<span class="dur">${fmtDur(v.dur)}</span></div>
      <div class="up-info">
        <div class="up-title">${v.title}</div>
        <div class="up-sub">${v.channel}<br>${compact(v.views)} views · ${v.age}</div>
      </div>
    </div>`).join('');
  $('#upnextList').querySelectorAll('.up-item').forEach((el) => {
    el.addEventListener('click', () => openWatch(el.dataset.id));
  });
}

function initWatch() {
  $('#watchClose').addEventListener('click', closeWatch);
  $('#watchBackdrop').addEventListener('click', closeWatch);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#watchOverlay').hidden) closeWatch();
    if (e.key === ' ' && !$('#watchOverlay').hidden && document.activeElement.tagName !== 'INPUT') {
      e.preventDefault();
      setPlaying(!player.playing);
    }
  });

  $('#playPauseBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    setPlaying(!player.playing);
  });
  $('#playerScreen').addEventListener('click', () => setPlaying(!player.playing));

  $('#seekTrack').addEventListener('click', (e) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    player.t = ratio * player.video.dur;
    updateSeekUI();
  });

  $('#likeBtn').addEventListener('click', () => {
    player.liked = !player.liked;
    if (player.liked) player.disliked = false;
    updateLikeUI();
  });
  $('#dislikeBtn').addEventListener('click', () => {
    player.disliked = !player.disliked;
    if (player.disliked) player.liked = false;
    updateLikeUI();
  });

  $('#subBtn').addEventListener('click', () => {
    const ch = player.video.channel;
    player.subscribed[ch] = !player.subscribed[ch];
    updateSubBtn();
    toast(player.subscribed[ch] ? `Subscribed to ${ch} — the bell is on.` : `Unsubscribed from ${ch}.`);
  });

  $('#shareBtn').addEventListener('click', () => toast('Link copied — not really, this is a demo.'));
  $('#saveBtn').addEventListener('click', () => {
    const id = player.video.id;
    player.saved[id] = !player.saved[id];
    $('#saveLabel').textContent = player.saved[id] ? 'Saved' : 'Save';
    toast(player.saved[id] ? 'Saved to Watch Later.' : 'Removed from Watch Later.');
  });

  $('#descToggle').addEventListener('click', () => {
    const panel = $('#descPanel');
    const open = panel.classList.toggle('open');
    $('#descToggle').textContent = open ? 'Show less' : '…more';
  });

  const input = $('#commentInput');
  const send = $('#commentSend');
  input.addEventListener('input', () => { send.disabled = !input.value.trim(); });
  $('#commentForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    player.video.comments.unshift({ user: 'you', time: 'just now', text: text.replace(/</g, '&lt;'), likes: 0 });
    input.value = '';
    send.disabled = true;
    renderComments(player.video);
    toast('Comment posted.');
  });
}

/* ---------------- MISC NAV ---------------- */
function initNavMisc() {
  $('#logoHome').addEventListener('click', (e) => {
    e.preventDefault();
    query = '';
    $('#searchInput').value = '';
    $('#searchClear').hidden = true;
    activeCat = 'All';
    renderChips();
    renderGrid();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  $('#uploadBtn').addEventListener('click', () => toast('Uploading is disabled in this demo template.'));
  $('#bellBtn').addEventListener('click', () => toast('3 new notifications — all fictional, all proud of you.'));
  $('#meBtn').addEventListener('click', () => toast('Signed in as @maker — profile pages are beyond this demo.'));
}

/* ---------------- BOOT ---------------- */
initChips();
initSearch();
initSidebar();
initWatch();
initNavMisc();
renderGrid();
