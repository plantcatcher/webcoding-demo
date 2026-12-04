/* ============ Bean Scout — app.js ============ */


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
/* ---------- DATA: ten fictional-but-plausible Portland cafés ---------- */
const CAFES = [
  {
    id: "copper-cup",
    name: "Copper Cup Roasting",
    hood: "Alberta Arts",
    lat: 45.5591, lng: -122.6448,
    rating: 4.8, price: 2,
    features: ["roaster", "pourover", "oat"],
    sig: "Honey-cardamom latte",
    hours: [[7, 17], [7, 17], [7, 17], [7, 17], [7, 17], [8, 17], [8, 16]],
    blurb: "A converted muffler shop with a 12-kilo roaster parked in the window. The noise means it's working. Their natural Ethiopia is the best argument against cream in the city."
  },
  {
    id: "fern-filter",
    name: "Fern & Filter",
    hood: "Pearl District",
    lat: 45.5271, lng: -122.6845,
    rating: 4.6, price: 3,
    features: ["pourover", "oat", "laptop"],
    sig: "Single-origin pour-over flight",
    hours: [[7, 18], [7, 18], [7, 18], [7, 18], [7, 18], [8, 18], [8, 17]],
    blurb: "The Pearl's only café that doesn't feel like a lobby. Plants everywhere, a slow bar with six rotating single origins, and enough outlets that nobody glares at you."
  },
  {
    id: "night-shift",
    name: "Night Shift Coffee",
    hood: "Division",
    lat: 45.5049, lng: -122.6226,
    rating: 4.5, price: 2,
    features: ["late", "oat", "laptop"],
    sig: "Midnight cold brew on nitro",
    hours: [[8, 23], [8, 23], [8, 23], [8, 23], [8, 24], [9, 24], [9, 22]],
    blurb: "Open until eleven on weeknights — in Portland, that's basically a lighthouse. Dim lamps, a no-laptops-after-8 policy on weekends, and nitro cold brew that bites back."
  },
  {
    id: "linden-and-lore",
    name: "Linden & Lore",
    hood: "Ladd's Addition",
    lat: 45.5087, lng: -122.6493,
    rating: 4.7, price: 2,
    features: ["pourover", "laptop"],
    sig: "Brown-butter cortado",
    hours: [[7, 16], [7, 16], [7, 16], [7, 16], [7, 16], [8, 16], [8, 15]],
    blurb: "Tucked into the diagonal streets where tourists never find it. One communal table, a bookshelf honor system, and a cortado that made our scout sit down and rewrite his notes."
  },
  {
    id: "pallet-works",
    name: "Pallet Works Coffee",
    hood: "St. Johns",
    lat: 45.5902, lng: -122.7546,
    rating: 4.4, price: 1,
    features: ["roaster", "laptop"],
    sig: "Batch brew + toast plate",
    hours: [[6, 15], [6, 15], [6, 15], [6, 15], [6, 15], [7, 15], [7, 14]],
    blurb: "Opens at six for the bridge workers and never pretends otherwise. The cheapest cup on this list and better than most of the expensive ones. Cash gets you a nod."
  },
  {
    id: "velvet-motive",
    name: "Velvet Motive",
    hood: "Hawthorne",
    lat: 45.5119, lng: -122.6265,
    rating: 4.3, price: 2,
    features: ["late", "oat"],
    sig: "Smoked-vanilla cappuccino",
    hours: [[7, 21], [7, 21], [7, 21], [7, 21], [7, 22], [8, 22], [8, 20]],
    blurb: "Half café, half record store, entirely sincere. Turntable behind the bar, staff picks rotate weekly, and the cappuccino has no business being that consistent with a line out the door."
  },
  {
    id: "moss-and-marrow",
    name: "Moss & Marrow",
    hood: "Sellwood",
    lat: 45.4654, lng: -122.6496,
    rating: 4.6, price: 3,
    features: ["pourover", "roaster", "oat"],
    sig: "Cascara tonic, iced",
    hours: [[7, 17], [7, 17], [7, 17], [7, 17], [7, 17], [8, 17], [8, 16]],
    blurb: "The rare roaster-café that treats cascara as more than a novelty. Tiny room, big patio, and a tasting menu on Saturdays that fills up by nine. Come for the antique, stay for the tonic."
  },
  {
    id: "half-light",
    name: "Half Light Coffee",
    hood: "Mississippi",
    lat: 45.5511, lng: -122.6756,
    rating: 4.5, price: 2,
    features: ["oat", "laptop", "late"],
    sig: "Oat-milk flat white, obviously",
    hours: [[7, 20], [7, 20], [7, 20], [7, 20], [7, 21], [8, 21], [8, 19]],
    blurb: "Went fully oat-forward in 2023 and never apologized, which is the most Mississippi thing imaginable. Big windows, bigger plants, and the most dependable wifi north of Fremont."
  },
  {
    id: "the-rain-gauge",
    name: "The Rain Gauge",
    hood: "Downtown",
    lat: 45.5202, lng: -122.6768,
    rating: 4.2, price: 3,
    features: ["pourover"],
    sig: "Kyoto-style slow drip",
    hours: [[6, 18], [6, 18], [6, 18], [6, 18], [6, 18], [8, 16], [8, 16]],
    blurb: "A standing-room espresso bar for the downtown crowd, plus a four-hour slow-drip tower doing its quiet chemistry in the corner. In and out in four minutes, thinking about it for four days."
  },
  {
    id: "bramble-and-bean",
    name: "Bramble & Bean",
    hood: "Richmond",
    lat: 45.4968, lng: -122.6321,
    rating: 4.4, price: 1,
    features: ["oat", "laptop", "roaster"],
    sig: "Blackberry-shrub americano",
    hours: [[7, 16], [7, 16], [7, 16], [7, 16], [7, 16], [8, 16], [8, 15]],
    blurb: "A neighborhood room in the truest sense — dogs under every table, a community board that actually works, and a shrub-sweetened americano that shouldn't work but absolutely does."
  }
];

