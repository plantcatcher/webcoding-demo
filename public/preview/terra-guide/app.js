/* ═══ Terra Guide — interactions ═══ */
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

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Wonder registry (read from DOM) ── */
  var CAT_LABEL = { salt: 'Salt & Stone', water: 'Water', canyon: 'Canyon', karst: 'Karst', island: 'Island' };
  var wonders = Array.prototype.map.call(document.querySelectorAll('.wonder'), function (el) {
    return {
      el: el,
      id: el.id,
      cat: el.dataset.cat,
      lat: parseFloat(el.dataset.lat),
      lng: parseFloat(el.dataset.lng),
      zoom: parseInt(el.dataset.zoom, 10) || 10,
      name: el.querySelector('h3').textContent,
      country: el.querySelector('.w-kicker').textContent.split('·').pop().trim(),
      coords: el.querySelector('.w-coords').textContent.split('—')[0].trim()
    };
  });

  /* ── Nav scroll state ── */
  var nav = document.getElementById('siteNav');
  function onScrollNav() { nav.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScrollNav, { passive: true });
  onScrollNav();

  /* ── Hero count-ups ── */
  var stats = document.querySelectorAll('#heroStats [data-count]');
  function countUp(el) {
    var target = parseInt(el.dataset.count, 10);
    if (reduced) { el.textContent = target; return; }
    var start = null, dur = 1500;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var statsIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { countUp(en.target); statsIO.unobserve(en.target); }
    });
  }, { threshold: 0.4 });
  stats.forEach(function (el) { statsIO.observe(el); });

  /* ── Map setup ── */
  var mapEl = document.getElementById('map');
  var fallback = document.getElementById('mapFallback');
  var map = null, layers = {}, activeLayer = 'sat', markers = {};
  var hasLeaflet = typeof L !== 'undefined';

  function pinIcon() {
    return L.divIcon({
      className: 'wonder-pin',
      html: '<div class="pin-ring"></div>',
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      popupAnchor: [0, -14]
    });
  }

  if (hasLeaflet) {
    try {
      map = L.map(mapEl, {
        center: [15, 10],
        zoom: 2,
        zoomControl: false,
        attributionControl: true,
        scrollWheelZoom: false,
        worldCopyJump: true
      });
      keepMapSized(map);
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      layers.sat = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { attribution: 'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics', maxZoom: 18 }
      );
      layers.map = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        { attribution: 'Tiles &copy; Esri — Source: Esri, HERE, Garmin, &copy; OpenStreetMap contributors', maxZoom: 19 }
      );
      layers.sat.addTo(map);

      // offline resilience: if tiles consistently fail while offline, show the styled fallback
      var tileErrs = 0, tileOk = 0, tilesFailed = false;
      function onTileError() {
        tileErrs++;
        if (tilesFailed || tileOk > 0) return;
        if (tileErrs >= 5 && !navigator.onLine) {
          tilesFailed = true;
          fallback.hidden = false;
        }
      }
      function onTileLoad() { tileOk++; }
      layers.sat.on('tileerror', onTileError);
      layers.map.on('tileerror', onTileError);
      esriTile(layers.sat);
      esriTile(layers.map);
      layers.sat.on('tileload', onTileLoad);
      layers.map.on('tileload', onTileLoad);

      wonders.forEach(function (w) {
        var m = L.marker([w.lat, w.lng], { icon: pinIcon(), title: w.name }).addTo(map);
        var catLabel = CAT_LABEL[w.cat] || w.cat;
        m.bindPopup(
          '<div class="pop-kicker">' + catLabel + '</div>' +
          '<div class="pop-name">' + w.name + '</div>' +
          '<div class="pop-country">' + w.country + '</div>' +
          '<button class="pop-link" data-target="' + w.id + '" type="button">Read the story &darr;</button>',
          { closeButton: true, maxWidth: 240 }
        );
        markers[w.id] = m;
      });

      // delegate "Read the story" clicks inside popups
      mapEl.addEventListener('click', function (e) {
        var btn = e.target.closest('.pop-link');
        if (!btn) return;
        var target = document.getElementById(btn.dataset.target);
        if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      });
    } catch (err) {
      hasLeaflet = false;
    }
  }

  if (!hasLeaflet) {
    mapEl.style.display = 'none';
    fallback.hidden = false;
  }

  /* ── Layer toggle ── */
  var toggle = document.getElementById('layerToggle');
  toggle.addEventListener('click', function (e) {
    var btn = e.target.closest('.lt-btn');
    if (!btn || !map) return;
    var which = btn.dataset.layer;
    if (which === activeLayer) return;
    activeLayer = which;
    toggle.querySelectorAll('.lt-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
    map.removeLayer(which === 'sat' ? layers.map : layers.sat);
    layers[which].addTo(map);
  });

  /* ── Readout + travel ── */
  var roName = document.getElementById('roName');
  var roCoords = document.getElementById('roCoords');
  var currentId = null;

  function travelTo(w, openPopup) {
    currentId = w.id;
    roName.textContent = w.name;
    roCoords.textContent = w.coords;
    document.querySelectorAll('.wonder').forEach(function (el) {
      el.classList.toggle('current', el.id === w.id);
    });
    Object.keys(markers).forEach(function (id) {
      var el = markers[id].getElement();
      if (!el) return;
      var ring = el.querySelector('.pin-ring') || el.firstChild;
      if (ring) ring.classList.toggle('hot', id === w.id);
    });
    document.querySelectorAll('.pdot').forEach(function (d) {
      d.classList.toggle('on', d.dataset.id === w.id);
    });
    if (map) {
      if (reduced) {
        map.setView([w.lat, w.lng], w.zoom, { animate: false });
      } else {
        map.flyTo([w.lat, w.lng], w.zoom, { duration: 1.6 });
      }
      if (openPopup && markers[w.id]) {
        setTimeout(function () { markers[w.id].openPopup(); }, reduced ? 60 : 900);
      }
    }
  }

  /* ── Progress dots ── */
  var rail = document.getElementById('progressRail');
  wonders.forEach(function (w, i) {
    var d = document.createElement('span');
    d.className = 'pdot';
    d.dataset.id = w.id;
    d.dataset.label = (i + 1 < 10 ? '0' : '') + (i + 1) + ' — ' + w.name;
    rail.appendChild(d);
  });

  /* ── Scroll-driven story ── */
  var storyIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      if (en.target.classList.contains('hidden-cat')) return;
      var w = wonders.find(function (x) { return x.el === en.target; });
      if (w && w.id !== currentId) travelTo(w, false);
    });
  }, { rootMargin: '-42% 0px -42% 0px', threshold: 0 });
  wonders.forEach(function (w) { storyIO.observe(w.el); });

  // re-evaluate after filters change: pick first visible card in viewport
  function reSync() {
    var visible = wonders.filter(function (w) { return !w.el.classList.contains('hidden-cat'); });
    for (var i = 0; i < visible.length; i++) {
      var r = visible[i].el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.6 && r.bottom > window.innerHeight * 0.35) {
        travelTo(visible[i], false);
        return;
      }
    }
    if (visible.length) travelTo(visible[0], false);
  }

  /* ── Category filters ── */
  var chips = document.getElementById('chips');
  chips.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip');
    if (!chip) return;
    chips.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('active', c === chip); });
    var cat = chip.dataset.cat;
    var visibleCount = 0;
    wonders.forEach(function (w) {
      var show = cat === 'all' || w.cat === cat;
      w.el.classList.toggle('hidden-cat', !show);
      if (show) visibleCount++;
    });
    // pins
    wonders.forEach(function (w) {
      var m = markers[w.id];
      if (!m) return;
      var show = cat === 'all' || w.cat === cat;
      var el = m.getElement();
      if (el) {
        var ring = el.querySelector('.pin-ring') || el.firstChild;
        if (ring) ring.classList.toggle('dim', !show);
      }
    });
    // dots
    document.querySelectorAll('.pdot').forEach(function (d) {
      var w = wonders.find(function (x) { return x.id === d.dataset.id; });
      d.classList.toggle('filtered', !(cat === 'all' || (w && w.cat === cat)));
    });
    if (map) {
      setTimeout(function () { map.invalidateSize(); }, 50);
      if (!reduced && visibleCount > 1) {
        var vis = wonders.filter(function (w) { return cat === 'all' || w.cat === cat; });
        if (vis.length) {
          var bounds = L.latLngBounds(vis.map(function (w) { return [w.lat, w.lng]; }));
          map.flyToBounds(bounds, { padding: [60, 60], duration: 1.2 });
        }
      }
    }
    setTimeout(reSync, reduced ? 60 : 700);
  });

  /* ── Shuffle button ── */
  var shuffleBtn = document.getElementById('shuffleBtn');
  shuffleBtn.addEventListener('click', function () {
    var pool = wonders.filter(function (w) { return !w.el.classList.contains('hidden-cat'); });
    if (!pool.length) pool = wonders;
    var pick = pool[Math.floor(Math.random() * pool.length)];
    pick.el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    travelTo(pick, true);
  });

  /* ── Per-article "Locate on map" ── */
  document.querySelectorAll('.w-locate').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var art = btn.closest('.wonder');
      var w = wonders.find(function (x) { return x.el === art; });
      if (w) travelTo(w, true);
    });
  });

  /* ── Opening view: fit all pins once tiles settle ── */
  if (map) {
    var all = L.latLngBounds(wonders.map(function (w) { return [w.lat, w.lng]; }));
    map.fitBounds(all, { padding: [40, 40] });
    setTimeout(function () { map.invalidateSize(); }, 300);
  }
})();
