/* ============ VELOCITY — app.js ============ */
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
  toastTimer = setTimeout(() => el.classList.remove("show"), 1900);
}

/* ---------- sneaker SVG factory ----------
   Layered silhouette: sole, midsole stripe, upper, toe cap, heel tab,
   lace panel, swoosh, collar padding. Colors are swappable per colorway. */
const SNEAKER_PARTS = {
  sole:    "M20 158 C12 158 8 150 10 142 L13 132 L235 122 C243 122 247 129 245 136 C241 150 231 157 216 158 L20 158 Z",
  midsole: "M14 140 L240 130 C241 133 241 136 240 138 L15 148 C14 145 14 143 14 140 Z",
  upper:   "M30 128 C26 104 20 84 32 70 C42 58 60 56 74 62 C96 70 112 82 138 92 C168 103 206 112 230 117 C240 119 242 124 241 128 Z",
  collar:  "M44 70 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0",
  toeCap:  "M182 101 C204 108 222 113 234 116 C242 118 243 124 241 128 L176 128 C173 117 174 107 182 101 Z",
  heelTab: "M28 76 C22 92 24 110 28 128 L50 128 C46 110 46 92 52 78 C44 74 34 72 28 76 Z",
  lacePanel: "M74 62 C96 70 112 82 138 92 L147 118 L84 128 L66 72 Z",
  swoosh:  "M128 120 C148 104 172 96 197 95 C176 108 157 118 138 126 Z",
  tongue:  "M60 58 C68 52 80 52 88 58 L84 70 L64 70 Z"
};
const LACES = [[88, 78, 24], [97, 87, 27], [106, 96, 29]]; // cx, cy, width

function shoeSVG(cw, id) {
  const laces = LACES.map(([x, y, w]) =>
    `<line x1="${x - w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + 7}" stroke="${cw.lace}" stroke-width="4.5" stroke-linecap="round"/>`
  ).join("");
  return `<svg viewBox="0 0 260 180" class="shoe" role="img" aria-label="Sneaker illustration" data-shoe="${id}">
    <path data-part="sole" d="${SNEAKER_PARTS.sole}" fill="${cw.sole}"/>
    <path data-part="midsole" d="${SNEAKER_PARTS.midsole}" fill="${cw.midsole}"/>
    <path data-part="upper" d="${SNEAKER_PARTS.upper}" fill="${cw.upper}"/>
    <path data-part="heelTab" d="${SNEAKER_PARTS.heelTab}" fill="${cw.heel}"/>
    <path data-part="toeCap" d="${SNEAKER_PARTS.toeCap}" fill="${cw.toe}"/>
    <path data-part="lacePanel" d="${SNEAKER_PARTS.lacePanel}" fill="${cw.panel}"/>
    <path data-part="collar" d="${SNEAKER_PARTS.collar}" fill="${cw.collar}"/>
    <path data-part="tongue" d="${SNEAKER_PARTS.tongue}" fill="${cw.tongue}"/>
    ${laces}
    <path data-part="swoosh" d="${SNEAKER_PARTS.swoosh}" fill="${cw.swoosh}"/>
  </svg>`;
}

function paintShoe(scopeEl, cw) {
  scopeEl.querySelectorAll("[data-part]").forEach((p) => {
    const part = p.dataset.part;
    const map = { sole: cw.sole, midsole: cw.midsole, upper: cw.upper, heelTab: cw.heel, toeCap: cw.toe, lacePanel: cw.panel, collar: cw.collar, tongue: cw.tongue, swoosh: cw.swoosh };
    if (map[part]) p.style.fill = map[part];
  });
  scopeEl.querySelectorAll("line[stroke]").forEach((l) => { l.style.stroke = cw.lace; });
}