const FEATURES = [
  { key: "pourover", label: "Pour-over bar" },
  { key: "roaster", label: "Roaster on-site" },
  { key: "oat", label: "Oat milk" },
  { key: "laptop", label: "Laptop friendly" },
  { key: "late", label: "Open late" }
];

const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- STATE ---------- */
const state = {
  hoods: new Set(),
  features: new Set(),
  origin: null,   // { lat, lng, label }
  order: CAFES.map(c => c.id)
};

/* ---------- TOAST ---------- */
const toastEl = document.getElementById("toast");
let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

/* ---------- COUNT-UP STATS ---------- */
function countUp() {
  document.querySelectorAll("[data-count]").forEach(el => {
    const target = +el.dataset.count;
    if (REDUCED) { el.textContent = target; return; }
    const start = performance.now(), dur = 1300;
    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}
if ("IntersectionObserver" in window && !REDUCED) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { countUp(); io.disconnect(); } });
  }, { threshold: 0.3 });
  io.observe(document.querySelector(".hero-stats"));
} else {
  countUp();
}

/* ---------- REVEAL ---------- */
if ("IntersectionObserver" in window && !REDUCED) {
  const rio = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => rio.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
}

/* ---------- HOURS: open-now logic ---------- */
function hoursStatus(cafe) {
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday; our array is [Sun..Sat]? -> we store Mon..Sun? Use index: we store [Mon..Sun]
  // hours array index: 0=Mon ... 6=Sun
  const idx = (day + 6) % 7;
  const [open, close] = cafe.hours[idx];
  const h = now.getHours() + now.getMinutes() / 60;
  const fmtClose = (close % 24 > 12 ? (close % 24) - 12 : close % 24) + (close % 24 >= 12 ? " pm" : " am");
  const fmtOpen = (open > 12 ? open - 12 : open) + (open >= 12 ? " pm" : " am");
  const inRange = close <= 24
    ? (h >= open && h < close)
    : (h >= open || h < close - 24);
  if (!inRange) return { cls: "closed", label: "Closed", detail: `Opens ${fmtOpen}` };
  const minsLeft = (close - h) * 60;
  if (minsLeft <= 60) return { cls: "soon", label: "Closes soon", detail: `Closes ${fmtClose}` };
  return { cls: "open", label: "Open now", detail: `Closes ${fmtClose}` };
}

