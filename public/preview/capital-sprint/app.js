/* ============================================================
   Capital Sprint — click-the-capital map race
   State machine: idle → countdown → playing → reveal → finished
   ============================================================ */
(function () {
  "use strict";

  /* ---------- Data: 24 capitals, 3 tiers ---------- */
  var CAPITALS = {
    easy: [
      { name: "Paris", country: "France", lat: 48.8566, lng: 2.3522 },
      { name: "London", country: "United Kingdom", lat: 51.5074, lng: -0.1278 },
      { name: "Tokyo", country: "Japan", lat: 35.6762, lng: 139.6503 },
      { name: "Cairo", country: "Egypt", lat: 30.0444, lng: 31.2357 },
      { name: "Ottawa", country: "Canada", lat: 45.4215, lng: -75.6972 },
      { name: "Canberra", country: "Australia", lat: -35.2809, lng: 149.13 },
      { name: "Brasília", country: "Brazil", lat: -15.7939, lng: -47.8828 },
      { name: "Beijing", country: "China", lat: 39.9042, lng: 116.4074 }
    ],
    medium: [
      { name: "Nairobi", country: "Kenya", lat: -1.2921, lng: 36.8219 },
      { name: "Bangkok", country: "Thailand", lat: 13.7563, lng: 100.5018 },
      { name: "Buenos Aires", country: "Argentina", lat: -34.6037, lng: -58.3816 },
      { name: "Warsaw", country: "Poland", lat: 52.2297, lng: 21.0122 },
      { name: "Ankara", country: "Türkiye", lat: 39.9334, lng: 32.8597 },
      { name: "Jakarta", country: "Indonesia", lat: -6.2088, lng: 106.8456 },
      { name: "Mexico City", country: "Mexico", lat: 19.4326, lng: -99.1332 },
      { name: "New Delhi", country: "India", lat: 28.6139, lng: 77.209 }
    ],
    hard: [
      { name: "Ulaanbaatar", country: "Mongolia", lat: 47.8864, lng: 106.9057 },
      { name: "Tashkent", country: "Uzbekistan", lat: 41.2995, lng: 69.2401 },
      { name: "Windhoek", country: "Namibia", lat: -22.5609, lng: 17.0658 },
      { name: "Reykjavík", country: "Iceland", lat: 64.1466, lng: -21.9426 },
      { name: "Astana", country: "Kazakhstan", lat: 51.1694, lng: 71.4491 },
      { name: "Antananarivo", country: "Madagascar", lat: -18.8792, lng: 47.5079 },
      { name: "Asunción", country: "Paraguay", lat: -25.2637, lng: -57.5759 },
      { name: "Kathmandu", country: "Nepal", lat: 27.7172, lng: 85.324 }
    ]
  };

  var ROUNDS_PER_GAME = 10;
  var TIME_LIMITS = { easy: 15, medium: 10, hard: 7 }; // seconds per round
  var DIFF_LABELS = { easy: "Easy 🌱", medium: "Medium 🧭", hard: "Hard 🌋" };
  var BULLSEYE_KM = 50;
  var HIT_KM = 1000; // within this counts as a "hit" for streaks
  var STREAK_BONUS = 1.5;
  var MAX_SCORE = 1000 * ROUNDS_PER_GAME; // theoretical max (no multiplier)
  var REVEAL_AUTO_MS = 2400;

  var REDUCED = false;
  try {
    REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) { /* older browsers — assume motion is fine */ }

  /* ---------- DOM handles ---------- */
  function $(id) { return document.getElementById(id); }
  var el = {
    hud: $("hud"), hudRound: $("hudRound"), targetCapital: $("targetCapital"),
    targetCountry: $("targetCountry"), hudScore: $("hudScore"), streakCount: $("streakCount"),
    hudStreak: $("hudStreak"), timerBar: $("timerBar"), timerNum: $("timerNum"),
    mapDiv: $("map"), mapWrap: $("mapWrap"),
    startOverlay: $("startOverlay"), countOverlay: $("countOverlay"), countNum: $("countNum"),
    revealToast: $("revealToast"), revealDist: $("revealDist"), revealPts: $("revealPts"),
    revealQuip: $("revealQuip"), nextBtn: $("nextBtn"),
    reportOverlay: $("reportOverlay"), reportGrade: $("reportGrade"), reportGradeLabel: $("reportGradeLabel"),
    reportScore: $("reportScore"), reportMeta: $("reportMeta"), reportStats: $("reportStats"),
    reportRounds: $("reportRounds"), pbRibbon: $("pbRibbon"), againBtn: $("againBtn"),
    changeDiffBtn: $("changeDiffBtn"), pbRow: $("pbRow"),
    offlineOverlay: $("offlineOverlay"), soundToggle: $("soundToggle"),
    navBurger: $("navBurger"), navLinks: $("navLinks"), navReportLink: $("navReportLink")
  };

  /* ---------- Sound (Web Audio, tiny synthesized blips) ---------- */
  var soundOn = !REDUCED;
  var audioCtx = null;
  function ensureAudio() {
    if (!soundOn) return null;
    try {
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }
  function blip(freq, dur, type, gainVal, delay) {
    if (!soundOn) return;
    try {
      var ctx = ensureAudio();
      if (!ctx) return;
      var t = ctx.currentTime + (delay || 0);
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(gainVal || 0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
    } catch (e) { /* sound is a garnish, never a blocker */ }
  }
  function sfx(name) {
    if (!soundOn) return;
    try {
      if (name === "click") blip(500, 0.06, "triangle", 0.05);
      else if (name === "count") blip(440, 0.12, "sine", 0.09);
      else if (name === "go") { blip(660, 0.12, "sine", 0.1); blip(880, 0.18, "sine", 0.1, 0.09); }
      else if (name === "tick") blip(880, 0.05, "square", 0.04);
      else if (name === "good") { blip(523, 0.1, "sine", 0.09); blip(659, 0.1, "sine", 0.09, 0.08); blip(784, 0.18, "sine", 0.1, 0.16); }
      else if (name === "bullseye") { blip(523, 0.08, "triangle", 0.1); blip(659, 0.08, "triangle", 0.1, 0.07); blip(784, 0.08, "triangle", 0.1, 0.14); blip(1047, 0.25, "triangle", 0.11, 0.21); }
      else if (name === "meh") { blip(330, 0.15, "sine", 0.07); blip(262, 0.22, "sine", 0.07, 0.1); }
      else if (name === "timeout") { blip(220, 0.3, "sawtooth", 0.05); blip(165, 0.35, "sawtooth", 0.05, 0.12); }
      else if (name === "finish") { blip(523, 0.12, "triangle", 0.09); blip(659, 0.12, "triangle", 0.09, 0.12); blip(784, 0.12, "triangle", 0.09, 0.24); blip(1047, 0.3, "triangle", 0.1, 0.36); }
    } catch (e) { /* silent */ }
  }

  if (el.soundToggle) {
    if (REDUCED) el.soundToggle.classList.add("muted");
    el.soundToggle.setAttribute("aria-pressed", soundOn ? "true" : "false");
    el.soundToggle.addEventListener("click", function () {
      soundOn = !soundOn;
      el.soundToggle.classList.toggle("muted", !soundOn);
      el.soundToggle.setAttribute("aria-pressed", soundOn ? "true" : "false");
      if (soundOn) sfx("click");
    });
  }

  /* ---------- Nav burger ---------- */
  if (el.navBurger && el.navLinks) {
    el.navBurger.addEventListener("click", function () {
      var open = el.navLinks.classList.toggle("open");
      el.navBurger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    el.navLinks.addEventListener("click", function (ev) {
      if (ev.target.tagName === "A") {
        el.navLinks.classList.remove("open");
        el.navBurger.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Personal bests (localStorage) ---------- */
  var PB_KEY = "capital-sprint-best";
  function loadPBs() {
    try {
      return JSON.parse(localStorage.getItem(PB_KEY)) || {};
    } catch (e) { return {}; }
  }
  function savePB(diff, score) {
    try {
      var pbs = loadPBs();
      pbs[diff] = score;
      localStorage.setItem(PB_KEY, JSON.stringify(pbs));
    } catch (e) { /* private mode etc. — fine */ }
  }
  function renderPBs() {
    if (!el.pbRow) return;
    var pbs = loadPBs();
    var html = "";
    ["easy", "medium", "hard"].forEach(function (d) {
      if (typeof pbs[d] === "number") {
        html += '<span class="pb-chip">🏅 ' + DIFF_LABELS[d] + " best: <em>" + pbs[d].toLocaleString() + "</em></span>";
      }
    });
    el.pbRow.innerHTML = html;
  }
  renderPBs();

  /* ---------- Map boot (with offline resilience) ---------- */
  var map = null;
  var mapOK = false;
  var revealLayer = null;

  function bootMap() {
    if (typeof L === "undefined") {
      showOffline();
      return;
    }
    try {
      map = L.map("map", {
        center: [25, 8],
        zoom: 2,
        minZoom: 2,
        maxZoom: 6,
        zoomSnap: 0.5,
        worldCopyJump: true,
        zoomControl: true,
        attributionControl: true
      });
      var tiles = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
        { attribution: "Tiles © Esri — Source: Esri, USGS, NOAA © OpenStreetMap contributors", maxZoom: 6 }
      );
      tiles.on("tileerror", function () { /* missing tiles fail quietly */ });
      tiles.addTo(map);
      revealLayer = L.layerGroup().addTo(map);
      map.on("click", onMapClick);
      mapOK = true;
    } catch (e) {
      showOffline();
    }
  }

  function showOffline() {
    if (el.startOverlay) el.startOverlay.hidden = true;
    if (el.hud) el.hud.hidden = true;
    if (el.offlineOverlay) el.offlineOverlay.hidden = false;
  }

  /* ---------- Helpers ---------- */
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    var R = 6371;
    var dLat = (lat2 - lat1) * Math.PI / 180;
    var dLng = (lng2 - lng1) * Math.PI / 180;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function baseScore(km) {
    if (km <= BULLSEYE_KM) return 1000;
    return Math.max(0, Math.round(1000 * Math.exp(-km / 1500)));
  }

  function fmtKm(km) {
    if (km < 1) return Math.round(km * 1000) + " m";
    return Math.round(km).toLocaleString() + " km";
  }

  function quipFor(km, timedOut) {
    if (timedOut) return "The clock ate that one. It happens to the best sprinters.";
    if (km <= BULLSEYE_KM) return "BULLSEYE! Are you secretly a cartographer?";
    if (km <= 150) return "Basically neighbors!";
    if (km <= 400) return "Same metro area, give or take.";
    if (km <= 900) return "Solid road-trip distance. Respectable!";
    if (km <= 2000) return "Right continent at least. Probably.";
    if (km <= 5000) return "Hmm. Adjacent-ish hemisphere energy.";
    return "Wrong hemisphere, friend. Bold click though.";
  }

  /* ---------- Game state ---------- */
  var state = {
    phase: "idle", // idle | countdown | playing | reveal | finished
    difficulty: null,
    timeLimit: 10,
    queue: [],
    roundIdx: 0,
    score: 0,
    streak: 0,
    results: [],
    rafId: null,
    roundEndTs: 0,
    lastTickSec: null,
    autoAdvanceT: null,
    countdownT: []
  };

  function clearTimers() {
    if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = null; }
    if (state.autoAdvanceT) { clearTimeout(state.autoAdvanceT); state.autoAdvanceT = null; }
    state.countdownT.forEach(clearTimeout);
    state.countdownT = [];
  }

  function buildQueue(diff) {
    var pool = shuffle(CAPITALS[diff]);
    var queue = pool.slice();
    while (queue.length < ROUNDS_PER_GAME) {
      queue = queue.concat(shuffle(CAPITALS[diff]));
    }
    return queue.slice(0, ROUNDS_PER_GAME);
  }

  /* ---------- Flow: pick difficulty → countdown → rounds ---------- */
  function startGame(diff) {
    if (!mapOK) return;
    clearTimers();
    sfx("click");
    state.difficulty = diff;
    state.timeLimit = TIME_LIMITS[diff];
    state.queue = buildQueue(diff);
    state.roundIdx = 0;
    state.score = 0;
    state.streak = 0;
    state.results = [];
    state.phase = "countdown";

    hideAllOverlays();
    if (el.hud) el.hud.hidden = false;
    updateHUD();
    clearRevealArt();

    // countdown 3-2-1
    if (el.countOverlay) {
      el.countOverlay.hidden = false;
      var seq = ["3", "2", "1", "GO!"];
      seq.forEach(function (txt, i) {
        state.countdownT.push(setTimeout(function () {
          if (!el.countNum) return;
          el.countNum.textContent = txt;
          el.countNum.classList.remove("tick");
          // force restart of the pop animation
          void el.countNum.offsetWidth;
          el.countNum.classList.add("tick");
          sfx(txt === "GO!" ? "go" : "count");
        }, i * (REDUCED ? 350 : 800)));
      });
      var total = seq.length * (REDUCED ? 350 : 800);
      state.countdownT.push(setTimeout(function () {
        el.countOverlay.hidden = true;
        beginRound();
      }, total));
    } else {
      beginRound();
    }
  }

  function hideAllOverlays() {
    if (el.startOverlay) el.startOverlay.hidden = true;
    if (el.reportOverlay) el.reportOverlay.hidden = true;
    if (el.countOverlay) el.countOverlay.hidden = true;
    hideToast();
  }

  function beginRound() {
    if (state.roundIdx >= ROUNDS_PER_GAME) { finishGame(); return; }
    state.phase = "playing";
    var target = state.queue[state.roundIdx];
    if (el.hudRound) el.hudRound.textContent = (state.roundIdx + 1) + "/" + ROUNDS_PER_GAME;
    if (el.targetCapital) el.targetCapital.textContent = target.name;
    if (el.targetCountry) el.targetCountry.textContent = target.country;
    hideToast();
    clearRevealArt();
    if (map) {
      try {
        if (REDUCED) map.setView([25, 8], 2, { animate: false });
        else map.setView([25, 8], 2, { animate: true, duration: 0.5 });
      } catch (e) { /* map hiccup — carry on */ }
    }
    startTimer();
  }

  function startTimer() {
    var limitMs = state.timeLimit * 1000;
    state.roundEndTs = performance.now() + limitMs;
    state.lastTickSec = null;
    if (el.timerBar) {
      el.timerBar.style.width = "100%";
      el.timerBar.classList.remove("danger");
    }
    if (el.timerNum) el.timerNum.textContent = state.timeLimit.toFixed(1);

    function frame(now) {
      if (state.phase !== "playing") return;
      var left = state.roundEndTs - now;
      if (left <= 0) {
        paintTimer(0);
        onTimeout();
        return;
      }
      paintTimer(left);
      state.rafId = requestAnimationFrame(frame);
    }
    state.rafId = requestAnimationFrame(frame);
  }

  function paintTimer(leftMs) {
    var frac = Math.max(0, leftMs / (state.timeLimit * 1000));
    var secs = leftMs / 1000;
    if (el.timerBar) {
      el.timerBar.style.width = (frac * 100).toFixed(2) + "%";
      el.timerBar.classList.toggle("danger", secs <= 3);
    }
    if (el.timerNum) el.timerNum.textContent = secs.toFixed(1);
    var whole = Math.ceil(secs);
    if (secs <= 3 && whole !== state.lastTickSec && secs > 0.15) {
      state.lastTickSec = whole;
      sfx("tick");
    }
  }

  function updateHUD() {
    if (el.hudScore) el.hudScore.textContent = state.score.toLocaleString();
    if (el.streakCount) el.streakCount.textContent = state.streak;
    if (el.hudStreak) el.hudStreak.classList.toggle("hot", state.streak >= 3);
  }

  function popScore() {
    if (!el.hudScore || REDUCED) return;
    el.hudScore.classList.remove("pop");
    void el.hudScore.offsetWidth;
    el.hudScore.classList.add("pop");
  }

  /* ---------- Click evaluation ---------- */
  function onMapClick(e) {
    if (state.phase !== "playing") return;
    state.phase = "reveal";
    if (state.rafId) { cancelAnimationFrame(state.rafId); state.rafId = null; }

    var target = state.queue[state.roundIdx];
    var km = haversineKm(e.latlng.lat, e.latlng.lng, target.lat, target.lng);
    var base = baseScore(km);
    var isHit = km <= HIT_KM;
    var bonus = 1;
    if (isHit) {
      state.streak += 1;
      if (state.streak >= 3) bonus = STREAK_BONUS;
    } else {
      state.streak = 0;
    }
    var pts = Math.round(base * bonus);
    state.score += pts;

    sfx(km <= BULLSEYE_KM ? "bullseye" : base >= 500 ? "good" : "meh");

    var result = {
      capital: target.name, country: target.country,
      km: km, pts: pts, base: base, bonus: bonus > 1,
      timedOut: false, guess: { lat: e.latlng.lat, lng: e.latlng.lng },
      target: { lat: target.lat, lng: target.lng }
    };
    state.results.push(result);

    drawReveal(result);
    showToast(result);
    updateHUD();
    popScore();
    scheduleAdvance();
  }

  function onTimeout() {
    if (state.phase !== "playing") return;
    state.phase = "reveal";
    var target = state.queue[state.roundIdx];
    state.streak = 0;
    sfx("timeout");

    var result = {
      capital: target.name, country: target.country,
      km: null, pts: 0, base: 0, bonus: false,
      timedOut: true, guess: null,
      target: { lat: target.lat, lng: target.lng }
    };
    state.results.push(result);

    drawReveal(result);
    showToast(result);
    updateHUD();
    scheduleAdvance();
  }

  /* ---------- Reveal art: pins + dashed line ---------- */
  function pinIcon(kind, label) {
    var html = '<div class="pin pin-' + kind + '">' +
      '<div class="pin-inner"></div>' +
      (label ? '<div class="pin-label">' + label + "</div>" : "") +
      "</div>";
    return L.divIcon({
      className: "",
      html: html,
      iconSize: [30, 46],
      iconAnchor: [15, 4]
    });
  }

  function clearRevealArt() {
    if (revealLayer) {
      try { revealLayer.clearLayers(); } catch (e) { /* noop */ }
    }
  }

  function drawReveal(result) {
    if (!map || !revealLayer) return;
    clearRevealArt();
    try {
      var tLatLng = [result.target.lat, result.target.lng];
      var correct = L.marker(tLatLng, { icon: pinIcon("correct", result.capital), keyboard: false });
      correct.addTo(revealLayer);

      var bounds = [tLatLng];
      if (result.guess) {
        var gLatLng = [result.guess.lat, result.guess.lng];
        L.marker(gLatLng, { icon: pinIcon("guess", "you"), keyboard: false }).addTo(revealLayer);
        L.polyline([tLatLng, gLatLng], {
          color: "#ff5d5d", weight: 3, dashArray: "8 8", opacity: 0.9
        }).addTo(revealLayer);
        bounds.push(gLatLng);
        if (!REDUCED && result.km <= BULLSEYE_KM) confettiAt(tLatLng);
      }
      var b = L.latLngBounds(bounds);
      var fitOpts = { padding: [60, 60], maxZoom: 4 };
      if (REDUCED) { fitOpts.animate = false; }
      map.fitBounds(b, fitOpts);
    } catch (e) { /* reveal art is cosmetic — never fatal */ }
  }

  function confettiAt(latlng) {
    if (!map || !el.mapWrap) return;
    try {
      var pt = map.latLngToContainerPoint(latlng);
      var colors = ["#ff5d5d", "#6d5bd0", "#ffc93c", "#34c77b", "#ffffff"];
      for (var i = 0; i < 22; i++) {
        var bit = document.createElement("div");
        bit.className = "confetti-bit";
        var ang = Math.random() * Math.PI * 2;
        var dist = 46 + Math.random() * 90;
        bit.style.left = pt.x + "px";
        bit.style.top = pt.y + "px";
        bit.style.background = colors[i % colors.length];
        bit.style.setProperty("--dx", Math.cos(ang) * dist + "px");
        bit.style.setProperty("--dy", (Math.sin(ang) * dist - 26) + "px");
        bit.style.setProperty("--rot", (Math.random() * 540 - 270) + "deg");
        el.mapWrap.appendChild(bit);
        (function (node) {
          setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 1000);
        })(bit);
      }
    } catch (e) { /* confetti optional */ }
  }

  /* ---------- Reveal toast ---------- */
  function showToast(result) {
    if (!el.revealToast) return;
    if (result.timedOut) {
      el.revealDist.textContent = "⏰ Time's up!";
      el.revealPts.textContent = "+0";
      el.revealPts.className = "reveal-pts zero";
      el.revealQuip.textContent = quipFor(0, true) + " (" + result.capital + " is pinned in green.)";
    } else {
      el.revealDist.textContent = fmtKm(result.km) + " off";
      el.revealPts.textContent = "+" + result.pts.toLocaleString() + (result.bonus ? " ×1.5🔥" : "");
      el.revealPts.className = "reveal-pts" + (result.pts === 0 ? " zero" : result.bonus ? " bonus" : "");
      el.revealQuip.textContent = quipFor(result.km, false);
    }
    el.nextBtn.textContent = state.roundIdx + 1 >= ROUNDS_PER_GAME ? "See report card 🏁" : "Next round →";
    el.revealToast.hidden = false;
  }

  function hideToast() {
    if (el.revealToast) el.revealToast.hidden = true;
  }

  function scheduleAdvance() {
    if (state.autoAdvanceT) clearTimeout(state.autoAdvanceT);
    state.autoAdvanceT = setTimeout(advanceRound, REDUCED ? REVEAL_AUTO_MS + 1800 : REVEAL_AUTO_MS);
  }

  function advanceRound() {
    if (state.phase !== "reveal") return;
    if (state.autoAdvanceT) { clearTimeout(state.autoAdvanceT); state.autoAdvanceT = null; }
    state.roundIdx += 1;
    sfx("click");
    if (state.roundIdx >= ROUNDS_PER_GAME) finishGame();
    else beginRound();
  }

  /* ---------- Report card ---------- */
  function gradeFor(score) {
    var pct = score / MAX_SCORE;
    if (pct >= 0.85) return ["S", "Absolute legend"];
    if (pct >= 0.65) return ["A", "Sharp shooter"];
    if (pct >= 0.45) return ["B", "Solid navigator"];
    if (pct >= 0.25) return ["C", "Warming up"];
    return ["D", "Tourist tier"];
  }

  function finishGame() {
    state.phase = "finished";
    clearTimers();
    hideToast();
    if (el.hud) el.hud.hidden = true;
    sfx("finish");

    // personal best
    var pbs = loadPBs();
    var prevBest = typeof pbs[state.difficulty] === "number" ? pbs[state.difficulty] : 0;
    var isNewBest = state.score > prevBest;
    if (isNewBest) {
      savePB(state.difficulty, state.score);
      renderPBs();
    }

    // grade
    var g = gradeFor(state.score);
    if (el.reportGrade) {
      el.reportGrade.textContent = g[0];
      el.reportGrade.className = "report-grade grade-" + g[0];
    }
    if (el.reportGradeLabel) el.reportGradeLabel.textContent = g[1];
    if (el.pbRibbon) el.pbRibbon.hidden = !isNewBest;
    if (el.reportMeta) {
      el.reportMeta.textContent = DIFF_LABELS[state.difficulty] + " · " + TIME_LIMITS[state.difficulty] + "s rounds" +
        (isNewBest ? " · beats your old best of " + prevBest.toLocaleString() : prevBest ? " · personal best: " + prevBest.toLocaleString() : "");
    }

    // stats: best / worst / closest
    var played = state.results.filter(function (r) { return !r.timedOut; });
    var best = null, worst = null, closest = null;
    state.results.forEach(function (r) {
      if (!best || r.pts > best.pts) best = r;
      if (!worst || r.pts < worst.pts) worst = r;
    });
    played.forEach(function (r) {
      if (!closest || r.km < closest.km) closest = r;
    });
    if (el.reportStats) {
      var html = "";
      html += '<div class="report-stat best"><strong>' + (best ? esc(best.capital) + " · " + best.pts.toLocaleString() : "—") + "</strong><span>Best round</span></div>";
      html += '<div class="report-stat worst"><strong>' + (worst ? esc(worst.capital) + " · " + worst.pts.toLocaleString() : "—") + "</strong><span>Toughest round</span></div>";
      html += '<div class="report-stat close"><strong>' + (closest ? fmtKm(closest.km) + " — " + esc(closest.capital) : "no clicks landed") + "</strong><span>Closest click of the day</span></div>";
      el.reportStats.innerHTML = html;
    }

    // per-round chips
    if (el.reportRounds) {
      var chips = "";
      state.results.forEach(function (r, i) {
        var cls = "grade-miss";
        if (!r.timedOut) {
          if (r.km <= 150) cls = "grade-great";
          else if (r.km <= 900) cls = "grade-good";
          else if (r.km <= 2500) cls = "grade-ok";
        }
        chips += '<span class="round-chip ' + cls + '" title="' + esc(r.capital) + ", " + esc(r.country) + '">' +
          (i + 1) + ". " + esc(r.capital) +
          ' <span class="rc-dist">' + (r.timedOut ? "⏰ timeout" : fmtKm(r.km)) + " · " + r.pts.toLocaleString() + "pts</span></span>";
      });
      el.reportRounds.innerHTML = chips;
    }

    // show overlay then count up the score
    if (el.reportOverlay) el.reportOverlay.hidden = false;
    countUpScore(state.score);

    // report card nav link jumps to the game area, where the report lives
    if (el.navReportLink) el.navReportLink.setAttribute("href", "#play");
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function countUpScore(target) {
    if (!el.reportScore) return;
    if (REDUCED || target === 0) {
      el.reportScore.textContent = target.toLocaleString();
      return;
    }
    var dur = 1100;
    var start = performance.now();
    function frame(now) {
      var t = Math.min(1, (now - start) / dur);
      var eased = 1 - Math.pow(1 - t, 3);
      el.reportScore.textContent = Math.round(target * eased).toLocaleString();
      if (t < 1 && state.phase === "finished") requestAnimationFrame(frame);
      else el.reportScore.textContent = target.toLocaleString();
    }
    requestAnimationFrame(frame);
  }

  function backToStart() {
    clearTimers();
    state.phase = "idle";
    hideAllOverlays();
    if (el.hud) el.hud.hidden = true;
    clearRevealArt();
    if (el.startOverlay) el.startOverlay.hidden = false;
    if (map) {
      try {
        if (REDUCED) map.setView([25, 8], 2, { animate: false });
        else map.setView([25, 8], 2);
      } catch (e) { /* fine */ }
    }
  }

  /* ---------- Wire up controls ---------- */
  document.querySelectorAll(".diff-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      startGame(btn.getAttribute("data-diff"));
    });
  });

  if (el.nextBtn) el.nextBtn.addEventListener("click", advanceRound);
  if (el.againBtn) el.againBtn.addEventListener("click", function () {
    sfx("click");
    startGame(state.difficulty || "easy");
  });
  if (el.changeDiffBtn) el.changeDiffBtn.addEventListener("click", function () {
    sfx("click");
    backToStart();
  });

  // keyboard shortcuts
  document.addEventListener("keydown", function (ev) {
    if (ev.target && (ev.target.tagName === "INPUT" || ev.target.tagName === "TEXTAREA")) return;
    var key = ev.key;
    if (state.phase === "idle" && el.startOverlay && !el.startOverlay.hidden) {
      if (key === "1") startGame("easy");
      else if (key === "2") startGame("medium");
      else if (key === "3") startGame("hard");
    } else if (state.phase === "reveal") {
      if (key === " " || key === "Enter") {
        ev.preventDefault();
        advanceRound();
      }
    } else if (state.phase === "finished") {
      if (key === "Enter") {
        ev.preventDefault();
        startGame(state.difficulty || "easy");
      }
    }
  });

  /* ---------- Boot ---------- */
  bootMap();
})();
