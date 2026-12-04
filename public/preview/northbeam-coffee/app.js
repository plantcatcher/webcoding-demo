/* ============ Northbeam Roasters — app.js ============ */
"use strict";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

/* ---------- toast ---------- */
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
}

/* ---------- hero counters ---------- */
function runCounters() {
  $$("[data-count]").forEach((el) => {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = target; return; }
    const start = performance.now();
    const dur = 1200;
    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { runCounters(); counterObserver.disconnect(); }
  });
}, { threshold: 0.3 });
const statsEl = $(".hero-stats");
if (statsEl) counterObserver.observe(statsEl);

/* ---------- section reveal ---------- */
if (!reduceMotion) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$(".reveal").forEach((el) => io.observe(el));
} else {
  $$(".reveal").forEach((el) => el.classList.add("in"));
}

/* ---------- roast explorer ---------- */
const roastStops = [
  { // light (0)
    c1: [201, 141, 84], c2: [156, 98, 51], crease: [95, 58, 28],
    sheen: 0.10, oil: 0.0, shadowScale: 1,
    label: "Light Roast",
    caffeine: 88, caffeineTxt: "High",
    acidity: 92, acidityTxt: "Bright",
    body: 30, bodyTxt: "Delicate",
    notes: ["Jasmine", "Bergamot", "Stone fruit", "Honey", "Black tea"],
    fact: "Light roasts keep the bean's origin character — what you taste is the farm, not the fire."
  },
  { // medium (50)
    c1: [150, 90, 45], c2: [110, 62, 28], crease: [62, 36, 15],
    sheen: 0.07, oil: 0.08, shadowScale: 1,
    label: "Medium Roast",
    caffeine: 72, caffeineTxt: "Medium",
    acidity: 55, acidityTxt: "Balanced",
    body: 60, bodyTxt: "Round",
    notes: ["Caramel", "Milk chocolate", "Red apple", "Toasted hazelnut"],
    fact: "At medium, sugars caramelize fully — the crowd-pleaser zone where sweetness peaks."
  },
  { // dark (100)
    c1: [72, 40, 18], c2: [42, 22, 9], crease: [20, 10, 4],
    sheen: 0.03, oil: 0.55, shadowScale: 1,
    label: "Dark Roast",
    caffeine: 58, caffeineTxt: "Lower",
    acidity: 22, acidityTxt: "Muted",
    body: 92, bodyTxt: "Heavy",
    notes: ["Dark chocolate", "Molasses", "Smoke", "Bitter orange", "Walnut"],
    fact: "Dark roasting pushes oils to the surface — that shine you see is literal coffee oil."
  }
];

function lerp(a, b, t) { return a + (b - a) * t; }
function lerpColor(a, b, t) {
  return `rgb(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(lerp(a[2], b[2], t))})`;
}
function sampleRoast(v) {
  // v: 0..100 — piecewise interpolation across the 3 stops
  const pos = (v / 100) * 2;
  const i = Math.min(Math.floor(pos), 1);
  const t = pos - i;
  const a = roastStops[i], b = roastStops[i + 1];
  const out = {};
  for (const key of ["c1", "c2", "crease"]) out[key] = lerpColor(a[key], b[key], t);
  for (const key of ["sheen", "oil", "caffeine", "acidity", "body"]) out[key] = lerp(a[key], b[key], t);
  // text/label/notes snap to nearest stop
  const nearest = roastStops[Math.round(pos)];
  out.label = nearest.label;
  out.caffeineTxt = nearest.caffeineTxt;
  out.acidityTxt = nearest.acidityTxt;
  out.bodyTxt = nearest.bodyTxt;
  out.notes = nearest.notes;
  out.fact = nearest.fact;
  return out;
}

const roastSlider = $("#roastSlider");
let lastRoastNotesKey = "";

