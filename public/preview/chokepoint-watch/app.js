/* ============================================================
   Chokepoint Watch — interactive dashboard logic
   ============================================================ */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- DATA ---------- */

  var CHOKEPOINTS = [
    {
      id: 'hormuz',
      name: 'Strait of Hormuz',
      type: 'strait',
      risk: 'critical',
      lat: 26.5667,
      lng: 56.25,
      region: 'Persian Gulf · Oman / Iran',
      connects: 'Persian Gulf ↔ Gulf of Oman → Arabian Sea',
      tradeShare: '~21% of global petroleum liquids',
      vesselsDay: 110,
      vesselsYear: '~40,000',
      widthShort: '39 km',
      width: '39 km',
      depth: 'Shipping lanes just 3 km wide each way',
      opened: 'Natural waterway',
      control: 'Oman & Iran (territorial waters)',
      detour: 'None by sea — Saudi and UAE pipelines bypass only a fraction of flow',
      detourDays: 'No sea alternative',
      detourCost: 'Oil shock priced in hours, not days',
      short: 'The world’s most important oil artery: every tanker out of the Gulf squeezes through lanes three kilometres wide, within sight of the Iranian coast.',
      copy: 'Roughly a fifth of the world’s petroleum liquids — some 17 to 20 million barrels a day — transits this funnel between Iran and Oman, most of it bound for Asian refineries. The inbound and outbound lanes are each barely three kilometres wide, and the strait has been a live-fire tension zone since the Tanker War of the 1980s: mined waters, seized ships and drone attacks keep war-risk premiums permanently elevated. There is no sea detour. If Hormuz closes, the oil simply stops moving, and the pipelines across Saudi Arabia and the Emirates cover only a fraction of the flow.'
    },
    {
      id: 'suez',
      name: 'Suez Canal',
      type: 'canal',
      risk: 'critical',
      lat: 30.4167,
      lng: 32.3167,
      region: 'Egypt · Mediterranean–Red Sea',
      connects: 'Mediterranean Sea ↔ Red Sea → Indian Ocean',
      tradeShare: '~12% of global trade, ~30% of containers',
      vesselsDay: 56,
      vesselsYear: '~20,000 (pre-2024)',
      widthShort: '205 m',
      width: '~205 m at narrowest (single lane)',
      depth: '20.1 m draught — Suezmax class',
      opened: 'Opened 1869',
      control: 'Egypt — Suez Canal Authority',
      detour: 'Cape of Good Hope (South Africa)',
      detourDays: '+10–14 days',
      detourCost: '~$1M extra fuel per round trip',
      short: 'The shortest sea road between Europe and Asia — a sea-level ditch dug by hand in the 1860s that still carries roughly an eighth of world trade.',
      copy: 'Cut through the Egyptian desert and opened in 1869, the Suez Canal erased the need to round Africa and never stopped mattering. The world relearned that in March 2021, when the 400-metre container ship Ever Given wedged sideways in a sandstorm and froze an estimated nine billion dollars of trade per day for six days. Then in late 2023, Houthi attacks in the Red Sea pushed most container lines to abandon the canal entirely and sail the long way around Africa — transits fell by more than half within months, a reminder that a canal is only as open as the seas at either end of it.'
    },
    {
      id: 'bab-el-mandeb',
      name: 'Bab el-Mandeb',
      type: 'strait',
      risk: 'critical',
      lat: 12.5833,
      lng: 43.3333,
      region: 'Djibouti / Eritrea / Yemen',
      connects: 'Red Sea ↔ Gulf of Aden → Indian Ocean',
      tradeShare: '~12% of seaborne trade (incl. most Suez traffic)',
      vesselsDay: 62,
      vesselsYear: '~17,000 (pre-2024)',
      widthShort: '26 km',
      width: '26 km',
      depth: 'Two channels split by Perim Island',
      opened: 'Natural waterway',
      control: 'Contested — Yemen, Djibouti, Eritrea coasts',
      detour: 'Cape of Good Hope — same long detour as Suez',
      detourDays: '+10–14 days',
      detourCost: 'War-risk premiums up to ~1% of hull value per transit',
      short: 'The “Gate of Grief” — every ship that wants Suez must first survive this narrow passage between Yemen and the Horn of Africa.',
      copy: 'Its Arabic name means “Gate of Grief,” a nod to dangerous navigation long before modern missiles. Bab el-Mandeb is the southern lock on the Suez system: nothing reaches the canal from Asia without passing within range of the Yemeni coast. When Houthi forces began attacking commercial shipping in November 2023, insurers raised war-risk premiums to as much as one percent of a ship’s hull value per voyage and much of the world’s container fleet simply stopped coming. Naval escort missions have kept the strait technically open — but “technically open” and “commercially viable” turned out to be very different things.'
    },
    {
      id: 'malacca',
      name: 'Strait of Malacca',
      type: 'strait',
      risk: 'high',
      lat: 2.5,
      lng: 101.3,
      region: 'Malaysia / Singapore / Indonesia',
      connects: 'Andaman Sea ↔ Singapore Strait → South China Sea',
      tradeShare: '~25% of world seaborne trade',
      vesselsDay: 260,
      vesselsYear: '~95,000',
      widthShort: '1.5 km',
      width: '1.5 km navigable at narrowest',
      depth: '~25 m — defines the “Malaccamax” ship class',
      opened: 'Natural waterway',
      control: 'Malaysia, Singapore & Indonesia (joint patrols)',
      detour: 'Lombok & Sunda straits (Indonesia)',
      detourDays: '+2–3 days',
      detourCost: '~$200–400k fuel & charter per voyage',
      short: 'The busiest trade artery on Earth — a quarter of everything shipped anywhere squeezes past Singapore through lanes sometimes just a mile wide.',
      copy: 'More trade passes through Malacca than through Suez and Panama combined: oil for China, Korea and Japan, containers for everyone, roughly ninety-five thousand vessel movements a year. The strait was once synonymous with piracy — in the early 2000s armed boarding gangs struck weekly — until Malaysia, Singapore and Indonesia launched coordinated sea and air patrols in 2004 and drove attacks down sharply. The deeper constraint is physical: at its shallowest the bottom sits barely twenty-five metres down, so naval architects worldwide design to the “Malaccamax” limit, and the alternative Indonesian passages add days to every voyage.'
    },
    {
      id: 'panama',
      name: 'Panama Canal',
      type: 'canal',
      risk: 'high',
      lat: 9.08,
      lng: -79.68,
      region: 'Panama · Pacific–Caribbean',
      connects: 'Pacific Ocean ↔ Caribbean Sea → Atlantic',
      tradeShare: '~6% of global maritime trade',
      vesselsDay: 36,
      vesselsYear: '~13,000',
      widthShort: '33.5 m',
      width: 'Locks 33.5 m wide (55 m in new lanes)',
      depth: 'Freshwater — draught cut to 13.4 m in the 2023–24 drought',
      opened: 'Opened 1914',
      control: 'Panama Canal Authority',
      detour: 'Strait of Magellan or Cape Horn',
      detourDays: '+10–14 days',
      detourCost: 'Drought-era auction slots hit ~$4M for a single transit',
      short: 'The lock staircase linking two oceans — a freshwater machine that drought can throttle, as world trade learned in 2023.',
      copy: 'Opened in 1914 after a construction epic that cost tens of thousands of lives, the Panama Canal is not a ditch but a staircase: ships climb twenty-six metres through lock chambers filled with fresh water poured out of Lake Gatún. That design is its weakness. When drought struck in 2023–24, the authority slashed daily transits from thirty-six to twenty-two and cut allowed draughts, forcing carriers to lighten ships or pay millions at auction for scarce slots — one liquid-gas carrier famously bid nearly four million dollars to jump the queue. Climate, not conflict, turned out to be this chokepoint’s sharpest edge.'
    },
    {
      id: 'bosporus',
      name: 'Bosporus Strait',
      type: 'strait',
      risk: 'high',
      lat: 41.1167,
      lng: 29.0667,
      region: 'Türkiye · Istanbul',
      connects: 'Black Sea ↔ Sea of Marmara → Mediterranean',
      tradeShare: '~3% of world oil; Black Sea grain lifeline',
      vesselsDay: 120,
      vesselsYear: '~44,000',
      widthShort: '700 m',
      width: '700 m at narrowest',
      depth: 'Strong currents, sharp turns through a city of 16 million',
      opened: 'Natural waterway',
      control: 'Türkiye, under the 1936 Montreux Convention',
      detour: 'None — the Black Sea’s only exit',
      detourDays: 'No alternative exists',
      detourCost: 'Black Sea ports become landlocked overnight',
      short: 'A river-like channel threading central Istanbul — the only way in or out of the Black Sea for the grain, oil and steel of six nations.',
      copy: 'The Bosporus is barely seven hundred metres across at its tightest bend, yet it is the sole maritime outlet for Ukraine’s grain, Russia’s Novorossiysk oil terminal and every Black Sea port. The 1936 Montreux Convention guarantees merchant passage and limits warships — which is why, days after the full-scale invasion of Ukraine in February 2022, Türkiye closed the straits to belligerent naval vessels and became an instant power broker. Grain exports kept moving only under a negotiated, inspected corridor. There is no bypass and no widening it: the strait runs through the heart of Istanbul, one of the largest cities on Earth.'
    },
    {
      id: 'gibraltar',
      name: 'Strait of Gibraltar',
      type: 'strait',
      risk: 'moderate',
      lat: 35.9667,
      lng: -5.55,
      region: 'Spain / Morocco / Gibraltar (UK)',
      connects: 'Atlantic Ocean ↔ Mediterranean Sea',
      tradeShare: 'The Mediterranean’s only sea gate — ~25% of seaborne trade passes it',
      vesselsDay: 300,
      vesselsYear: '~110,000 transits',
      widthShort: '13 km',
      width: '13 km at narrowest',
      depth: 'Deep water — no draught limit of consequence',
      opened: 'Natural waterway',
      control: 'Spain, Morocco & the UK (Gibraltar)',
      detour: 'None — the Mediterranean has no other ocean exit',
      detourDays: 'No alternative exists',
      detourCost: 'Every Med port from Haifa to Barcelona cut off',
      short: 'Thirteen kilometres between two continents, and the only door into or out of the entire Mediterranean basin.',
      copy: 'Where Europe nearly touches Africa, the Atlantic pours into the Mediterranean — and so does essentially everything the Mediterranean trades. Some three hundred vessel movements a day make Gibraltar one of the densest traffic lanes in the world, yet its risk profile is almost purely political: the water is deep, wide enough for separation schemes, and nobody expects a physical closure. Its leverage lies in being irreplaceable. Should tension ever close it, there is no Cape of Good Hope for the Mediterranean — twenty-one coastal states would simply be sealed inside.'
    },
    {
      id: 'dover',
      name: 'Dover Strait',
      type: 'strait',
      risk: 'moderate',
      lat: 51.0,
      lng: 1.45,
      region: 'United Kingdom / France',
      connects: 'North Sea ↔ English Channel → Atlantic',
      tradeShare: 'The world’s busiest shipping lane by vessel count',
      vesselsDay: 400,
      vesselsYear: '~140,000 incl. ferries',
      widthShort: '33 km',
      width: '33 km at narrowest',
      depth: 'Shallow banks — strict separation schemes',
      opened: 'Natural waterway',
      control: 'UK & France (shared traffic control)',
      detour: 'Westabout around the British Isles',
      detourDays: '+2–4 days',
      detourCost: 'Congestion & delay are the real cost, not closure',
      short: 'Four hundred ships a day cross the Channel’s narrowest neck — the busiest lane on the planet, governed by radar queues rather than cannon.',
      copy: 'On a clear day the white cliffs are visible from France, and between them passes the densest concentration of shipping anywhere: ferries, tankers and container ships threading a mandatory traffic separation scheme around sandbanks, at a rate of one vessel every few minutes. Dover’s bottleneck story is less about closure than friction — when border checks tightened after Brexit, queues of lorries stacked miles deep across Kent, proof that even modest paperwork can clog a chokepoint that war never managed to shut. Its modern custodians are traffic controllers, not navies.'
    },
    {
      id: 'danish',
      name: 'Danish Straits',
      type: 'strait',
      risk: 'moderate',
      lat: 55.7167,
      lng: 12.7,
      region: 'Denmark / Sweden · Øresund & Belts',
      connects: 'North Sea ↔ Baltic Sea',
      tradeShare: 'The Baltic’s only exit — all Russian Baltic oil passes through',
      vesselsDay: 190,
      vesselsYear: '~70,000',
      widthShort: '4 km',
      width: '~4 km at the Øresund narrows',
      depth: '~8 m controlling depth in places — tight draught limits',
      opened: 'Natural waterway',
      control: 'Denmark (international treaties bar closure)',
      detour: 'None — the Baltic has no other outlet',
      detourDays: 'No alternative exists',
      detourCost: 'Baltic ports of nine countries sealed in',
      short: 'A shallow maze of islands and channels guarding the only way out of the Baltic — suddenly central to Europe’s energy politics.',
      copy: 'Everything leaving the Baltic — from Russian crude out of Primorsk to Polish container exports — must thread Denmark’s islands through channels in places only eight metres deep. The straits have been strategic since the Hanseatic League taxed them, but since 2022 they carry a new significance: sanction-evading “shadow fleet” tankers, often elderly and questionably insured, pass within sight of Copenhagen’s suburbs daily. Treaties going back to 1857 forbid Denmark from closing the passage outright, which makes the Danish Straits a rare chokepoint whose openness is written into international law — whatever the weather in geopolitics.'
    }
  ];

  var RISK_LABEL = { critical: 'Critical', high: 'High', moderate: 'Moderate' };

  /* ---------- STATE ---------- */

  var state = {
    type: 'all',
    risks: [],        // empty = all
    selected: 'hormuz'
  };

  var map = null;
  var mapReady = false;
  var markers = {};   // id -> marker

  /* ---------- HELPERS ---------- */

  function $(sel) { return document.querySelector(sel); }
  function el(tag, cls, html) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function filteredList() {
    return CHOKEPOINTS.filter(function (c) {
      var typeOk = state.type === 'all' || c.type === state.type;
      var riskOk = state.risks.length === 0 || state.risks.indexOf(c.risk) !== -1;
      return typeOk && riskOk;
    });
  }

  /* ---------- NAV: scroll, burger, scrollspy ---------- */

  var nav = $('#nav');
  var burger = $('#navBurger');
  var navLinks = $('#navLinks');

  window.addEventListener('scroll', function () {
    nav.classList.toggle('is-scrolled', window.scrollY > 10);
    updateScrollspy();
  }, { passive: true });

  burger.addEventListener('click', function () {
    var open = navLinks.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  navLinks.addEventListener('click', function (e) {
    if (e.target.closest('a')) {
      navLinks.classList.remove('is-open');
      burger.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  var spySections = ['explorer', 'briefing', 'anatomy'];
  function updateScrollspy() {
    var pos = window.scrollY + 120;
    var current = null;
    spySections.forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec && sec.offsetTop <= pos) current = id;
    });
    document.querySelectorAll('.nav-link').forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('data-spy') === current);
    });
  }

  /* ---------- COUNT-UP STATS ---------- */

  function countUp(node) {
    var target = parseFloat(node.getAttribute('data-target'));
    var decimals = parseInt(node.getAttribute('data-decimals') || '0', 10);
    if (reducedMotion) {
      node.textContent = target.toFixed(decimals);
      return;
    }
    var duration = 1500;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      node.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window && !reducedMotion) {
    var statObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          countUp(entry.target);
          statObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('.count').forEach(function (n) { statObserver.observe(n); });
  } else {
    document.querySelectorAll('.count').forEach(countUp);
  }

  /* ---------- LIST RENDERING ---------- */

  var listEl = $('#cpList');

  function renderList() {
    var items = filteredList();
    listEl.innerHTML = '';

    if (items.length === 0) {
      var empty = el('div', 'cp-empty');
      empty.innerHTML = '<strong>No chokepoints on this bearing.</strong>Loosen a filter or two — the sea lanes are all still out there.';
      listEl.appendChild(empty);
    } else {
      items.forEach(function (c, i) {
        var card = el('button', 'cp-card risk-' + c.risk + (c.id === state.selected ? ' is-selected' : ''));
        card.setAttribute('data-id', c.id);
        card.style.animationDelay = (i * 45) + 'ms';
        card.innerHTML =
          '<div class="cp-card-top">' +
            '<h3>' + esc(c.name) + '</h3>' +
            '<span class="cp-type">' + (c.type === 'canal' ? 'Canal' : 'Strait') + '</span>' +
          '</div>' +
          '<p class="cp-region">' + esc(c.region) + ' · risk: ' + RISK_LABEL[c.risk] + '</p>' +
          '<div class="cp-card-stats">' +
            '<div class="cp-mini cp-mini-key"><b>' + esc(c.tradeShare.split(',')[0]) + '</b><span>of trade</span></div>' +
            '<div class="cp-mini"><b>' + esc(c.widthShort) + '</b><span>narrowest</span></div>' +
            '<div class="cp-mini"><b>~' + c.vesselsDay + '</b><span>ships / day</span></div>' +
          '</div>';
        card.addEventListener('click', function () {
          select(c.id, { fly: true, openPopup: true });
        });
        card.addEventListener('mouseenter', function () { setPinHot(c.id, true); });
        card.addEventListener('mouseleave', function () { setPinHot(c.id, false); });
        listEl.appendChild(card);
      });
    }

    var total = CHOKEPOINTS.length;
    $('#filterCount').textContent = 'Showing ' + items.length + ' of ' + total + ' chokepoints';
  }

  function refreshCardSelection() {
    listEl.querySelectorAll('.cp-card').forEach(function (card) {
      card.classList.toggle('is-selected', card.getAttribute('data-id') === state.selected);
    });
  }

  /* ---------- MAP ---------- */

  function initMap() {
    var mapEl = document.getElementById('map');

    if (typeof L === 'undefined') {
      renderOfflineMap(mapEl);
      return;
    }

    try {
      map = L.map('map', {
        center: [25, 30],
        zoom: 2,
        minZoom: 2,
        maxZoom: 16,
        worldCopyJump: true,
        zoomControl: true,
        attributionControl: true
      });
      if (map.attributionControl) map.attributionControl.setPrefix(false);

      var tiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles © Esri — Source: GEBCO, NOAA, National Geographic',
        maxZoom: 16
      });
      tiles.on('tileerror', function () { /* offline tiles fail quietly */ });
      tiles.addTo(map);

      map.on('popupopen', function (e) {
        var btn = e.popup.getElement().querySelector('[data-brief]');
        if (btn) {
          btn.addEventListener('click', function () {
            select(btn.getAttribute('data-brief'), { fly: false });
            document.getElementById('briefing').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
          });
        }
      });

      mapReady = true;
      renderMarkers();
    } catch (err) {
      renderOfflineMap(mapEl);
    }
  }

  function renderOfflineMap(mapEl) {
    mapEl.innerHTML =
      '<div class="map-offline">' +
        '<svg viewBox="0 0 96 96" fill="none" aria-hidden="true">' +
          '<circle cx="48" cy="48" r="34" stroke="currentColor" stroke-width="2" stroke-dasharray="4 6"/>' +
          '<path d="M48 20v56" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>' +
          '<circle cx="48" cy="26" r="5" stroke="currentColor" stroke-width="2.5"/>' +
          '<path d="M30 40h36" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>' +
          '<path d="M27 52c0 14 10 21 21 21s21-7 21-21" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>' +
          '<path d="M14 84c4-3.5 8-3.5 12 0s8 3.5 12 0 8-3.5 12 0 8 3.5 12 0 8-3.5 12 0" class="accent-stroke" stroke-width="2" stroke-linecap="round"/>' +
          '<path d="M70 30l8-8M78 22l-1 7M78 22l-7 1" class="accent-stroke" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>' +
        '<strong>Map tiles need an internet connection.</strong>' +
        '<p>The live chart of the lanes could not be loaded — but every briefing, figure and comparison below works fully offline.</p>' +
        '<span class="mono-note">9 chokepoints · positions catalogued</span>' +
      '</div>';
  }

  function makeIcon(c) {
    var cls = 'cw-pin risk-' + c.risk + (c.risk === 'critical' ? ' is-pulse' : '') + (c.id === state.selected ? ' is-selected' : '');
    return L.divIcon({
      className: 'cw-pin-wrap',
      html: '<span class="' + cls + '" data-pin="' + c.id + '"></span>',
      iconSize: [24, 24],
      iconAnchor: [3, 22],
      popupAnchor: [9, -20]
    });
  }

  function popupHtml(c) {
    return '<div class="cw-pop">' +
      '<h4>' + esc(c.name) + '</h4>' +
      '<p>' + esc(c.tradeShare) + ' · ~' + c.vesselsDay + ' ships/day</p>' +
      '<button type="button" data-brief="' + c.id + '">Read the briefing</button>' +
    '</div>';
  }

  function renderMarkers() {
    if (!mapReady) return;
    Object.keys(markers).forEach(function (id) {
      map.removeLayer(markers[id]);
    });
    markers = {};

    filteredList().forEach(function (c) {
      var marker = L.marker([c.lat, c.lng], { icon: makeIcon(c), title: c.name });
      marker.bindPopup(popupHtml(c), { closeButton: true, maxWidth: 240 });
      marker.on('mouseover', function () { setCardHot(c.id, true); });
      marker.on('mouseout', function () { setCardHot(c.id, false); });
      marker.on('click', function () {
        select(c.id, { fly: false });
      });
      marker.addTo(map);
      markers[c.id] = marker;
    });
  }

  function setPinHot(id, on) {
    var pin = document.querySelector('[data-pin="' + id + '"]');
    if (pin) pin.classList.toggle('is-hot', on);
  }
  function setCardHot(id, on) {
    var card = listEl.querySelector('[data-id="' + id + '"]');
    if (card) card.classList.toggle('is-hot', on);
  }

  function refreshPinSelection() {
    if (!mapReady) return;
    document.querySelectorAll('[data-pin]').forEach(function (pin) {
      pin.classList.toggle('is-selected', pin.getAttribute('data-pin') === state.selected);
    });
  }

  /* ---------- SELECTION & BRIEFING ---------- */

  function select(id, opts) {
    opts = opts || {};
    state.selected = id;
    var c = CHOKEPOINTS.filter(function (x) { return x.id === id; })[0];
    if (!c) return;

    refreshCardSelection();
    refreshPinSelection();
    renderBriefing(c);

    if (mapReady) {
      if (opts.fly) {
        if (reducedMotion) {
          map.setView([c.lat, c.lng], 6);
        } else {
          map.flyTo([c.lat, c.lng], 6, { duration: 1.4 });
        }
      }
      if (opts.openPopup && markers[id]) {
        markers[id].openPopup();
      }
    }
  }

  function renderBriefing(c) {
    $('#briefRegion').textContent = c.region;
    $('#briefName').textContent = c.name;
    $('#briefConnects').textContent = c.connects;

    var badge = $('#briefRisk');
    badge.textContent = RISK_LABEL[c.risk] + ' risk';
    badge.className = 'risk-badge risk-' + c.risk;

    $('#briefCopy').textContent = c.copy;

    var stats = [
      [c.tradeShare, 'Share of trade'],
      [c.vesselsYear, 'Vessels per year'],
      [c.width, 'Narrowest width'],
      [c.depth, 'Depth / draught'],
      [c.opened, 'Opened / status'],
      [c.control, 'Controlled by']
    ];
    var grid = $('#briefGrid');
    grid.innerHTML = stats.map(function (pair) {
      return '<div class="brief-stat"><b>' + esc(pair[0]) + '</b><span>' + esc(pair[1]) + '</span></div>';
    }).join('');

    $('#impactDetour').textContent = c.detour;
    $('#impactDays').textContent = c.detourDays;
    $('#impactCost').textContent = c.detourCost;

    renderChart(c.id);
  }

  /* ---------- COMPARATIVE BAR CHART ---------- */

  var chartSvg = $('#barChart');

  function renderChart(selectedId) {
    var sorted = CHOKEPOINTS.slice().sort(function (a, b) { return b.vesselsDay - a.vesselsDay; });
    var maxV = sorted[0].vesselsDay;
    var W = chartSvg.clientWidth || chartSvg.parentNode.clientWidth || 700;
    var rowH = 34;
    var padTop = 6;
    var H = padTop + sorted.length * rowH + 4;
    var labelW = Math.max(108, Math.min(168, W * 0.26));
    var valueW = 46;
    var barArea = W - labelW - valueW - 20;
    var barH = 16;

    chartSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    chartSvg.setAttribute('width', W);
    chartSvg.setAttribute('height', H);
    chartSvg.innerHTML = '';

    var ns = 'http://www.w3.org/2000/svg';
    var rects = [];

    sorted.forEach(function (c, i) {
      var y = padTop + i * rowH;
      var active = c.id === selectedId;
      var g = document.createElementNS(ns, 'g');
      g.setAttribute('class', 'bar-row');
      g.setAttribute('data-id', c.id);

      var label = document.createElementNS(ns, 'text');
      label.setAttribute('x', 0);
      label.setAttribute('y', y + barH - 2);
      label.setAttribute('class', 'bar-label' + (active ? ' is-active' : ''));
      label.textContent = c.name.replace('Strait of ', '');
      g.appendChild(label);

      var rect = document.createElementNS(ns, 'rect');
      var targetW = Math.max(4, (c.vesselsDay / maxV) * barArea);
      rect.setAttribute('x', labelW);
      rect.setAttribute('y', y);
      rect.setAttribute('height', barH);
      rect.setAttribute('rx', 4);
      rect.setAttribute('class', 'bar-rect' + (active ? ' is-active' : ''));
      rect.style.width = '0px';
      g.appendChild(rect);

      var val = document.createElementNS(ns, 'text');
      val.setAttribute('x', labelW + barArea + 12);
      val.setAttribute('y', y + barH - 3);
      val.setAttribute('class', 'bar-value' + (active ? ' is-active' : ''));
      val.textContent = '~' + c.vesselsDay;
      g.appendChild(val);

      chartSvg.appendChild(g);
      rects.push({ rect: rect, w: targetW });

      g.addEventListener('click', function () {
        select(c.id, { fly: true });
      });
    });

    if (reducedMotion) {
      rects.forEach(function (r) { r.rect.style.width = r.w + 'px'; });
    } else {
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          rects.forEach(function (r) { r.rect.style.width = r.w + 'px'; });
        });
      });
    }
  }

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { renderChart(state.selected); }, 180);
  });

  /* ---------- FILTERS ---------- */

  document.querySelectorAll('[data-filter-type]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      state.type = chip.getAttribute('data-filter-type');
      document.querySelectorAll('[data-filter-type]').forEach(function (x) {
        x.classList.toggle('is-active', x === chip);
      });
      applyFilters();
    });
  });

  document.querySelectorAll('[data-filter-risk]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var risk = chip.getAttribute('data-filter-risk');
      var idx = state.risks.indexOf(risk);
      if (idx === -1) {
        state.risks.push(risk);
        chip.classList.add('is-active');
      } else {
        state.risks.splice(idx, 1);
        chip.classList.remove('is-active');
      }
      applyFilters();
    });
  });

  function applyFilters() {
    renderList();
    renderMarkers();
    refreshPinSelection();
  }

  /* ---------- MISC ---------- */

  $('#year').textContent = String(new Date().getFullYear());

  /* ---------- INIT ---------- */

  renderList();
  initMap();
  renderBriefing(CHOKEPOINTS[0]);
  updateScrollspy();
})();
