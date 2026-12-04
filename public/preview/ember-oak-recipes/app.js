/* Ember & Oak — recipe magazine interactions
   Data-driven recipe cards, live filters, serving scaler,
   cooking mode with step timers, kitchen unit converter. */

'use strict';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= recipe data =================
   qty is the amount PER BASE SERVING; scaled by servings/baseServings.
   qtyUnit: how the quantity is displayed. */
const RECIPES = [
  {
    id: 'cider-chicken',
    title: 'Cider-Braised Chicken with Cipollini',
    cuisine: 'American',
    diet: ['gluten-free'],
    minutes: 75,
    difficulty: 2,
    emoji: '🍗',
    deco: ['🍎', '🧅'],
    artBg: 'linear-gradient(150deg,#e8b64c 0%,#c4552e 100%)',
    desc: 'Bone-in thighs braised low in fresh cider until the sauce turns to caramel-slicked silk.',
    baseServings: 4,
    ingredients: [
      { name: 'bone-in chicken thighs', qty: 0.5, unit: 'lb' },
      { name: 'fresh apple cider', qty: 0.75, unit: 'cup' },
      { name: 'cipollini onions, peeled', qty: 2, unit: '' },
      { name: 'unsalted butter', qty: 0.75, unit: 'tbsp' },
      { name: 'fresh thyme sprigs', qty: 1, unit: '' },
      { name: 'whole grain mustard', qty: 0.5, unit: 'tbsp' },
    ],
    steps: [
      { text: 'Pat the chicken very dry and season generously with salt and pepper on both sides.', timer: 0 },
      { text: 'Sear skin-side down in a heavy pot over medium-high heat until deeply golden.', timer: 480 },
      { text: 'Remove chicken, then soften the cipollini onions in the rendered fat until they color at the edges.', timer: 300 },
      { text: 'Pour in the cider, scrape up every browned bit, and stir in the mustard and thyme.', timer: 120 },
      { text: 'Nestle the chicken back in skin-side up, cover, and braise gently until the meat nearly falls from the bone.', timer: 2400 },
      { text: 'Reduce the sauce uncovered until it coats a spoon, swirl in the butter, and serve straight from the pot.', timer: 360 },
    ],
  },
  {
    id: 'pumpkin-ricotta',
    title: 'Pumpkin & Ricotta Stuffed Shells',
    cuisine: 'Italian',
    diet: ['vegetarian'],
    minutes: 60,
    difficulty: 3,
    emoji: '🎃',
    deco: ['🧀', '🌿'],
    artBg: 'linear-gradient(150deg,#e9a13b 0%,#a03f20 100%)',
    desc: 'Jumbo shells filled with roasted squash and lemony ricotta, baked under a blanket of sage butter.',
    baseServings: 4,
    ingredients: [
      { name: 'jumbo pasta shells', qty: 3, unit: 'pcs' },
      { name: 'roasted sugar pumpkin puree', qty: 0.5, unit: 'cup' },
      { name: 'whole milk ricotta', qty: 0.5, unit: 'cup' },
      { name: 'parmesan, finely grated', qty: 1.5, unit: 'tbsp' },
      { name: 'unsalted butter', qty: 1, unit: 'tbsp' },
      { name: 'fresh sage leaves', qty: 2, unit: '' },
      { name: 'lemon zest', qty: 0.25, unit: 'tsp' },
    ],
    steps: [
      { text: 'Boil the shells in aggressively salted water until just shy of al dente — they finish in the oven.', timer: 540 },
      { text: 'Stir together the pumpkin puree, ricotta, half the parmesan, lemon zest, and a good pinch of nutmeg.', timer: 0 },
      { text: 'Fill each shell with a heaping spoonful and arrange them snugly in a buttered baking dish.', timer: 0 },
      { text: 'Brown the butter with the sage leaves until it smells nutty and the leaves crisp.', timer: 240 },
      { text: 'Pour the sage butter over the shells, scatter the remaining parmesan, and bake until bubbling at the edges.', timer: 1500 },
    ],
  },
  {
    id: 'mushroom-risotto',
    title: 'Maitake & Chestnut Risotto',
    cuisine: 'Italian',
    diet: ['vegetarian', 'gluten-free'],
    minutes: 45,
    difficulty: 3,
    emoji: '🍄',
    deco: ['🌰', '🍚'],
    artBg: 'linear-gradient(150deg,#8a6f4d 0%,#4a3a26 100%)',
    desc: 'Crispy-edged maitake folded through carnaroli rice, finished with sweet roasted chestnuts.',
    baseServings: 2,
    ingredients: [
      { name: 'carnaroli rice', qty: 0.5, unit: 'cup' },
      { name: 'maitake mushrooms, torn', qty: 1.5, unit: 'oz' },
      { name: 'warm vegetable stock', qty: 2, unit: 'cup' },
      { name: 'roasted chestnuts, chopped', qty: 0.25, unit: 'cup' },
      { name: 'dry white wine', qty: 0.25, unit: 'cup' },
      { name: 'cold butter, cubed', qty: 1, unit: 'tbsp' },
      { name: 'parmesan, grated', qty: 1.5, unit: 'tbsp' },
    ],
    steps: [
      { text: 'Sear the maitake in a dry pan until deeply browned and crisp at the frills; set aside.', timer: 420 },
      { text: 'Toast the rice in olive oil until the grains turn translucent at the edges, then deglaze with wine.', timer: 180 },
      { text: 'Add warm stock one ladle at a time, stirring lazily and waiting for each addition to absorb.', timer: 1080 },
      { text: 'Taste a grain — it should be tender with a pearl of bite left at the center.', timer: 0 },
      { text: 'Off the heat, beat in the cold butter and parmesan until the risotto waves like the sea.', timer: 60 },
      { text: 'Fold in the chestnuts, crown with the crispy mushrooms, and serve in warm bowls.', timer: 0 },
    ],
  },
  {
    id: 'apple-galette',
    title: 'Heirloom Apple Rye Galette',
    cuisine: 'French',
    diet: ['vegetarian'],
    minutes: 90,
    difficulty: 4,
    emoji: '🥧',
    deco: ['🍎', '🍯'],
    artBg: 'linear-gradient(150deg,#d9a441 0%,#8a4a1e 100%)',
    desc: 'A free-form tart with a nutty rye crust, thin-shingled apples, and a hot honey glaze.',
    baseServings: 6,
    ingredients: [
      { name: 'rye flour', qty: 0.33, unit: 'cup' },
      { name: 'all-purpose flour', qty: 0.5, unit: 'cup' },
      { name: 'very cold butter, cubed', qty: 1.33, unit: 'tbsp' },
      { name: 'heirloom apples, thinly sliced', qty: 0.5, unit: '' },
      { name: 'brown sugar', qty: 1, unit: 'tbsp' },
      { name: 'hot honey, warmed', qty: 0.5, unit: 'tbsp' },
      { name: 'ice water', qty: 1, unit: 'tbsp' },
    ],
    steps: [
      { text: 'Work the cold butter into the flours with your fingertips until pea-sized bits remain; add ice water to bring it together.', timer: 0 },
      { text: 'Chill the dough disc — a cold crust is a flaky crust, no exceptions.', timer: 1800 },
      { text: 'Roll the dough into a rough circle and shingle the apple slices in overlapping rows, leaving a wide border.', timer: 0 },
      { text: 'Fold the border up over the fruit in pleats; rustic is the whole point.', timer: 0 },
      { text: 'Bake until the crust is deep golden and the apples slump into jammy tenderness.', timer: 2400 },
      { text: 'Brush with warm hot honey the moment it leaves the oven. Serve barely warm with creme fraiche.', timer: 0 },
    ],
  },
  {
    id: 'kale-caesar',
    title: 'Charred Kale Caesar, Rye Croutons',
    cuisine: 'American',
    diet: ['vegetarian'],
    minutes: 25,
    difficulty: 1,
    emoji: '🥬',
    deco: ['🍋', '🍞'],
    artBg: 'linear-gradient(150deg,#5d7a4a 0%,#2e4a3a 100%)',
    desc: 'Lacinato kale blistered in a ripping-hot pan, dressed like a proper Caesar with lemony anchovy-free dressing.',
    baseServings: 2,
    ingredients: [
      { name: 'lacinato kale, stems removed', qty: 2, unit: 'oz' },
      { name: 'rye bread, torn into chunks', qty: 1, unit: 'oz' },
      { name: 'parmesan, shaved', qty: 0.5, unit: 'oz' },
      { name: 'greek yogurt', qty: 1, unit: 'tbsp' },
      { name: 'lemon juice', qty: 0.5, unit: 'tbsp' },
      { name: 'olive oil', qty: 1, unit: 'tbsp' },
      { name: 'garlic clove, grated', qty: 0.5, unit: '' },
    ],
    steps: [
      { text: 'Whisk the yogurt, lemon juice, garlic, and half the olive oil into a creamy dressing; season boldly.', timer: 0 },
      { text: 'Toast the rye croutons in a dry skillet until shattering-crisp at the edges.', timer: 300 },
      { text: 'Char the kale in a screaming-hot pan in a single layer — you want blackened spots, not steamed greens.', timer: 240 },
      { text: 'Toss everything together while the kale is still warm, shower with parmesan, and eat immediately.', timer: 0 },
    ],
  },
  {
    id: 'miso-pear',
    title: 'Miso-Caramel Poached Pears',
    cuisine: 'Japanese',
    diet: ['vegetarian', 'gluten-free', 'vegan'],
    minutes: 40,
    difficulty: 2,
    emoji: '🍐',
    deco: ['🍮', '🍶'],
    artBg: 'linear-gradient(150deg,#c98a4b 0%,#7a4520 100%)',
    desc: 'Bosc pears poached in ginger tea, then draped in a salty-sweet miso caramel you will want to bottle.',
    baseServings: 4,
    ingredients: [
      { name: 'firm bosc pears, peeled', qty: 1, unit: '' },
      { name: 'ginger tea or water with sliced ginger', qty: 1, unit: 'cup' },
      { name: 'granulated sugar', qty: 2, unit: 'tbsp' },
      { name: 'white miso paste', qty: 0.5, unit: 'tbsp' },
      { name: 'coconut cream', qty: 1.5, unit: 'tbsp' },
      { name: 'toasted sesame seeds', qty: 0.5, unit: 'tsp' },
    ],
    steps: [
      { text: 'Simmer the pears in ginger tea until a knife slides in with no resistance.', timer: 1500 },
      { text: 'Melt the sugar in a dry pan — do not stir, just swirl — until it turns the color of a copper penny.', timer: 420 },
      { text: 'Whisk in the coconut cream off the heat, then the miso. It will seize, then surrender into a glossy caramel.', timer: 120 },
      { text: 'Halve the pears, spoon the warm caramel over, and finish with sesame and flaky salt.', timer: 0 },
    ],
  },
  {
    id: 'shakshuka',
    title: 'Smoky Autumn Shakshuka',
    cuisine: 'Middle Eastern',
    diet: ['vegetarian', 'gluten-free'],
    minutes: 35,
    difficulty: 1,
    emoji: '🍳',
    deco: ['🍅', '🌶️'],
    artBg: 'linear-gradient(150deg,#c4552e 0%,#7a2812 100%)',
    desc: 'Eggs poached in a smoked-paprika tomato and roasted pepper sauce, built for crusty bread demolition.',
    baseServings: 2,
    ingredients: [
      { name: 'crushed tomatoes', qty: 0.75, unit: 'cup' },
      { name: 'roasted red peppers, sliced', qty: 0.5, unit: 'cup' },
      { name: 'eggs', qty: 2, unit: '' },
      { name: 'smoked paprika', qty: 0.5, unit: 'tsp' },
      { name: 'olive oil', qty: 0.75, unit: 'tbsp' },
      { name: 'feta, crumbled', qty: 0.5, unit: 'oz' },
      { name: 'crusty bread, for serving', qty: 1, unit: 'slice' },
    ],
    steps: [
      { text: 'Soften the peppers in olive oil with the smoked paprika until the oil turns brick-red.', timer: 300 },
      { text: 'Add the tomatoes and simmer until the sauce thickens enough to hold a crater.', timer: 720 },
      { text: 'Crack the eggs into little wells, cover, and cook until the whites set but the yolks still jiggle.', timer: 420 },
      { text: 'Scatter with feta and serve the pan at the table with an irresponsible amount of bread.', timer: 0 },
    ],
  },
  {
    id: 'pho-vegetables',
    title: 'Roast Vegetable Pho',
    cuisine: 'Vietnamese',
    diet: ['vegan', 'gluten-free'],
    minutes: 55,
    difficulty: 2,
    emoji: '🍜',
    deco: ['🌿', '🧅'],
    artBg: 'linear-gradient(150deg,#b0763a 0%,#5d3a1a 100%)',
    desc: 'A deeply charred onion and ginger broth with roasted autumn vegetables over slippery rice noodles.',
    baseServings: 2,
    ingredients: [
      { name: 'rice noodles', qty: 2, unit: 'oz' },
      { name: 'vegetable stock', qty: 2, unit: 'cup' },
      { name: 'yellow onion, halved and charred', qty: 0.5, unit: '' },
      { name: 'ginger, charred and smashed', qty: 0.25, unit: 'oz' },
      { name: 'rainbow carrots, roasted', qty: 1, unit: '' },
      { name: 'star anise', qty: 0.5, unit: '' },
      { name: 'cinnamon stick', qty: 0.25, unit: '' },
      { name: 'fresh herbs and lime, to serve', qty: 1, unit: 'handful' },
    ],
    steps: [
      { text: 'Char the onion and ginger directly over a flame or under the broiler until blackened in patches.', timer: 600 },
      { text: 'Simmer with the stock, star anise, and cinnamon until the broth turns fragrant and amber.', timer: 1800 },
      { text: 'Soak the rice noodles in hot water until pliable but still toothsome.', timer: 480 },
      { text: 'Strain the broth, season it assertively, and ladle over noodles and roasted carrots.', timer: 0 },
      { text: 'Pile on the herbs, squeeze over lime, and adjust with chili until your nose runs a little.', timer: 0 },
    ],
  },
];

