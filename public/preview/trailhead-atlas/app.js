/* ============ Trailhead Atlas — app.js ============ */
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

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- trail data (8 fictional-but-plausible PNW hikes) ---------- */
  var TRAILS = [
    {
      id: 'misery-ridge',
      name: 'Misery Ridge Loop',
      park: 'Smith Rock State Park, OR',
      difficulty: 'hard',
      dist: 3.7, gain: 1100, time: '2.5–3.5 h', season: 'Mar–Nov',
      pass: 'OR day fee', dogs: 'Leashed',
      lat: 44.3673, lng: -121.1406,
      blurb: 'The name is a dare, and the first half-mile earns it: a steep grunt straight up the spine of Smith Rock’s welded tuff. The payoff is a front-row seat to climbers hanging off Monkey Face and a panorama that stretches from Bachelor to Jefferson on a clear day.',
      notes: [
        ['The climb', 'The first 0.8 miles gain nearly 900 feet on exposed switchbacks. There is no shade and no water — carry both.'],
        ['The descent', 'Drop down the Mesa Verde side and follow the river trail back past the climbing walls. Watch for golden eagles in spring.'],
        ['Timing', 'Start before 9 a.m. in summer; the rock radiates heat like a kiln by noon. Rattlesnakes den near the river trail — give them the right of way.']
      ]
    },
    {
      id: 'mirror-lake',
      name: 'Mirror Lake & Tom Dick Mountain',
      park: 'Mount Hood National Forest, OR',
      difficulty: 'moderate',
      dist: 4.4, gain: 800, time: '2–3 h', season: 'Jun–Oct',
      pass: 'NW Forest Pass', dogs: 'Leashed',
      lat: 45.3032, lng: -121.7856,
      blurb: 'A gentle forest climb to a small subalpine lake where Mount Hood fills the entire horizon — on calm mornings the reflection is postcard-perfect. Push on to the Tom Dick summit for the full 270-degree cascade view.',
      notes: [
        ['The lake', 'Loop the lake shore counter-clockwise for the best reflection angle. Mosquitoes are serious business through mid-July.'],
        ['The summit', 'The extra 0.6 miles to Tom Dick is worth every step — Hood to the east, the Coast Range fading west.'],
        ['Crowds', 'This is one of the most popular hikes near Portland. Weekday mornings feel like a different trail.']
      ]
    },
    {
      id: 'cape-falcon',
      name: 'Cape Falcon Trail',
      park: 'Oswald West State Park, OR',
      difficulty: 'moderate',
      dist: 4.6, gain: 650, time: '2–3 h', season: 'Year-round',
      pass: 'None', dogs: 'Leashed',
      lat: 45.7656, lng: -123.9712,
      blurb: 'A mud-loving coastal classic through towering Sitka spruce that ends on a headland 200 feet above the Pacific. Grey whales pass in December and March; the rest of the year it’s just you, the surf, and the pelicans.',
      notes: [
        ['The mud', 'This trail never truly dries out. Waterproof boots are mandatory October through May — accept it and enjoy.'],
        ['The viewpoint', 'The unfenced headland drops straight to the surf. Keep dogs close and step back from edges in wet grass.'],
        ['Combine it', 'Start at Short Sand Beach and watch the surfers before you climb — the trailhead is steps from the beach path.']
      ]
    },
    {
      id: 'rattlesnake-ledge',
      name: 'Rattlesnake Ledge',
      park: 'Snoqualmie Region, WA',
      difficulty: 'moderate',
      dist: 4.0, gain: 1160, time: '2–3 h', season: 'Year-round',
      pass: 'None', dogs: 'Leashed',
      lat: 47.4355, lng: -121.7689,
      blurb: 'The busiest ledge in Washington, and still worth it. A steady two-mile climb through second-growth fir pops you onto a bare rock prow with Rattlesnake Lake glittering 1,000 feet straight below.',
      notes: [
        ['The edge', 'The ledge is unfenced with sheer drops on three sides. People have died here — stay behind the worn-back rock line.'],
        ['Go higher', 'Most hikers stop at the first ledge. The middle and upper ledges, 1.5 miles further, see a tenth of the traffic.'],
        ['Parking', 'The main lot fills by 8:30 on summer weekends. Overflow parking adds a flat mile each way.']
      ]
    },
    {
      id: 'silver-falls',
      name: 'Trail of Ten Falls',
      park: 'Silver Falls State Park, OR',
      difficulty: 'moderate',
      dist: 7.2, gain: 800, time: '3–4.5 h', season: 'Year-round',
      pass: 'OR day fee', dogs: 'No — trail rule',
      lat: 44.8822, lng: -122.6465,
      blurb: 'The crown jewel of Oregon state parks: a single loop passing ten waterfalls, four of which you walk directly behind on paths carved into the basalt. South Falls pours 177 feet over your head.',
      notes: [
        ['Direction', 'Loop clockwise from South Falls to save the big curtain for last, or counter-clockwise to bank the spectacle early.'],
        ['Short on time?', 'The 2.6-mile Maple Ridge loop covers the three best falls, including the walk-behind at South Falls.'],
        ['Winter bonus', 'Freeze-thaw cycles fringe the falls with ice columns — magical, but the behind-falls sections close when icy. Dogs are not allowed on the canyon trail.']
      ]
    },
    {
      id: 'ape-canyon',
      name: 'Ape Canyon to Plains of Abraham',
      park: 'Mount St. Helens NVM, WA',
      difficulty: 'hard',
      dist: 6.8, gain: 1400, time: '4–5 h', season: 'Jul–Oct',
      pass: 'NW Forest Pass', dogs: 'Leashed',
      lat: 46.1678, lng: -122.0912,
      blurb: 'The best approach to Mount St. Helens that doesn’t require a permit: climb through surviving old growth, then burst onto the blast-zone pumice plains where the mountain’s raw crater looms directly ahead.',
      notes: [
        ['The canyon', 'Ape Canyon itself is a deep lahar-scoured gash from the 1980 eruption — peer in carefully from the rim.'],
        ['The plains', 'The final stretch crosses the otherworldly Plains of Abraham, a wind-scoured pumice flat with zero shade and zero water.'],
        ['Weather', 'The mountain makes clouds. If the crater is hidden, wait twenty minutes — it often burns off by early afternoon.']
      ]
    },
    {
      id: 'cape-lookout',
      name: 'Cape Lookout Trail',
      park: 'Cape Lookout State Park, OR',
      difficulty: 'easy',
      dist: 4.8, gain: 400, time: '2 h', season: 'Year-round',
      pass: 'None', dogs: 'Leashed',
      lat: 45.3485, lng: -123.9756,
      blurb: 'A gentle out-and-back along the spine of a two-mile headland jutting straight into the Pacific. Old-growth spruce overhead, sheer cliffs on both sides, and some of the most reliable whale spotting on the Oregon coast.',
      notes: [
        ['Whales', 'Resident grey whales feed here June through October; migrations peak in late December and March. Bring binoculars.'],
        ['The cliff section', 'A short middle stretch traverses a narrow ridge with steep drops both ways — fine for most, but know your knees.'],
        ['Mud season', 'Like all coast trails, expect boot-sucking mud November through April. The boardwalk sections help.']
      ]
    },
    {
      id: 'dog-mountain',
      name: 'Dog Mountain Loop',
      park: 'Columbia River Gorge, WA',
      difficulty: 'hard',
      dist: 6.9, gain: 2800, time: '4–5.5 h', season: 'Apr–Jun',
      pass: 'NW Forest Pass', dogs: 'Leashed',
      lat: 45.6896, lng: -121.7065,
      blurb: 'The Gorge’s great spring pilgrimage: 2,800 feet of relentless climbing rewarded by balsamroot and paintbrush meadows so dense the whole upper mountain turns gold. On a May weekend, half of Portland is up here for good reason.',
      notes: [
        ['The flowers', 'Peak bloom is usually the first three weeks of May. The meadows above the junction are the show — don’t stop at the lower viewpoint.'],
        ['The climb', 'Take the steeper “difficult” route up and the gentler “less difficult” route down. Your knees will write you a thank-you letter.'],
        ['Permits', 'Weekend permits are required in bloom season and sell out fast. Weekdays before 10 a.m. rarely do.']
      ]
    }
  ];

  var DIFF_COLOR = { easy: '#3e7c4f', moderate: '#c8871e', hard: '#b5422e' };

  /* ---------- elevation profile generation (deterministic per trail) ---------- */
  function seededRand(seed) {
    var s = seed;
    return function () {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }
  function makeProfile(trail) {
    var seed = 0;
    for (var i = 0; i < trail.id.length; i++) seed += trail.id.charCodeAt(i) * (i + 3);
    var rand = seededRand(seed);
    var pts = [];
    var steps = 42;
    var elev = 0;
    var difficultyBias = trail.difficulty === 'hard' ? 1.25 : trail.difficulty === 'easy' ? 0.65 : 1;
    for (var j = 0; j <= steps; j++) {
      var t = j / steps;
      // overall climb shape: up to ~65% of route, then descend/return
      var shape = t < 0.65 ? Math.pow(t / 0.65, 0.8) : 1 - 0.75 * Math.pow((t - 0.65) / 0.35, 1.1);
      if (trail.id === 'silver-falls') shape = 0.4 + 0.55 * Math.sin(t * Math.PI * 2.6) * 0.5 + 0.3 * Math.sin(t * Math.PI);
      var base = trail.gain * shape;
      var wobble = (rand() - 0.42) * trail.gain * 0.09 * difficultyBias;
      var target = Math.max(0, base + wobble);
      elev = elev === 0 ? target : elev * 0.45 + target * 0.55;
      pts.push({ mile: +(t * trail.dist).toFixed(2), elev: Math.round(elev) });
    }
    // normalize so max ~= trail.gain
    var maxE = 0;
    pts.forEach(function (p) { if (p.elev > maxE) maxE = p.elev; });
    var scale = trail.gain / (maxE || 1);
    pts.forEach(function (p) { p.elev = Math.round(p.elev * scale); });
    return pts;
  }
  TRAILS.forEach(function (t) { t.profile = makeProfile(t); });

  /* ---------- state ---------- */
  var state = { diff: 'all', maxDist: 7, selected: TRAILS[0].id };

  /* ---------- nav ---------- */
  var nav = document.getElementById('nav');
  var burger = document.getElementById('navBurger');
  var navLinks = document.getElementById('navLinks');
  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });
  burger.addEventListener('click', function () {
    var open = navLinks.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });
  navLinks.addEventListener('click', function (e) {
    if (e.target.classList.contains('nav-link')) {
      navLinks.classList.remove('open');
      burger.classList.remove('open');
    }
  });

  /* ---------- scrollspy ---------- */
  var sections = ['explorer', 'detail', 'fieldnotes'];
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        document.querySelectorAll('.nav-link').forEach(function (l) {
          l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id);
        });
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(function (id) {
    var el = document.getElementById(id);
    if (el) spy.observe(el);
  });

  /* ---------- reveal ---------- */
  var revealEls = document.querySelectorAll('.section-head, .filter-bar, .detail-card, .note-card');
  revealEls.forEach(function (el) { el.classList.add('reveal'); });
  var ro = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(function (el) { ro.observe(el); });

  /* ---------- hero count-up ---------- */
  function countUp(el) {
    var target = parseInt(el.dataset.count, 10);
    if (reducedMotion) { el.textContent = target.toLocaleString('en-US'); return; }
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-US');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var statsObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.querySelectorAll('.hstat-num').forEach(countUp);
        statsObs.unobserve(en.target);
      }
    });
  }, { threshold: 0.4 });
  var heroStats = document.querySelector('.hero-stats');
  if (heroStats) statsObs.observe(heroStats);

  /* ---------- trail list rendering ---------- */
  var listEl = document.getElementById('trailList');
  var emptyEl = document.createElement('div');
  emptyEl.className = 'list-empty';
  emptyEl.textContent = 'No trails match that filter — try loosening the distance or picking another difficulty.';

  function filteredTrails() {
    return TRAILS.filter(function (t) {
      return (state.diff === 'all' || t.difficulty === state.diff) && t.dist <= state.maxDist;
    });
  }

  function renderList() {
    var visible = filteredTrails();
    listEl.innerHTML = '';
    visible.forEach(function (t) {
      var card = document.createElement('article');
      card.className = 'trail-card pop' + (t.id === state.selected ? ' selected' : '');
      card.dataset.id = t.id;
      card.dataset.difficulty = t.difficulty;
      card.setAttribute('tabindex', '0');
      card.innerHTML =
        '<div class="tc-head"><h3 class="tc-name">' + t.name + '</h3>' +
        '<span class="tc-diff ' + t.difficulty + '">' + t.difficulty + '</span></div>' +
        '<p class="tc-park">' + t.park + '</p>' +
        '<div class="tc-stats"><span><b>' + t.dist + '</b> mi</span>' +
        '<span><b>' + t.gain.toLocaleString('en-US') + '</b> ft</span>' +
        '<span><b>' + t.time + '</b></span></div>';
      card.addEventListener('click', function () { selectTrail(t.id, true); });
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectTrail(t.id, true); }
      });
      card.addEventListener('mouseenter', function () { highlightMarker(t.id, true); });
      card.addEventListener('mouseleave', function () { highlightMarker(t.id, false); });
      listEl.appendChild(card);
    });
    if (visible.length === 0) listEl.appendChild(emptyEl);
    updateCount(visible.length);
    updateMarkers();
  }

  function updateCount(n) {
    var el = document.getElementById('resultCount');
    var numEl = el.querySelector('strong');
    numEl.textContent = n;
    el.childNodes[1].textContent = ' of ' + TRAILS.length + ' trails';
    if (!reducedMotion) {
      numEl.classList.remove('bump');
      void numEl.offsetWidth;
      numEl.classList.add('bump');
    }
  }

  /* ---------- filters ---------- */
  document.getElementById('chipRow').addEventListener('click', function (e) {
    var chip = e.target.closest('.chip');
    if (!chip) return;
    document.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('active'); });
    chip.classList.add('active');
    state.diff = chip.dataset.diff;
    renderList();
  });

  var slider = document.getElementById('distSlider');
  var distLabel = document.getElementById('distLabel');
  function syncSlider() {
    var pct = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
    slider.style.setProperty('--fill', pct + '%');
    distLabel.textContent = (+slider.value).toFixed(1) + ' mi';
  }
  slider.addEventListener('input', function () {
    state.maxDist = +slider.value;
    syncSlider();
    renderList();
  });
  syncSlider();

  /* ---------- leaflet map ---------- */
  var map = null;
  var markers = {};
  var mapEl = document.getElementById('map');

  function makeIcon(diff) {
    return L.divIcon({
      className: 'atlas-pin-wrap',
      html: '<div class="atlas-pin ' + diff + '"></div>',
      iconSize: [26, 30],
      iconAnchor: [13, 28],
      popupAnchor: [0, -26]
    });
  }

  function fallbackMap() {
    mapEl.innerHTML =
      '<div class="map-fallback">' +
      '<svg viewBox="0 0 120 80" aria-hidden="true">' +
      '<path d="M10 70 L42 22 L58 48 L72 30 L110 70 Z" fill="#33503b"/>' +
      '<path d="M36 30 L42 22 L50 32 L44 38 Z" fill="#f7f3ea"/>' +
      '<circle cx="92" cy="18" r="9" fill="#e8b23f"/>' +
      '</svg>' +
      '<p>Map tiles need an internet connection.</p>' +
      '<small>The trail cards on the left still work — click any trail to read its full notes and elevation profile.</small>' +
      '</div>';
  }

  function initMap() {
    if (typeof L === 'undefined') { fallbackMap(); return; }
    try {
      map = L.map(mapEl, { scrollWheelZoom: true }).setView([45.65, -121.95], 7);
      keepMapSized(map);
      var tiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles &copy; Esri — Source: Esri, USGS, NOAA &copy; OpenStreetMap contributors',
        maxZoom: 18
      });
      esriTile(tiles);
      tiles.addTo(map);

      TRAILS.forEach(function (t) {
        var m = L.marker([t.lat, t.lng], { icon: makeIcon(t.difficulty) }).addTo(map);
        m.bindPopup(
          '<span class="pop-name">' + t.name + '</span>' +
          '<span class="pop-meta">' + t.difficulty.toUpperCase() + ' · ' + t.dist + ' mi · ' +
          t.gain.toLocaleString('en-US') + ' ft</span>' +
          '<button class="pop-btn" data-trail="' + t.id + '">View details</button>'
        );
        m.trailId = t.id;
        markers[t.id] = m;
      });

      // delegate popup button clicks
      mapEl.addEventListener('click', function (e) {
        var btn = e.target.closest('.pop-btn');
        if (!btn) return;
        selectTrail(btn.dataset.trail, false);
        document.getElementById('detail').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      });
    } catch (err) {
      fallbackMap();
    }
  }

  function highlightMarker(id, on) {
    var m = markers[id];
    if (!m) return;
    var el = m.getElement();
    if (el) el.classList.toggle('hovered', on);
    if (on && map) {
      var ll = m.getLatLng();
      if (!map.getBounds().pad(-0.15).contains(ll)) {
        map.panTo(ll, { animate: !reducedMotion });
      }
    }
  }

  function updateMarkers() {
    if (!map) return;
    var visibleIds = filteredTrails().map(function (t) { return t.id; });
    TRAILS.forEach(function (t) {
      var m = markers[t.id];
      if (!m) return;
      var shouldShow = visibleIds.indexOf(t.id) !== -1;
      var isOnMap = map.hasLayer(m);
      if (shouldShow && !isOnMap) m.addTo(map);
      if (!shouldShow && isOnMap) { m.closePopup(); map.removeLayer(m); }
    });
  }

  function flyToTrail(t) {
    if (!map) return;
    if (reducedMotion) {
      map.setView([t.lat, t.lng], 10);
    } else {
      map.flyTo([t.lat, t.lng], 10, { duration: 1.1 });
    }
  }

  initMap();

  /* ---------- detail panel ---------- */
  var profSvg = document.getElementById('profileSvg');
  var elevLine = document.getElementById('elevLine');
  var elevArea = document.getElementById('elevArea');
  var crossV = document.getElementById('crossV');
  var crossDot = document.getElementById('crossDot');
  var profWrap = document.getElementById('profileWrap');

  function profilePaths(pts) {
    var W = 640, H = 220, padT = 18, padB = 30, padX = 6;
    var maxE = 1, maxM = pts[pts.length - 1].mile || 1;
    pts.forEach(function (p) { if (p.elev > maxE) maxE = p.elev; });
    function xy(p) {
      return [
        padX + (p.mile / maxM) * (W - padX * 2),
        padT + (1 - p.elev / maxE) * (H - padT - padB)
      ];
    }
    var line = '';
    pts.forEach(function (p, i) {
      var c = xy(p);
      line += (i === 0 ? 'M' : 'L') + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + ' ';
    });
    var area = line + 'L' + (W - padX) + ' ' + (H - padB + 14) + ' L' + padX + ' ' + (H - padB + 14) + ' Z';
    return { line: line, area: area, xy: xy, maxM: maxM };
  }

  var currentProfile = null;

  function drawProfile(t) {
    var res = profilePaths(t.profile);
    elevLine.setAttribute('d', res.line);
    elevArea.setAttribute('d', res.area);
    currentProfile = { pts: t.profile, xy: res.xy, maxM: res.maxM };
    document.getElementById('axEnd').textContent = t.dist + ' mi';

    if (!reducedMotion) {
      var len = elevLine.getTotalLength();
      elevLine.style.transition = 'none';
      elevLine.style.strokeDasharray = len;
      elevLine.style.strokeDashoffset = len;
      void elevLine.getBoundingClientRect();
      elevLine.style.transition = 'stroke-dashoffset 1.2s ease';
      elevLine.style.strokeDashoffset = '0';
      elevArea.style.opacity = '0';
      elevArea.style.transition = 'opacity .9s ease .35s';
      requestAnimationFrame(function () { elevArea.style.opacity = '1'; });
    } else {
      elevLine.style.strokeDasharray = 'none';
      elevLine.style.strokeDashoffset = '0';
      elevArea.style.opacity = '1';
    }
  }

  /* crosshair scrubbing */
  profWrap.addEventListener('mousemove', function (e) {
    if (!currentProfile) return;
    var rect = profSvg.getBoundingClientRect();
    var x = ((e.clientX - rect.left) / rect.width) * 640;
    // find nearest profile point
    var pts = currentProfile.pts;
    var best = null, bestDist = Infinity;
    pts.forEach(function (p) {
      var c = currentProfile.xy(p);
      var d = Math.abs(c[0] - x);
      if (d < bestDist) { bestDist = d; best = { p: p, c: c }; }
    });
    if (!best) return;
    crossV.setAttribute('x1', best.c[0]);
    crossV.setAttribute('x2', best.c[0]);
    crossV.setAttribute('opacity', '1');
    crossDot.setAttribute('cx', best.c[0]);
    crossDot.setAttribute('cy', best.c[1]);
    crossDot.setAttribute('opacity', '1');
    document.getElementById('roDist').textContent = best.p.mile.toFixed(1);
    document.getElementById('roElev').textContent = best.p.elev.toLocaleString('en-US');
  });
  profWrap.addEventListener('mouseleave', function () {
    crossV.setAttribute('opacity', '0');
    crossDot.setAttribute('opacity', '0');
  });

  function selectTrail(id, fly) {
    state.selected = id;
    var t = TRAILS.find(function (x) { return x.id === id; });
    if (!t) return;

    document.getElementById('dPark').textContent = t.park;
    document.getElementById('dName').textContent = t.name;
    var badge = document.getElementById('dBadge');
    badge.textContent = t.difficulty;
    badge.className = 'diff-badge ' + t.difficulty;
    document.getElementById('dBlurb').textContent = t.blurb;
    document.getElementById('dDist').textContent = t.dist;
    document.getElementById('dGain').textContent = t.gain.toLocaleString('en-US');
    document.getElementById('dTime').textContent = t.time;
    document.getElementById('dSeason').textContent = t.season;
    document.getElementById('dPass').textContent = t.pass;
    document.getElementById('dDogs').textContent = t.dogs;

    var notes = document.getElementById('dNotes');
    notes.innerHTML = '<span class="notes-kicker">From our notebook</span>';
    t.notes.forEach(function (n) {
      var h = document.createElement('h4');
      h.textContent = n[0];
      var p = document.createElement('p');
      p.textContent = n[1];
      notes.appendChild(h);
      notes.appendChild(p);
    });

    drawProfile(t);

    document.querySelectorAll('.trail-card').forEach(function (c) {
      c.classList.toggle('selected', c.dataset.id === id);
    });

    if (fly) {
      flyToTrail(t);
      var m = markers[id];
      if (m) setTimeout(function () { m.openPopup(); }, reducedMotion ? 50 : 900);
    }
  }

  /* ---------- toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2100);
  }

  /* ---------- init ---------- */
  renderList();
  selectTrail(TRAILS[0].id, false);
})();
