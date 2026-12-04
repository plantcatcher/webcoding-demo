/* ══ Lumen & Lens — portfolio interactions ══ */
"use strict";

const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ── Custom cursor ── */
if (finePointer && !prefersReduced) {
  document.body.classList.add("has-cursor");
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  const label = document.getElementById("cursorLabel");
  let mx = innerWidth / 2, my = innerHeight / 2;
  let rx = mx, ry = my;
  let visible = false;

  document.addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    if (!visible) { visible = true; rx = mx; ry = my; }
    dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
  });

  (function loop() {
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)` + (ring.classList.contains("press") ? " scale(.85)" : "");
    requestAnimationFrame(loop);
  })();

  document.addEventListener("mousedown", () => ring.classList.add("press"));
  document.addEventListener("mouseup", () => ring.classList.remove("press"));

  // hover states: interactive elements grow the ring; photos turn it into "view"
  document.addEventListener("mouseover", (e) => {
    const view = e.target.closest("[data-cursor-view]");
    const inter = e.target.closest("[data-cursor], a, button, input, select, textarea, .strip");
    ring.classList.toggle("view", !!view);
    ring.classList.toggle("grow", !view && !!inter);
    label.textContent = view ? "View" : "";
  });
  document.addEventListener("mouseleave", () => { visible = false; });
}

/* ── Nav scrolled state ── */
const nav = document.getElementById("siteNav");
addEventListener("scroll", () => {
  nav.classList.toggle("scrolled", scrollY > 40);
}, { passive: true });

/* ── Hero parallax (mouse + scroll) ── */
const layers = document.querySelectorAll(".hero-layers [data-depth]");
const hero = document.querySelector(".hero");
if (!prefersReduced) {
  let hx = 0, hy = 0, tx = 0, ty = 0;
  hero.addEventListener("mousemove", (e) => {
    const r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width - 0.5;
    ty = (e.clientY - r.top) / r.height - 0.5;
  });
  hero.addEventListener("mouseleave", () => { tx = 0; ty = 0; });
  (function par() {
    hx += (tx - hx) * 0.06;
    hy += (ty - hy) * 0.06;
    const sy = Math.min(1, scrollY / Math.max(1, hero.offsetHeight));
    layers.forEach((l) => {
      const d = parseFloat(l.dataset.depth);
      l.style.transform =
        `translate(${(hx * d).toFixed(2)}px, ${(hy * d + sy * d * 2.2).toFixed(2)}px)`;
    });
    requestAnimationFrame(par);
  })();
}

/* ── Strip: drag-to-scroll ── */
const strip = document.getElementById("strip");
let dragging = false, startX = 0, startScroll = 0, moved = 0;
strip.addEventListener("pointerdown", (e) => {
  dragging = true; moved = 0;
  startX = e.clientX;
  startScroll = strip.scrollLeft;
  strip.classList.add("dragging");
});
addEventListener("pointermove", (e) => {
  if (!dragging) return;
  moved = Math.abs(e.clientX - startX);
  strip.scrollLeft = startScroll - (e.clientX - startX);
});
addEventListener("pointerup", () => {
  dragging = false;
  strip.classList.remove("dragging");
});

/* ── Gallery filtering ── */
const filterBar = document.getElementById("filters");
const pieces = [...document.querySelectorAll(".piece")];
filterBar.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-filter]");
  if (!btn) return;
  filterBar.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
  const cat = btn.dataset.filter;
  pieces.forEach((p) => {
    const show = cat === "all" || p.dataset.cat === cat;
    p.classList.toggle("hidden-out", !show);
    p.classList.remove("pop-in");
    if (show) {
      void p.offsetWidth;
      p.classList.add("pop-in");
    }
  });
});

/* ── Lightbox drawer ── */
const lightbox = document.getElementById("lightbox");
const backdrop = document.getElementById("lbBackdrop");
const NOTES = {
  "Dusk, Cascades": "Waited ninety minutes past sunset for the ridge line to go violet. The light lasted four frames.",
  "North Window": "No strobes, no reflectors — just the north-facing window doing what it has done for painters for centuries.",
  "Rain on 5th": "Shot through a convenience-store awning during the heaviest rain of the trip. The umbrella was unplanned; the frame was not.",
  "Amber No. 4": "Product study for a small-batch perfume house. One softbox, one mirror, three hours of arguing with a highlight.",
  "Dune Lines iv": "Wind erases the dunes by the hour. Whatever you photograph there exists exactly once.",
  "Profile in Amber": "Golden hour on a Lisbon rooftop. Film, not digital — the grain is the point.",
  "Crosswalk, 8:04": "Fourteen mornings at the same intersection before the geometry finally lined up.",
  "Still Flora ii": "Editorial still life. The flowers were wilting faster than the light was fading, which felt honest.",
  "Low Tide, Grey": "Two-second exposure at dawn. The sea went to silk; the rocks stayed stubborn.",
};

function openLightbox(piece) {
  const scene = piece.querySelector(".scene");
  const visual = document.getElementById("lbVisual");
  visual.innerHTML = "";
  const clone = scene.cloneNode(true);
  visual.appendChild(clone);

  document.getElementById("lbCat").textContent = piece.dataset.cat;
  document.getElementById("lbTitle").textContent = piece.dataset.title;
  document.getElementById("lbLoc").textContent = piece.dataset.loc;
  document.getElementById("lbCam").textContent = piece.dataset.cam;
  document.getElementById("lbLens").textContent = piece.dataset.lens;
  document.getElementById("lbExpo").textContent = piece.dataset.expo;
  document.getElementById("lbYear").textContent = piece.dataset.year;
  document.getElementById("lbNote").textContent = NOTES[piece.dataset.title] || "";

  lightbox.classList.add("show");
  backdrop.classList.add("show");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeLightbox() {
  lightbox.classList.remove("show");
  backdrop.classList.remove("show");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
pieces.forEach((p) => p.addEventListener("click", () => openLightbox(p)));
document.getElementById("lbClose").addEventListener("click", closeLightbox);
backdrop.addEventListener("click", closeLightbox);
addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

/* strip cards also open a series note via lightbox? keep simple: they scroll — no click action */

/* ── Booking form validation ── */
const form = document.getElementById("bookForm");
const fields = {
  name:  { el: document.getElementById("bfName"),  err: document.getElementById("feName") },
  email: { el: document.getElementById("bfEmail"), err: document.getElementById("feEmail") },
  type:  { el: document.getElementById("bfType"),  err: document.getElementById("feType") },
  date:  { el: document.getElementById("bfDate"),  err: document.getElementById("feDate") },
  msg:   { el: document.getElementById("bfMsg"),   err: document.getElementById("feMsg") },
};

function setErr(f, msg) {
  f.err.textContent = msg;
  f.el.classList.toggle("invalid", !!msg);
}
form.addEventListener("submit", (e) => {
  e.preventDefault();
  let ok = true;

  if (fields.name.el.value.trim().length < 2) {
    setErr(fields.name, "Please tell me your name"); ok = false;
  } else setErr(fields.name, "");

  const email = fields.email.el.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    setErr(fields.email, "That email doesn't look right"); ok = false;
  } else setErr(fields.email, "");

  if (!fields.type.el.value) {
    setErr(fields.type, "Pick a session type"); ok = false;
  } else setErr(fields.type, "");

  const dv = fields.date.el.value;
  if (!dv) {
    setErr(fields.date, "Choose a preferred date"); ok = false;
  } else if (new Date(dv + "T00:00:00") < new Date(new Date().toDateString())) {
    setErr(fields.date, "That date is already in the past"); ok = false;
  } else setErr(fields.date, "");

  if (fields.msg.el.value.trim().length < 20) {
    setErr(fields.msg, "A sentence or two helps me plan — 20+ characters"); ok = false;
  } else setErr(fields.msg, "");

  if (!ok) return;
  document.getElementById("formDone").hidden = false;
});

/* clear error as the user fixes a field */
Object.values(fields).forEach((f) => {
  f.el.addEventListener("input", () => setErr(f, ""));
  f.el.addEventListener("change", () => setErr(f, ""));
});