/* ---------- HAVERSINE + walk minutes ---------- */
function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
function walkMinutes(cafe) {
  if (!state.origin) return null;
  const km = haversineKm(state.origin.lat, state.origin.lng, cafe.lat, cafe.lng);
  return Math.max(1, Math.round((km / 4.8) * 60)); // ~4.8 km/h walking
}

/* ---------- FILTERING ---------- */
function filteredCafes() {
  return CAFES.filter(c => {
    if (state.hoods.size && !state.hoods.has(c.hood)) return false;
    for (const f of state.features) if (!c.features.includes(f)) return false;
    return true;
  });
}
function sortedCafes(list) {
  if (!state.origin) {
    return [...list].sort((a, b) => state.order.indexOf(a.id) - state.order.indexOf(b.id));
  }
  return [...list].sort((a, b) => walkMinutes(a) - walkMinutes(b));
}

/* ---------- FILTER CHIPS ---------- */
const hoodsList = [...new Set(CAFES.map(c => c.hood))];
const hoodWrap = document.getElementById("hoodChips");
const featWrap = document.getElementById("featureChips");

function chipCounts() {
  const counts = {};
  hoodsList.forEach(h => { counts[h] = CAFES.filter(c => c.hood === h).length; });
  return counts;
}

function buildChips() {
  const counts = chipCounts();
  const allH = document.createElement("button");
  allH.className = "chip active";
  allH.dataset.hood = "";
  allH.innerHTML = `All neighborhoods <span class="chip-n">${CAFES.length}</span>`;
  hoodWrap.appendChild(allH);
  hoodsList.forEach(h => {
    const b = document.createElement("button");
    b.className = "chip";
    b.dataset.hood = h;
    b.innerHTML = `${h} <span class="chip-n">${counts[h]}</span>`;
    hoodWrap.appendChild(b);
  });
  FEATURES.forEach(f => {
    const b = document.createElement("button");
    b.className = "chip";
    b.dataset.feature = f.key;
    const n = CAFES.filter(c => c.features.includes(f.key)).length;
    b.innerHTML = `${f.label} <span class="chip-n">${n}</span>`;
    featWrap.appendChild(b);
  });
}
buildChips();

hoodWrap.addEventListener("click", e => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  const h = btn.dataset.hood;
  if (!h) {
    state.hoods.clear();
  } else if (state.hoods.has(h)) {
    state.hoods.delete(h);
  } else {
    state.hoods.add(h);
  }
  syncChips();
  render();
});
featWrap.addEventListener("click", e => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  const f = btn.dataset.feature;
  if (state.features.has(f)) state.features.delete(f);
  else state.features.add(f);
  syncChips();
  render();
});

function syncChips() {
  hoodWrap.querySelectorAll(".chip").forEach(b => {
    const h = b.dataset.hood;
    b.classList.toggle("active", h ? state.hoods.has(h) : state.hoods.size === 0);
  });
  featWrap.querySelectorAll(".chip").forEach(b => {
    b.classList.toggle("active", state.features.has(b.dataset.feature));
  });
}

/* ---------- CAFE CARD RENDER ---------- */
const listEl = document.getElementById("cafeList");
const countEl = document.getElementById("resultCount");

