/* ============================================================
   Atlas Trivia — click-the-world geography game
   Leaflet + free Esri tiles, offline-resilient.
   ============================================================ */
(function () {
  'use strict';

function keepMapSized(map) {
  // Leaflet can't see CSS-driven size changes; re-measure on load, resize and
  // container size changes so tiles always fill the viewport (no blank strip).
  function refresh() { if (map) map.invalidateSize({ animate: false }); }
  window.addEventListener('load', function () { setTimeout(refresh, 120); });
  window.addEventListener('resize', refresh);
  window.addEventListener('orientationchange', function () { setTimeout(refresh, 250); });
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { refresh(); });
    ro.observe(map.getContainer());
  }
  setTimeout(refresh, 0);
  return map;
}

function esriTile(layer) {
  // Esri occasionally drops a single tile under load; re-request it once after a beat.
  layer.on('tileerror', function (ev) {
    var tile = ev.tile;
    if (!tile || tile._esriRetried) return;
    tile._esriRetried = true;
    setTimeout(function () {
      tile.src = tile.src.split('?')[0] + '?retry=' + Date.now();
    }, 700);
  });
  return layer;
}

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ROUND_COUNT = 10;
  var ROUND_SECONDS = 15;
  var RING_LEN = 113.1; // 2 * pi * 18

  /* ---------------------------------------------------------
     Question bank — all coordinates verified as [lat, lng].
     tier: 1 easy / 2 medium / 3 hard
     type: country / capital / landmark / nature
  --------------------------------------------------------- */
  var QUESTIONS = [
    // ---- EASY (tier 1) ----
    { name: 'Mongolia', type: 'country', tier: 1, lat: 46.86, lng: 103.85, fact: 'Mongolia is the most sparsely populated sovereign country on Earth — under 2 people per km².' },
    { name: 'Australia', type: 'country', tier: 1, lat: -25.27, lng: 133.78, fact: 'Australia is wider than the Moon — about 4,000 km across versus the Moon’s 3,474 km diameter.' },
    { name: 'Japan', type: 'country', tier: 1, lat: 36.2, lng: 138.25, fact: 'Japan is made up of more than 14,000 islands, though four of them make up almost all of its land.' },
    { name: 'Egypt', type: 'country', tier: 1, lat: 26.82, lng: 30.8, fact: 'Around 95% of Egyptians live within a few kilometres of the Nile — on just 4% of the land.' },
    { name: 'Brazil', type: 'country', tier: 1, lat: -10.83, lng: -52.92, fact: 'Brazil shares a border with every South American country except Chile and Ecuador.' },
    { name: 'Canada', type: 'country', tier: 1, lat: 56.13, lng: -106.35, fact: 'Canada has more lakes than the rest of the world combined — over 60% of all lakes on Earth.' },
    { name: 'India', type: 'country', tier: 1, lat: 21.0, lng: 78.0, fact: 'India is the only country with both lions and tigers living wild in its forests.' },
    { name: 'Italy', type: 'country', tier: 1, lat: 42.83, lng: 12.83, fact: 'Italy contains two entire independent countries inside it: Vatican City and San Marino.' },
    { name: 'The Great Pyramid of Giza', type: 'landmark', tier: 1, lat: 29.9792, lng: 31.1342, fact: 'The Great Pyramid was the tallest human-made structure for more than 3,800 years.' },
    { name: 'The Eiffel Tower', type: 'landmark', tier: 1, lat: 48.8584, lng: 2.2945, fact: 'The Eiffel Tower grows about 15 cm taller in summer as the iron expands in the heat.' },
    { name: 'Mount Everest', type: 'nature', tier: 1, lat: 27.9881, lng: 86.925, fact: 'Everest is still growing — the collision of tectonic plates pushes it up roughly 4 mm a year.' },
    { name: 'The Grand Canyon', type: 'nature', tier: 1, lat: 36.1, lng: -112.1, fact: 'The Grand Canyon exposes rock nearly 2 billion years old at its bottom layer.' },

    // ---- MEDIUM (tier 2) ----
    { name: 'Vietnam', type: 'country', tier: 2, lat: 14.06, lng: 108.28, fact: 'Vietnam is the world’s second-largest coffee exporter — ahead of Colombia.' },
    { name: 'Turkey', type: 'country', tier: 2, lat: 39.0, lng: 35.24, fact: 'Istanbul is the only major city on Earth that sits on two continents at once.' },
    { name: 'Peru', type: 'country', tier: 2, lat: -9.19, lng: -75.02, fact: 'Peru’s coast is one of the driest deserts on Earth, yet it borders the world’s richest fishing waters.' },
    { name: 'Iceland', type: 'country', tier: 2, lat: 64.96, lng: -19.02, fact: 'Iceland sits on the Mid-Atlantic Ridge — you can snorkel between two tectonic plates there.' },
    { name: 'Nigeria', type: 'country', tier: 2, lat: 9.08, lng: 8.68, fact: 'One in five Africans is Nigerian — it has the largest population on the continent.' },
    { name: 'The Strait of Malacca', type: 'nature', tier: 2, lat: 2.5, lng: 101.0, fact: 'About a quarter of the world’s traded goods squeeze through the Strait of Malacca by ship.' },
    { name: 'Nairobi, Kenya', type: 'capital', tier: 2, lat: -1.2921, lng: 36.8219, fact: 'Nairobi is the only capital city with a full national park — lions included — inside its limits.' },
    { name: 'Cairo, Egypt', type: 'capital', tier: 2, lat: 30.0444, lng: 31.2357, fact: 'Greater Cairo is the largest metropolitan area in Africa and the Arab world.' },
    { name: 'Warsaw, Poland', type: 'capital', tier: 2, lat: 52.2297, lng: 21.0122, fact: 'Warsaw’s old town was rebuilt brick by brick after WWII — and still earned UNESCO status.' },
    { name: 'Buenos Aires, Argentina', type: 'capital', tier: 2, lat: -34.6037, lng: -58.3816, fact: 'Buenos Aires has more bookshops per person than any other city in the world.' },
    { name: 'Machu Picchu', type: 'landmark', tier: 2, lat: -13.1631, lng: -72.545, fact: 'Machu Picchu was never found by the Spanish conquistadors — it stayed hidden until 1911.' },
    { name: 'The Panama Canal', type: 'landmark', tier: 2, lat: 9.08, lng: -79.68, fact: 'Ships cross the Panama Canal mostly uphill — lifted 26 metres by locks, then lowered again.' },
    { name: 'Victoria Falls', type: 'nature', tier: 2, lat: -17.9243, lng: 25.8572, fact: 'At full flood, over 500 million litres of water a minute pour over Victoria Falls.' },
    { name: 'Mount Kilimanjaro', type: 'nature', tier: 2, lat: -3.0674, lng: 37.3556, fact: 'Kilimanjaro is the tallest free-standing mountain on Earth — not part of any range.' },
    { name: 'The Nile Delta', type: 'nature', tier: 2, lat: 30.9, lng: 31.1, fact: 'The Nile Delta is sinking and shrinking — the sea now gains on it every year.' },

    // ---- HARD (tier 3) ----
    { name: 'Bhutan', type: 'country', tier: 3, lat: 27.51, lng: 90.43, fact: 'Bhutan measures success in Gross National Happiness — and its constitution protects 60% forest cover.' },
    { name: 'Suriname', type: 'country', tier: 3, lat: 3.92, lng: -56.03, fact: 'Suriname is the smallest country in South America — and one of the most forested on Earth.' },
    { name: 'Kyrgyzstan', type: 'country', tier: 3, lat: 41.2, lng: 74.77, fact: 'Kyrgyzstan is one of the world’s least coastal nations — farther from the ocean than almost anywhere.' },
    { name: 'Namibia', type: 'country', tier: 3, lat: -22.96, lng: 18.49, fact: 'Namibia’s Namib is often called the oldest desert on Earth — arid for at least 55 million years.' },
    { name: 'Ulaanbaatar, Mongolia', type: 'capital', tier: 3, lat: 47.8864, lng: 106.9057, fact: 'Ulaanbaatar is the coldest capital city on Earth, averaging below freezing across the year.' },
    { name: 'Reykjavik, Iceland', type: 'capital', tier: 3, lat: 64.1466, lng: -21.9426, fact: 'Reykjavik is the northernmost capital of any sovereign state in the world.' },
    { name: 'Thimphu, Bhutan', type: 'capital', tier: 3, lat: 27.4728, lng: 89.639, fact: 'Thimphu is one of the only capital cities in the world with no traffic lights at all.' },
    { name: 'Lake Baikal', type: 'nature', tier: 3, lat: 53.5, lng: 108.0, fact: 'Lake Baikal holds about one fifth of all unfrozen fresh water on the planet.' },
    { name: 'The Azores', type: 'nature', tier: 3, lat: 37.8, lng: -25.5, fact: 'The Azores sit on the junction of three tectonic plates — Europe, Africa and North America.' },
    { name: 'Socotra Island', type: 'nature', tier: 3, lat: 12.5, lng: 53.9, fact: 'A third of Socotra’s plants grow nowhere else — including the alien-looking dragon blood tree.' },
    { name: 'Angel Falls', type: 'nature', tier: 3, lat: 5.9675, lng: -62.5354, fact: 'Angel Falls is so tall — 979 m — that much of the water evaporates into mist before landing.' },
    { name: 'The Atacama Desert', type: 'nature', tier: 3, lat: -23.5, lng: -69.25, fact: 'Some weather stations in the Atacama have never recorded a single drop of rain.' }
  ];

  var MODE_POOLS = {
    easy: [1, 2],
    medium: [1, 2, 2, 3],
    hard: [2, 3]
  };
  var MODE_LABELS = { easy: 'Tourist', medium: 'Traveler', hard: 'Cartographer' };

  var TYPE_LABELS = {
    country: 'COUNTRY',
    capital: 'CAPITAL CITY',
    landmark: 'LANDMARK',
    nature: 'NATURAL FEATURE'
  };
  var TYPE_CLASS = {
    country: '',
    capital: 'cat-capital',
    landmark: 'cat-landmark',
    nature: 'cat-nature'
  };
  var TYPE_VERB = {
    country: 'Click on:',
    capital: 'Click on the capital:',
    landmark: 'Find the landmark:',
    nature: 'Find:'
  };

  /* scoring tiers — [maxKm, points] */
  var TIERS = [
    [150, 1000],
    [500, 750],
    [1000, 500],
    [2000, 300],
    [4000, 100],
    [Infinity, 0]
  ];
  var VERDICTS = [
    { maxKm: 150, label: 'Bullseye!', cls: 'tier-bullseye' },
    { maxKm: 500, label: 'So close!', cls: 'tier-close' },
    { maxKm: 1000, label: 'Warm…', cls: 'tier-warm' },
    { maxKm: 2000, label: 'Off target', cls: 'tier-far' },
    { maxKm: Infinity, label: 'Wrong hemisphere…', cls: 'tier-lost' }
  ];

  /* --------------------------------------------------------- */
  var $ = function (id) { return document.getElementById(id); };

  var els = {
    screenStart: $('screenStart'),
    screenGame: $('screenGame'),
    screenResults: $('screenResults'),
    navScore: $('navScore'),
    navScoreValue: $('navScoreValue'),
    heroBest: $('heroBest'),
    heroBestScore: $('heroBestScore'),
    heroBestMode: $('heroBestMode'),
    hudRound: $('hudRound'),
    hudScore: $('hudScore'),
    hudStreak: $('hudStreak'),
    hudStreakWrap: $('hudStreakWrap'),
    timerRing: $('timerRing'),
    timerNum: $('timerNum'),
    hudTimer: $('hudTimer'),
    qCat: $('qCat'),
    qText: $('qText'),
    questionBanner: $('questionBanner'),
    map: $('map'),
    mapFallback: $('mapFallback'),
    revealOverlay: $('revealOverlay'),
    verdictBadge: $('verdictBadge'),
    revealDist: $('revealDist'),
    revealPts: $('revealPts'),
    revealFact: $('revealFact'),
    btnNext: $('btnNext'),
    resultsTitle: $('resultsTitle'),
    finalScore: $('finalScore'),
    newBest: $('newBest'),
    statBestRound: $('statBestRound'),
    statAvgDist: $('statAvgDist'),
    statBullseyes: $('statBullseyes'),
    statStreak: $('statStreak'),
    recapList: $('recapList'),
    btnPlayAgain: $('btnPlayAgain'),
    btnChangeMode: $('btnChangeMode'),
    btnShare: $('btnShare'),
    shareFeedback: $('shareFeedback'),
    confetti: $('confetti')
  };

  /* ---------------- game state ---------------- */
  var state = {
    mode: 'medium',
    rounds: [],       // question objects for this game
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    results: [],      // {q, distKm|null, pts, timedOut}
    guessed: false,
    timerId: null,
    timeLeft: ROUND_SECONDS
  };

  var map = null;
  var guessMarker = null;
  var answerMarker = null;
  var distLine = null;
  var mapReady = false;

  /* ---------------- persistence ---------------- */
  function bestKey(mode) { return 'atlas-trivia-best-' + mode; }
  function getBest(mode) {
    try { return parseInt(localStorage.getItem(bestKey(mode)), 10) || 0; } catch (e) { return 0; }
  }
  function setBest(mode, v) {
    try { localStorage.setItem(bestKey(mode), String(v)); } catch (e) { /* private mode */ }
  }
  function getBestAny() {
    var best = 0, mode = null;
    ['easy', 'medium', 'hard'].forEach(function (m) {
      var v = getBest(m);
      if (v > best) { best = v; mode = m; }
    });
    return { score: best, mode: mode };
  }

  /* ---------------- screens ---------------- */
  function showScreen(el) {
    [els.screenStart, els.screenGame, els.screenResults].forEach(function (s) {
      s.classList.toggle('is-active', s === el);
    });
    els.navScore.hidden = el === els.screenStart;
    window.scrollTo(0, 0);
  }

  /* ---------------- map setup ---------------- */
  function initMap() {
    if (typeof L === 'undefined') {
      els.mapFallback.hidden = false;
      return false;
    }
    try {
      map = L.map('map', {
        worldCopyJump: true,
        minZoom: 2,
        maxZoom: 8,
        zoomControl: true,
        attributionControl: true
      }).setView([25, 10], 2);
      keepMapSized(map);
      esriTile(L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles © Esri — Source: Esri, HERE, Garmin, © OpenStreetMap contributors',
        maxZoom: 8
      })).addTo(map);
      map.on('click', onMapClick);
      return true;
    } catch (e) {
      els.mapFallback.hidden = false;
      return false;
    }
  }

  function pinIcon(cls, label) {
    return L.divIcon({
      className: cls + '-wrap',
      html: '<div class="' + cls + '" style="position:relative"><div class="pin-dot"></div>' +
        (label ? '<div class="pin-label">' + label + '</div>' : '') + '</div>',
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });
  }

  function clearMarkers() {
    if (!map) return;
    if (guessMarker) { map.removeLayer(guessMarker); guessMarker = null; }
    if (answerMarker) { map.removeLayer(answerMarker); answerMarker = null; }
    if (distLine) { map.removeLayer(distLine); distLine = null; }
  }

  /* haversine distance in km */
  function haversineKm(a, b) {
    var R = 6371;
    var dLat = (b.lat - a.lat) * Math.PI / 180;
    var dLng = (b.lng - a.lng) * Math.PI / 180;
    var la1 = a.lat * Math.PI / 180;
    var la2 = b.lat * Math.PI / 180;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function pointsFor(distKm) {
    for (var i = 0; i < TIERS.length; i++) {
      if (distKm <= TIERS[i][0]) return TIERS[i][1];
    }
    return 0;
  }

  function verdictFor(distKm) {
    for (var i = 0; i < VERDICTS.length; i++) {
      if (distKm <= VERDICTS[i].maxKm) return VERDICTS[i];
    }
    return VERDICTS[VERDICTS.length - 1];
  }

  /* ---------------- quiz flow ---------------- */
  function pickRounds(mode) {
    var weights = MODE_POOLS[mode];
    var byTier = { 1: [], 2: [], 3: [] };
    QUESTIONS.forEach(function (q) { byTier[q.tier].push(q); });
    // shuffle each tier
    Object.keys(byTier).forEach(function (t) {
      byTier[t].sort(function () { return Math.random() - 0.5; });
    });
    var cursors = { 1: 0, 2: 0, 3: 0 };
    var rounds = [];
    var wi = 0;
    while (rounds.length < ROUND_COUNT) {
      var tier = weights[wi % weights.length];
      wi++;
      if (cursors[tier] >= byTier[tier].length) continue; // exhausted, try next weight
      rounds.push(byTier[tier][cursors[tier]++]);
    }
    return rounds.slice(0, ROUND_COUNT);
  }

  function startGame(mode) {
    state.mode = mode;
    state.rounds = pickRounds(mode);
    state.index = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.results = [];
    if (!mapReady) {
      mapReady = initMap();
    } else if (map) {
      map.setView([25, 10], 2);
    }
    updateScore(0, true);
    updateStreak();
    showScreen(els.screenGame);
    // Leaflet needs a tick after becoming visible
    if (map) { setTimeout(function () { map.invalidateSize(); }, 60); }
    startRound();
  }

  function currentQuestion() { return state.rounds[state.index]; }

  function startRound() {
    var q = currentQuestion();
    state.guessed = false;
    clearMarkers();
    els.revealOverlay.hidden = true;
    els.map.classList.remove('revealed');
    els.hudRound.textContent = (state.index + 1) + ' / ' + ROUND_COUNT;
    els.qCat.textContent = TYPE_LABELS[q.type];
    els.qCat.className = 'q-cat ' + TYPE_CLASS[q.type];
    els.qText.textContent = TYPE_VERB[q.type] + ' ' + q.name;
    els.questionBanner.classList.remove('swap');
    void els.questionBanner.offsetWidth; // restart animation
    els.questionBanner.classList.add('swap');
    if (map) {
      map.setView([25, 10], 2, { animate: !REDUCED });
    }
    startTimer();
  }

  function startTimer() {
    stopTimer();
    state.timeLeft = ROUND_SECONDS;
    renderTimer();
    state.timerId = setInterval(function () {
      state.timeLeft--;
      renderTimer();
      if (state.timeLeft <= 0) {
        stopTimer();
        onTimeout();
      }
    }, 1000);
  }

  function stopTimer() {
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
  }

  function renderTimer() {
    var t = Math.max(0, state.timeLeft);
    els.timerNum.textContent = t;
    var frac = t / ROUND_SECONDS;
    els.timerRing.style.strokeDashoffset = String(RING_LEN * (1 - frac));
    els.timerRing.classList.toggle('warn', t <= 10 && t > 5);
    els.timerRing.classList.toggle('danger', t <= 5);
    els.hudTimer.classList.toggle('danger', t <= 5);
  }

  function onMapClick(e) {
    if (state.guessed) return;
    state.guessed = true;
    stopTimer();
    var q = currentQuestion();
    var guess = { lat: e.latlng.lat, lng: e.latlng.lng };
    var answer = { lat: q.lat, lng: q.lng };
    var distKm = haversineKm(guess, answer);
    var pts = pointsFor(distKm);

    // streak: counts rounds scoring 300+ (within 2000km)
    if (pts >= 300) {
      state.streak++;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
    } else {
      state.streak = 0;
    }
    var bonus = state.streak >= 2 ? (state.streak - 1) * 50 : 0;
    var totalPts = pts + bonus;

    state.results.push({ q: q, distKm: distKm, pts: totalPts, basePts: pts, timedOut: false });
    revealAnswer(guess, answer, distKm, totalPts, bonus, false);
    addScore(totalPts);
    updateStreak();
  }

  function onTimeout() {
    if (state.guessed) return;
    state.guessed = true;
    var q = currentQuestion();
    state.streak = 0;
    state.results.push({ q: q, distKm: null, pts: 0, timedOut: true });
    updateStreak();
    // reveal just the answer pin
    if (map) {
      answerMarker = L.marker([q.lat, q.lng], { icon: pinIcon('answer-pin', q.name) }).addTo(map);
      map.setView([q.lat, q.lng], 4, { animate: !REDUCED });
      els.map.classList.add('revealed');
    }
    showOverlay(null, 0, 0, true, q);
  }

  function revealAnswer(guess, answer, distKm, totalPts, bonus, timedOut) {
    var q = currentQuestion();
    if (map) {
      guessMarker = L.marker([guess.lat, guess.lng], { icon: pinIcon('guess-pin', 'Your guess') }).addTo(map);
      answerMarker = L.marker([answer.lat, answer.lng], { icon: pinIcon('answer-pin', q.name) }).addTo(map);

      // curved dashed line: simple quadratic-ish arc sampled along the way
      var pts = arcPoints(guess, answer);
      distLine = L.polyline(pts, {
        className: 'dist-line',
        color: '#f2a52d',
        weight: 3,
        dashArray: '8 8',
        opacity: 0.95
      }).addTo(map);

      var bounds = L.latLngBounds([[guess.lat, guess.lng], [answer.lat, answer.lng]]);
      map.fitBounds(bounds.pad(0.55), { animate: !REDUCED, duration: 0.7 });
      els.map.classList.add('revealed');
    }
    showOverlay(distKm, totalPts, bonus, timedOut, q);
  }

  function arcPoints(a, b) {
    // handle antimeridian: pick the short way around
    var lngDiff = b.lng - a.lng;
    if (lngDiff > 180) lngDiff -= 360;
    if (lngDiff < -180) lngDiff += 360;
    var out = [];
    var steps = 32;
    var midLat = (a.lat + b.lat) / 2;
    var dist = Math.abs(lngDiff) + Math.abs(b.lat - a.lat);
    var lift = Math.min(20, dist * 0.12 + 3); // arc height in degrees
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var lat = a.lat + (b.lat - a.lat) * t + Math.sin(t * Math.PI) * lift;
      lat = Math.min(85, Math.max(-85, lat));
      var lng = a.lng + lngDiff * t;
      out.push([lat, lng]);
    }
    return out;
  }

  function countUp(el, target, suffix) {
    if (REDUCED) { el.textContent = target.toLocaleString('en-US'); return; }
    var start = performance.now();
    var dur = 750;
    function tick(now) {
      var p = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function showOverlay(distKm, totalPts, bonus, timedOut, q) {
    var v = timedOut
      ? { label: 'Time’s up!', cls: 'tier-timeout' }
      : verdictFor(distKm);
    els.verdictBadge.textContent = v.label;
    els.verdictBadge.className = 'verdict-badge ' + v.cls;

    if (timedOut) {
      els.revealDist.innerHTML = 'No guess placed';
    } else {
      els.revealDist.innerHTML = '<span id="revealDistNum">0</span> km away';
      countUp($('revealDistNum'), Math.round(distKm));
    }
    if (timedOut) {
      els.revealPts.textContent = '+0';
      els.revealPts.classList.add('zero');
    } else {
      els.revealPts.textContent = '+' + totalPts.toLocaleString('en-US') + (bonus ? ' (+' + bonus + ' streak)' : '');
      els.revealPts.classList.toggle('zero', totalPts === 0);
    }
    els.revealFact.textContent = q.fact;
    els.btnNext.textContent = state.index + 1 >= ROUND_COUNT ? 'See results →' : 'Next round →';
    els.revealOverlay.hidden = false;
  }

  function addScore(pts) {
    state.score += pts;
    updateScore(state.score, false);
  }

  function updateScore(v, silent) {
    els.hudScore.textContent = v.toLocaleString('en-US');
    els.navScoreValue.textContent = v.toLocaleString('en-US');
    if (!silent) {
      [els.hudScore, els.navScoreValue].forEach(function (el) {
        el.classList.remove('bump');
        void el.offsetWidth;
        el.classList.add('bump');
      });
    }
  }

  function updateStreak() {
    els.hudStreak.textContent = '×' + state.streak;
    els.hudStreakWrap.classList.toggle('hot', state.streak >= 2);
  }

  function nextRound() {
    state.index++;
    if (state.index >= ROUND_COUNT) {
      endGame();
    } else {
      startRound();
    }
  }

  /* ---------------- results ---------------- */
  function titleFor(avgDist, score) {
    if (score >= 7000) return 'Certified Cartographer';
    if (score >= 4500) return 'Seasoned Explorer';
    if (score >= 2500) return 'Certified Traveler';
    if (score >= 1000) return 'Weekend Tourist';
    return 'Armchair Geographer';
  }

  function endGame() {
    stopTimer();
    var total = state.score;
    var bestRound = 0, bullseyes = 0, distSum = 0, distCount = 0;
    state.results.forEach(function (r) {
      if (r.pts > bestRound) bestRound = r.pts;
      if (r.distKm !== null) {
        distSum += r.distKm;
        distCount++;
        if (r.distKm <= 150) bullseyes++;
      }
    });
    var avgDist = distCount ? Math.round(distSum / distCount) : 0;

    els.resultsTitle.textContent = titleFor(avgDist, total);
    countUp(els.finalScore, total);
    els.statBestRound.textContent = bestRound.toLocaleString('en-US');
    els.statAvgDist.textContent = distCount ? avgDist.toLocaleString('en-US') + ' km' : '—';
    els.statBullseyes.textContent = String(bullseyes);
    els.statStreak.textContent = '×' + state.bestStreak;

    // personal best
    var prevBest = getBest(state.mode);
    var isNewBest = total > prevBest;
    if (isNewBest) setBest(state.mode, total);
    els.newBest.hidden = !isNewBest;

    // recap
    els.recapList.innerHTML = '';
    state.results.forEach(function (r, i) {
      var li = document.createElement('li');
      var bull = r.distKm !== null && r.distKm <= 150;
      li.className = bull ? 'r-bullseye' : (r.pts === 0 ? 'r-miss' : '');
      var distText = r.timedOut ? 'timed out' : Math.round(r.distKm).toLocaleString('en-US') + ' km';
      li.innerHTML =
        '<span class="r-num">' + (i + 1) + '</span>' +
        '<span class="r-name">' + escapeHtml(r.q.name) + '<small>' + TYPE_LABELS[r.q.type].toLowerCase() + '</small></span>' +
        '<span class="r-dist">' + distText + '</span>' +
        '<span class="r-pts">' + (r.pts ? '+' + r.pts.toLocaleString('en-US') : '0') + '</span>';
      els.recapList.appendChild(li);
    });

    els.shareFeedback.hidden = true;
    buildConfetti(total >= 1000);
    showScreen(els.screenResults);
  }

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function buildConfetti(show) {
    els.confetti.innerHTML = '';
    if (!show || REDUCED) return;
    var colors = ['#f2542d', '#f2a52d', '#17a398', '#f6efe1', '#e5484d'];
    for (var i = 0; i < 60; i++) {
      var bit = document.createElement('i');
      bit.style.left = (Math.random() * 100) + '%';
      bit.style.background = colors[i % colors.length];
      bit.style.animationDuration = (2.4 + Math.random() * 2.2) + 's';
      bit.style.animationDelay = (Math.random() * 1.6) + 's';
      bit.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      bit.style.width = bit.style.height = (6 + Math.random() * 8) + 'px';
      els.confetti.appendChild(bit);
    }
  }

  function shareScore() {
    var text = 'I scored ' + state.score.toLocaleString('en-US') +
      ' pts in Atlas Trivia (' + MODE_LABELS[state.mode] + ' mode) — ' +
      els.statBullseyes.textContent + ' bullseyes out of ' + ROUND_COUNT +
      '. How well do YOU know the world?';
    function done() {
      els.shareFeedback.hidden = false;
      els.btnShare.textContent = 'Copied!';
      setTimeout(function () { els.btnShare.textContent = 'Copy score'; }, 2000);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { /* noop */ }
    document.body.removeChild(ta);
  }

  /* ---------------- start screen ---------------- */
  function refreshBest() {
    var b = getBestAny();
    if (b.score > 0) {
      els.heroBest.hidden = false;
      els.heroBestScore.textContent = b.score.toLocaleString('en-US');
      els.heroBestMode.textContent = '· ' + MODE_LABELS[b.mode] + ' mode';
    }
  }

  /* ---------------- wiring ---------------- */
  document.querySelectorAll('.mode-card').forEach(function (card) {
    card.addEventListener('click', function () {
      startGame(card.getAttribute('data-mode'));
    });
  });
  els.btnNext.addEventListener('click', nextRound);
  els.btnPlayAgain.addEventListener('click', function () { startGame(state.mode); });
  els.btnChangeMode.addEventListener('click', function () {
    refreshBest();
    showScreen(els.screenStart);
  });
  els.btnShare.addEventListener('click', shareScore);
  $('brandHome').addEventListener('click', function (e) {
    e.preventDefault();
    stopTimer();
    refreshBest();
    showScreen(els.screenStart);
  });

  // keyboard: Enter/Space advances the reveal overlay
  document.addEventListener('keydown', function (e) {
    if (!els.revealOverlay.hidden && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      nextRound();
    }
  });

  refreshBest();
})();