function updateRoast() {
  const v = +roastSlider.value;
  const r = sampleRoast(v);
  $("#beanStop1").setAttribute("stop-color", r.c1);
  $("#beanStop2").setAttribute("stop-color", r.c2);
  $("#beanCrease").setAttribute("fill", r.crease);
  $("#beanSheen").setAttribute("opacity", r.sheen.toFixed(2));
  $("#beanOil").setAttribute("opacity", r.oil.toFixed(2));

  $("#mCaffeine").style.width = r.caffeine + "%";
  $("#mAcidity").style.width = r.acidity + "%";
  $("#mBody").style.width = r.body + "%";
  $("#mCaffeineVal").textContent = r.caffeineTxt;
  $("#mAcidityVal").textContent = r.acidityTxt;
  $("#mBodyVal").textContent = r.bodyTxt;
  $("#roastLabel").textContent = r.label;
  $("#roastFact").textContent = r.fact;

  const key = r.notes.join("|");
  if (key !== lastRoastNotesKey) {
    lastRoastNotesKey = key;
    $("#noteChips").innerHTML = r.notes
      .map((n, i) => `<span class="note-chip" style="animation-delay:${i * 60}ms">${n}</span>`)
      .join("");
  }
}
roastSlider.addEventListener("input", updateRoast);
updateRoast();

/* ---------- brew calculator ---------- */
const methods = {
  v60:      { ratio: 16, time: "2:30 – 3:00", grind: "Medium-fine", tip: "Bloom with 50 g of water for 30 seconds, then pour in slow spirals.", max: 500 },
  press:    { ratio: 14, time: "4:00 steep",  grind: "Coarse",      tip: "Break the crust at 4 minutes, skim the foam, then press slowly — never rush the plunger.", max: 800 },
  espresso: { ratio: 2,  time: "25 – 30 sec", grind: "Fine",        tip: "Aim for a 1:2 ratio in the cup. If it runs under 20 seconds, grind finer.", max: 100 }
};
let currentMethod = "v60";

function updateBrew() {
  const dose = +$("#dose").value;
  const m = methods[currentMethod];
  const water = Math.round(dose * m.ratio);
  $("#doseOut").textContent = dose + " g";
  $("#rRatio").textContent = "1 : " + m.ratio;
  $("#rWater").textContent = water + " ml";
  $("#rTime").textContent = m.time;
  $("#rGrind").textContent = m.grind;
  $("#brewTip").textContent = m.tip;
  $("#cupMl").textContent = water;
  const pct = Math.min(water / m.max, 1) * 82;
  $("#cupLiquid").style.height = pct + "%";
}
$$(".method").forEach((btn) => {
  btn.addEventListener("click", () => {
    $$(".method").forEach((b) => { b.classList.remove("active"); b.setAttribute("aria-selected", "false"); });
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    currentMethod = btn.dataset.method;
    updateBrew();
  });
});
$("#dose").addEventListener("input", updateBrew);
updateBrew();