function ratingDots(rating) {
  const full = Math.round(rating);
  let html = '<span class="rating-dots" aria-label="' + rating + ' out of 5">';
  for (let i = 1; i <= 5; i++) html += `<span class="rdot${i <= full ? " on" : ""}"></span>`;
  html += `<span class="rating-num">${rating.toFixed(1)}</span></span>`;
  return html;
}

const FEATURE_LABEL = Object.fromEntries(FEATURES.map(f => [f.key, f.label]));

function cardHTML(cafe) {
  const st = hoursStatus(cafe);
  const wm = walkMinutes(cafe);
  const walk = wm != null
    ? `<div class="cafe-dist-row"><span class="walk-time">
        <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><circle cx="12" cy="5" r="2.4" fill="currentColor"/><path d="M12 8 L9 14 L11 21 M12 8 L15 13 L14 21 M12 9 L8.5 12 M12 9 L15.5 11" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>
        ${wm} min walk</span></div>`
    : `<div class="cafe-dist-row"></div>`;
  return `
  <article class="cafe-card" id="card-${cafe.id}" data-id="${cafe.id}">
    <div class="cafe-top">
      <div>
        <div class="cafe-hood">${cafe.hood}</div>
        <h3 class="cafe-name">${cafe.name}</h3>
      </div>
      <span class="open-badge ${st.cls}">${st.label}</span>
    </div>
    <p class="cafe-blurb">${cafe.blurb}</p>
    <div class="cafe-meta">
      ${ratingDots(cafe.rating)}
      <span class="price-level">${"$".repeat(cafe.price)}<span style="opacity:.3">${"$".repeat(3 - cafe.price)}</span></span>
      <span class="hours-line">${st.detail} today</span>
    </div>
    <div class="cafe-tags">${cafe.features.map(f => `<span class="ftag">${FEATURE_LABEL[f]}</span>`).join("")}</div>
    ${walk}
    <div class="cafe-foot">
      <span class="sig-drink">Order the <b>${cafe.sig}</b></span>
      <button class="pop-btn" data-locate="${cafe.id}">Show on map</button>
    </div>
  </article>`;
}

function render() {
  const list = sortedCafes(filteredCafes());
  countEl.innerHTML = state.origin
    ? `Showing <b>${list.length}</b> of ${CAFES.length} cafés — sorted by walking time from <b>${escapeHtml(state.origin.short)}</b>`
    : `Showing <b>${list.length}</b> of ${CAFES.length} cafés`;
  listEl.classList.toggle("has-origin", !!state.origin);
  if (!list.length) {
    listEl.innerHTML = `<div class="list-empty"><div class="emo">☕</div>
      <p>No cafés match that combination. Portland is dense with coffee, but not <i>that</i> dense — loosen a filter or two.</p></div>`;
    updateMap(list);
    return;
  }
  /* animated reorder: only re-append if order changed */
  const currentIds = [...listEl.querySelectorAll(".cafe-card")].map(el => el.dataset.id);
  const nextIds = list.map(c => c.id);
  const sameSet = currentIds.length === nextIds.length && currentIds.every(id => nextIds.includes(id));
  if (!sameSet) {
    listEl.innerHTML = list.map(cardHTML).join("");
  } else {
    /* update contents in place (hours/walk lines may change), then reorder */
    list.forEach(c => {
      const el = document.getElementById("card-" + c.id);
      if (el) {
        const tmp = document.createElement("div");
        tmp.innerHTML = cardHTML(c);
        el.innerHTML = tmp.firstElementChild.innerHTML;
      }
    });
    list.forEach((c, i) => {
      const el = document.getElementById("card-" + c.id);
      if (el) listEl.insertBefore(el, listEl.children[i] || null);
    });
  }
  updateMap(list);
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

/* card hover -> pin pulse; locate button -> map */
listEl.addEventListener("mouseover", e => {
  const card = e.target.closest(".cafe-card");
  if (card) pulsePin(card.dataset.id, true);
});
listEl.addEventListener("mouseout", e => {
  const card = e.target.closest(".cafe-card");
  if (card) pulsePin(card.dataset.id, false);
});
listEl.addEventListener("click", e => {
  const btn = e.target.closest("[data-locate]");
  if (btn) locateCafe(btn.dataset.locate);
});

/* ---------- MAP (Leaflet) ---------- */
let map = null;
const markers = new Map();
let youMarker = null;
const mapEl = document.getElementById("map");

function pinColor(cafe) {
  if (cafe.features.includes("roaster")) return "dark";
  if (cafe.rating >= 4.6) return "";
  return "sage";
}
function pinSize(cafe) {
  return 26 + Math.round((cafe.rating - 4.0) * 14); // 26–34px by rating
}

function makeIcon(cafe) {
  const s = pinSize(cafe);
  return L.divIcon({
    className: `cup-pin ${pinColor(cafe)}`,
    html: `<div class="pin-body" style="width:${s}px;height:${s}px"></div>`,
    iconSize: [s, s],
    iconAnchor: [s / 2, s - 2],
    popupAnchor: [0, -s + 4]
  });
}

function initMap() {
  if (typeof L === "undefined") {
    mapEl.innerHTML = `<div class="map-offline">
      <span class="big">The map needs an internet connection.</span>
      <span>The directory on the left works just fine without one — filters, hours and all.</span>
    </div>`;
    return;
  }
  map = L.map("map", { scrollWheelZoom: false }).setView([45.5230, -122.6600], 12);
  keepMapSized(map);
  esriTile(L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
    attribution: "Tiles © Esri — Source: Esri, HERE, Garmin, © OpenStreetMap contributors",
    maxZoom: 19
  })).addTo(map);
  map.on("focus", () => map.scrollWheelZoom.enable());
  map.on("blur", () => map.scrollWheelZoom.disable());
  map.on("click", () => map.scrollWheelZoom.enable());
}

