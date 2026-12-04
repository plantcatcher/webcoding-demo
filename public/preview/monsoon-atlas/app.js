/* ============================================
   MONSOON ATLAS — app.js
   Seasonal scrub engine, Leaflet map, sync layer
   ============================================ */
(function () {
  'use strict';

  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- DATA ---------- */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  var CITIES = [
    {
      name: 'Mumbai', country: 'India', lat: 19.076, lng: 72.8777,
      pop: '21.3 million metro', annual: 2213,
      onset: 'early June', retreat: 'late September',
      monsoon: [[5, 8]],
      rain: [1, 1, 1, 3, 18, 560, 944, 585, 320, 72, 15, 3],
      blurb: 'In the first week of June the city leans toward the Arabian Sea like someone listening at a door. When the monsoon finally bursts it does not arrive politely: the local trains keep running through water on the rails, the dabbawalas re-route their lunch tins, and twenty million people conduct their lives inside a percussion of rain that can drop half a metre in a single July week. Mumbai does not wait out the monsoon. It commutes through it.'
    },
    {
      name: 'Cherrapunji', country: 'India · Meghalaya', lat: 25.284, lng: 91.721,
      pop: '~15,000 in the town', annual: 10707,
      onset: 'late May', retreat: 'October',
      monsoon: [[4, 9]],
      rain: [14, 56, 350, 860, 1290, 2440, 3080, 1835, 1250, 450, 72, 20],
      blurb: 'High on the Khasi Hills, where the flat delta of Bangladesh ends abruptly in a wall of green, the sky simply gives up. Here rain is measured in metres — ten or eleven of them in the wettest years — and the Khasi have answered all that water with patience instead of concrete, guiding the roots of rubber figs across rivers for generations until they harden into living bridges. Neighbouring Mawsynram now officially out-rains it, a rivalry measured in millimetres and argued over in both villages.'
    },
    {
      name: 'Bangkok', country: 'Thailand', lat: 13.7563, lng: 100.5018,
      pop: '10.7 million metro', annual: 1650,
      onset: 'mid May', retreat: 'October',
      monsoon: [[4, 9]],
      rain: [10, 20, 45, 80, 190, 160, 170, 200, 320, 240, 60, 10],
      blurb: 'The Chao Phraya swells, the khlongs thicken and brown, and the city resumes its ancient negotiation with water. Bangkok was built as a city of canals, and every year the monsoon reminds it of the fact: by evening rush hour the streets of the old districts run as shallow rivers, vendors simply raise their charcoal stoves above the flood line, and the traffic — improbably, heroically — never quite stops.'
    },
    {
      name: 'Ho Chi Minh City', country: 'Vietnam', lat: 10.8231, lng: 106.6297,
      pop: '9.3 million metro', annual: 1931,
      onset: 'May', retreat: 'November',
      monsoon: [[4, 10]],
      rain: [8, 4, 15, 55, 190, 310, 295, 270, 325, 265, 115, 35],
      blurb: 'In Saigon the rain keeps appointments. From May onward the downpour arrives on schedule in the middle of the afternoon — a wall of water that sweeps the motorbike tide into doorways and awnings for twenty theatrical minutes, then drains away, steam rising, the city reassembling itself as though nothing happened. September brings the longest, heaviest rains, the kind that fill the gutters of District One faster than they can run.'
    },
    {
      name: 'Manila', country: 'Philippines', lat: 14.5995, lng: 120.9842,
      pop: '14.4 million metro', annual: 2167,
      onset: 'June', retreat: 'October',
      monsoon: [[5, 9]],
      rain: [15, 10, 20, 25, 140, 270, 420, 475, 400, 200, 120, 72],
      blurb: 'They call it the habagat — the southwest wind that hauls the warm Philippine Sea bodily across the metropolis. When it locks in, rain can fall for days without punctuation, the streets of the old districts fill like basins, and typhoons queue offshore in the Pacific to add their own measure. Manila endures the heaviest urban summer in this atlas with a practiced, almost unbothered grace.'
    },
    {
      name: 'Dhaka', country: 'Bangladesh', lat: 23.8103, lng: 90.4125,
      pop: '22.5 million metro', annual: 2068,
      onset: 'June', retreat: 'October',
      monsoon: [[5, 9]],
      rain: [8, 25, 60, 150, 340, 380, 400, 320, 300, 170, 30, 6],
      blurb: 'Nowhere in this atlas do more people live closer to the waterline. The monsoon months turn the Buriganga black and full, send small wooden boats down the flooded lanes of the old city, and test every drain and pump the delta capital owns. Yet for the farmers ringing the city the same water is the year’s entire promise — the difference between flood and famine has always been measured here in inches.'
    },
    {
      name: 'Colombo', country: 'Sri Lanka', lat: 6.9271, lng: 79.8612,
      pop: '2.3 million metro', annual: 2475,
      onset: 'May', retreat: 'November',
      monsoon: [[4, 5], [9, 10]],
      rain: [60, 70, 130, 250, 360, 190, 125, 100, 160, 350, 310, 150],
      blurb: 'Colombo takes its rain in two acts. The southwest monsoon washes the city through May and June; then, after a brief bright intermission, the retreating winds gather moisture over the Bay of Bengal and return the favor in October and November. Between the acts the heat presses down like a wet cloth, the frangipani keeps flowering regardless, and the sea off Galle Face Green never quite calms.'
    },
    {
      name: 'Yangon', country: 'Myanmar', lat: 16.8409, lng: 96.1735,
      pop: '5.6 million metro', annual: 2681,
      onset: 'mid May', retreat: 'October',
      monsoon: [[4, 9]],
      rain: [2, 4, 10, 35, 300, 550, 600, 480, 400, 200, 60, 8],
      blurb: 'The gold of the Shwedagon goes darker, deeper, in the rain. Yangon’s monsoon is a total immersion — months when the sky is a presence rather than a backdrop, when well over two metres of water fall across the season and the great pagoda’s spire drips like the cloud it resembles. In August the rain is not weather; it is the medium the city moves through.'
    }
  ];

  var GLOBAL_MAX = 944; // scaling reference for radius/color (1m+ rain = full deluge)

  /* ---------- HELPERS ---------- */
  function $(id) { return document.getElementById(id); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }

  // interpolate a city's rainfall at fractional month position (cyclic)
  function rainAt(city, pos) {
    var i = Math.floor(pos) % 12;
    var j = (i + 1) % 12;
    var f = pos - Math.floor(pos);
    return lerp(city.rain[i], city.rain[j], f);
  }

  // jade → teal → deep teal color scale
  var C1 = [188, 216, 207], C2 = [47, 133, 119], C3 = [8, 70, 82];
  function rainColor(mm) {
    var t = clamp(mm / GLOBAL_MAX, 0, 1);
    var a, b, u;
    if (t < 0.5) { a = C1; b = C2; u = t / 0.5; }
    else { a = C2; b = C3; u = (t - 0.5) / 0.5; }
    return 'rgb(' + Math.round(lerp(a[0], b[0], u)) + ',' + Math.round(lerp(a[1], b[1], u)) + ',' + Math.round(lerp(a[2], b[2], u)) + ')';
  }
  function rainRadius(mm) { return 4 + Math.sqrt(Math.max(mm, 0)) * 1.15; }

  /* ---------- STATE ---------- */
  var state = {
    pos: 5.0,          // fractional month position, cyclic 0–12
    target: 5,         // integer target when not playing/dragging
    playing: false,
    dragging: false,
    selected: 1        // Cherrapunji by default
  };
  var lastFrame = performance.now();

  /* ---------- HERO RAIN ---------- */
  (function buildRain() {
    var field = $('rainField');
    if (!field || REDUCED) return;
    var html = '';
    for (var i = 0; i < 70; i++) {
      var left = (Math.random() * 100).toFixed(2);
      var dur = (0.9 + Math.random() * 1.3).toFixed(2);
      var delay = (Math.random() * 2.4).toFixed(2);
      var h = 46 + Math.round(Math.random() * 56);
      var op = (0.35 + Math.random() * 0.5).toFixed(2);
      html += '<span class="drop" style="left:' + left + '%;height:' + h + 'px;opacity:' + op +
        ';animation-duration:' + dur + 's;animation-delay:-' + delay + 's"></span>';
    }
    field.innerHTML = html;
  })();

  /* ---------- NAV: frost, burger, scrollspy ---------- */
  var nav = $('nav'), burger = $('navBurger'), navLinks = $('navLinks');
  function onScrollNav() {
    nav.classList.toggle('frosted', window.scrollY > 30);
    spy();
  }
  burger.addEventListener('click', function () {
    var open = navLinks.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  navLinks.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      navLinks.classList.remove('open');
      burger.classList.remove('open');
    }
  });

  var spySections = ['explorer', 'city', 'science'].map(function (id) { return $(id); }).filter(Boolean);
  var spyLinks = Array.prototype.slice.call(navLinks.querySelectorAll('a[data-spy]'));
  var spyTicking = false;
  function spy() {
    if (spyTicking) return;
    spyTicking = true;
    requestAnimationFrame(function () {
      spyTicking = false;
      var y = window.scrollY + 140;
      var current = '';
      spySections.forEach(function (sec) {
        if (sec.offsetTop <= y) current = sec.id;
      });
      spyLinks.forEach(function (a) {
        a.classList.toggle('active', a.getAttribute('data-spy') === current);
      });
    });
  }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  /* ---------- COUNT-UP STATS ---------- */
  (function countUps() {
    var nums = Array.prototype.slice.call(document.querySelectorAll('.stat-num'));
    function finalize(el) {
      el.textContent = (el.getAttribute('data-prefix') || '') + fmt(+el.getAttribute('data-count'));
    }
    if (REDUCED || !('IntersectionObserver' in window)) {
      nums.forEach(finalize);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target;
        var end = +el.getAttribute('data-count');
        var prefix = el.getAttribute('data-prefix') || '';
        var t0 = performance.now();
        var dur = 1500;
        (function step(now) {
          var t = clamp((now - t0) / dur, 0, 1);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = prefix + fmt(end * eased);
          if (t < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.4 });
    nums.forEach(function (n) { io.observe(n); });
  })();

  /* ---------- REVEAL ON SCROLL ---------- */
  (function reveals() {
    if (REDUCED || !('IntersectionObserver' in window)) return;
    var els = document.querySelectorAll('.section-head, .sci-card, .detail-card, .scrubber-block, .explorer-grid');
    els.forEach(function (el) { el.classList.add('reveal'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- SCRUBBER ---------- */
  var track = $('scrubberTrack'), chipsBox = $('scrubberChips'),
      fill = $('scrubberFill'), thumb = $('scrubberThumb'),
      srMonth = $('srMonth'), srNote = $('srNote'),
      playBtn = $('playBtn'), listMonthTag = $('listMonthTag');

  MONTHS_SHORT.forEach(function (m) {
    var d = document.createElement('div');
    d.className = 'chip';
    d.textContent = m;
    chipsBox.appendChild(d);
  });
  var chips = Array.prototype.slice.call(chipsBox.children);

  function seasonNote(m) {
    if (m >= 5 && m <= 8) return 'southwest monsoon';
    if (m >= 2 && m <= 4) return 'the build-up';
    if (m >= 9 && m <= 10) return 'the retreat';
    return 'northeast monsoon';
  }

  function posFromEvent(e) {
    var rect = track.getBoundingClientRect();
    var x = clamp(e.clientX - rect.left, 0, rect.width);
    return (x / rect.width) * 12;
  }
  function stopPlaying() {
    state.playing = false;
    playBtn.classList.remove('playing');
    playBtn.setAttribute('aria-label', 'Play the year');
  }

  track.addEventListener('pointerdown', function (e) {
    state.dragging = true;
    stopPlaying();
    track.setPointerCapture(e.pointerId);
    state.pos = clamp(posFromEvent(e), 0, 11.999);
    state.target = state.pos;
    e.preventDefault();
  });
  track.addEventListener('pointermove', function (e) {
    if (!state.dragging) return;
    state.pos = clamp(posFromEvent(e), 0, 11.999);
    state.target = state.pos;
  });
  function endDrag() {
    if (!state.dragging) return;
    state.dragging = false;
    state.target = Math.round(state.pos) % 12;
  }
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);

  track.addEventListener('keydown', function (e) {
    var cur = Math.round(state.pos) % 12;
    var next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = (cur + 1) % 12;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = (cur + 11) % 12;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = 11;
    if (next !== null) {
      e.preventDefault();
      stopPlaying();
      state.target = next;
    }
  });

  playBtn.addEventListener('click', function () {
    state.playing = !state.playing;
    playBtn.classList.toggle('playing', state.playing);
    playBtn.setAttribute('aria-label', state.playing ? 'Pause the year' : 'Play the year');
    if (!state.playing) state.target = Math.round(state.pos) % 12;
    else {
      // resume from nearest whole month so playback steps cleanly
      state.pos = Math.round(state.pos) % 12;
    }
  });

  /* ---------- CITY LIST + SPARKLINES ---------- */
  var listEl = $('cityList');
  var rowRefs = [];
  var SPARK_W = 96, SPARK_H = 34, SPARK_PAD = 3;

  CITIES.forEach(function (city, idx) {
    var li = document.createElement('li');
    var btn = document.createElement('button');
    btn.className = 'city-row';
    btn.type = 'button';

    var nameblock = document.createElement('span');
    nameblock.className = 'cr-nameblock';
    nameblock.innerHTML = '<span class="cr-name">' + city.name + '</span><span class="cr-country">' + city.country + '</span>';

    var spark = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    spark.setAttribute('class', 'cr-spark');
    spark.setAttribute('viewBox', '0 0 ' + SPARK_W + ' ' + SPARK_H);
    spark.setAttribute('aria-hidden', 'true');
    var max = Math.max.apply(null, city.rain);
    var pts = city.rain.map(function (v, i) {
      var x = SPARK_PAD + (i / 11) * (SPARK_W - SPARK_PAD * 2);
      var y = SPARK_H - SPARK_PAD - Math.sqrt(v / max) * (SPARK_H - SPARK_PAD * 2 - 4);
      return [x, y];
    });
    var pathD = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var area = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    area.setAttribute('d', pathD + ' L' + pts[11][0].toFixed(1) + ' ' + (SPARK_H - SPARK_PAD) + ' L' + pts[0][0].toFixed(1) + ' ' + (SPARK_H - SPARK_PAD) + ' Z');
    area.setAttribute('fill', 'rgba(88,168,146,0.22)');
    var line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    line.setAttribute('d', pathD);
    line.setAttribute('fill', 'none');
    line.setAttribute('stroke', '#58a892');
    line.setAttribute('stroke-width', '1.6');
    line.setAttribute('stroke-linejoin', 'round');
    var marker = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    marker.setAttribute('r', '3');
    marker.setAttribute('fill', '#e9c46a');
    marker.setAttribute('stroke', '#0c3a42');
    marker.setAttribute('stroke-width', '1.2');
    spark.appendChild(area);
    spark.appendChild(line);
    spark.appendChild(marker);

    var mm = document.createElement('span');
    mm.className = 'cr-mm';
    mm.innerHTML = '<b>0</b><span>mm this month</span>';

    btn.appendChild(nameblock);
    btn.appendChild(spark);
    btn.appendChild(mm);
    li.appendChild(btn);
    listEl.appendChild(li);

    rowRefs.push({ btn: btn, marker: marker, mmNum: mm.querySelector('b'), max: max, sparkPts: pts });

    btn.addEventListener('click', function () {
      selectCity(idx, true);
    });
  });

  function updateRows(pos) {
    CITIES.forEach(function (city, idx) {
      var mm = rainAt(city, pos);
      var r = rowRefs[idx];
      r.mmNum.textContent = fmt(mm);
      var x = SPARK_PAD + (clamp(pos, 0, 11) / 11) * (SPARK_W - SPARK_PAD * 2);
      var y = SPARK_H - SPARK_PAD - Math.sqrt(mm / r.max) * (SPARK_H - SPARK_PAD * 2 - 4);
      r.marker.setAttribute('cx', x.toFixed(1));
      r.marker.setAttribute('cy', y.toFixed(1));
    });
  }

  /* ---------- MAP (offline-resilient) ---------- */
  var map = null;
  var markers = [];
  var mapOk = false;

  if (typeof L === 'undefined') {
    $('mapFallback').hidden = false;
  } else {
    try {
      map = L.map('map', {
        center: [18, 95],
        zoom: 4,
        minZoom: 3,
        maxZoom: 12,
        zoomControl: true,
        attributionControl: true
      });
      var tiles = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Tiles © Esri — Source: Esri, USGS, NOAA © OpenStreetMap contributors',
        maxZoom: 12
      });
      tiles.on('tileerror', function () { /* fail quietly — the page keeps working */ });
      tiles.addTo(map);
      mapOk = true;

      CITIES.forEach(function (city, idx) {
        var m = L.circleMarker([city.lat, city.lng], {
          radius: rainRadius(city.rain[5]),
          fillColor: '#2f8577',
          fillOpacity: 0.75,
          color: '#f2f7f5',
          weight: 1.5,
          opacity: 0.9
        }).addTo(map);
        m.bindTooltip(city.name, {
          permanent: true,
          direction: 'top',
          offset: [0, -8],
          className: 'city-label'
        });
        m.on('click', function () {
          selectCity(idx, false);
          m.openPopup();
        });
        m.bindPopup('<span class="pop-name">' + city.name + '</span><span class="pop-mm"></span>');
        markers.push(m);
      });
    } catch (err) {
      $('mapFallback').hidden = false;
      map = null;
      mapOk = false;
    }
  }

  function updateMap(pos, time) {
    if (!mapOk) return;
    CITIES.forEach(function (city, idx) {
      var mm = rainAt(city, pos);
      var baseR = rainRadius(mm);
      // pulse in heavy rain — skip under reduced motion
      if (!REDUCED && mm > 250) {
        baseR += Math.sin(time / 380 + idx * 1.7) * 1.6 * clamp(mm / GLOBAL_MAX, 0.3, 1);
      }
      var mk = markers[idx];
      mk.setRadius(baseR);
      mk.setStyle({ fillColor: rainColor(mm) });
      var pop = mk.getPopup();
      if (pop && pop.isOpen()) {
        var el = pop.getElement();
        if (el) {
          var mmEl = el.querySelector('.pop-mm');
          if (mmEl) mmEl.textContent = fmt(mm) + ' mm in ' + MONTHS[clamp(Math.round(pos) % 12, 0, 11)];
        }
      }
    });
  }

  /* ---------- DETAIL PANEL ---------- */
  var dName = $('dName'), dMeta = $('dMeta'), dAnnual = $('dAnnual'),
      dBlurb = $('dBlurb'), dNotes = $('dNotes'),
      chart = $('detailChart'), chartMonths = $('chartMonths'),
      dChartMonth = $('dChartMonth');

  var CW = 720, CH = 260, PADL = 46, PADR = 14, PADT = 22, PADB = 16;
  var plotW = CW - PADL - PADR, plotH = CH - PADT - PADB;
  var barRefs = [];
  var bandRefs = [];
  var gridBuilt = false;
  var chartMax = 1;
  var SVGNS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVGNS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  // month label row under chart
  MONTHS_SHORT.forEach(function (m) {
    var s = document.createElement('span');
    s.textContent = m;
    chartMonths.appendChild(s);
  });
  var chartMonthEls = Array.prototype.slice.call(chartMonths.children);

  function buildChart(city) {
    chart.innerHTML = '';
    barRefs = [];
    bandRefs = [];
    chartMax = Math.max.apply(null, city.rain) * 1.08;

    // monsoon shaded bands (contiguous ranges)
    city.monsoon.forEach(function (range) {
      var x1 = PADL + (range[0] / 12) * plotW;
      var x2 = PADL + ((range[1] + 1) / 12) * plotW;
      var band = svgEl('rect', {
        x: x1.toFixed(1), y: PADT, width: (x2 - x1).toFixed(1), height: plotH,
        fill: 'rgba(42,132,150,0.10)', rx: 4
      });
      chart.appendChild(band);
      bandRefs.push(band);
    });

    // horizontal gridlines (quarters)
    for (var g = 0; g <= 4; g++) {
      var gy = PADT + plotH - (g / 4) * plotH;
      chart.appendChild(svgEl('line', {
        x1: PADL, x2: CW - PADR, y1: gy, y2: gy,
        stroke: g === 0 ? 'rgba(16,48,47,0.35)' : 'rgba(16,48,47,0.08)',
        'stroke-width': 1
      }));
      var label = svgEl('text', {
        x: PADL - 7, y: gy + 3.5, 'text-anchor': 'end',
        'font-size': 10, fill: '#5b767b', 'font-family': 'Inter, sans-serif'
      });
      label.textContent = fmt(chartMax / 1.08 * (g / 4));
      chart.appendChild(label);
    }

    // bars + value labels
    var slot = plotW / 12;
    var bw = Math.min(34, slot * 0.62);
    city.rain.forEach(function (v, i) {
      var x = PADL + i * slot + (slot - bw) / 2;
      var h = Math.max(1.5, (v / chartMax) * plotH);
      var y = PADT + plotH - h;
      var bar = svgEl('rect', {
        x: x.toFixed(1), y: y.toFixed(1), width: bw.toFixed(1), height: h.toFixed(1),
        rx: 3, 'class': 'dc-bar', fill: '#58a892'
      });
      bar.style.transition = REDUCED ? 'none' : 'y .8s cubic-bezier(.2,.7,.3,1), height .8s cubic-bezier(.2,.7,.3,1), fill .3s';
      chart.appendChild(bar);
      var val = svgEl('text', {
        x: (x + bw / 2).toFixed(1), y: (y - 5).toFixed(1), 'text-anchor': 'middle',
        'font-size': 9.5, fill: '#5b767b', 'font-family': 'Inter, sans-serif',
        'class': 'dc-val'
      });
      val.textContent = fmt(v);
      val.style.transition = REDUCED ? 'none' : 'y .8s cubic-bezier(.2,.7,.3,1)';
      chart.appendChild(val);
      barRefs.push({ bar: bar, val: val, x: x, bw: bw, v: v });
    });

    gridBuilt = true;
    updateChart(state.pos);
  }

  function updateChart(pos) {
    if (!gridBuilt) return;
    var mIdx = clamp(Math.round(pos) % 12, 0, 11);
    barRefs.forEach(function (r, i) {
      var isCur = i === mIdx;
      r.bar.setAttribute('fill', isCur ? '#e9c46a' : (isMonsoonMonth(i) ? '#2a8496' : '#9cc9bc'));
      r.val.setAttribute('fill', isCur ? '#0c3a42' : '#5b767b');
      r.val.setAttribute('font-weight', isCur ? '700' : '400');
    });
    chartMonthEls.forEach(function (el, i) {
      el.classList.toggle('on', i === mIdx);
    });
  }

  var currentCityForChart = null;
  function isMonsoonMonth(i) {
    if (!currentCityForChart) return false;
    return currentCityForChart.monsoon.some(function (range) { return i >= range[0] && i <= range[1]; });
  }

  function renderDetail(city) {
    currentCityForChart = city;
    dName.textContent = city.name;
    dMeta.textContent = city.country + ' · population ' + city.pop;
    dAnnual.textContent = fmt(city.annual);
    dBlurb.textContent = city.blurb;
    dNotes.innerHTML =
      '<span class="note-pill">Onset <b>' + city.onset + '</b></span>' +
      '<span class="note-pill">Retreat <b>' + city.retreat + '</b></span>' +
      '<span class="note-pill">Wettest month <b>' + MONTHS[city.rain.indexOf(Math.max.apply(null, city.rain))] + '</b></span>';
    buildChart(city);
  }

  function selectCity(idx, scroll) {
    state.selected = idx;
    rowRefs.forEach(function (r, i) {
      r.btn.classList.toggle('active', i === idx);
    });
    renderDetail(CITIES[idx]);
    if (mapOk && scroll) {
      map.flyTo([CITIES[idx].lat, CITIES[idx].lng], 5, { duration: REDUCED ? 0 : 1.1 });
      markers[idx].openPopup();
    }
    if (scroll) {
      var detail = $('city');
      if (detail) detail.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    }
  }

  // footer city quick links
  Array.prototype.slice.call(document.querySelectorAll('[data-city-link]')).forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      selectCity(+a.getAttribute('data-city-link'), true);
    });
  });

  /* ---------- MASTER LOOP ---------- */
  var lastMonthShown = -1;

  function frame(now) {
    var dt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;

    if (state.dragging) {
      // pos set directly by pointer handlers
    } else if (state.playing) {
      state.pos += dt; // one month per second
      if (state.pos >= 12) state.pos -= 12;
    } else if (REDUCED) {
      state.pos = state.target;
    } else {
      var diff = state.target - state.pos;
      if (Math.abs(diff) < 0.002) {
        state.pos = state.target;
      } else {
        state.pos += diff * Math.min(1, dt * 9);
      }
    }

    // scrubber visuals
    var frac = clamp(state.pos / 12, 0, 1) * 100;
    fill.style.width = frac + '%';
    thumb.style.left = frac + '%';

    var mIdx = clamp(Math.round(state.pos) % 12, 0, 11);
    if (mIdx !== lastMonthShown) {
      lastMonthShown = mIdx;
      srMonth.textContent = MONTHS[mIdx];
      srNote.textContent = seasonNote(mIdx);
      listMonthTag.textContent = 'in ' + MONTHS[mIdx];
      track.setAttribute('aria-valuenow', mIdx);
      track.setAttribute('aria-valuetext', MONTHS[mIdx]);
      chips.forEach(function (c, i) { c.classList.toggle('on', i === mIdx); });
      updateChart(state.pos);
    }

    updateRows(state.pos);
    updateMap(state.pos, now);

    requestAnimationFrame(frame);
  }

  /* ---------- BOOT ---------- */
  $('year').textContent = new Date().getFullYear();
  selectCity(state.selected, false);
  requestAnimationFrame(frame);
})();