/* ---------- beans data ---------- */
function beanSVG(color1, color2) {
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="50" cy="50" rx="38" ry="30" fill="${color1}"/>
    <path d="M50 22 C 42 38, 58 52, 50 78 C 45 62, 55 42, 50 22 Z" fill="${color2}"/>
    <ellipse cx="36" cy="38" rx="13" ry="8" fill="#ffffff" opacity="0.09" transform="rotate(-20 36 38)"/>
  </svg>`;
}

const beans = [
  { id: "yirga",  name: "Yirgacheffe Adame", origin: "Ethiopia · Washed", price: 24, notes: ["Jasmine", "Lemon", "Peach"], tags: ["fruity", "floral"], badge: "Bestseller", c1: "#c98d54", c2: "#5f3a1c" },
  { id: "kiri",   name: "Kirinyaga AA",      origin: "Kenya · Washed",    price: 26, notes: ["Blackcurrant", "Grapefruit", "Brown sugar"], tags: ["fruity"], badge: "", c1: "#b87745", c2: "#57331a" },
  { id: "huila",  name: "Huila El Mirador",  origin: "Colombia · Washed", price: 22, notes: ["Caramel", "Red apple", "Cocoa"], tags: ["chocolate", "nutty"], badge: "New", c1: "#a86838", c2: "#4c2c14" },
  { id: "antigua",name: "Antigua Valley",    origin: "Guatemala · Washed",price: 22, notes: ["Toffee", "Orange zest", "Spice"], tags: ["chocolate"], badge: "", c1: "#96602f", c2: "#42260f" },
  { id: "sumatra",name: "Sumatra Lintong",   origin: "Indonesia · Wet-hulled", price: 23, notes: ["Dark chocolate", "Cedar", "Molasses"], tags: ["chocolate"], badge: "", c1: "#7c4a22", c2: "#38200c" },
  { id: "cerrado",name: "Cerrado Natural",   origin: "Brazil · Natural",  price: 19, notes: ["Hazelnut", "Milk chocolate", "Dried fig"], tags: ["nutty", "chocolate"], badge: "Bestseller", c1: "#a86838", c2: "#4c2c14" },
  { id: "gesha",  name: "Gesha Reserve Lot", origin: "Colombia · Natural",price: 38, notes: ["Bergamot", "Tropical fruit", "Honeysuckle"], tags: ["floral", "fruity"], badge: "Limited", c1: "#d19a63", c2: "#6b4123" },
  { id: "blend",  name: "Flanders Blend",    origin: "House blend · 3 origins", price: 18, notes: ["Walnut", "Cocoa nib", "Vanilla"], tags: ["nutty", "chocolate"], badge: "", c1: "#8a5426", c2: "#3c230e" },
  { id: "sakura", name: "Sakura Honey Lot",  origin: "Costa Rica · Honey",price: 27, notes: ["Apricot", "Rose", "Panela"], tags: ["floral", "fruity"], badge: "New", c1: "#c98d54", c2: "#5f3a1c" }
];

const beanGrid = $("#beanGrid");
let activeFilter = "all";

function renderBeans() {
  const list = beans.filter((b) => activeFilter === "all" || b.tags.includes(activeFilter));
  beanGrid.innerHTML = list.map((b, i) => `
    <article class="bean-card" style="animation-delay:${i * 50}ms">
      <div class="bean-card-visual" style="background:linear-gradient(150deg, #f1e7d5, #e3d2b6)">
        ${b.badge ? `<span class="bean-badge ${b.badge === "New" ? "new" : ""}">${b.badge}</span>` : ""}
        ${beanSVG(b.c1, b.c2)}
      </div>
      <div class="bean-card-body">
        <div class="bean-origin">${b.origin}</div>
        <h3 class="bean-name">${b.name}</h3>
        <div class="bean-notes">${b.notes.map((n) => `<span class="bean-note">${n}</span>`).join("")}</div>
        <div class="bean-foot">
          <span class="bean-price">$${b.price}<small> / 250 g</small></span>
          <button class="add-btn" data-add="${b.id}">Add to cart</button>
        </div>
      </div>
    </article>
  `).join("");
}
renderBeans();

$$("#beanFilters .chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    $$("#beanFilters .chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeFilter = chip.dataset.filter;
    renderBeans();
  });
});

/* ---------- subscription builder ---------- */
const BASE_PRICE_250 = 22; // per 250 g before discount
const subState = { freqWeeks: 1, sizeMult: 1.8, sizeLabel: "500 g", grind: "Whole bean", freqLabel: "every week" };

function pickOpt(groupId, cb) {
  const group = $(groupId);
  group.querySelectorAll(".opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      group.querySelectorAll(".opt").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      cb(btn);
      updateSub();
    });
  });
}
pickOpt("#optFreq", (btn) => {
  subState.freqWeeks = +btn.dataset.value;
  subState.freqLabel = btn.textContent.trim().replace("Every ", "every ");
});
pickOpt("#optSize", (btn) => {
  subState.sizeMult = +btn.dataset.mult;
  subState.sizeLabel = btn.textContent.trim().split("·")[0].trim();
});
pickOpt("#optGrind", (btn) => { subState.grind = btn.dataset.value; });

function updateSub() {
  const raw = BASE_PRICE_250 * subState.sizeMult;
  const price = raw * 0.85;
  const el = $("#subPrice");
  el.textContent = "$" + price.toFixed(2);
  $("#subNote").textContent = `${subState.sizeLabel}, ${subState.grind.toLowerCase()} — ${subState.freqLabel}`;
  if (!reduceMotion) {
    el.classList.add("tick");
    setTimeout(() => el.classList.remove("tick"), 160);
  }
}
updateSub();

$("#subAdd").addEventListener("click", () => {
  const raw = BASE_PRICE_250 * subState.sizeMult;
  const price = +(raw * 0.85).toFixed(2);
  addToCart({
    id: `sub-${subState.freqWeeks}-${subState.sizeMult}-${subState.grind}`,
    name: "Subscription — " + subState.sizeLabel,
    sub: `${subState.grind} · ${subState.freqLabel}`,
    price
  });
});

/* ---------- cart ---------- */
const FREE_SHIP = 50;
let cart = [];
try {
  cart = JSON.parse(localStorage.getItem("northbeam-cart") || "[]");
} catch { cart = []; }

function saveCart() {
  localStorage.setItem("northbeam-cart", JSON.stringify(cart));
}

function cartCountTotal() {
  return cart.reduce((s, it) => s + it.qty, 0);
}
function cartSum() {
  return cart.reduce((s, it) => s + it.qty * it.price, 0);
}

function addToCart(item) {
  const found = cart.find((it) => it.id === item.id);
  if (found) found.qty += 1;
  else cart.push({ ...item, qty: 1 });
  saveCart();
  renderCart();
  toast(`${item.name} added to cart`);
  const badge = $("#cartCount");
  badge.classList.add("pop");
  setTimeout(() => badge.classList.remove("pop"), 220);
}

function renderCart() {
  const count = cartCountTotal();
  $("#cartCount").textContent = count;
  $("#cartHeadCount").textContent = count ? `(${count} item${count > 1 ? "s" : ""})` : "";

  const itemsEl = $("#cartItems");
  if (!cart.length) {
    itemsEl.innerHTML = `<div class="cart-empty"><span class="basket">&#9749;</span>Your cart is empty.<br>Go find your beans.</div>`;
  } else {
    itemsEl.innerHTML = cart.map((it) => `
      <div class="cart-item">
        <div class="cart-thumb">${beanSVG("#a86838", "#4c2c14")}</div>
        <div>
          <div class="cart-item-name">${it.name}</div>
          <div class="cart-item-sub">${it.sub || "$" + it.price.toFixed(2) + " / 250 g"}</div>
          <button class="remove-btn" data-remove="${it.id}">Remove</button>
        </div>
        <div class="cart-item-right">
          <span class="cart-line-price">$${(it.price * it.qty).toFixed(2)}</span>
          <div class="stepper">
            <button data-dec="${it.id}" aria-label="Decrease quantity">−</button>
            <span>${it.qty}</span>
            <button data-inc="${it.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
      </div>
    `).join("");
  }

  const sum = cartSum();
  $("#cartTotal").textContent = "$" + sum.toFixed(2);
  const pct = Math.min(sum / FREE_SHIP, 1) * 100;
  $("#shipFill").style.width = pct + "%";
  const msg = $("#shipMsg");
  if (sum >= FREE_SHIP) {
    msg.textContent = "Free shipping unlocked — nice.";
    msg.classList.add("free");
  } else {
    msg.textContent = `You're $${(FREE_SHIP - sum).toFixed(2)} away from free shipping`;
    msg.classList.remove("free");
  }
}
renderCart();

