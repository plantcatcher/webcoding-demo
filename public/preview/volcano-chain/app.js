/* ============================================================
   Volcano Chain — interactive explorer logic
   ============================================================ */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Dataset: 12 volcanoes of the Pacific Ring of Fire ---------- */
  var VOLCANOES = [
    {
      id: 'fuji', name: 'Mount Fuji', lat: 35.3606, lng: 138.7274,
      country: 'Japan', elevation: 3776, type: 'stratovolcano',
      lastEruption: 1707, status: 'dormant', firstRecorded: 781, maxVei: 5,
      timeline: [781, 800, 864, 937, 1083, 1435, 1511, 1707],
      blurb: 'Japan’s highest peak has been silent since the Hōei eruption of 1707, which dropped ash on Edo — modern Tokyo — a hundred kilometres away. That eruption came seven weeks after one of the largest earthquakes in Japanese history, a reminder that in subduction country, fire follows shaking. Fuji is young for its fame: the graceful cone celebrated in woodblock prints is barely ten thousand years old, built over the wrecks of older volcanoes.'
    },
    {
      id: 'sakurajima', name: 'Sakurajima', lat: 31.5855, lng: 130.6572,
      country: 'Japan', elevation: 1117, type: 'stratovolcano',
      lastEruption: 2025, status: 'active', firstRecorded: 708, maxVei: 4,
      timeline: [1914, 1946, 1955, 2009, 2013, 2016, 2020, 2025],
      blurb: 'Sakurajima erupts hundreds of times a year — some years, more than a thousand — dusting the half-million residents of Kagoshima with ash so routinely that schoolchildren wear hard hats on their walk to class. The great 1914 eruption was Japan’s largest of the twentieth century; its lava flows filled the strait and welded the island to the mainland. The volcano has been in near-continuous eruption since 1955, and nobody expects that to change.'
    },
    {
      id: 'pinatubo', name: 'Mount Pinatubo', lat: 15.1429, lng: 120.3496,
      country: 'Philippines', elevation: 1486, type: 'caldera',
      lastEruption: 1991, status: 'dormant', firstRecorded: 1991, maxVei: 6,
      timeline: [1991],
      blurb: 'Pinatubo slept for roughly five centuries, woke with three months of earthquakes, and then in June 1991 produced the second-largest eruption of the twentieth century. Its sulfuric veil circled the planet and cooled global temperatures by about half a degree for over a year. Timely evacuation saved tens of thousands of lives, though monsoon rains mixing with fresh ash killed hundreds more — and the mountain’s crater lake is now, improbably, a tourist attraction.'
    },
    {
      id: 'taal', name: 'Taal', lat: 14.0118, lng: 120.9978,
      country: 'Philippines', elevation: 311, type: 'caldera',
      lastEruption: 2021, status: 'restless', firstRecorded: 1572, maxVei: 4,
      timeline: [1965, 1966, 1967, 1968, 1969, 1977, 2020, 2021],
      blurb: 'Taal is a volcano inside a lake inside a volcano inside a lake — one of the most photogenic nested calderas on Earth, and one of the most dangerous. Its low stature is deceptive: water flashing to steam makes Taal’s eruptions violently explosive, and the 1911 blast killed more than a thousand people. In January 2020 it sent an ash column fifteen kilometres high and lightning crackling through its own plume, evacuating hundreds of thousands.'
    },
    {
      id: 'merapi', name: 'Mount Merapi', lat: -7.5407, lng: 110.4426,
      country: 'Indonesia', elevation: 2910, type: 'stratovolcano',
      lastEruption: 2025, status: 'active', firstRecorded: 1548, maxVei: 4,
      timeline: [1930, 1994, 2001, 2006, 2010, 2014, 2018, 2021],
      blurb: 'The “Mountain of Fire” is Indonesia’s most active volcano, and it looms directly over Yogyakarta and the farms of central Java. Merapi kills not with lava but with glowing avalanches — clouds of ash and gas that race downhill at freeway speeds — and its 2010 eruption forced the evacuation of more than 350,000 people. The mountain is so woven into Javanese cosmology that a royal-appointed guardian still makes offerings at its crater.'
    },
    {
      id: 'krakatoa', name: 'Krakatoa', lat: -6.1021, lng: 105.4231,
      country: 'Indonesia', elevation: 813, type: 'caldera',
      lastEruption: 2025, status: 'active', firstRecorded: 1680, maxVei: 6,
      timeline: [1883, 1927, 1953, 1972, 1992, 2008, 2018, 2025],
      blurb: 'The 1883 destruction of Krakatoa was the loudest sound in recorded history — heard nearly 4,800 kilometres away in the Indian Ocean — and its tsunamis killed more than 36,000 people. The blast’s pressure wave circled the globe seven times. In 1927 a new cone, Anak Krakatau, “child of Krakatoa,” rose from the flooded caldera; in 2018 its flank collapsed into the sea, triggering a tsunami that killed over 400 — proof the child inherits the temper.'
    },
    {
      id: 'sthelens', name: 'Mount St. Helens', lat: 46.1912, lng: -122.1944,
      country: 'United States', elevation: 2549, type: 'stratovolcano',
      lastEruption: 2008, status: 'restless', firstRecorded: 1800, maxVei: 5,
      timeline: [1842, 1847, 1854, 1857, 1980, 1982, 1986, 2004],
      blurb: 'On the morning of May 18, 1980, the entire north face of Mount St. Helens slid away in the largest landslide in recorded history, uncorking a sideways blast that flattened 600 square kilometres of forest in minutes. Fifty-seven people died, and the mountain lost 400 metres of height in a single morning. The crater has been rebuilding itself ever since — dome by dome — and the blast zone is now one of the world’s great open-air ecology experiments.'
    },
    {
      id: 'kilauea', name: 'Kīlauea', lat: 19.4069, lng: -155.2834,
      country: 'United States', elevation: 1247, type: 'shield',
      lastEruption: 2025, status: 'active', firstRecorded: 1823, maxVei: 4,
      timeline: [1959, 1960, 1967, 1969, 1983, 2018, 2020, 2023],
      blurb: 'Kīlauea erupted almost without pause from 1983 to 2018 — thirty-five years of continuous lava, one of the longest eruptions ever documented — building and then destroying entire neighbourhoods along the way. In Hawaiian tradition the crater Halemaʻumaʻu is the home of Pele, goddess of volcanoes, and the mountain behaves like it: unpredictable, generous, and territorial. Its recent crater eruptions have turned the caldera floor into a roiling lava lake within hours of opening.'
    },
    {
      id: 'popocatepetl', name: 'Popocatépetl', lat: 19.0225, lng: -98.6278,
      country: 'Mexico', elevation: 5426, type: 'stratovolcano',
      lastEruption: 2025, status: 'active', firstRecorded: 1345, maxVei: 4,
      timeline: [1519, 1663, 1919, 1947, 1994, 1996, 2000, 2025],
      blurb: '“El Popo” — the Smoking Mountain in Nahuatl — has been puffing, rumbling and occasionally roaring since 1994, within sight of some 25 million people in the Mexico City basin. Aztec records describe eruptions reaching back to the fourteenth century, and legend casts the volcano as a warrior kneeling eternally beside the sleeping princess Iztaccíhuatl, the white ridge next door. Its glacier-clad crater is one of the most closely watched in the Americas.'
    },
    {
      id: 'cotopaxi', name: 'Cotopaxi', lat: -0.6806, lng: -78.4378,
      country: 'Ecuador', elevation: 5897, type: 'stratovolcano',
      lastEruption: 2022, status: 'active', firstRecorded: 1532, maxVei: 4,
      timeline: [1744, 1768, 1853, 1877, 1903, 1942, 2015, 2022],
      blurb: 'Cotopaxi is one of the highest active volcanoes on Earth, a near-perfect snow-capped cone rising almost six kilometres above the Andean plain south of Quito. The ice cap is the problem: eruptions melt it instantly, sending lahars — rivers of mud and ice — tens of kilometres down populated valleys. In 1877 one such lahar travelled over a hundred kilometres to the Pacific, and the mountain’s glaciers have been retreating and grumbling ever since.'
    },
    {
      id: 'ruapehu', name: 'Mount Ruapehu', lat: -39.2817, lng: 175.5681,
      country: 'New Zealand', elevation: 2797, type: 'stratovolcano',
      lastEruption: 2007, status: 'restless', firstRecorded: 1861, maxVei: 3,
      timeline: [1945, 1969, 1975, 1995, 1996, 2006, 2007],
      blurb: 'Ruapehu is the North Island’s highest peak, home to a steaming crater lake that skiers share a mountain with — the ski lifts run right up the flanks of an active volcano. Its crater lake acts as a lid on the vent, and when that lid fails, lahars pour down the valleys: one in 1953 weakened a rail bridge minutes before a night train arrived, killing 151 people in New Zealand’s worst rail disaster. The lake temperature is watched like a fever chart.'
    },
    {
      id: 'villarrica', name: 'Villarrica', lat: -39.4206, lng: -71.9303,
      country: 'Chile', elevation: 2847, type: 'stratovolcano',
      lastEruption: 2024, status: 'active', firstRecorded: 1558, maxVei: 3,
      timeline: [1948, 1964, 1971, 1985, 2015, 2020, 2022, 2024],
      blurb: 'Villarrica keeps one of the few persistent lava lakes on the planet, glowing red at the bottom of its crater above the Chilean lake district — close enough to the resort town of Pucón that residents watch it the way coastal towns watch the sea. It is among Chile’s most active volcanoes, and its 2015 eruption lit the night sky with a kilometre-high lava fountain, forcing thousands to evacuate in the small hours. Climbers still summit it daily, gas masks in their packs.'
    }
  ];

  var TOTAL = VOLCANOES.length;
  var MAX_ELEV = Math.max.apply(null, VOLCANOES.map(function (v) { return v.elevation; }));

  var state = {
    status: 'all',
    type: 'all',
    selectedId: 'fuji'
  };

  var map = null;
  var markers = {}; // id -> L.Marker

  function byId(id) {
    for (var i = 0; i < VOLCANOES.length; i++) {
      if (VOLCANOES[i].id === id) return VOLCANOES[i];
    }
    return null;
  }

  function fmt(n) {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function cap(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  /* ============================================================
     NAV — frosted on scroll, scrollspy, hamburger
     ============================================================ */
  var nav = document.getElementById('siteNav');
  var navLinks = document.getElementById('navLinks');
  var burger = document.getElementById('navBurger');

  function onScrollNav() {
    nav.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  burger.addEventListener('click', function () {
    var open = navLinks.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  navLinks.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      navLinks.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  // scrollspy
  var spyLinks = {};
  navLinks.querySelectorAll('a[data-spy]').forEach(function (a) {
    spyLinks[a.getAttribute('data-spy')] = a;
  });
  if ('IntersectionObserver' in window) {
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          Object.keys(spyLinks).forEach(function (k) {
            spyLinks[k].classList.toggle('is-current', k === entry.target.id);
          });
        }
      });
    }, { rootMargin: '-30% 0px -55% 0px' });
    Object.keys(spyLinks).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spyObserver.observe(el);
    });
  }

  /* ============================================================
     HERO — count-up stats
     ============================================================ */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    if (reducedMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    var dur = 1600;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll('.count');
  if ('IntersectionObserver' in window && !reducedMotion) {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          cObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cObs.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ============================================================
     MAP — Leaflet with offline resilience
     ============================================================ */
  function renderMapFallback() {
    var el = document.getElementById('map');
    if (!el) return;
    el.innerHTML =
      '<div class="map-fallback">' +
        '<svg viewBox="0 0 90 90" aria-hidden="true">' +
          '<path d="M45 14 L74 76 L16 76 Z" fill="none" stroke="#ff6b35" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path d="M45 14 C42 20 47 23 45 29 C49 26 51 20 45 14 Z" fill="#ff6b35"/>' +
          '<path d="M30 76 L38 62 M60 76 L52 62" stroke="#7d92a8" stroke-width="2" opacity=".6"/>' +
          '<circle cx="45" cy="48" r="4" fill="#f0a636"/>' +
        '</svg>' +
        '<strong>Map tiles need an internet connection.</strong>' +
        '<p>The volcano list and profiles below work fully offline — explore the chain from the cards on the left.</p>' +
      '</div>';
  }

  function pinHtml(status) {
    var ring = status === 'active' ? '<span class="pin-ring"></span>' : '';
    return '<span class="pin" data-status="' + status + '">' + ring + '<span class="pin-core"></span></span>';
  }

  function popupHtml(v) {
    return '<div class="popup-name">' + v.name + '</div>' +
      '<div class="popup-stats">' + v.country + ' · ' + fmt(v.elevation) + ' m · last erupted ' + v.lastEruption + '</div>' +
      '<button class="popup-btn" data-popup-id="' + v.id + '">View profile</button>';
  }

  function initMap() {
    var el = document.getElementById('map');
    if (!el) return;
    if (typeof L === 'undefined') {
      renderMapFallback();
      return;
    }
    try {
      map = L.map(el, {
        center: [15, 160],
        zoom: 2,
        minZoom: 2,
        worldCopyJump: true,
        zoomControl: true,
        attributionControl: true
      });
      var tiles = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics',
          maxZoom: 17
        }
      );
      tiles.on('tileerror', function () { /* fail quietly — tiles may be offline */ });
      tiles.addTo(map);

      VOLCANOES.forEach(function (v) {
        var icon = L.divIcon({
          className: 'vpin',
          html: pinHtml(v.status),
          iconSize: [22, 22],
          iconAnchor: [11, 12],
          popupAnchor: [0, -10]
        });
        var m = L.marker([v.lat, v.lng], { icon: icon, title: v.name, riseOnHover: true });
        m.bindPopup(popupHtml(v), { closeButton: true, maxWidth: 230 });
        m.on('click', function () { selectVolcano(v.id, { fromMap: true }); });
        m.on('mouseover', function () { hotCard(v.id, true); });
        m.on('mouseout', function () { hotCard(v.id, false); });
        m.addTo(map);
        markers[v.id] = m;
      });
    } catch (err) {
      map = null;
      renderMapFallback();
    }
  }

  function openPopupFor(v) {
    if (!map || !markers[v.id]) return;
    try { markers[v.id].openPopup(); } catch (e) { /* quiet */ }
  }

  function flyToVolcano(v) {
    if (!map) return;
    var target = [v.lat, v.lng];
    if (reducedMotion) {
      map.setView(target, 8);
      openPopupFor(v);
    } else {
      map.flyTo(target, 8, { duration: 1.2 });
      map.once('moveend', function () { openPopupFor(v); });
    }
  }

  /* ============================================================
     FILTER BAR + VOLCANO LIST
     ============================================================ */
  var listEl = document.getElementById('volcanoList');
  var countEl = document.getElementById('filterCount');

  function matches(v) {
    if (state.status !== 'all' && v.status !== state.status) return false;
    if (state.type !== 'all' && v.type !== state.type) return false;
    return true;
  }

  function filtered() {
    return VOLCANOES.filter(matches);
  }

  function cardHtml(v, idx) {
    return '<button class="vcard" data-card-id="' + v.id + '" data-status="' + v.status + '"' +
      (reducedMotion ? '' : ' style="animation-delay:' + (idx * 45) + 'ms"') + '>' +
      '<span class="vcard-top">' +
        '<span class="vcard-name">' + v.name + '</span>' +
        '<span class="vcard-elev">' + fmt(v.elevation) + ' m</span>' +
      '</span>' +
      '<span class="vcard-meta">' +
        '<span>' + v.country + '</span><span aria-hidden="true">·</span>' +
        '<span class="type-badge">' + v.type + '</span><span aria-hidden="true">·</span>' +
        '<span>last erupted ' + v.lastEruption + '</span><span aria-hidden="true">·</span>' +
        '<span class="status-word ' + v.status + '">' + v.status + '</span>' +
      '</span>' +
    '</button>';
  }

  function renderList() {
    var items = filtered();
    countEl.textContent = 'Showing ' + items.length + ' of ' + TOTAL;
    if (!items.length) {
      listEl.innerHTML =
        '<div class="empty-state">' +
          '<span class="empty-icon" aria-hidden="true">🌋</span>' +
          '<strong>The ring is quiet here</strong>' +
          '<p>No volcano matches both filters — try loosening one of them.</p>' +
        '</div>';
    } else {
      listEl.innerHTML = items.map(cardHtml).join('');
    }
    syncListSelection();

    // sync map markers
    if (map) {
      VOLCANOES.forEach(function (v) {
        var m = markers[v.id];
        if (!m) return;
        var show = matches(v);
        try {
          if (show && !map.hasLayer(m)) m.addTo(map);
          if (!show && map.hasLayer(m)) map.removeLayer(m);
        } catch (e) { /* quiet */ }
      });
    }
  }

  function syncListSelection() {
    listEl.querySelectorAll('.vcard').forEach(function (c) {
      c.classList.toggle('is-selected', c.getAttribute('data-card-id') === state.selectedId);
    });
    if (map) {
      Object.keys(markers).forEach(function (id) {
        var el = markers[id] && markers[id]._icon;
        if (el) el.classList.toggle('is-selected', id === state.selectedId);
      });
    }
  }

  function hotCard(id, on) {
    var c = listEl.querySelector('[data-card-id="' + id + '"]');
    if (c) c.classList.toggle('is-hot', on);
  }
  function hotPin(id, on) {
    if (!map || !markers[id] || !markers[id]._icon) return;
    markers[id]._icon.classList.toggle('is-hot', on);
  }

  // card interactions (delegated)
  listEl.addEventListener('click', function (e) {
    var card = e.target.closest('[data-card-id]');
    if (card) selectVolcano(card.getAttribute('data-card-id'), {});
  });
  listEl.addEventListener('mouseover', function (e) {
    var card = e.target.closest('[data-card-id]');
    if (card) hotPin(card.getAttribute('data-card-id'), true);
  });
  listEl.addEventListener('mouseout', function (e) {
    var card = e.target.closest('[data-card-id]');
    if (card) hotPin(card.getAttribute('data-card-id'), false);
  });

  // filter chips
  document.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var group = chip.getAttribute('data-filter-group');
      var value = chip.getAttribute('data-filter-value');
      state[group] = value;
      document.querySelectorAll('.chip[data-filter-group="' + group + '"]').forEach(function (c) {
        c.classList.toggle('is-on', c === chip);
      });
      renderList();
    });
  });

  /* ============================================================
     DETAIL PANEL
     ============================================================ */
  var elKicker = document.getElementById('pKicker');
  var elName = document.getElementById('pName');
  var elStatus = document.getElementById('pStatus');
  var elBlurb = document.getElementById('pBlurb');
  var elStats = document.getElementById('pStats');
  var elTimeline = document.getElementById('pTimeline');
  var elTimelineNote = document.getElementById('pTimelineNote');
  var elChart = document.getElementById('pChart');

  var TYPE_LABEL = {
    stratovolcano: 'Stratovolcano',
    shield: 'Shield volcano',
    caldera: 'Caldera'
  };

  function statCell(label, value, sub) {
    return '<div class="stat-cell"><dt>' + label + '</dt><dd>' + value +
      (sub ? '<span class="sub">' + sub + '</span>' : '') + '</dd></div>';
  }

  function renderStats(v) {
    elStats.innerHTML =
      statCell('Elevation', fmt(v.elevation) + '<small>m</small>') +
      statCell('Type', TYPE_LABEL[v.type] || cap(v.type)) +
      statCell('Last eruption', v.lastEruption) +
      statCell('Status', cap(v.status)) +
      statCell('First recorded', v.firstRecorded) +
      statCell('Largest known', 'VEI ' + v.maxVei, v.maxVei >= 6 ? 'climate-altering' : v.maxVei >= 5 ? 'very large' : 'major explosive');
  }

  function renderTimeline(v) {
    elTimelineNote.textContent = 'eruption start years, simplified';
    var years = v.timeline.slice().sort(function (a, b) { return a - b; });
    if (!years.length) {
      elTimeline.innerHTML = '<div class="timeline-empty">No dated eruptions in the simplified record.</div>';
      return;
    }
    var min = years[0];
    var max = years[years.length - 1];
    var span = max - min;
    var html = '<div class="timeline-track"></div>';
    years.forEach(function (yr, i) {
      var pct = span === 0 ? 50 : 2 + ((yr - min) / span) * 96;
      var isLast = yr === max;
      html += '<span class="tl-dot' + (isLast ? ' is-major' : '') + '" style="left:' + pct + '%" title="' + yr + (isLast ? ' — most recent' : '') + '"></span>';
      if (i === 0 || i === years.length - 1) {
        html += '<span class="tl-label" style="left:' + pct + '%">' + yr + '</span>';
      }
    });
    elTimeline.innerHTML = html;
  }

  function renderChart(v) {
    var sorted = VOLCANOES.slice().sort(function (a, b) { return b.elevation - a.elevation; });
    var W = 640, H = 190;
    var padX = 10, base = 152, maxH = 118;
    var slot = (W - padX * 2) / sorted.length;
    var barW = Math.min(32, slot - 10);
    var shortNames = {
      fuji: 'Fuji', sakurajima: 'Sakurajima', pinatubo: 'Pinatubo', taal: 'Taal',
      merapi: 'Merapi', krakatoa: 'Krakatoa', sthelens: 'St. Helens', kilauea: 'Kīlauea',
      popocatepetl: 'Popocatépetl', cotopaxi: 'Cotopaxi', ruapehu: 'Ruapehu', villarrica: 'Villarrica'
    };
    var html = '<defs><linearGradient id="barLavaGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#ffa25e"/><stop offset="100%" stop-color="#c2241c"/>' +
      '</linearGradient></defs>';
    // baseline
    html += '<line x1="' + padX + '" y1="' + base + '" x2="' + (W - padX) + '" y2="' + base + '" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>';
    sorted.forEach(function (vv, i) {
      var hi = vv.id === v.id;
      var h = Math.max(4, (vv.elevation / MAX_ELEV) * maxH);
      var x = padX + i * slot + (slot - barW) / 2;
      var y = base - h;
      var delay = reducedMotion ? 0 : i * 35;
      html += '<rect class="bar' + (hi ? ' is-hi' : '') + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) +
        '" width="' + barW + '" height="' + h.toFixed(1) + '" rx="3" style="animation-delay:' + delay + 'ms"/>';
      html += '<text class="bar-value' + (hi ? ' is-hi' : '') + '" x="' + (x + barW / 2).toFixed(1) +
        '" y="' + (y - 6).toFixed(1) + '" text-anchor="middle">' + fmt(vv.elevation) + '</text>';
      html += '<text class="bar-label' + (hi ? ' is-hi' : '') + '" x="' + (x + barW / 2).toFixed(1) +
        '" y="' + (base + 16) + '" text-anchor="middle" transform="rotate(-24 ' + (x + barW / 2).toFixed(1) + ' ' + (base + 16) + ')">' +
        shortNames[vv.id] + '</text>';
    });
    elChart.innerHTML = html;
  }

  function renderDetail(v) {
    elKicker.textContent = v.country + ' · ' + cap(v.type);
    elName.textContent = v.name;
    elStatus.textContent = v.status;
    elStatus.className = 'status-badge ' + v.status;
    elBlurb.textContent = v.blurb;
    renderStats(v);
    renderTimeline(v);
    renderChart(v);
  }

  /* ---------- selection ---------- */
  function selectVolcano(id, opts) {
    var v = byId(id);
    if (!v) return;
    var changed = state.selectedId !== id;
    state.selectedId = id;
    renderDetail(v);
    syncListSelection();
    opts = opts || {};
    if (!opts.fromMap) flyToVolcano(v);
    if (!changed || !opts.fromMap) {
      // keep the selected card visible in the list
      var card = listEl.querySelector('[data-card-id="' + id + '"]');
      if (card && card.scrollIntoView) {
        try { card.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' }); } catch (e) { /* quiet */ }
      }
    }
  }

  // "View profile" buttons inside Leaflet popups (delegated, popup DOM is recreated)
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.popup-btn');
    if (!btn) return;
    var id = btn.getAttribute('data-popup-id');
    selectVolcano(id, { fromMap: true });
    var card = document.getElementById('profileCard');
    if (card) {
      try { card.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' }); } catch (err) { /* quiet */ }
    }
  });

  /* ============================================================
     INIT
     ============================================================ */
  initMap();
  renderList();
  renderDetail(byId(state.selectedId));
  syncListSelection();
})();