/* ---------- product data ---------- */
const CW = {
  volt:    { key: "volt",    name: "Acid Volt",    dot: "#d8ff3e", upper: "#1d1d1d", panel: "#2c2c2c", sole: "#f4f3ef", midsole: "#d8ff3e", swoosh: "#d8ff3e", toe: "#111111", heel: "#d8ff3e", collar: "#000000", tongue: "#111111", lace: "#d8ff3e" },
  storm:   { key: "storm",   name: "Storm Grey",   dot: "#9aa0a6", upper: "#8f959c", panel: "#767c83", sole: "#f4f3ef", midsole: "#111111", swoosh: "#111111", toe: "#6b7178", heel: "#111111", collar: "#3c3c3c", tongue: "#6b7178", lace: "#f4f3ef" },
  crimson: { key: "crimson", name: "Hot Crimson",  dot: "#ff3b30", upper: "#d92c22", panel: "#b91f18", sole: "#f4f3ef", midsole: "#111111", swoosh: "#ffffff", toe: "#a11912", heel: "#111111", collar: "#111111", tongue: "#a11912", lace: "#ffffff" },
  cream:   { key: "cream",   name: "Court Cream",  dot: "#e8ddc4", upper: "#e8ddc4", panel: "#d6c8a8", sole: "#111111", midsole: "#e8ddc4", swoosh: "#111111", toe: "#cbbc9a", heel: "#111111", collar: "#2c2c2c", tongue: "#cbbc9a", lace: "#111111" },
  royal:   { key: "royal",   name: "Royal Static", dot: "#2b4fd8", upper: "#2b4fd8", panel: "#1e3ab0", sole: "#f4f3ef", midsole: "#ff3b30", swoosh: "#ff3b30", toe: "#16296e", heel: "#ff3b30", collar: "#000000", tongue: "#16296e", lace: "#ffffff" },
  voltwhite: { key: "voltwhite", name: "Whiteout Volt", dot: "#f4f3ef", upper: "#f4f3ef", panel: "#e2e0d8", sole: "#111111", midsole: "#d8ff3e", swoosh: "#d8ff3e", toe: "#d6d4cc", heel: "#111111", collar: "#111111", tongue: "#d6d4cc", lace: "#111111" },
};

const products = [
  { id: "voltrunner", brand: "Voltaic",    name: "Voltrunner 07", price: 185, was: null, badge: "hot",     soldOut: false, colors: [CW.volt, CW.storm, CW.crimson], sizes: { 7: 3, 8: 5, 9: 2, 10: 0, 11: 4, 12: 1 }, desc: "The flagship. Chunky retro runner with a double-density sole and reflective lace loops. Numbered inside the tongue." },
  { id: "courtlow",   brand: "Apex Union", name: "Court Low 84",  price: 140, was: 165,  badge: "new",     soldOut: false, colors: [CW.cream, CW.voltwhite], sizes: { 7: 2, 8: 0, 9: 6, 10: 3, 11: 2, 12: 0 }, desc: "A clean court classic cut low. Tumbled vegan leather, gum-free cupsole, zero branding on the heel — it speaks for itself." },
  { id: "skyline",    brand: "Northline",  name: "Skyline Hi",    price: 165, was: null, badge: "",        soldOut: false, colors: [CW.royal, CW.crimson, CW.storm], sizes: { 7: 0, 8: 4, 9: 3, 10: 5, 11: 0, 12: 2 }, desc: "High-top built for cold pavement. Padded collar, double-stitched toe cap, and a midsole that eats stairs for breakfast." },
  { id: "driftracer", brand: "Voltaic",    name: "Drift Racer",   price: 120, was: null, badge: "",        soldOut: false, colors: [CW.storm, CW.volt], sizes: { 7: 5, 8: 5, 9: 0, 10: 2, 11: 3, 12: 4 }, desc: "Lightest shoe we've ever made — 212 grams in a size 9. Low profile, sharp toe, made for moving through crowds fast." },
  { id: "blocker",    brand: "Apex Union", name: "Blocker Mid",   price: 210, was: 240,  badge: "hot",     soldOut: false, colors: [CW.crimson, CW.cream, CW.royal], sizes: { 7: 1, 8: 2, 9: 2, 10: 0, 11: 0, 12: 1 }, desc: "Mid-cut bruiser with a wraparound toe bumper. The pair the skate team actually wears when the cameras are off." },
  { id: "ghostmile",  brand: "Northline",  name: "Ghost Mile",    price: 150, was: null, badge: "",        soldOut: true,  colors: [CW.voltwhite, CW.cream], sizes: { 7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0 }, desc: "Sold out in the first weekend. Join the waitlist in-store — online pairs are gone for good." }
];

const SIZES = [7, 8, 9, 10, 11, 12];

/* ---------- hero shoe ---------- */
$("#heroShoe").innerHTML = shoeSVG(CW.volt, "hero");

/* ---------- countdown: next Friday 20:00 local ---------- */
function nextDropDate() {
  const d = new Date();
  const target = new Date(d);
  target.setHours(20, 0, 0, 0);
  const add = (5 - d.getDay() + 7) % 7; // Friday = 5
  target.setDate(d.getDate() + add);
  if (target <= d) target.setDate(target.getDate() + 7);
  return target;
}
const dropAt = nextDropDate();