/* event delegation for cart + add buttons */
document.addEventListener("click", (e) => {
  const add = e.target.closest("[data-add]");
  if (add) {
    const b = beans.find((x) => x.id === add.dataset.add);
    if (b) addToCart({ id: b.id, name: b.name, price: b.price, sub: null });
    return;
  }
  const inc = e.target.closest("[data-inc]");
  if (inc) {
    const it = cart.find((x) => x.id === inc.dataset.inc);
    if (it) { it.qty += 1; saveCart(); renderCart(); }
    return;
  }
  const dec = e.target.closest("[data-dec]");
  if (dec) {
    const it = cart.find((x) => x.id === dec.dataset.dec);
    if (it) {
      it.qty -= 1;
      if (it.qty <= 0) cart = cart.filter((x) => x.id !== it.id);
      saveCart(); renderCart();
    }
    return;
  }
  const rem = e.target.closest("[data-remove]");
  if (rem) {
    cart = cart.filter((x) => x.id !== rem.dataset.remove);
    saveCart(); renderCart();
  }
});

/* ---------- drawer ---------- */
function openDrawer() {
  $("#cartDrawer").classList.add("open");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
  $("#overlay").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeDrawer() {
  $("#cartDrawer").classList.remove("open");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
  $("#overlay").classList.remove("open");
  document.body.style.overflow = "";
}
$("#cartOpen").addEventListener("click", openDrawer);
$("#cartClose").addEventListener("click", closeDrawer);
$("#overlay").addEventListener("click", closeDrawer);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });

$("#checkoutBtn").addEventListener("click", () => {
  if (!cart.length) { toast("Your cart is empty"); return; }
  toast("Demo checkout — thanks for stopping by");
});
