/* Quake Monitor — live USGS seismic operations console */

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
(function () {
  "use strict";

  var USGS_FEED = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson";
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Fallback snapshot: realistic recent quakes (used when offline) ---------- */
  var SAMPLE = [
    { mag: 5.8, place: "32 km SW of Hualien City, Taiwan", time: Date.now() - 42 * 60000, depth: 18.4, lat: 23.82, lng: 121.38, tsunami: 0 },
    { mag: 4.9, place: "off the east coast of Honshu, Japan", time: Date.now() - 78 * 60000, depth: 42.1, lat: 38.92, lng: 142.6, tsunami: 0 },
    { mag: 5.2, place: "95 km W of San Antonio de los Cobres, Argentina", time: Date.now() - 124 * 60000, depth: 187.3, lat: -24.3, lng: -67.4, tsunami: 0 },
    { mag: 4.4, place: "6 km NW of Ridgecrest, California", time: Date.now() - 165 * 60000, depth: 8.2, lat: 35.66, lng: -117.61, tsunami: 0 },
    { mag: 6.1, place: "Kermadec Islands, New Zealand", time: Date.now() - 211 * 60000, depth: 33.7, lat: -29.72, lng: -177.48, tsunami: 1 },
    { mag: 3.1, place: "12 km ESE of Little Lake, California", time: Date.now() - 249 * 60000, depth: 5.9, lat: 35.9, lng: -117.8, tsunami: 0 },
    { mag: 4.7, place: "south of the Fiji Islands", time: Date.now() - 301 * 60000, depth: 521.4, lat: -24.9, lng: -179.9, tsunami: 0 },
    { mag: 5.5, place: "135 km SSE of Lata, Solomon Islands", time: Date.now() - 358 * 60000, depth: 61.2, lat: -11.9, lng: 166.3, tsunami: 0 },
    { mag: 2.8, place: "4 km SSW of Volcano, Hawaii", time: Date.now() - 402 * 60000, depth: 2.1, lat: 19.4, lng: -155.26, tsunami: 0 },
    { mag: 4.2, place: "northern Mid-Atlantic Ridge", time: Date.now() - 455 * 60000, depth: 10.0, lat: 47.2, lng: -27.8, tsunami: 0 },
    { mag: 5.0, place: "76 km WNW of Pangai, Tonga", time: Date.now() - 512 * 60000, depth: 204.6, lat: -19.6, lng: -175.1, tsunami: 0 },
    { mag: 3.6, place: "79 km NNW of San Antonio, Puerto Rico", time: Date.now() - 561 * 60000, depth: 27.5, lat: 19.2, lng: -67.2, tsunami: 0 },
    { mag: 4.8, place: "Izu Islands, Japan region", time: Date.now() - 623 * 60000, depth: 118.9, lat: 31.7, lng: 140.2, tsunami: 0 },
    { mag: 2.6, place: "14 km NE of Coso Junction, California", time: Date.now() - 680 * 60000, depth: 4.7, lat: 36.15, lng: -117.85, tsunami: 0 },
    { mag: 5.9, place: "southern East Pacific Rise", time: Date.now() - 744 * 60000, depth: 10.0, lat: -35.8, lng: -110.5, tsunami: 0 },
    { mag: 4.1, place: "65 km SW of Ovalle, Chile", time: Date.now() - 801 * 60000, depth: 39.8, lat: -30.9, lng: -71.7, tsunami: 0 },
    { mag: 3.3, place: "43 km E of Chickaloon, Alaska", time: Date.now() - 868 * 60000, depth: 31.2, lat: 61.8, lng: -141.7, tsunami: 0 },
    { mag: 4.6, place: "west of Macquarie Island", time: Date.now() - 935 * 60000, depth: 10.0, lat: -53.1, lng: 148.2, tsunami: 0 },
    { mag: 5.1, place: "18 km SSE of Singkarak, Indonesia", time: Date.now() - 1004 * 60000, depth: 84.5, lat: -0.7, lng: 100.6, tsunami: 0 },
    { mag: 3.9, place: "western Turkey", time: Date.now() - 1078 * 60000, depth: 12.6, lat: 38.4, lng: 28.1, tsunami: 0 }
  ];

  /* ---------- State ---------- */
  var state = {
    events: [],
    sample: false,
    minMag: 2.5,
    windowHrs: 24,
    search: "",
    sort: "mag",
    selectedId: null
  };

  var map = null;
  var markersLayer = null;
  var markersById = {};
  var mapEnabled = typeof L !== "undefined";

  /* ---------- Helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, cls) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    return n;
  }
  function fmtTime(t) {
    var d = new Date(t);
    function p(n) { return String(n).padStart(2, "0"); }
    return p(d.getUTCHours()) + ":" + p(d.getUTCMinutes()) + " UTC";
  }
  function fmtAgo(t) {
    var mins = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (mins < 60) return mins + "m ago";
    var h = Math.floor(mins / 60);
    return h + "h " + (mins % 60) + "m ago";
  }
  function depthColor(d) {
    if (d < 70) return "#ef6a6a";
    if (d < 300) return "#f0b35c";
    return "#4fd1c5";
  }
  function magRadius(m) {
    return Math.max(4, Math.pow(m, 1.8) * 0.9);
  }

  /* ---------- Clock ---------- */
  function tickClock() {
    var d = new Date();
    function p(n) { return String(n).padStart(2, "0"); }
    $("utc-clock").textContent = p(d.getUTCHours()) + ":" + p(d.getUTCMinutes()) + ":" + p(d.getUTCSeconds());
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ---------- Count-up ---------- */
  function countUp(node, target, decimals, suffix) {
    decimals = decimals || 0;
    if (reducedMotion) {
      node.textContent = target.toFixed(decimals) + (suffix || "");
      return;
    }
    var start = null;
    var dur = 900;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      node.textContent = (target * eased).toFixed(decimals) + (suffix || "");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- Sparkline ---------- */
  function renderSpark(id, seed, color) {
    var host = $(id);
    host.innerHTML = "";
    var w = 72, h = 26;
    var pts = [];
    var rnd = seed;
    function rand() { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; }
    for (var i = 0; i < 12; i++) pts.push(6 + rand() * (h - 10));
    var path = "M0," + pts[0].toFixed(1);
    pts.forEach(function (y, i) { if (i) path += " L" + ((w / 11) * i).toFixed(1) + "," + y.toFixed(1); });
    host.innerHTML =
      '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">' +
      '<path d="' + path + '" fill="none" stroke="' + color + '" stroke-width="1.6" stroke-linejoin="round" opacity=".9"/></svg>';
  }

  /* ---------- Data pipeline ---------- */
  function setFeedState(mode) {
    var dot = $("feed-dot");
    var label = $("feed-label");
    var sdot = $("sidebar-dot");
    var slabel = $("sidebar-status-label");
    dot.className = "dot " + (mode === "live" ? "dot-live" : mode === "sample" ? "dot-warn" : "dot-dead");
    label.textContent = mode === "live" ? "USGS LIVE" : mode === "sample" ? "SAMPLE DATA" : "CONNECTING";
    sdot.className = "dot " + (mode === "live" ? "dot-live" : mode === "sample" ? "dot-warn" : "dot-dead");
    slabel.textContent = mode === "live" ? "LINK ACTIVE" : mode === "sample" ? "DEGRADED MODE" : "ACQUIRING LINK";
    $("sample-banner").classList.toggle("hidden", mode !== "sample");
    $("footer-id").textContent = mode === "live" ? "STATION QM-07 · LIVE" : mode === "sample" ? "STATION QM-07 · SNAPSHOT" : "STATION QM-07";
  }

  function normalize(features) {
    return features.map(function (f) {
      var p = f.properties, g = f.geometry;
      return {
        id: f.id,
        mag: p.mag,
        place: p.place || "Unknown region",
        time: p.time,
        depth: g.coordinates[2],
        lat: g.coordinates[1],
        lng: g.coordinates[0],
        tsunami: p.tsunami || 0
      };
    }).filter(function (e) { return typeof e.mag === "number" && typeof e.lat === "number"; });
  }

  function fetchFeed() {
    var btn = $("btn-refresh");
    btn.classList.add("busy");
    var t0 = performance.now();
    return fetch(USGS_FEED, { cache: "no-store" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (data) {
        state.events = normalize(data.features || []);
        state.sample = false;
        $("latency-val").textContent = Math.round(performance.now() - t0) + " ms";
        setFeedState("live");
      })
      .catch(function () {
        state.events = SAMPLE.map(function (e, i) {
          var c = Object.assign({}, e);
          c.id = "sample-" + i;
          return c;
        });
        state.sample = true;
        setFeedState("sample");
      })
      .then(function () {
        stampUpdated();
        renderAll(true);
        btn.classList.remove("busy");
      });
  }

  function stampUpdated() {
    var d = new Date();
    function p(n) { return String(n).padStart(2, "0"); }
    $("last-updated").textContent = "LAST SYNC " + p(d.getUTCHours()) + ":" + p(d.getUTCMinutes()) + ":" + p(d.getUTCSeconds());
  }

  /* ---------- Filtering ---------- */
  function filtered() {
    var cutoff = state.windowHrs === "all" ? -Infinity : Date.now() - state.windowHrs * 3600000;
    var q = state.search.trim().toLowerCase();
    return state.events.filter(function (e) {
      if (e.mag < state.minMag) return false;
      if (e.time < cutoff) return false;
      if (q && e.place.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  /* ---------- KPIs ---------- */
  function renderKPIs(list, animate) {
    var count = list.length;
    var maxMag = 0, maxPlace = "—", depthSum = 0, tsu = 0;
    list.forEach(function (e) {
      if (e.mag > maxMag) { maxMag = e.mag; maxPlace = e.place; }
      depthSum += e.depth;
      if (e.tsunami) tsu++;
    });
    var meanDepth = count ? depthSum / count : 0;
    if (animate) {
      countUp($("kpi-count"), count, 0);
      countUp($("kpi-mag"), maxMag, 1);
      countUp($("kpi-depth"), meanDepth, 0);
      countUp($("kpi-tsunami"), tsu, 0);
    } else {
      $("kpi-count").textContent = count;
      $("kpi-mag").textContent = maxMag.toFixed(1);
      $("kpi-depth").textContent = Math.round(meanDepth);
      $("kpi-tsunami").textContent = tsu;
    }
    $("kpi-mag-place").textContent = maxPlace;
    renderSpark("spark-count", count + 17, "#4fd1c5");
    renderSpark("spark-mag", Math.round(maxMag * 13) + 5, "#ef6a6a");
    renderSpark("spark-depth", Math.round(meanDepth) + 3, "#4fd1c5");
    renderSpark("spark-tsunami", tsu + 41, "#f0b35c");
    $("filter-meta").textContent = count + " event" + (count === 1 ? "" : "s") + " in scope";
  }

  /* ---------- Map ---------- */
  function initMap() {
    if (!mapEnabled) {
      $("map-fallback").classList.remove("hidden");
      return;
    }
    try {
      map = L.map("map", {
        center: [20, 0],
        zoom: 2,
        minZoom: 2,
        worldCopyJump: true,
        attributionControl: true,
        zoomControl: true
      });
      keepMapSized(map);
      esriTile(L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
        attribution: "Tiles &copy; Esri — Source: Esri, HERE, Garmin, &copy; OpenStreetMap contributors",
        maxZoom: 19
      })).addTo(map);
      markersLayer = L.layerGroup().addTo(map);
    } catch (err) {
      mapEnabled = false;
      map = null;
      $("map-fallback").classList.remove("hidden");
    }
  }

  function latestBig(list) {
    var best = null;
    list.forEach(function (e) {
      if (e.mag >= 4.5 && (!best || e.time > best.time)) best = e;
    });
    return best;
  }

  function renderMarkers(list) {
    if (!mapEnabled || !map) return;
    markersLayer.clearLayers();
    markersById = {};
    var big = latestBig(list);
    list.forEach(function (e) {
      var cm = L.circleMarker([e.lat, e.lng], {
        radius: magRadius(e.mag),
        color: depthColor(e.depth),
        weight: 1.4,
        fillColor: depthColor(e.depth),
        fillOpacity: 0.32,
        opacity: 0.9
      });
      cm.bindPopup(
        '<div class="pop-mag">M ' + e.mag.toFixed(1) + "</div>" +
        '<div class="pop-place">' + escapeHtml(e.place) + "</div>" +
        '<div class="pop-meta">DEPTH ' + e.depth.toFixed(1) + " km<br>" +
        fmtTime(e.time) + " · " + fmtAgo(e.time) +
        (e.tsunami ? "<br>TSUNAMI FLAG ACTIVE" : "") +
        "</div>"
      );
      cm.quakeId = e.id;
      cm.addTo(markersLayer);
      markersById[e.id] = cm;

      if (big && e.id === big.id) {
        var ring = L.marker([e.lat, e.lng], {
          interactive: false,
          icon: L.divIcon({
            className: "pulse-ring-icon",
            html: '<div class="pulse-ring"><span></span></div>',
            iconSize: [0, 0]
          })
        });
        ring.addTo(markersLayer);
      }
    });
  }

  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function flyTo(e) {
    if (!mapEnabled || !map) return;
    var targetZoom = Math.max(map.getZoom(), 5);
    if (reducedMotion) {
      map.setView([e.lat, e.lng], targetZoom);
    } else {
      map.flyTo([e.lat, e.lng], targetZoom, { duration: 1.1 });
    }
    var mk = markersById[e.id];
    if (mk) {
      setTimeout(function () { mk.openPopup(); }, reducedMotion ? 60 : 1050);
    }
  }

  /* ---------- Histogram ---------- */
  function renderHisto(list) {
    var host = $("histo-wrap");
    host.innerHTML = "";
    var buckets = [];
    var labels = [];
    var lo = 2.5, step = 0.5, n = 12;
    for (var i = 0; i < n; i++) { buckets.push({ min: lo + i * step, count: 0, ids: [] }); labels.push((lo + i * step).toFixed(1)); }
    list.forEach(function (e) {
      var idx = Math.floor((e.mag - lo) / step);
      if (idx < 0) idx = 0;
      if (idx >= n) idx = n - 1;
      buckets[idx].count++;
      buckets[idx].ids.push(e.id);
    });
    var maxCount = Math.max.apply(null, buckets.map(function (b) { return b.count; }).concat([1]));

    var W = 420, H = 200, padL = 26, padB = 22, padT = 8, padR = 6;
    var iw = W - padL - padR, ih = H - padT - padB;
    var bw = iw / n;
    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMid meet">';
    // horizontal gridlines
    [0.5, 1].forEach(function (f) {
      var y = padT + ih * (1 - f);
      svg += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" class="histo-axis" opacity=".45"/>';
      svg += '<text x="' + (padL - 5) + '" y="' + (y + 3) + '" text-anchor="end" class="histo-label">' + Math.round(maxCount * f) + "</text>";
    });
    buckets.forEach(function (b, i) {
      var x = padL + i * bw + 3;
      var h = ih * (b.count / maxCount);
      var y = padT + ih - h;
      var delay = reducedMotion ? 0 : i * 28;
      svg += '<rect class="histo-bar" data-ids="' + b.ids.join(",") + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) +
        '" width="' + (bw - 6).toFixed(1) + '" height="' + Math.max(h, b.count ? 2 : 0).toFixed(1) +
        '" rx="1.5" style="animation-delay:' + delay + 'ms"><title>M' + b.min.toFixed(1) + "–" + (b.min + step).toFixed(1) + ": " + b.count + " events</title></rect>";
      if (i % 2 === 0) {
        svg += '<text x="' + (padL + i * bw + bw / 2).toFixed(1) + '" y="' + (H - 7) + '" text-anchor="middle" class="histo-label">' + labels[i] + "</text>";
      }
    });
    svg += '<line x1="' + padL + '" y1="' + (padT + ih) + '" x2="' + (W - padR) + '" y2="' + (padT + ih) + '" class="histo-axis"/>';
    svg += "</svg>";
    host.innerHTML = svg;

    // hover: highlight map markers in this bucket
    host.querySelectorAll(".histo-bar").forEach(function (bar) {
      bar.addEventListener("mouseenter", function () {
        var ids = (bar.dataset.ids || "").split(",").filter(Boolean);
        highlightMarkers(ids);
      });
      bar.addEventListener("mouseleave", function () { highlightMarkers(null); });
    });
  }

  function highlightMarkers(ids) {
    if (!mapEnabled || !map) return;
    Object.keys(markersById).forEach(function (id) {
      var mk = markersById[id];
      var hot = ids && ids.indexOf(id) !== -1;
      mk.setStyle({
        fillOpacity: ids ? (hot ? 0.85 : 0.08) : 0.32,
        opacity: ids ? (hot ? 1 : 0.25) : 0.9,
        weight: hot ? 2.4 : 1.4
      });
    });
  }

  /* ---------- Event feed ---------- */
  function renderFeed(list) {
    var ul = $("feed-list");
    ul.innerHTML = "";
    var big = latestBig(list);
    var rows = list.slice().sort(function (a, b) {
      return state.sort === "mag" ? b.mag - a.mag : b.time - a.time;
    });
    $("feed-empty").classList.toggle("hidden", rows.length > 0);

    rows.forEach(function (e) {
      var li = el("li", "feed-row");
      if (state.selectedId === e.id) li.classList.add("selected");

      var magCls = e.mag >= 5 ? "m-big" : e.mag >= 4 ? "m-mid" : "m-low";
      var mag = el("span", "feed-mag " + magCls);
      mag.textContent = e.mag.toFixed(1);

      var main = el("div", "feed-main");
      var place = el("div", "feed-place");
      if (e.tsunami) {
        var tf = el("span", "tsun-flag");
        tf.title = "Tsunami flag";
        place.appendChild(tf);
      }
      place.appendChild(document.createTextNode(e.place));
      if (big && e.id === big.id) {
        var flag = el("span", "latest-flag");
        flag.textContent = "LATEST";
        place.appendChild(flag);
      }
      var meta = el("div", "feed-meta");
      meta.textContent = "depth " + e.depth.toFixed(1) + " km · " + fmtAgo(e.time);
      main.appendChild(place);
      main.appendChild(meta);

      var time = el("span", "feed-time");
      time.textContent = fmtTime(e.time);

      li.appendChild(mag);
      li.appendChild(main);
      li.appendChild(time);

      li.addEventListener("click", function () {
        state.selectedId = e.id;
        ul.querySelectorAll(".feed-row").forEach(function (r) { r.classList.remove("selected"); });
        li.classList.add("selected");
        flyTo(e);
        if (window.innerWidth < 860) {
          document.getElementById("map-panel").scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        }
      });
      ul.appendChild(li);
    });
  }

  /* ---------- Master render ---------- */
  function renderAll(animate) {
    var list = filtered();
    renderKPIs(list, animate);
    renderMarkers(list);
    renderHisto(list);
    renderFeed(list);
  }

  /* ---------- Controls ---------- */
  var magSlider = $("mag-slider");
  magSlider.addEventListener("input", function () {
    state.minMag = parseFloat(magSlider.value);
    $("mag-val").textContent = state.minMag.toFixed(1);
    renderAll(false);
  });

  $("window-chips").addEventListener("click", function (ev) {
    var btn = ev.target.closest(".chip");
    if (!btn) return;
    this.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("active"); });
    btn.classList.add("active");
    state.windowHrs = btn.dataset.window === "all" ? "all" : parseInt(btn.dataset.window, 10);
    renderAll(false);
  });

  var searchInput = $("region-input");
  var debounce = null;
  searchInput.addEventListener("input", function () {
    clearTimeout(debounce);
    debounce = setTimeout(function () {
      state.search = searchInput.value;
      renderAll(false);
    }, 180);
  });

  $("sort-toggle").addEventListener("click", function (ev) {
    var btn = ev.target.closest(".sort-btn");
    if (!btn) return;
    this.querySelectorAll(".sort-btn").forEach(function (b) { b.classList.remove("active"); });
    btn.classList.add("active");
    state.sort = btn.dataset.sort;
    renderFeed(filtered());
  });

  $("btn-refresh").addEventListener("click", function () {
    fetchFeed();
  });

  /* ---------- Sidebar drawer ---------- */
  var sidebar = $("sidebar");
  var backdrop = $("sidebar-backdrop");
  $("hamburger").addEventListener("click", function () {
    sidebar.classList.add("open");
    backdrop.classList.add("show");
  });
  backdrop.addEventListener("click", function () {
    sidebar.classList.remove("open");
    backdrop.classList.remove("show");
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      sidebar.classList.remove("open");
      backdrop.classList.remove("show");
    }
  });

  // nav scroll spy light version
  document.querySelectorAll("[data-nav]").forEach(function (a) {
    a.addEventListener("click", function () {
      document.querySelectorAll("[data-nav]").forEach(function (x) { x.classList.remove("active"); });
      a.classList.add("active");
      sidebar.classList.remove("open");
      backdrop.classList.remove("show");
    });
  });

  /* ---------- Boot ---------- */
  initMap();
  setFeedState("connecting");
  fetchFeed();
  // auto-refresh every 5 minutes
  setInterval(fetchFeed, 5 * 60 * 1000);
})();