function popupHTML(cafe) {
  return `<span class="pop-hood">${cafe.hood}</span><br>
    <span class="pop-name">${cafe.name}</span><br>
    <span style="font-size:13px;opacity:.8">${cafe.sig} · ${"$".repeat(cafe.price)}</span><br>
    <button class="pop-btn" onclick="window._bsDetails('${cafe.id}')">Details</button>`;
}
window._bsDetails = function (id) {
  const el = document.getElementById("card-" + id);
  if (!el) return;
  el.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "center" });
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
};

function updateMap(list) {
  if (!map) return;
  const ids = new Set(list.map(c => c.id));
  /* remove filtered-out markers */
  for (const [id, m] of markers) {
    if (!ids.has(id)) { map.removeLayer(m); markers.delete(id); }
  }
  /* add missing markers */
  list.forEach(cafe => {
    if (!markers.has(cafe.id)) {
      const m = L.marker([cafe.lat, cafe.lng], { icon: makeIcon(cafe) }).addTo(map);
      m.bindPopup(popupHTML(cafe));
      markers.set(cafe.id, m);
    }
  });
  if (!state.origin && markers.size) {
    const group = L.featureGroup([...markers.values()]);
    map.fitBounds(group.getBounds().pad(0.12), { animate: !REDUCED });
  }
}

function pulsePin(id, on) {
  const m = markers.get(id);
  if (!m) return;
  const el = m.getElement();
  if (el) el.classList.toggle("pulse", on);
}

function locateCafe(id) {
  const cafe = CAFES.find(c => c.id === id);
  if (!cafe) return;
  if (map && markers.has(id)) {
    map.flyTo([cafe.lat, cafe.lng], 15, { duration: REDUCED ? 0 : 1 });
    setTimeout(() => markers.get(id).openPopup(), REDUCED ? 0 : 1050);
  } else {
    window._bsDetails(id);
  }
}

/* ---------- GEOCODING SEARCH (Photon) ---------- */
const geoInput = document.getElementById("geoSearch");
const geoBox = document.getElementById("geoResults");
const searchClear = document.getElementById("searchClear");
let geoDebounce = null;
let geoAbort = null;