const CUISINES = ['All', 'American', 'Italian', 'French', 'Japanese', 'Middle Eastern', 'Vietnamese'];
const DIETS = [
  { key: 'all', label: 'All' },
  { key: 'vegetarian', label: 'Vegetarian' },
  { key: 'vegan', label: 'Vegan' },
  { key: 'gluten-free', label: 'Gluten-free' },
];
const TIMES = [
  { key: 'all', label: 'Any time' },
  { key: 'quick', label: 'Under 30 min', max: 29 },
  { key: 'mid', label: '30–60 min', min: 30, max: 60 },
  { key: 'slow', label: 'Over an hour', min: 61 },
];
const DIFFICULTY_LABELS = ['', 'Easy', 'Gentle', 'Moderate', 'Ambitious'];

const state = { cuisine: 'All', diet: 'all', time: 'all' };
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ---------- toast ---------- */
const toastEl = $('#toast');
let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

/* ---------- header ---------- */
const header = $('#siteHeader');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 8);
}, { passive: true });

const hamburger = $('#hamburger');
hamburger.addEventListener('click', () => {
  const open = header.classList.toggle('nav-open');
  hamburger.setAttribute('aria-expanded', String(open));
});
$$('.main-nav a').forEach((a) => a.addEventListener('click', () => header.classList.remove('nav-open')));

