/* Mile Marker — interactive road trip planner */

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

  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- data: the California / Desert Southwest loop ---------- */
  var ROAD_FACTOR = 1.28;   // straight-line → actual road miles
  var AVG_MPH = 57;         // realistic average including stops & parks roads

  var STOPS = [
    { id: "sf",     name: "San Francisco",    lat: 37.7749, lng: -122.4194, days: 2, why: "Roll out over the Golden Gate with a full tank and a full playlist." },
    { id: "bigsur", name: "Big Sur",          lat: 36.2704, lng: -121.8081, days: 1, why: "Highway 1 clings to the cliff edge here. Bixby Bridge at sunset, no notes." },
    { id: "la",     name: "Los Angeles",      lat: 34.0522, lng: -118.2437, days: 2, why: "Fuel up on tacos, cruise Mulholland at dusk, sleep in past nine." },
    { id: "jtree",  name: "Joshua Tree",      lat: 33.8734, lng: -115.9010, days: 1, why: "Dr. Seuss trees and the densest star field you will ever lie under." },
    { id: "gc",     name: "Grand Canyon",     lat: 36.0544, lng: -112.1401, days: 2, why: "South Rim. Nothing prepares you for the first look over the edge." },
    { id: "mv",     name: "Monument Valley",  lat: 36.9980, lng: -110.1127, days: 1, why: "The mittens at golden hour — the single most road-trip frame in America." },
    { id: "lv",     name: "Las Vegas",        lat: 36.1699, lng: -115.1398, days: 1, why: "Neon intermission. One night of spectacle before the quiet again." },
    { id: "dv",     name: "Death Valley",     lat: 36.4623, lng: -116.8669, days: 1, why: "Badwater Basin at sunrise, 282 feet below sea level, before the heat." },
    { id: "yose",   name: "Yosemite",         lat: 37.8651, lng: -119.5383, days: 2, why: "Tioga Pass drops you into the valley like a plot twist. Glacier Point at dusk." },
    { id: "sf2",    name: "San Francisco, again", lat: 37.7749, lng: -122.4194, days: 1, why: "Loop complete. Clam chowder, a foggy bridge, and 2,000 new stories." }
  ];
  var DEFAULT_ORDER = STOPS.map(function (s) { return s.id; });

  var PACES = {
    relaxed:  { mult: 1.4, min: 2, label: "Relaxed" },
    balanced: { mult: 1.0, min: 1, label: "Balanced" },
    fast:     { mult: 0.65, min: 1, label: "Fast" }
  };
  var pace = "balanced";

  var order = DEFAULT_ORDER.slice();

  function stopById(id) {
    for (var i = 0; i < STOPS.length; i++) if (STOPS[i].id === id) return STOPS[i];
    return null;
  }

  /* ---------- geo math ---------- */
  function haversineMi(a, b) {
    var R = 3958.8, rad = Math.PI / 180;
    var dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(s));
  }

  // gently curved polyline between two points (quadratic bend, sampled)
  function curvedPath(a, b) {
    var pts = [], n = 22;
    var mx = (a.lat + b.lat) / 2, my = (a.lng + b.lng) / 2;
    var dx = b.lat - a.lat, dy = b.lng - a.lng;
    var len = Math.sqrt(dx * dx + dy * dy) || 0.0001;
    // perpendicular control-point offset, ~7% of length
    var off = len * 0.09;
    var cx = mx + (-dy / len) * off, cy = my + (dx / len) * off;
    for (var i = 0; i <= n; i++) {
      var t = i / n, mt = 1 - t;
      pts.push([
        mt * mt * a.lat + 2 * mt * t * cx + t * t * b.lat,
        mt * mt * a.lng + 2 * mt * t * cy + t * t * b.lng
      ]);
    }
    return pts;
  }

  function routeStats() {
    var miles = 0, legs = [];
    for (var i = 0; i < order.length - 1; i++) {
      var a = stopById(order[i]), b = stopById(order[i + 1]);
      var straight = haversineMi(a, b);
      var road = Math.round(straight * ROAD_FACTOR);
      miles += road;
      legs.push({ from: a, to: b, miles: road, hours: road / AVG_MPH });
    }
    return { miles: miles, legs: legs, hours: miles / AVG_MPH };
  }

  function paceDays(base) {
    var p = PACES[pace];
    return Math.max(p.min, Math.round(base * p.mult));
  }

  // returns array of {stop, days, dayStart, dayEnd}
  function itineraryDays() {
    var out = [], day = 1;
    for (var i = 0; i < order.length; i++) {
      var s = stopById(order[i]);
      var d = paceDays(s.days);
      out.push({ stop: s, days: d, dayStart: day, dayEnd: day + d - 1, leg: null });
      day += d;
    }
    var st = routeStats();
    for (var j = 0; j < out.length - 1; j++) out[j].leg = st.legs[j];
    return out;
  }

  /* ---------- number tween ---------- */
  var tweens = {};
  function animateNum(el, to, fmt) {
    fmt = fmt || function (v) { return Math.round(v).toLocaleString("en-US"); };
    if (REDUCED) { el.textContent = fmt(to); return; }
    var key = el.id || el.className;
    if (tweens[key]) cancelAnimationFrame(tweens[key]);
    var from = parseFloat((el.textContent || "0").replace(/[^0-9.]/g, "")) || 0;
    var t0 = performance.now(), dur = 650;
    function frame(t) {
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) tweens[key] = requestAnimationFrame(frame);
    }
    tweens[key] = requestAnimationFrame(frame);
  }

  /* ---------- map ---------- */
  var map = null, markers = {}, routeLayers = [];
  var mapOk = typeof L !== "undefined";
  var mapEl = document.getElementById("map");

  if (!mapOk) {
    mapEl.innerHTML =
      '<div class="map-fallback">' +
      '<span class="fb-sign">🛣️</span>' +
      "<strong>Map needs an internet connection</strong>" +
      "<span>The itinerary, trip math and reordering below all still work — they never needed the network.</span>" +
      "</div>";
  } else {
    map = L.map("map", { scrollWheelZoom: false }).setView([36.5, -115.5], 5);
    keepMapSized(map);
    esriTile(L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
      attribution: "Tiles © Esri — Source: Esri, HERE, Garmin, © OpenStreetMap contributors",
      maxZoom: 19
    })).addTo(map);
    map.on("focus", function () { map.scrollWheelZoom.enable(); });
    map.on("blur", function () { map.scrollWheelZoom.disable(); });
  }

  function makeIcon(num, hot) {
    return L.divIcon({
      className: "",
      html: '<div class="mm-pin' + (hot ? " hot" : "") + '"><span>' + num + "</span></div>",
      iconSize: [30, 30],
      iconAnchor: [15, 28],
      popupAnchor: [0, -26]
    });
  }

  function drawRoute() {
    if (!mapOk) return;
    routeLayers.forEach(function (l) { map.removeLayer(l); });
    routeLayers = [];
    Object.keys(markers).forEach(function (k) { map.removeLayer(markers[k]); });
    markers = {};

    var allPts = [];
    for (var i = 0; i < order.length - 1; i++) {
      var a = stopById(order[i]), b = stopById(order[i + 1]);
      var pts = curvedPath(a, b);
      allPts = allPts.concat(pts);
      // casing (dark underline)
      routeLayers.push(L.polyline(pts, { color: "#20242b", weight: 7, opacity: 0.85 }).addTo(map));
      // marching ants dashes
      var dash = L.polyline(pts, { color: "#c9463c", weight: 3.5, opacity: 1, className: "route-dash" }).addTo(map);
      routeLayers.push(dash);
    }

    order.forEach(function (id, idx) {
      var s = stopById(id);
      var m = L.marker([s.lat, s.lng], { icon: makeIcon(idx + 1, false), keyboard: true })
        .addTo(map)
        .bindPopup(
          '<div class="mm-pop"><h4>' + (idx + 1) + ". " + s.name + "</h4>" +
          "<p>" + s.why + "</p>" +
          '<span class="pop-days">' + paceDays(s.days) + (paceDays(s.days) === 1 ? " day" : " days") + " suggested</span><br>" +
          '<button data-jump="' + id + '">Jump to stop ↓</button></div>'
        );
      m._stopId = id;
      m._idx = idx;
      m.on("mouseover", function () { hoverStop(id, true); });
      m.on("mouseout", function () { hoverStop(id, false); });
      markers[id] = m;
    });

    if (!drawRoute._fitted) {
      map.fitBounds(L.latLngBounds(allPts).pad(0.08));
      drawRoute._fitted = true;
    }
  }

  function flyToStop(id) {
    if (!mapOk) return;
    var s = stopById(id);
    if (s) map.flyTo([s.lat, s.lng], 7, { duration: REDUCED ? 0 : 1.1 });
    var m = markers[id];
    if (m) setTimeout(function () { m.openPopup(); }, REDUCED ? 60 : 900);
  }

  function hoverStop(id, on) {
    if (!mapOk || !markers[id]) return;
    var idx = order.indexOf(id);
    markers[id].setIcon(makeIcon(idx + 1, on));
    var li = document.querySelector('.stop[data-id="' + id + '"]');
    if (li) li.classList.toggle("active", on);
  }

  /* ---------- timeline render ---------- */
  var timeline = document.getElementById("timeline");

  function renderTimeline() {
    var rows = itineraryDays();
    timeline.innerHTML = "";
    rows.forEach(function (r, idx) {
      var li = document.createElement("li");
      li.className = "stop";
      li.dataset.id = r.stop.id;
      li.setAttribute("draggable", "true");
      var dayLabel = r.dayStart === r.dayEnd ? "Day " + r.dayStart : "Days " + r.dayStart + "–" + r.dayEnd;
      var legHtml = "";
      if (r.leg) {
        legHtml = '<span class="stop-leg">⤳ then ' + r.leg.miles.toLocaleString("en-US") +
          " mi · " + r.leg.hours.toFixed(1) + " hrs to " + r.leg.to.name + "</span>";
      }
      li.innerHTML =
        '<div class="stop-top">' +
        '<span class="stop-num">' + (idx + 1) + "</span>" +
        '<span class="stop-name">' + r.stop.name + "</span>" +
        '<span class="stop-days">' + dayLabel + "</span>" +
        '<span class="stop-arrows">' +
        '<button class="mv-btn mv-up" aria-label="Move up" title="Move up">▲</button>' +
        '<button class="mv-btn mv-down" aria-label="Move down" title="Move down">▼</button>' +
        "</span>" +
        "</div>" +
        '<div class="stop-meta">' + r.stop.why + "</div>" +
        legHtml +
        '<span class="stop-handle" title="Drag to reorder" aria-hidden="true">☰</span>';

      li.addEventListener("click", function (e) {
        if (e.target.closest(".mv-btn") || e.target.closest(".stop-handle")) return;
        setActiveStop(r.stop.id);
        flyToStop(r.stop.id);
      });
      li.addEventListener("mouseenter", function () { hoverStop(r.stop.id, true); });
      li.addEventListener("mouseleave", function () { hoverStop(r.stop.id, false); });

      /* --- html5 drag & drop --- */
      li.addEventListener("dragstart", function (e) {
        li.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", r.stop.id);
      });
      li.addEventListener("dragend", function () {
        li.classList.remove("dragging");
        Array.prototype.forEach.call(timeline.children, function (c) { c.classList.remove("drop-target"); });
      });
      li.addEventListener("dragover", function (e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        li.classList.add("drop-target");
      });
      li.addEventListener("dragleave", function () { li.classList.remove("drop-target"); });
      li.addEventListener("drop", function (e) {
        e.preventDefault();
        li.classList.remove("drop-target");
        var draggedId = e.dataTransfer.getData("text/plain");
        if (!draggedId || draggedId === r.stop.id) return;
        var from = order.indexOf(draggedId);
        var to = order.indexOf(r.stop.id);
        if (from < 0 || to < 0) return;
        order.splice(from, 1);
        order.splice(to, 0, draggedId);
        refresh("Route redrawn — new order, new math.");
      });

      /* --- up/down buttons (touch friendly) --- */
      li.querySelector(".mv-up").addEventListener("click", function () {
        var i = order.indexOf(r.stop.id);
        if (i > 0) {
          order.splice(i, 1);
          order.splice(i - 1, 0, r.stop.id);
          refresh(r.stop.name + " moved up — route redrawn.");
        }
      });
      li.querySelector(".mv-down").addEventListener("click", function () {
        var i = order.indexOf(r.stop.id);
        if (i >= 0 && i < order.length - 1) {
          order.splice(i, 1);
          order.splice(i + 1, 0, r.stop.id);
          refresh(r.stop.name + " moved down — route redrawn.");
        }
      });

      timeline.appendChild(li);
    });

    var st = routeStats();
    var totalDays = rows.length ? rows[rows.length - 1].dayEnd : 0;
    document.getElementById("legSummary").textContent =
      order.length + " stops · " + st.miles.toLocaleString("en-US") + " road miles · " +
      st.hours.toFixed(1) + " hrs driving · " + totalDays + "-day " + PACES[pace].label.toLowerCase() + " pace";
  }

  function setActiveStop(id) {
    Array.prototype.forEach.call(timeline.children, function (c) {
      c.classList.toggle("active", c.dataset.id === id);
    });
    hoverStop(id, true);
    setTimeout(function () { hoverStop(id, false); }, 1800);
  }

  /* popup "jump to stop" — delegation on map container */
  if (mapOk) {
    mapEl.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-jump]");
      if (!btn) return;
      var id = btn.getAttribute("data-jump");
      var li = document.querySelector('.stop[data-id="' + id + '"]');
      if (li) {
        li.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "center" });
        setActiveStop(id);
      }
    });
  }

  /* ---------- calculator ---------- */
  var ctl = {
    mpg: document.getElementById("mpg"),
    gas: document.getElementById("gas"),
    travelers: document.getElementById("travelers"),
    hotel: document.getElementById("hotel")
  };

  function syncRangeFill(input) {
    var p = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty("--fill", p + "%");
  }

  function calc() {
    var st = routeStats();
    var mpg = +ctl.mpg.value, gas = +ctl.gas.value;
    var travelers = +ctl.travelers.value, hotel = +ctl.hotel.value;

    document.getElementById("mpgOut").textContent = mpg + " mpg";
    document.getElementById("gasOut").textContent = "$" + gas.toFixed(2) + " /gal";
    document.getElementById("travOut").textContent = travelers;
    document.getElementById("hotelOut").textContent = "$" + hotel + " /night";

    var rows = itineraryDays();
    var totalDays = rows.length ? rows[rows.length - 1].dayEnd : 1;
    var nights = Math.max(1, totalDays - 1);

    var fuel = (st.miles / mpg) * gas;
    var rooms = Math.ceil(travelers / 2);
    var lodging = nights * hotel * rooms;
    var grand = fuel + lodging;
    var perPerson = grand / travelers;

    animateNum(document.getElementById("outMiles"), st.miles);
    animateNum(document.getElementById("outHours"), st.hours, function (v) { return v.toFixed(1); });
    animateNum(document.getElementById("outFuel"), fuel, function (v) { return Math.round(v).toLocaleString("en-US"); });
    animateNum(document.getElementById("outHotel"), lodging, function (v) { return Math.round(v).toLocaleString("en-US"); });
    animateNum(document.getElementById("outPerPerson"), perPerson, function (v) { return Math.round(v).toLocaleString("en-US"); });
    document.getElementById("outNights").textContent = nights;
    document.getElementById("outNote").textContent =
      "gas + lodging" + (rooms > 1 ? " (" + rooms + " rooms)" : "") + ", split " + travelers +
      (travelers === 1 ? " way" : " ways") + " · food & park fees not included";
  }

  Object.keys(ctl).forEach(function (k) {
    syncRangeFill(ctl[k]);
    ctl[k].addEventListener("input", function () {
      syncRangeFill(ctl[k]);
      calc();
    });
  });

  /* ---------- pace toggle ---------- */
  Array.prototype.forEach.call(document.querySelectorAll(".pace-btn"), function (btn) {
    btn.addEventListener("click", function () {
      pace = btn.dataset.pace;
      Array.prototype.forEach.call(document.querySelectorAll(".pace-btn"), function (b) {
        b.classList.toggle("active", b === btn);
      });
      refresh("Pace set to " + PACES[pace].label.toLowerCase() + " — days redistributed.");
    });
  });

  /* ---------- reset order ---------- */
  document.getElementById("resetOrder").addEventListener("click", function () {
    order = DEFAULT_ORDER.slice();
    refresh("Back to the classic loop.");
  });

  /* ---------- unified refresh ---------- */
  function refresh(msg) {
    renderTimeline();
    drawRoute();
    calc();
    if (msg) toast(msg);
  }

  /* ---------- toast ---------- */
  var toastEl = document.getElementById("toast"), toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 2100);
  }

  /* ---------- hero count-up ---------- */
  function countUp() {
    Array.prototype.forEach.call(document.querySelectorAll(".count"), function (el) {
      var target = +el.dataset.count;
      if (REDUCED) { el.textContent = target.toLocaleString("en-US"); return; }
      var t0 = performance.now(), dur = 1400;
      (function frame(t) {
        var p = Math.min(1, (t - t0) / dur);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * e).toLocaleString("en-US");
        if (p < 1) requestAnimationFrame(frame);
      })(t0);
    });
  }

  /* ---------- nav / scrollspy / reveal / totop ---------- */
  var nav = document.getElementById("nav");
  var burger = document.getElementById("burger");
  var navLinks = document.getElementById("navLinks");
  burger.addEventListener("click", function () {
    var open = navLinks.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
  });
  navLinks.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      navLinks.classList.remove("open");
      burger.classList.remove("open");
    }
  });

  var totop = document.getElementById("totop");
  window.addEventListener("scroll", function () {
    nav.classList.toggle("scrolled", window.scrollY > 8);
    totop.classList.toggle("show", window.scrollY > 620);
  }, { passive: true });
  totop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: REDUCED ? "auto" : "smooth" });
  });

  var sections = ["planner", "calculator", "wisdom"];
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      Array.prototype.forEach.call(navLinks.querySelectorAll("a"), function (a) {
        a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id);
      });
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  sections.forEach(function (id) {
    var el = document.getElementById(id);
    if (el) spy.observe(el);
  });

  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        revealIO.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  Array.prototype.forEach.call(document.querySelectorAll(".reveal"), function (el) {
    if (REDUCED) el.classList.add("in");
    else revealIO.observe(el);
  });

  /* ---------- boot ---------- */
  renderTimeline();
  drawRoute();
  calc();
  countUp();
})();