geoInput.addEventListener("input", () => {
  clearTimeout(geoDebounce);
  const q = geoInput.value.trim();
  if (q.length < 3) { hideGeo(); return; }
  geoDebounce = setTimeout(() => geocode(q), 380);
});

geoInput.addEventListener("keydown", e => {
  if (e.key === "Escape") hideGeo();
});
document.addEventListener("click", e => {
  if (!e.target.closest(".search-wrap")) hideGeo();
});

function hideGeo() { geoBox.hidden = true; geoBox.innerHTML = ""; }

async function geocode(q) {
  if (geoAbort) geoAbort.abort();
  geoAbort = new AbortController();
  geoBox.hidden = false;
  geoBox.innerHTML = `<div class="geo-empty">Searching…</div>`;
  try {
    const url = "https://photon.komoot.io/api/?q=" + encodeURIComponent(q) + "&limit=5&lat=45.523&lon=-122.66";
    const res = await fetch(url, { signal: geoAbort.signal });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    const feats = (data.features || []).filter(f => f.geometry && f.geometry.coordinates);
    if (!feats.length) {
      geoBox.innerHTML = `<div class="geo-empty">Nothing found — try a street, landmark or neighborhood.</div>`;
      return;
    }
    geoBox.innerHTML = "";
    feats.forEach(f => {
      const p = f.properties || {};
      const name = p.name || p.street || q;
      const bits = [p.street && p.housenumber ? p.street + " " + p.housenumber : p.street, p.district || p.city, p.state].filter(Boolean);
      const btn = document.createElement("button");
      btn.innerHTML = `${escapeHtml(name)}<small>${escapeHtml(bits.filter(b => b !== name).join(", ") || "Portland area")}</small>`;
      btn.addEventListener("click", () => {
        const [lng, lat] = f.geometry.coordinates;
        pickLocation(lat, lng, name);
      });
      geoBox.appendChild(btn);
    });
  } catch (err) {
    if (err.name === "AbortError") return;
    hideGeo();
    toast("Couldn't reach the search service — check your connection and try again.");
  }
}

function pickLocation(lat, lng, label) {
  hideGeo();
  state.origin = { lat, lng, short: label.length > 26 ? label.slice(0, 26) + "…" : label };
  searchClear.hidden = false;
  if (map) {
    if (youMarker) map.removeLayer(youMarker);
    youMarker = L.marker([lat, lng], {
      icon: L.divIcon({
        className: "you-pin",
        html: `<div class="you-dot" style="width:16px;height:16px"></div>`,
        iconSize: [16, 16], iconAnchor: [8, 8]
      }),
      zIndexOffset: 900
    }).addTo(map);
    youMarker.bindTooltip(label, { direction: "top", offset: [0, -10] });
    map.flyTo([lat, lng], 14, { duration: REDUCED ? 0 : 1.4 });
  }
  toast("Pin dropped — the list is now sorted by walking time.");
  render();
}

searchClear.addEventListener("click", () => {
  state.origin = null;
  geoInput.value = "";
  searchClear.hidden = true;
  if (map && youMarker) { map.removeLayer(youMarker); youMarker = null; }
  render();
  toast("Location cleared — back to the editor's order.");
});

/* ---------- BOOT ---------- */
initMap();
render();

/* refresh open/closed badges every minute */
setInterval(() => {
  const list = sortedCafes(filteredCafes());
  list.forEach(c => {
    const card = document.getElementById("card-" + c.id);
    if (!card) return;
    const st = hoursStatus(c);
    const badge = card.querySelector(".open-badge");
    if (badge) {
      badge.className = "open-badge " + st.cls;
      badge.textContent = st.label;
    }
    const hl = card.querySelector(".hours-line");
    if (hl) hl.textContent = st.detail + " today";
  });
}, 60000);