/* ---------- hero counters ---------- */
function countUp(el, target, suffix = '') {
  if (reducedMotion) { el.textContent = target.toLocaleString() + suffix; return; }
  const dur = 1400;
  const start = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(target * eased).toLocaleString() + suffix;
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
countUp($('#statRecipes'), 214);
countUp($('#statHours'), 1300, '+');
countUp($('#statReaders'), 9600);

/* ---------- marquee: duplicate content for seamless loop ---------- */
const track = $('#marqueeTrack');
if (!reducedMotion) track.innerHTML += track.innerHTML;

/* ---------- filter chips ---------- */
function buildChips(container, items, group, isActive, labelOf, keyOf) {
  items.forEach((item) => {
    const btn = document.createElement('button');
    btn.className = 'chip' + (isActive(item) ? ' active' : '');
    btn.textContent = labelOf(item);
    btn.dataset.key = keyOf(item);
    btn.addEventListener('click', () => {
      state[group] = keyOf(item);
      $$('.chip', container).forEach((c) => c.classList.toggle('active', c === btn));
      renderGrid();
    });
    container.appendChild(btn);
  });
}
buildChips($('#cuisineChips'), CUISINES, 'cuisine', (c) => c === 'All', (c) => c, (c) => c);
buildChips($('#dietChips'), DIETS, 'diet', (d) => d.key === 'all', (d) => d.label, (d) => d.key);
buildChips($('#timeChips'), TIMES, 'time', (t) => t.key === 'all', (t) => t.label, (t) => t.key);

function resetFilters() {
  state.cuisine = 'All'; state.diet = 'all'; state.time = 'all';
  $$('.chips').forEach((group) => {
    $$('.chip', group).forEach((c, i) => c.classList.toggle('active', i === 0));
  });
  renderGrid();
}
$('#filterReset').addEventListener('click', resetFilters);
$('#emptyReset').addEventListener('click', resetFilters);

/* ---------- filtering + grid render ---------- */
function matches(recipe) {
  if (state.cuisine !== 'All' && recipe.cuisine !== state.cuisine) return false;
  if (state.diet !== 'all' && !recipe.diet.includes(state.diet)) return false;
  if (state.time !== 'all') {
    const t = TIMES.find((x) => x.key === state.time);
    if (t.min && recipe.minutes < t.min) return false;
    if (t.max != null && t.min == null && recipe.minutes > t.max) return false;
    if (t.max != null && t.min != null && (recipe.minutes < t.min || recipe.minutes > t.max)) return false;
  }
  return true;
}

function renderGrid() {
  const grid = $('#recipeGrid');
  const visible = RECIPES.filter(matches);
  grid.innerHTML = '';
  visible.forEach((r) => {
    const card = document.createElement('button');
    card.className = 'recipe-card';
    card.setAttribute('aria-label', `Open recipe: ${r.title}`);
    card.innerHTML = `
      <div class="card-art" style="background:${r.artBg}">
        <span class="art-deco d1">${r.deco[0]}</span>
        <span class="art-deco d2">${r.deco[1]}</span>
        <span class="art-emoji">${r.emoji}</span>
        <span class="card-time">⏱ ${r.minutes} min</span>
      </div>
      <div class="card-body">
        <p class="card-cuisine">${r.cuisine}</p>
        <h3 class="card-title">${r.title}</h3>
        <p class="card-desc">${r.desc}</p>
        <div class="card-meta">
          ${r.diet.map((d) => `<span class="badge diet">${d.replace('-', ' ')}</span>`).join('')}
          <span class="badge">${r.baseServings} servings</span>
          <span class="card-diff"><b>${'●'.repeat(r.difficulty)}</b>${'○'.repeat(4 - r.difficulty)} ${DIFFICULTY_LABELS[r.difficulty]}</span>
        </div>
      </div>`;
    card.addEventListener('click', () => openModal(r));
    grid.appendChild(card);
  });
  $('#emptyState').hidden = visible.length > 0;
  $('#resultCount').textContent = visible.length === RECIPES.length
    ? `Showing all ${RECIPES.length} recipes — the whole autumn table.`
    : `${visible.length} of ${RECIPES.length} recipes match your filters.`;
}
renderGrid();

/* ---------- quantity formatting ---------- */
const FRACTIONS = [
  [0.25, '¼'], [0.33, '⅓'], [0.5, '½'], [0.66, '⅔'], [0.75, '¾'],
  [0.125, '⅛'], [0.375, '⅜'], [0.625, '⅝'], [0.875, '⅞'],
];
function formatQty(q) {
  if (q === 0) return '0';
  const rounded = Math.round(q * 8) / 8; // kitchen precision: eighths
  const whole = Math.floor(rounded);
  const frac = rounded - whole;
  let fracStr = '';
  if (frac > 0.001) {
    const hit = FRACTIONS.find(([v]) => Math.abs(v - frac) < 0.02);
    fracStr = hit ? hit[1] : (Math.round(frac * 100) / 100).toString().replace(/^0/, '');
  }
  if (whole === 0 && fracStr) return fracStr;
  if (fracStr) return `${whole}${fracStr}`;
  return String(rounded % 1 === 0 ? rounded : Math.round(rounded * 100) / 100);
}

/* ---------- recipe modal ---------- */
const backdrop = $('#modalBackdrop');
const modalBody = $('#modalBody');
let activeTimers = []; // interval handles for the open modal

function clearStepTimers() {
  activeTimers.forEach((t) => clearInterval(t));
  activeTimers = [];
}

function openModal(recipe) {
  let servings = recipe.baseServings;

  modalBody.innerHTML = `
    <div class="m-hero">
      <div class="m-art" style="background:${recipe.artBg}">${recipe.emoji}</div>
      <div class="m-title-block">
        <p class="m-cuisine">${recipe.cuisine} · ${DIFFICULTY_LABELS[recipe.difficulty]}</p>
        <h2 class="m-title" id="modalTitle">${recipe.title}</h2>
        <p class="m-desc">${recipe.desc}</p>
      </div>
    </div>
    <div class="m-stats">
      <div class="m-stat"><b>${recipe.minutes} min</b>total time</div>
      <div class="m-stat"><b>${recipe.ingredients.length}</b>ingredients</div>
      <div class="m-stat"><b>${recipe.steps.length}</b>steps</div>
      <div class="m-stat"><b>${recipe.diet.length ? recipe.diet.join(', ') : 'omnivore'}</b>dietary</div>
    </div>
    <div class="servings-box">
      <span class="sv-label">Adjust servings</span>
      <div class="sv-controls">
        <button class="sv-btn" id="svMinus" aria-label="Fewer servings">−</button>
        <span class="sv-value" id="svValue">${servings}</span>
        <button class="sv-btn" id="svPlus" aria-label="More servings">+</button>
      </div>
      <span class="sv-note">Every quantity below rescales instantly — math is our problem, not yours.</span>
    </div>
    <div class="m-columns">
      <div>
        <h3 class="m-col-title">Ingredients <small>scaled for <span id="ingServings">${servings}</span></small></h3>
        <ul class="ingredient-list" id="ingList"></ul>
      </div>
      <div>
        <h3 class="m-col-title">Cooking mode <small>check steps off as you go</small></h3>
        <div class="cook-progress">
          <div class="bar"><i id="cookBar"></i></div>
          <span class="pct" id="cookPct">0% done — apron on.</span>
        </div>
        <ol class="step-list" id="stepList"></ol>
        <div class="all-done-banner" id="allDone" hidden>Every step checked — plate it up and take the compliment. 🍽</div>
      </div>
    </div>`;

  renderIngredients(recipe, servings, false);
  renderSteps(recipe);

  const svValue = $('#svValue');
  const minus = $('#svMinus');
  const plus = $('#svPlus');
  function setServings(n) {
    servings = Math.min(12, Math.max(1, n));
    svValue.textContent = servings;
    svValue.classList.remove('bump');
    void svValue.offsetWidth; // restart animation
    svValue.classList.add('bump');
    $('#ingServings').textContent = servings;
    minus.disabled = servings <= 1;
    plus.disabled = servings >= 12;
    renderIngredients(recipe, servings, true);
  }
  minus.addEventListener('click', () => setServings(servings - 1));
  plus.addEventListener('click', () => setServings(servings + 1));
  minus.disabled = servings <= 1;

  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  $('#modalClose').focus();
}

function renderIngredients(recipe, servings, animate) {
  const list = $('#ingList');
  if (!list) return;
  const scale = servings / recipe.baseServings;
  list.innerHTML = recipe.ingredients.map((ing) => {
    const qty = formatQty(ing.qty * scale);
    const unitLabel = ing.unit ? ` ${ing.unit}` : '';
    return `<li class="${animate ? 'qty-changed' : ''}">
      <span class="ing-qty">${qty}${unitLabel}</span>
      <span class="ing-name">${ing.name}</span>
    </li>`;
  }).join('');
}

function renderSteps(recipe) {
  const list = $('#stepList');
  list.innerHTML = '';
  const bar = $('#cookBar');
  const pct = $('#cookPct');
  const banner = $('#allDone');

  function updateProgress() {
    const boxes = $$('.step-check input', list);
    const done = boxes.filter((b) => b.checked).length;
    const ratio = done / boxes.length;
    bar.style.width = `${ratio * 100}%`;
    if (ratio === 1) {
      pct.textContent = '100% — you did it.';
      banner.hidden = false;
    } else {
      banner.hidden = true;
      pct.textContent = ratio === 0 ? '0% done — apron on.' : `${Math.round(ratio * 100)}% done — keep going.`;
    }
  }

  recipe.steps.forEach((step, i) => {
    const li = document.createElement('li');
    li.className = 'step-item';
    const hasTimer = step.timer > 0;
    li.innerHTML = `
      <span class="step-num"></span>
      <div style="flex:1">
        <span class="step-text">${step.text}</span>
        ${hasTimer ? `
          <div class="step-timer-row">
            <button class="timer-btn" data-step="${i}">▶ Start ${formatDuration(step.timer)} timer</button>
            <span class="timer-display" data-display="${i}">${formatDuration(step.timer)}</span>
          </div>` : ''}
      </div>
      <label class="step-check" title="Mark step done">
        <input type="checkbox" aria-label="Mark step ${i + 1} done">
      </label>`;
    list.appendChild(li);

    const checkbox = $('.step-check input', li);
    checkbox.addEventListener('change', () => {
      li.classList.toggle('done', checkbox.checked);
      updateProgress();
    });

    if (hasTimer) {
      const btn = $('.timer-btn', li);
      const display = $('.timer-display', li);
      let remaining = step.timer;
      let interval = null;
      btn.addEventListener('click', () => {
        if (interval) {
          clearInterval(interval);
          interval = null;
          btn.classList.remove('running');
          btn.textContent = `▶ Resume ${formatDuration(remaining)}`;
          return;
        }
        btn.classList.add('running');
        btn.textContent = '⏸ Pause';
        interval = setInterval(() => {
          remaining -= 1;
          display.textContent = formatDuration(remaining);
          if (remaining <= 0) {
            clearInterval(interval);
            interval = null;
            display.textContent = 'Done!';
            display.classList.add('finished');
            btn.classList.remove('running');
            btn.textContent = '↺ Restart timer';
            toast(`Timer finished — step ${i + 1} of ${recipe.title}`);
            remaining = step.timer;
            setTimeout(() => display.classList.remove('finished'), 2400);
          }
        }, 1000);
        activeTimers.push(interval);
      });
    }
  });
  updateProgress();
}

function formatDuration(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function closeModal() {
  backdrop.hidden = true;
  document.body.style.overflow = '';
  clearStepTimers();
}
$('#modalClose').addEventListener('click', closeModal);
backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !backdrop.hidden) closeModal();
});