function renderCountdown() {
  let diff = Math.max(0, dropAt - Date.now());
  const days = Math.floor(diff / 86400000); diff -= days * 86400000;
  const hrs = Math.floor(diff / 3600000); diff -= hrs * 3600000;
  const min = Math.floor(diff / 60000); diff -= min * 60000;
  const sec = Math.floor(diff / 1000);
  $("#cdD").textContent = days;
  $("#cdH").textContent = String(hrs).padStart(2, "0");
  $("#cdM").textContent = String(min).padStart(2, "0");
  $("#cdS").textContent = String(sec).padStart(2, "0");
}
renderCountdown();
if (!reduceMotion) setInterval(renderCountdown, 1000);

$("#notifyBtn").addEventListener("click", () => toast("You're on the list. Good luck."));

/* ---------- product grid ---------- */
const grid = $("#productGrid");
let activeBrand = "all";
let activeSort = "featured";

function badgeHTML(p) {
  if (p.soldOut) return `<span class="p-badge soldout">Sold out</span>`;
  if (p.badge === "hot") return `<span class="p-badge hot">Hot</span>`;
  if (p.badge === "new") return `<span class="p-badge">New</span>`;
  return "";
}

function renderProducts() {
  let list = products.filter((p) => activeBrand === "all" || p.brand === activeBrand);
  if (activeSort === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (activeSort === "high") list = [...list].sort((a, b) => b.price - a.price);

  $("#shopEmpty").hidden = list.length > 0;
  grid.innerHTML = list.map((p, i) => {
    const cw = p.colors[0];
    return `
    <article class="p-card" data-id="${p.id}" data-color="${cw.key}" style="animation-delay:${i * 45}ms">
      <div class="p-visual">
        ${badgeHTML(p)}
        ${shoeSVG(cw, p.id)}
        <div class="p-swatches">
          ${p.colors.map((c, ci) => `<button class="swatch ${ci === 0 ? "active" : ""}" data-color="${c.key}" style="background:${c.dot}" aria-label="Colorway ${c.name}" title="${c.name}"></button>`).join("")}
        </div>
      </div>
      <div class="p-body">
        <div class="p-brand">${p.brand}</div>
        <h3 class="p-name">${p.name}</h3>
        <div class="p-foot">
          <span class="p-price">$${p.price}${p.was ? `<s>$${p.was}</s>` : ""}</span>
          <div class="p-actions">
            <button class="mini-btn" data-qv="${p.id}">Quick view</button>
            <button class="mini-btn primary" data-quickadd="${p.id}" ${p.soldOut ? "disabled" : ""}>${p.soldOut ? "Gone" : "+ Cart"}</button>
          </div>
        </div>
      </div>
    </article>`;
  }).join("");
}
renderProducts();

/* swatch switching inside grid (event delegation) */
grid.addEventListener("click", (e) => {
  const sw = e.target.closest(".swatch");
  if (sw) {
    const card = sw.closest(".p-card");
    const p = products.find((x) => x.id === card.dataset.id);
    const cw = p.colors.find((c) => c.key === sw.dataset.color);
    card.dataset.color = cw.key;
    card.querySelectorAll(".swatch").forEach((s) => s.classList.toggle("active", s === sw));
    paintShoe(card, cw);
    return;
  }
  const qv = e.target.closest("[data-qv]");
  if (qv) { openQuickView(qv.dataset.qv); return; }
  const qa = e.target.closest("[data-quickadd]");
  if (qa) {
    const p = products.find((x) => x.id === qa.dataset.quickadd);
    const card = qa.closest(".p-card");
    quickAdd(p, card.dataset.color);
  }
});

/* filters + sort */
$$("#brandFilters .fchip").forEach((chip) => {
  chip.addEventListener("click", () => {
    $$("#brandFilters .fchip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeBrand = chip.dataset.brand;
    renderProducts();
  });
});
$("#sortSelect").addEventListener("change", (e) => {
  activeSort = e.target.value;
  renderProducts();
});

/* ---------- quick view ---------- */
const qv = { product: null, colorKey: null, size: null, qty: 1 };

function openQuickView(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  qv.product = p;
  qv.colorKey = p.colors[0].key;
  qv.size = null;
  qv.qty = 1;
  renderQuickView();
  $("#qvModal").classList.add("open");
  $("#qvModal").setAttribute("aria-hidden", "false");
  $("#overlay").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeQuickView() {
  $("#qvModal").classList.remove("open");
  $("#qvModal").setAttribute("aria-hidden", "true");
  if (!$("#cartDrawer").classList.contains("open")) {
    $("#overlay").classList.remove("open");
    document.body.style.overflow = "";
  }
}

function renderQuickView() {
  const p = qv.product;
  const cw = p.colors.find((c) => c.key === qv.colorKey);
  $("#qvVisual").innerHTML = shoeSVG(cw, "qv-" + p.id);
  $("#qvBrand").textContent = p.brand;
  $("#qvName").textContent = p.name;
  $("#qvPrice").innerHTML = `$${p.price}${p.was ? `<s>$${p.was}</s>` : ""}`;
  $("#qvDesc").textContent = p.desc;
  $("#qvColorName").textContent = cw.name;
  $("#qvQty").textContent = qv.qty;
  $("#qvSizeHint").textContent = qv.size ? "US " + qv.size : "pick one";

  $("#qvSwatches").innerHTML = p.colors.map((c) =>
    `<button class="swatch ${c.key === qv.colorKey ? "active" : ""}" data-color="${c.key}" style="background:${c.dot}" aria-label="Colorway ${c.name}" title="${c.name}"></button>`
  ).join("");

  $("#qvSizes").innerHTML = SIZES.map((s) => {
    const stock = p.sizes[s] || 0;
    return `<button class="size-btn ${qv.size === s ? "active" : ""}" data-size="${s}" ${stock === 0 ? "disabled" : ""} title="${stock === 0 ? "Sold out" : stock + " left"}">US ${s}</button>`;
  }).join("");

  const addBtn = $("#qvAdd");
  if (p.soldOut) { addBtn.disabled = true; addBtn.textContent = "Sold out"; }
  else { addBtn.disabled = false; addBtn.textContent = qv.size ? "Add to cart" : "Pick a size first"; }
}

$("#qvSwatches").addEventListener("click", (e) => {
  const sw = e.target.closest(".swatch");
  if (!sw) return;
  qv.colorKey = sw.dataset.color;
  const cw = qv.product.colors.find((c) => c.key === qv.colorKey);
  paintShoe($("#qvVisual"), cw);
  $("#qvColorName").textContent = cw.name;
  $$("#qvSwatches .swatch").forEach((s) => s.classList.toggle("active", s === sw));
});
$("#qvSizes").addEventListener("click", (e) => {
  const btn = e.target.closest(".size-btn");
  if (!btn || btn.disabled) return;
  qv.size = btn.dataset.size;
  $$("#qvSizes .size-btn").forEach((s) => s.classList.toggle("active", s === btn));
  renderQuickViewSizeOnly();
});
function renderQuickViewSizeOnly() {
  $("#qvSizeHint").textContent = "US " + qv.size;
  $("#qvAdd").textContent = "Add to cart";
}
$("#qvInc").addEventListener("click", () => { qv.qty = Math.min(qv.qty + 1, 9); $("#qvQty").textContent = qv.qty; });
$("#qvDec").addEventListener("click", () => { qv.qty = Math.max(qv.qty - 1, 1); $("#qvQty").textContent = qv.qty; });
$("#qvClose").addEventListener("click", closeQuickView);

$("#qvAdd").addEventListener("click", () => {
  if (!qv.size || qv.product.soldOut) return;
  const cw = qv.product.colors.find((c) => c.key === qv.colorKey);
  addToCart({
    id: `${qv.product.id}-${qv.colorKey}-${qv.size}`,
    name: qv.product.name,
    sub: `${cw.name} · US ${qv.size}`,
    price: qv.product.price,
    qty: qv.qty,
    cw
  });
  closeQuickView();
  openDrawer();
});

/* quick add from card: auto-picks the first in-stock size */
function quickAdd(p, colorKey) {
  const size = SIZES.find((s) => (p.sizes[s] || 0) > 0);
  if (!size) { toast("No sizes left in this one"); return; }
  const cw = p.colors.find((c) => c.key === colorKey) || p.colors[0];
  addToCart({
    id: `${p.id}-${cw.key}-${size}`,
    name: p.name,
    sub: `${cw.name} · US ${size}`,
    price: p.price,
    qty: 1,
    cw
  });
}

/* ---------- cart ---------- */
const FREE_SHIP = 150;
let cart = [];
try { cart = JSON.parse(localStorage.getItem("velocity-cart") || "[]"); } catch { cart = []; }
let promoApplied = localStorage.getItem("velocity-promo") === "VOLT10";

function saveCart() {
  localStorage.setItem("velocity-cart", JSON.stringify(cart));
}

function addToCart(item) {
  const found = cart.find((it) => it.id === item.id);
  if (found) found.qty = Math.min(found.qty + item.qty, 9);
  else cart.push(item);
  saveCart();
  renderCart();
  toast(`${item.name} — added to cart`);
  const badge = $("#cartCount");
  badge.classList.add("pop");
  setTimeout(() => badge.classList.remove("pop"), 220);
}

function cartSubtotal() { return cart.reduce((s, it) => s + it.price * it.qty, 0); }

function renderCart() {
  const count = cart.reduce((s, it) => s + it.qty, 0);
  $("#cartCount").textContent = count;
  $("#cartHeadCount").textContent = count ? `(${count})` : "";

  const itemsEl = $("#cartItems");
  if (!cart.length) {
    itemsEl.innerHTML = `<div class="cart-empty"><span class="basket">&#128095;</span>Nothing in here yet.<br>Fix that.</div>`;
  } else {
    itemsEl.innerHTML = cart.map((it) => `
      <div class="cart-item">
        <div class="cart-thumb">${shoeSVG(it.cw || CW.volt, "thumb-" + it.id)}</div>
        <div>
          <div class="cart-item-name">${it.name}</div>
          <div class="cart-item-sub">${it.sub} · $${it.price}</div>
          <button class="remove-btn" data-remove="${it.id}">Remove</button>
        </div>
        <div class="cart-item-right">
          <span class="cart-line-price">$${(it.price * it.qty).toFixed(0)}</span>
          <div class="stepper">
            <button data-dec="${it.id}" aria-label="Decrease quantity">−</button>
            <span>${it.qty}</span>
            <button data-inc="${it.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
      </div>
    `).join("");
  }

  const sub = cartSubtotal();
  const discount = promoApplied ? sub * 0.10 : 0;
  const total = sub - discount;
  $("#cartSubtotal").textContent = "$" + sub.toFixed(2);
  $("#discountRow").hidden = !promoApplied;
  $("#cartDiscount").textContent = "−$" + discount.toFixed(2);
  $("#cartTotal").textContent = "$" + total.toFixed(2);

  const pct = Math.min(sub / FREE_SHIP, 1) * 100;
  $("#shipFill").style.width = pct + "%";
  const msg = $("#shipMsg");
  if (sub >= FREE_SHIP) {
    msg.textContent = "Free shipping unlocked";
    msg.classList.add("free");
  } else {
    msg.textContent = `$${(FREE_SHIP - sub).toFixed(2)} away from free shipping`;
    msg.classList.remove("free");
  }
}
renderCart();

$("#cartItems").addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  const rem = e.target.closest("[data-remove]");
  if (inc) {
    const it = cart.find((x) => x.id === inc.dataset.inc);
    if (it) { it.qty = Math.min(it.qty + 1, 9); saveCart(); renderCart(); }
  } else if (dec) {
    const it = cart.find((x) => x.id === dec.dataset.dec);
    if (it) {
      it.qty -= 1;
      if (it.qty <= 0) cart = cart.filter((x) => x.id !== it.id);
      saveCart(); renderCart();
    }
  } else if (rem) {
    cart = cart.filter((x) => x.id !== rem.dataset.remove);
    saveCart(); renderCart();
  }
});

/* ---------- promo code ---------- */
$("#promoApply").addEventListener("click", applyPromo);
$("#promoInput").addEventListener("keydown", (e) => { if (e.key === "Enter") applyPromo(); });
function applyPromo() {
  const val = $("#promoInput").value.trim().toUpperCase();
  const msg = $("#promoMsg");
  if (!val) { msg.textContent = ""; msg.className = "promo-msg"; return; }
  if (val === "VOLT10") {
    promoApplied = true;
    localStorage.setItem("velocity-promo", "VOLT10");
    msg.textContent = "10% off applied. You know the code.";
    msg.className = "promo-msg ok";
    renderCart();
  } else {
    promoApplied = false;
    localStorage.removeItem("velocity-promo");
    msg.textContent = "That code doesn't run here.";
    msg.className = "promo-msg err";
    renderCart();
  }
}
if (promoApplied) {
  $("#promoInput").value = "VOLT10";
  $("#promoMsg").textContent = "10% off applied. You know the code.";
  $("#promoMsg").className = "promo-msg ok";
}

/* ---------- drawer ---------- */
function openDrawer() {
  renderCart();
  $("#cartDrawer").classList.add("open");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
  $("#overlay").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeDrawer() {
  $("#cartDrawer").classList.remove("open");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
  if (!$("#qvModal").classList.contains("open")) {
    $("#overlay").classList.remove("open");
    document.body.style.overflow = "";
  }
}
$("#cartOpen").addEventListener("click", openDrawer);
$("#cartClose").addEventListener("click", closeDrawer);
$("#overlay").addEventListener("click", () => { closeDrawer(); closeQuickView(); });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeDrawer(); closeQuickView(); }
});

$("#checkoutBtn").addEventListener("click", () => {
  if (!cart.length) { toast("Cart's empty — cop something first"); return; }
  toast("Demo checkout — no real charge, promise");
});