/* ---------- surprise me ---------- */
$('#navRandom').addEventListener('click', () => {
  const pick = RECIPES[Math.floor(Math.random() * RECIPES.length)];
  openModal(pick);
});

/* ---------- unit converter ---------- */
// density in g/ml — the whole reason this widget exists
const DENSITIES = {
  water: 1.0, flour: 0.55, sugar: 0.85, butter: 0.96, honey: 1.42, milk: 1.03,
};
const ING_NAMES = {
  water: 'water', flour: 'all-purpose flour', sugar: 'granulated sugar',
  butter: 'butter', honey: 'honey', milk: 'milk',
};
const ML_PER = { cups: 236.588, tbsp: 14.787, ml: 1 };
const G_PER_OZ = 28.3495;

function convert(amount, from, to, ingredient) {
  const density = DENSITIES[ingredient];
  // normalize to grams first
  let grams;
  if (from === 'g') grams = amount;
  else if (from === 'oz') grams = amount * G_PER_OZ;
  else grams = amount * ML_PER[from] * density; // volume -> grams
  // grams -> target
  if (to === 'g') return grams;
  if (to === 'oz') return grams / G_PER_OZ;
  return grams / (ML_PER[to] * density);
}

function smartRound(v) {
  if (v >= 100) return Math.round(v);
  if (v >= 10) return Math.round(v * 10) / 10;
  return Math.round(v * 100) / 100;
}

const convEls = {
  amount: $('#convAmount'), ingredient: $('#convIngredient'),
  from: $('#convFrom'), to: $('#convTo'),
  result: $('#convResult'), hint: $('#convHint'),
};

function runConversion() {
  const amount = parseFloat(convEls.amount.value);
  const unitLabel = { cups: 'cups', tbsp: 'tbsp', ml: 'ml', g: 'g', oz: 'oz' };
  if (Number.isNaN(amount) || amount < 0) {
    convEls.result.textContent = '—';
    convEls.hint.textContent = 'Enter an amount to convert.';
    return;
  }
  const out = convert(amount, convEls.from.value, convEls.to.value, convEls.ingredient.value);
  const nice = smartRound(out);
  convEls.result.textContent = `${nice.toLocaleString()} ${unitLabel[convEls.to.value]}`;
  convEls.result.classList.remove('flash');
  void convEls.result.offsetWidth;
  convEls.result.classList.add('flash');
  const ing = ING_NAMES[convEls.ingredient.value];
  convEls.hint.textContent = convEls.from.value === convEls.to.value
    ? `Same unit — that was easy.`
    : `${amount} ${unitLabel[convEls.from.value]} of ${ing}, density-adjusted.`;
}
['amount', 'ingredient', 'from', 'to'].forEach((k) => {
  convEls[k].addEventListener('input', runConversion);
  convEls[k].addEventListener('change', runConversion);
});
$('#convSwap').addEventListener('click', () => {
  const f = convEls.from.value;
  convEls.from.value = convEls.to.value;
  convEls.to.value = f;
  runConversion();
});
runConversion();

/* ---------- newsletter ---------- */
$('#subscribeForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = $('#subEmail');
  const msg = $('#subscribeMsg');
  const email = input.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    msg.textContent = 'Hmm — that email looks undercooked. Try again?';
    input.focus();
    return;
  }
  msg.textContent = 'Welcome to the table — first letter arrives Sunday.';
  toast('Subscribed to the Sunday letter');
  input.value = '';
});
