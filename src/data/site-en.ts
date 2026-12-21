// English mirror of site.ts — same export shapes, _EN suffixes.
// Member names/initials stay in their original form; everything user-facing is English.

export interface Member {
  name: string;
  role: string;
  initial: string;
  color: string;
  bio: string;
  focus: string[];
}

export const TEAM_EN: Member[] = [
  {
    name: 'zayn',
    role: 'Core maintainer',
    initial: 'Z',
    color: 'from-indigo-500 to-blue-500',
    bio: 'Works on the day-to-day upkeep of WebCoding, making sure every template gets the care it deserves.',
    focus: ['Site maintenance'],
  },
  {
    name: '板牙',
    role: 'Core maintainer',
    initial: '板',
    color: 'from-cyan-500 to-teal-500',
    bio: 'Works on the day-to-day upkeep of WebCoding, with a close eye on template quality and user experience.',
    focus: ['Site maintenance'],
  },
  {
    name: '星球小捕手',
    role: 'Core maintainer',
    initial: '星',
    color: 'from-rose-400 to-orange-400',
    bio: 'Works on the day-to-day upkeep of WebCoding, helping share well-made templates with more people.',
    focus: ['Site maintenance'],
  },
  {
    name: '志安',
    role: 'Core maintainer',
    initial: '志',
    color: 'from-violet-500 to-fuchsia-500',
    bio: 'Works on the day-to-day upkeep of WebCoding, treating every content update with care.',
    focus: ['Site maintenance'],
  },
];

export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  summary: string;
  changes: { type: 'New' | 'Improved' | 'Fixed'; text: string }[];
}

export const CHANGELOG_EN: ChangelogEntry[] = [
  {
    version: 'v3.15.0',
    date: '2026-12-22',
    title: '180 templates: food & kitchen collection goes live',
    summary:
      'Four food-focused templates covering private chefs at home, snack subscriptions, daily nutrition tracking and fridge leftovers: a private-chef booking landing page, a snack blind-box subscription store, a daily meal nutrition dashboard and a fridge-leftovers recipe assistant. Each carries real working logic — live package/guest/add-on pricing with a hand-built calendar, flavor sliders driving match scores with a free-fill box and cart, a macro donut chart with seven-day trends, and 36 ingredients matched against 12 recipes with a timed step-by-step cook mode — all state kept locally in the browser.',
    changes: [
      { type: 'New', text: 'Zaobian private chef at home: an ivory x pine-green x cinnabar editorial landing page with a pure-SVG banquet scene; four packages, a 12-dish SVG plated menu with six category tabs, a four-step process and chef cards; a booking estimator with package radio, guest stepper (+¥98 per person over the base), hand-built December/January calendar (past dates disabled), lunch/dinner sessions, five add-ons and dietary tags, a live breakdown of package/guest/add-on/call-out fee (waived at ¥888+) with phone validation, and a success ticket modal with order number and copy button, persisted as a draft in localStorage' },
      { type: 'New', text: 'Kaboom Box snack blind-box subscription store: a sticker-style, thick-outline candy-colored shop; mini/standard/deluxe 6/10/14-slot boxes, one-off or monthly at 20% off; three flavor sliders (spice/sweet/weird) driving live match scores, 18 pure-SVG packaged snacks to fill by hand, three one-tap theme presets, a full-box modal (replace the earliest or upgrade) and lazy fill by match; a cart drawer with free shipping at ¥59 or ¥8 otherwise, a mock checkout modal and three subscription plans, persisted in localStorage' },
      { type: 'New', text: 'Shike daily meal nutrition dashboard: a warm cream journal-style four-view dashboard (Today/Trends/Food Atlas/Goals) seeded with seven days of demo data; four KPIs with roll-up animation, an interactive SVG macro donut (hover/focus/pin) with dynamic advice, eight water cups; an add-food modal (meal picker, search, portion slider), seven-day trend bar charts with tooltips, a 50-food atlas across eight categories, cut/balanced/bulk goal presets with macro-ratio sliders summing to 100% and a reset confirmation — persisted in localStorage' },
      { type: 'New', text: 'Yuwei fridge-leftovers recipe assistant: 36 ingredients in six categories with three one-tap presets (weekend clear-out, ten-minute after work, eggs and rice only), live weighted match rings for 12 home-style recipes sorted by match/time/difficulty, with stackable cooking-method, ready-only and under-20-minute filters; a detail drawer to add ingredients to the fridge or push missing required items to the shopping list; a step-by-step cook mode with per-step countdown timers (start/pause/resume/reset, chime and confetti) and arrow-key navigation; a shopping list with check-off progress, clear-bought/clear-all and a reset confirmation — all persisted in localStorage' },
    ],
  },
  {
    version: 'v3.14.0',
    date: '2026-12-21',
    title: '176 templates: Lunar New Year collection goes live',
    summary:
      'Four New Year and Spring Festival templates covering festive shopping, a lantern fair, couplet making and holiday prep: a Spring Festival goods store, a 2027 lantern fair landing page, a handwritten couplet generator and a Spring Festival planner dashboard. Each carries real working logic — stackable filters with a discount cart, a zodiac lantern night scene with riddle solving and ticket checkout, live door-preview couplets with PNG export, and a countdown with budget, checklist and red-envelope ledger persisted locally.',
    changes: [
      { type: 'New', text: 'Fengnian Market Spring Festival store: 12 pure-SVG festive products, category filter x gift-box-only x live search x five sorts; a detail drawer with spec state machine and sold-out states; three gift bundles with one-tap add and automatic combo discounts; a cart merging identical specs with a ¥299-minus-¥40 rule, free-shipping progress and a mock checkout modal, persisted in localStorage' },
      { type: 'New', text: 'Lanterns of Shangyuan 2027 lantern fair: a deep-indigo night sky with a giant Year-of-the-Goat lantern centerpiece, swaying lantern strings and sky lanterns, a live lighting countdown; highlight filtering; six interactive lantern riddles (hints, explanations, persisted progress and an all-lit finale); a four-night show schedule; ticket tiers x date x quantity pricing with an e-ticket modal' },
      { type: 'New', text: 'Chunlian Studio couplet generator: 32 original couplets across six themes with random shuffle; custom lines with length validation; three calligraphy styles, three paper patterns and gold/ink lettering; live porch and plain-artboard previews (upper line on the right); copy text, a localStorage favorites list and pure-Canvas 1200x1600 PNG export' },
      { type: 'New', text: 'Nianshi Book Spring Festival planner: live New Year\'s Eve countdown and four KPIs; a checklist grouped by lunar-calendar stage with add/remove/check; category budgets with expense entry, overspend warnings and an interactive SVG donut chart; a red-envelope ledger with comparison chart — all persisted in localStorage with a reset option' },
    ],
  },
  {
    version: 'v3.13.0',
    date: '2026-12-16',
    title: '172 templates: a real-time rainy Japanese alley in Three.js',
    summary:
      'A flagship real-time 3D template, "Amebare Alley": walk a rain-soaked Japanese residential lane at magic hour. A linear HDR pipeline with GPU log-luminance auto exposure, planar reflections on wet asphalt and puddles, PMREM sky ambient light, a procedural nyūdōgumo sunset sky, ten runtime-generated PBR texture sets, and 24 houses, utility poles with overhead wires, garden pines, potted plants and a parked car with blazing headlights.',
    changes: [
      { type: 'New', text: 'Amebare Alley — real-time first-person Three.js walk: locally bundled r170 with zero external requests; HDR HalfFloat pipeline with auto exposure, bloom, lens distortion, chromatic aberration and film grain; mirror-camera planar reflections on wet asphalt and puddles; PMREM sky IBL, shadowed sun, hemisphere bounce and lamp/headlight/window glow; ten procedural PBR texture sets; six utility poles with sagging wire webs, five vintage lamps, AC units, Japanese door plates and mailboxes, potted plants, black pines and broadleaf trees, a lit kei car at the bend, vending machine and traffic mirror; WASD/drag/touch joystick/auto-stroll, three quality tiers, PNG photo capture, HUD toggle, reduced-motion support and WebGL fallback' },
    ],
  },
  {
    version: 'v3.12.0',
    date: '2026-12-14',
    title: '171 templates: pet life collection goes live',
    summary:
      'Four pet-life templates covering adoption decisions, health management, boarding and pet supplies: an adoption match quiz, a pet health dashboard, a boarding booking site and a pet-supplies store. Each carries real working logic — a seven-question weighted compatibility quiz with an adoption checklist, vaccine countdowns and a weight curve, a hand-built booking calendar with live quotes, and a spec state machine with a cart drawer.',
    changes: [
      { type: 'New', text: 'Yuanfen Paw adoption match quiz: seven scenario questions scored into top dog/cat profile matches, four trait bars and a first-month cost estimate, a six-item adoption checklist, 12 pure-SVG pet cards highlighted by match and filterable, and copyable report text' },
      { type: 'New', text: 'Maoqiu pet health dashboard: two switchable pet profiles, a health-score ring and four KPIs, three-state vaccine/deworming countdowns with 7/15/30-day thresholds, a hoverable SVG weight chart (3–12 month range, kg/jin toggle), a visit timeline, medication checkoffs — all persisted in localStorage' },
      { type: 'New', text: 'Tail Inn pet boarding: six pure-SVG room cards, a hand-built calendar (month paging, blocked dates, check-in/out range with full-date interception), six per-day add-ons with a live quote, dog/cat room validation and a booking ticket modal' },
      { type: 'New', text: 'Paw Paws pet-supplies store: 12 pure-SVG product illustrations, three stackable filters and four sorts, a detail drawer with a multi-spec price state machine and stock states, a cart drawer merging identical specs with free-shipping progress, and instant search' },
      { type: 'Improved', text: 'check-template.mjs and screenshots.mjs now fall back to a locally installed Chrome when the Playwright browser binary is missing' },
    ],
  },
  {
    version: 'v3.10.0',
    date: '2026-12-10',
    title: '163 templates: parenting & baby collection goes live',
    summary:
      'Four parenting and baby templates covering family dining, baby-care commerce, growth tracking and postpartum care: a family restaurant & indoor-play booking site, a baby bath-and-skincare product page, a baby growth & vaccination dashboard, and an English postpartum retreat landing page. Each carries real working logic — age-band-linked play zones, a size x scent price state machine with a cart drawer, WHO percentile growth curves and a vaccine countdown, and weekly/monthly pricing with a suite lightbox.',
    changes: [
      { type: 'New', text: 'Momo Play family restaurant & indoor-play booking: pure-CSS/SVG slide and ball-pit scene with 45 bouncing balls, four age bands (0-2/2-4/4-6/all) reordering 9 play zones, kids-menu allergen triple-filter, party packages driving a comparison table, two-step booking form with a success ticket' },
      { type: 'New', text: 'MilkMoon baby bath & skincare product page: 4 SVG bottle gallery, size x scent state machine updating price/SKU/stock live, merged add-to-cart with cart drawer, 10-ingredient accordion with efficacy ring, star-rating distribution and review form, mobile sticky buy bar' },
      { type: 'New', text: 'Growbook baby growth & vaccination dashboard: five-view sidebar switching, SVG 7-day feeding bar chart, WHO P3-P97 growth curves (weight/height/head toggle + hover tooltips), live feeding & sleep log totals, vaccination timeline synced to a countdown, CSS-drawn milestone wall' },
      { type: 'New', text: 'Little Harbor (English) postpartum retreat: arched-window cradle & eucalyptus SVG hero with mouse parallax, Morning/Afternoon/Evening tabs shifting the sky and schedule, weekly/monthly three-tier pricing with an 11-row comparison, parametric SVG suites with an accessible lightbox, testimonial carousel and validated enquiry form' },
    ],
  },
  {
    version: 'v3.9.0',
    date: '2026-12-10',
    title: '159 templates: beauty & skincare collection goes live',
    summary:
      'Four beauty and skincare templates covering brand sites, ingredient lookup, product launches and in-store booking: an ingredient-focused skincare brand page, an ingredient-list analyzer, a lipstick launch page (English), and a skin-management booking site. Each carries real working logic — conditional skin-quiz routines, fuzzy matching over 95 ingredients with conflict detection, shade-linked full-page recoloring, and a five-step booking state machine.',
    changes: [
      { type: 'New', text: 'Botanic Skin ingredient-focused brand site: pure-SVG lab glassware with rising bubbles, 6 parametric vessel product cards, skin-type quiz generating AM/PM routines, 12-ingredient dictionary' },
      { type: 'New', text: 'LensINCI ingredient-list analyzer: 95-ingredient fuzzy-matched database, function donut + graded risk alerts, 7 conflict rules, skin/pregnancy re-weighting, two-product comparison' },
      { type: 'New', text: 'Velvet Muse (English) lipstick launch: SVG bullet rising, 12-shade wall recoloring the whole page, matte/satin/gloss material comparison, shade-finder quiz + order drawer' },
      { type: 'New', text: 'Jade Spa skin-management booking: jade-celadon zen scenes, 12-service menu, five-step booking state machine (service/technician/week time-grid/details/voucher), pass-card pricing, localStorage "my booking"' },
    ],
  },
  {
    version: 'v3.8.0',
    date: '2026-12-10',
    title: '155 templates: wedding collection goes live',
    summary:
      'Four wedding templates covering the full journey — invitations, venues, planning and studios: a wax-sealed interactive digital invitation, a banquet-hall booking site, an all-in-one wedding-planning checklist & budget tool, and a quiet-luxury planning studio site (English). Each carries real logic or ceremonial interaction — 3D envelope opening, calendar-linked quotes, over-budget warnings, self-drawing line-art florals.',
    changes: [
      { type: 'New', text: 'Vow Invite interactive wedding invitation: wax-seal envelope 3D opening with petal rain, countdown, couple-story timeline + polaroid strip, RSVP reply card & blessings wall (localStorage)' },
      { type: 'New', text: 'Aurea Banquet wedding-venue booking: pure-SVG chandeliered ballroom, four switchable hall scenes, availability calendar feeding the quote, table-count x menu-tier x add-ons estimator (weekend uplift/suite comping), three menu tiers' },
      { type: 'New', text: 'LiCheng wedding-planner tool: countdown progress ring, 12-month editable task timeline, budget donut with over-spend warnings, guest-list table math, copy-ready planning summary' },
      { type: 'New', text: 'Everafter Studio (English) quiet-luxury planning studio: self-drawing line-art botanical SVG, 9 line-art portfolio vignettes with filters + case-study modals, five-phase journey, serif testimonial carousel' },
    ],
  },
  {
    version: 'v3.7.0',
    date: '2026-12-10',
    title: '151 templates: travel collection goes live',
    summary:
      'Four travel-themed templates covering visa lookup, aurora chasing, sleeper-rail journeys and group expense splitting — each with real working logic: three-dimensional visa filtering with a passport-stamp collection, an animated KP-index gauge with a 7-day chase calendar, self-drawing SVG route maps, and a greedy-algorithm minimal-transfer settlement engine.',
    changes: [
      { type: 'New', text: 'Visa Horizon visa-free guide for Chinese passports: pulsing SVG world-map pins linked to cards, 22 destinations with type/region/stay-duration filtering, collectible passport stamps (localStorage), policy-news marquee' },
      { type: 'New', text: 'Aurora Chaser northern-lights forecast: pure-CSS aurora ribbons over a polar cabin scene, animated semicircular KP gauge, 7-day chase calendar (moon phase/cloud/hourly KP), sortable destination comparison + budget picker, camera-settings cheat sheet' },
      { type: 'New', text: 'Railnocturne sleeper-train booking (English): night-train loop animation through mountain silhouettes, 6 real routes with self-drawing SVG map lines, cabin cross-section fare calculator, scroll-driven 19-hour journey timeline, ticket-printing booking form' },
      { type: 'New', text: 'PinTrip group-expense splitter: multi-currency ledger with editable rates, equal/custom-ratio splits, greedy minimal-transfer settlement cards, budget guardrail progress, one-click chat-formatted bill copy' },
    ],
  },
  {
    version: 'v3.6.0',
    date: '2026-12-10',
    title: '147 templates: real-estate collection goes live',
    summary:
      'Four templates covering the full real-estate journey — new-home sales, resale listings, long-term rentals and investment analysis — each with working mortgage/ROI calculators and parametric pure-SVG floor plans and building illustrations.',
    changes: [
      { type: 'New', text: 'Larchwood Hills new-development landing: pure-SVG valley-composition skyline, three hand-drawn SVG floor plans, floor slider driving live unit/total pricing, mortgage calculator' },
      { type: 'New', text: 'Chengjia resale-listings platform: seven-dimension stacked filtering (district/metro/price/layout/orientation/tags), removable filter chips, 5 parametric SVG floor-plan styles, compare tray + mortgage modal' },
      { type: 'New', text: 'Chengshe long-term-rental brand site: clickable lit-window apartment building, four pure-SVG room-cutaway scenes, four-step apartment-finder wizard, shared/whole-rent adaptive form' },
      { type: 'New', text: 'MetroVal property-investment terminal: 7-city 60-month price chart with crosshair readout, sortable comparison table, ROI calculator (mortgage/cashflow/5-yr annualized), district heat ranking' },
    ],
  },
  {
    version: 'v3.2.0',
    date: '2026-12-04',
    title: '122 templates: English-learning collection goes live',
    summary:
      'Four all-English templates for English-learning products: a vocabulary-app landing page, a pronunciation practice studio, an IELTS prep dashboard and a grammar & writing blog — covering flashcards, speaking, exam prep and reading.',
    changes: [
      { type: 'New', text: 'Wordflow vocabulary landing: 3D flip card deck with drag-to-grade, speech fallback, study heatmap, auto-reordering review queue' },
      { type: 'New', text: 'Echo Lab pronunciation studio: speech synthesis with live waveform, syllable/stress-arc visualization, 10-question minimal-pair quiz, recording playback' },
      { type: 'New', text: 'Bandpath IELTS dashboard: SVG trend chart with draw-in, tooltips and legend toggles, semicircle band gauge, linked weekly plan, flip vocab cards' },
      { type: 'New', text: 'The Grammar Garden blog: Word of the Day flip card, light/dark theme, live search filtering, reading drawer with an inline quiz' },
    ],
  },
  {
    version: 'v3.1.0',
    date: '2026-12-04',
    title: '118 templates: first batch powered by real free map APIs',
    summary:
      'Six all-English templates wired to real free mapping services — Leaflet with keyless tiles, geocoding and live USGS data — all with graceful offline fallbacks: a hiking trail explorer, a café finder, a road-trip planner, a geography quiz, a natural-wonders atlas and a live earthquake monitor.',
    changes: [
      { type: 'New', text: 'Trailhead Atlas hiking explorer: real zoomable map synced with SVG elevation profiles, difficulty/length dual filtering' },
      { type: 'New', text: 'Bean Scout café finder: real geocoding "near me" search via Photon, live open-now badges, two-way synced filters' },
      { type: 'New', text: 'Mile Marker road-trip planner: drag-to-reorder stops with live route redraw, fuel & mileage cost calculator' },
      { type: 'New', text: 'Atlas Trivia geography quiz: click-to-guess on an unlabeled world map, distance-based scoring, 10-round games' },
      { type: 'New', text: 'Terra Guide wonders atlas: scroll-driven storytelling flights across the map, satellite/street dual-layer toggle' },
      { type: 'New', text: 'Quake Monitor seismic dashboard: live USGS earthquake feed, magnitude histogram linked filtering, dark control room' },
      { type: 'Improved', text: 'Checker external-link whitelist now permits keyless map services (Leaflet/Esri/Photon/USGS)' },
    ],
  },
  {
    version: 'v3.0.0',
    date: '2026-12-04',
    title: '112 templates: first all-English batch goes live',
    summary:
      'The first batch of 10 fully English templates — page copy, interactions and AI replication prompts all natively in English — picked by English-market search demand: a SaaS landing page, real estate, crypto & banking dashboards, a photographer portfolio, recipes, travel, fitness, coffee and a sneaker store.',
    changes: [
      { type: 'New', text: 'Teamflow SaaS landing: truly draggable kanban hero, live poll & checklist widgets, testimonial carousel' },
      { type: 'New', text: 'Hearthside Realty listings: parametric SVG house illustrations, dual-thumb price slider, real-amortization mortgage calculator' },
      { type: 'New', text: 'CryptoNexus terminal: crosshair interactive chart, drag-to-reorder watchlist, live price alerts' },
      { type: 'New', text: 'Lumen & Lens photographer portfolio: morphing custom cursor, nine pure-CSS "photographs", EXIF lightbox drawer' },
      { type: 'New', text: 'Ember & Oak recipe magazine: serving-size ingredient rescaling, cooking-mode step timers, density-aware unit converter' },
      { type: 'New', text: 'Aurora Bank dashboard: three-step transfer flow with real balance state, freeze-card interaction, spending donut' },
      { type: 'New', text: 'Wanderwise travel deals: two-way synced SVG world-map hotspots, trip-cost estimator, liquid-fill packing list' },
      { type: 'New', text: 'Peakform gym booking: schedule grid with intensity conflict detection, BMR macro calculator, coach cards' },
      { type: 'New', text: 'Northbeam coffee roasters: roast slider recoloring the bean live, pure-CSS pour-over animation, brew-ratio calculator' },
      { type: 'New', text: 'Velocity sneaker store: parametric SVG shoe colorways, drop countdown, real stock states & promo codes' },
      { type: 'Improved', text: 'Cover screenshot script now shoots incrementally — only templates missing a cover, with --all for a full re-shoot' },
    ],
  },
  {
    version: 'v2.9.0',
    date: '2026-12-04',
    title: '102 templates: science, culture and operations scenarios filled in',
    summary:
      'Five lifestyle & culture sites (astronomy, calligraphy, pet adoption, zero-carbon grocery, night market), two operations dashboards (metro, hotel), plus a podcast, a pottery studio and a chess club.',
    changes: [
      { type: 'New', text: '星图天文社 (astronomy club): CSS starfield with meteors, moon-phase toggle, constellation SVG lines, stargazing session booking' },
      { type: 'New', text: '墨痕书法工作室 (calligraphy studio): CSS brush-stroke animation, font-style switching, seal stamping, course enrollment' },
      { type: 'New', text: '爪印领养站 (pet adoption): CSS cat & dog illustrations, criteria filters, multi-step adoption application and story wall' },
      { type: 'New', text: '零碳小铺 (zero-carbon grocery): eco-label filters, packaging reduction tied to price and carbon savings, shopping cart' },
      { type: 'New', text: '霓虹夜市 (neon night market): CSS lantern stalls, stall map filtering, stamp collecting, schedule and ticket tiers' },
      { type: 'New', text: '轨交脉动运营台 (metro operations): SVG three-line interchange network with running trains, station passenger flow, trip estimator' },
      { type: 'New', text: '栖点酒店收益台 (hotel revenue): layered room-status board, occupancy ring, dynamic pricing calculator, service tickets' },
      { type: 'New', text: '声波间播客 (podcast): spinning vinyl with waveform bars, simulated player, episode filtering and subscription validation' },
      { type: 'New', text: '泥土记陶艺 (pottery studio): CSS pottery wheel with spinning pots, shape/clay/speed linked simulator, booking form' },
      { type: 'New', text: '方寸社棋类俱乐部 (chess club): interactive board with moves and undo, endgame hints, tournament filtering and membership' },
    ],
  },
  {
    version: 'v2.8.0',
    date: '2026-12-04',
    title: '92 templates: lifestyle services and IoT scenarios filled in',
    summary:
      'Five lifestyle services (smart home, floristry, theater troupe, recycling, traditional Chinese medicine), two operations dashboards (EV charging, smart farm), plus camping rental, legal consulting and an indie band.',
    changes: [
      { type: 'New', text: '栖屋 · 智能家居 (smart home): pure CSS house cross-section scene switching, energy slider with live statistics' },
      { type: 'New', text: '花叙 · 花艺工作室 (floristry studio): CSS bouquet illustrations, arrangement builder linked to price, shopping cart' },
      { type: 'New', text: '码头剧社 (theater troupe): retro poster style, opening stage curtain, play carousel and flipping character cards' },
      { type: 'New', text: '绿循 · 城市回收 (city recycling): SVG drag-and-drop waste sorting, points calculator linked to recycling spots' },
      { type: 'New', text: '本草堂 · 中医馆 (TCM clinic): constitution quiz with report, clickable SVG acupoints, appointment booking' },
      { type: 'New', text: '脉冲充电运营中心 (EV charging ops): pulsing station map dots, charger-linked dashboard, peak/off-peak pricing calculator' },
      { type: 'New', text: '野行营地 (camping rental): CSS tent & campfire scene, gear list and availability calendar linked booking' },
      { type: 'New', text: '知衡法律工作室 (law firm): service-linked fee estimation, case filtering, consultation booking form' },
      { type: 'New', text: '知田智慧农场 (smart farm): SVG greenhouse cross-section, sensor curves, irrigation valve control' },
      { type: 'New', text: '潮汐电台 · 独立乐队 (indie band): CSS spinning vinyl, simulated player, tour city filtering' },
    ],
  },
  {
    version: 'v2.7.0',
    date: '2026-12-04',
    title: '82 templates: more lifestyle and data scenarios',
    summary:
      'Six lifestyle scenarios (pediatric care, yoga, bakery, charity crowdfunding, bookstore, music festival), two portfolios (developer, photography) and two data dashboards (aviation, fitness).',
    changes: [
      { type: 'New', text: '小彩虹 · 儿童成长中心 (children’s center): pure CSS rainbow characters, mood cloud board, month-by-month growth ruler' },
      { type: 'New', text: 'Bloom 盛开瑜伽 (yoga studio): eight-petal lotus breathing animation, 4-7-8 breathing trainer, class filtering and booking' },
      { type: 'New', text: '麦秋手作烘焙 (artisan bakery): pure CSS croissants and oven, fresh-batch countdown restocking, full cart drawer' },
      { type: 'New', text: '阿舟 · 独立开发者作品集 (indie developer portfolio): terminal typewriter, project detail overlays, energy-allocation ring chart' },
      { type: 'New', text: '回声谷音乐节 (music festival): CSS stage lighting with jumping crowd, three-day lineup switching, simulated player' },
      { type: 'New', text: '云途航空运行中心 (aviation ops): SVG flight paths with moving dots, on-time rate trends, live check-in progress' },
      { type: 'New', text: '萤火计划公益众筹 (charity crowdfunding): animated progress ring with donation stream, transparent ledger, donation tiers' },
      { type: 'New', text: '翻页书店 (bookstore): CSS bookshelves with opening books, SVG four-store map, library card signup' },
      { type: 'New', text: '脉冲健身仪表盘 (fitness dashboard): strength radar, 12-week check-in heatmap, class booking linked to BMI' },
      { type: 'New', text: '林屿摄影作品集 (photography portfolio): CSS DSLR camera with shutter flash, lightbox, booking form' },
    ],
  },
  {
    version: 'v2.6.0',
    date: '2026-12-03',
    title: '72 templates: industry coverage now essentially complete',
    summary:
      'Three dashboards for logistics, property management and campus administration; landing pages for four high-demand industries — wedding photography, pets, tea drinks and dental care; e-commerce, portfolio and blog categories expanded.',
    changes: [
      { type: 'New', text: '疾风 · 物流配送监控台 (logistics monitoring): SVG delivery map with flowing parcels, live shipment stream linked to KPIs' },
      { type: 'New', text: '悦邻 · 物业管理看板 (property management): interactive work-order flow, inspection calendar, payment trends' },
      { type: 'New', text: '博雅 · 校园教务仪表盘 (campus administration): full-week timetable popover cards, live approval statuses' },
      { type: 'New', text: '白纱纪 · 婚纱摄影 (wedding photography): falling petal rain, flippable availability calendar, style-filtered galleries' },
      { type: 'New', text: '爪爪 · 宠物生活馆 (pet care): pure CSS blinking, tail-wagging orange cat, live boarding vacancy, three-level price estimator' },
      { type: 'New', text: '茶浪 · 新中式茶饮 (modern tea drinks): milk-tea cup hover restyling, store queue pipeline board' },
      { type: 'New', text: '皓齿 · 口腔诊所 (dental clinic): five-step SVG implant cross-section, whitening before/after slider, three-level appointment booking' },
      { type: 'New', text: '一盏 · 手作茶器电商 (handcrafted teaware): 6 vessel shapes × glaze variants in pure CSS, full shopping cart' },
      { type: 'New', text: '方糖 · UI/UX 工作室 (design studio): four-way linked quote calculator, three-phase case study presentation' },
      { type: 'New', text: '远行笔记 · 旅行博客 (travel blog): 20-province SVG footprint map with linked filtering, mountain parallax' },
    ],
  },
  {
    version: 'v2.5.0',
    date: '2026-12-03',
    title: '33 web templates: a big expansion of dashboards',
    summary:
      'Three new data dashboards and seven industry landing pages, e-commerce, portfolio and blog templates, covering fresh grocery, restaurant chains, kids coding, gyms and other high-demand scenarios.',
    changes: [
      { type: 'New', text: '鲜丰 · 生鲜电商运营看板 (fresh grocery ops): live order stream linked to KPIs, dual-line chart crosshair, donut hover focus' },
      { type: 'New', text: '星云 · SaaS 产品指标仪表盘 (SaaS metrics): segmented MRR area chart, growth funnel, searchable customer table' },
      { type: 'New', text: '山房 · 连锁餐饮门店经营看板 (restaurant chain): full multi-store data linkage, foot-traffic heatmap, negative-review keyword cloud' },
      { type: 'New', text: '蜀味堂 · 川湘菜馆落地页 (Sichuan restaurant): pure CSS hotpot illustration, categorized menu pricing, reservation validation' },
      { type: 'New', text: '云栖 · 山间民宿落地页 (mountain lodge): layered mountain mouse parallax, live weekend price estimation, room scene illustrations' },
      { type: 'New', text: '星火编程 · 少儿编程培训落地页 (kids coding): code typewriter demo, age-group course tabs, trial class booking' },
      { type: 'New', text: '铁馆 FITLAB · 健身房落地页 (gym): pure CSS barbell animation, BMI gauge, check-in heatmap' },
      { type: 'New', text: '果然鲜 · 水果生鲜电商 (fruit e-commerce): 11 pure CSS fruits, full cart with three-step checkout, flash-sale countdown' },
      { type: 'New', text: '筑间 · 建筑事务所作品集 (architecture firm): inertial cursor follow, magazine-style staggered grid, detail drawer' },
      { type: 'New', text: '巷子深 · 美食探店博客 (food review blog): three-axis radar scoring, pure CSS food map linked to rankings' },
    ],
  },
  {
    version: 'v2.4.0',
    date: '2026-12-03',
    title: 'Template search and style filtering live',
    summary: '52 templates no longer hard to browse: keyword search plus filtering across 16 visual styles.',
    changes: [
      { type: 'New', text: 'Template search box: real-time matching by name, description and tags, with one-click clear' },
      { type: 'New', text: 'Style filtering: 16 style families including business, academic, Chinese, wabi-sabi, neon, retro and geometric' },
      { type: 'New', text: 'Type, category, style and search combine freely, with one-click reset when nothing matches' },
    ],
  },
  {
    version: 'v2.3.0',
    date: '2026-12-03',
    title: '30 PPT templates: three classic design movements',
    summary: 'Bauhaus, Memphis and Art Deco — three canonical movements in design history, all in the gallery.',
    changes: [
      { type: 'New', text: 'Bauhaus workshop intro: red-yellow-blue primaries with circle/triangle/square composition, 10 constructivist pages' },
      { type: 'New', text: 'Memphis creative studio: five candy colors, bold black outlines and terrazzo texture, 10 maximalist pages' },
      { type: 'New', text: 'Art Deco awards ceremony: deep green-black with golden sunbursts and stepped borders, 10 Gatsby-luxe pages' },
    ],
  },
  {
    version: 'v2.2.0',
    date: '2026-12-03',
    title: '27 PPT templates: wabi-sabi, botanical plates, film noir',
    summary: 'Third batch of the style series: a Japanese wabi-sabi brand manual, a botanical-plate science talk, and a noir screenplay pitch.',
    changes: [
      { type: 'New', text: 'Wabi-sabi teahouse brand book: earth tones, enso circles and asymmetric negative space, 10 brand-guideline pages' },
      { type: 'New', text: 'Botanical-plate science lecture: Latin names, specimen labels and pure CSS hand-drawn leaves, 10 natural-history pages' },
      { type: 'New', text: 'Film-noir screenplay pitch: venetian-blind light and shadow, typewriter pages, standard screenplay format, 10 noir pages' },
    ],
  },
  {
    version: 'v2.1.0',
    date: '2026-12-03',
    title: '24 PPT templates: three more in the style series',
    summary: 'Three new visual languages — vintage newspaper, pixel games and vaporwave — covering retro nostalgia and subculture aesthetics.',
    changes: [
      { type: 'New', text: 'Vintage-newspaper annual review: aged paper, multi-column layout and drop caps, 10 old-press pages' },
      { type: 'New', text: 'Pixel-game project pitch: box-shadow pixel art, HP bars and Famicom menus, 10 8-bit pages' },
      { type: 'New', text: 'Vaporwave music project: striped sunsets, grid horizons and Win95 dialogs, 10 retro-futurist pages' },
    ],
  },
  {
    version: 'v2.0.0',
    date: '2026-12-03',
    title: 'PPT templates pass 20: introducing the style series',
    summary:
      'The first templates designed around visual style rather than scenario: Song-dynasty ink, cyberpunk and minimal black-and-white — one scenario, several aesthetics.',
    changes: [
      { type: 'New', text: 'Chinese-style culture lecture: rice-paper texture, vertical calligraphy, cinnabar seals and pure CSS mountains, 10 Song-aesthetic pages' },
      { type: 'New', text: 'Cyberpunk tech talk: glitch typography, scanlines and terminal HUD elements, 10 hardcore-futurist pages' },
      { type: 'New', text: 'Minimal black-and-white design share: Swiss international-style grid — zero color, zero radius, zero shadow, 10 pages' },
    ],
  },
  {
    version: 'v1.9.0',
    date: '2026-12-03',
    title: 'PPT templates expanded to 18',
    summary: 'New decks for medical care quality, K12 courseware and startup competitions — broader industry coverage.',
    changes: [
      { type: 'New', text: 'Medical care quality report: clean clinical style with incident fishbone diagram, satisfaction trends, PDCA plan — 10 pages' },
      { type: 'New', text: 'K12 teaching courseware: playful classroom style with character practice grids, text analysis and interactive task cards — 10 pages' },
      { type: 'New', text: 'Startup competition pitch: youthful clashing colors with loop model diagram, pilot data and funding plan — 10 pages' },
    ],
  },
  {
    version: 'v1.8.0',
    date: '2026-12-03',
    title: 'PPT templates expanded to 15',
    summary: 'New decks for thesis proposals, event planning and bid proposals, rounding out academic and business scenarios.',
    changes: [
      { type: 'New', text: 'Thesis proposal: fresh academic blue-and-white with research timeline, technical roadmap and 16-week Gantt chart — 10 pages' },
      { type: 'New', text: 'Event planning: neon night-festival style with venue map, three-day lineup and sponsorship tier comparison — 10 pages' },
      { type: 'New', text: 'Bid proposal: premium consulting style with needs insight, core strategy, case studies and phased pricing — 10 pages' },
    ],
  },
  {
    version: 'v1.7.0',
    date: '2026-12-03',
    title: 'PPT templates expanded to 12',
    summary: 'New decks for government reports, investment research and project retrospectives — high-frequency reporting scenarios.',
    changes: [
      { type: 'New', text: 'Government work report: stately red-and-gold with metrics overview, public services, business environment and quarterly deployment — 10 pages' },
      { type: 'New', text: 'Investment research report: dense financial-research layout with technology comparison, industry-chain breakdown and profit forecast — 10 pages' },
      { type: 'New', text: 'Project retrospective: engineering blueprint style with dual-track Gantt chart, pitfall analysis and SOP documentation — 10 pages' },
    ],
  },
  {
    version: 'v1.6.0',
    date: '2026-12-02',
    title: 'PPT templates expanded to 9',
    summary: 'New decks for product launches, year-end summaries and corporate training — more high-frequency office scenarios.',
    changes: [
      { type: 'New', text: 'Product launch: pure-black minimalist big-type tech style with product reveal, spec comparison and pricing — 10 pages' },
      { type: 'New', text: 'Year-end summary: warm editorial magazine style with annual overview, project deep-dives and skill growth — 10 pages' },
      { type: 'New', text: 'Corporate training: fresh teaching-card style with communication models, scenario drills and exercises — 10 pages' },
    ],
  },
  {
    version: 'v1.5.0',
    date: '2026-12-02',
    title: 'Three new presentation templates',
    summary: 'Quarterly reports, thesis defense and marketing plans — the PPT collection doubles to 6 decks.',
    changes: [
      { type: 'New', text: 'Quarterly work report: bright business blue-and-white with KPI cards, OKRs and risk warnings — 10 pages' },
      { type: 'New', text: 'Thesis defense: academic dark-green serif style with literature review tables, technical roadmap and experiment charts — 10 pages' },
      { type: 'New', text: 'Brand marketing plan: coral-pink and bright-yellow magazine style with communication cadence, channel matrix and budget allocation — 10 pages' },
      { type: 'Improved', text: 'All three decks support online preview, ZIP download, editable PPTX download and AI rebuild prompts' },
    ],
  },
  {
    version: 'v1.4.2',
    date: '2026-12-02',
    title: 'PPTX downloads now include slideshow animations',
    summary: 'Downloaded PPTX files ship with fade page transitions and cascading entrance animations, matching the web experience.',
    changes: [
      { type: 'New', text: 'Automatic fade transitions between pages (works in both PowerPoint and WPS)' },
      { type: 'New', text: 'Elements fade in one after another in drawing order — one click auto-plays the whole page' },
      { type: 'Improved', text: 'All animations use the standard PowerPoint format, so elements remain fully editable in WPS' },
    ],
  },
  {
    version: 'v1.4.1',
    date: '2026-12-02',
    title: 'PPT templates now offer PPTX downloads',
    summary: 'All three decks now ship as editable PowerPoint files you can modify directly in WPS / PowerPoint.',
    changes: [
      { type: 'New', text: 'Every PPT template has a "Download PPTX" button producing a native editable file' },
      { type: 'Improved', text: 'PPT detail pages keep the web ZIP download alongside, for different use cases' },
      { type: 'Improved', text: 'Docs and FAQ updated to explain the difference between PPTX and web versions' },
    ],
  },
  {
    version: 'v1.4.0',
    date: '2026-12-02',
    title: 'Presentation templates launch',
    summary: 'A new presentation category, starting with 3 interactive browser-based slide decks.',
    changes: [
      { type: 'New', text: 'Three PPT templates: fundraising pitch, design portfolio and open-course lecture' },
      { type: 'New', text: 'Slides support keyboard navigation, click-to-flip, overview jumping and progress indication' },
      { type: 'New', text: 'Template list supports filtering by web / PPT type' },
    ],
  },
  {
    version: 'v1.3.0',
    date: '2026-12-02',
    title: 'Template count passes 20',
    summary: 'Filling in high-frequency scenarios: flight monitoring, café ordering, podcasts and courses.',
    changes: [
      { type: 'New', text: 'Six new scenario templates covering lifestyle services and content creation' },
      { type: 'Improved', text: 'Cover generation script unified to 1200×750, doubling as social share images' },
    ],
  },
  {
    version: 'v1.2.0',
    date: '2026-11-28',
    title: 'Site trust system completed',
    summary: 'Public team page, changelog, quality standards, roadmap and service status.',
    changes: [
      { type: 'New', text: 'Team introduction, changelog, documentation center and FAQ pages' },
      { type: 'New', text: 'Quality pledge and public roadmap' },
      { type: 'Improved', text: 'Unified site-wide navigation and footer information architecture' },
    ],
  },
  {
    version: 'v1.1.0',
    date: '2026-11-28',
    title: 'Template delivery upgraded',
    summary: 'Every template now ships with both a ZIP download and an AI rebuild prompt.',
    changes: [
      { type: 'New', text: 'One-click AI prompt copying, ready for Claude / ChatGPT rebuilds' },
      { type: 'New', text: 'Automatic ZIP packaging that excludes metadata and cover files' },
      { type: 'Fixed', text: 'Preview iframe overflowing the viewport width on mobile' },
    ],
  },
  {
    version: 'v1.0.0',
    date: '2026-11-28',
    title: 'WebCoding officially launches',
    summary: 'A completely free template gallery where everything can be previewed and downloaded.',
    changes: [{ type: 'New', text: 'First 8 templates, category browsing, online preview and GitHub source' }],
  },
];

export interface FaqItem {
  q: string;
  a: string;
}

export const FAQ_EN: FaqItem[] = [
  {
    q: 'Is WebCoding really completely free?',
    a: 'Yes. Every template can be previewed online, downloaded as a ZIP and used for free — no sign-up, no payment. Templates are released under the MIT license by default: modification and commercial use are allowed, no attribution required.',
  },
  {
    q: 'What is inside the downloaded ZIP?',
    a: 'Web templates contain index.html / style.css / app.js (some templates differ slightly) — just unzip and double-click index.html to open it. PPT templates contain the source of browser-based slide decks you can flip through. All assets are bundled; no build tools needed.',
  },
  {
    q: 'How do I use the AI rebuild prompt?',
    a: 'Click "Copy prompt" on a template detail page, paste it into Claude, ChatGPT or another AI coding tool, then add your brand colors, copy and industry details — the AI will generate fresh code in the same style.',
  },
  {
    q: 'Can I use these templates in commercial projects?',
    a: 'Yes. Templates are MIT-licensed by default and fine for commercial projects. If a template directory contains its own LICENSE file, that takes precedence. The copy and brand names in templates are for demonstration only — replace them with your own content.',
  },
  {
    q: 'Can PPT templates be edited in PowerPoint / WPS?',
    a: 'Yes. Every PPT template detail page has a "Download PPTX" button. The file is standard PowerPoint format — open it in PowerPoint or WPS and edit text, shapes and colors directly. Layout and colors match the web preview, and it includes fade page transitions plus cascading entrance animations: click once during the slideshow and every element on the page fades in automatically. Interactive quizzes and light effects are web-only; download the web ZIP if you need those.',
  },
  {
    q: 'How do I submit my own template?',
    a: 'In the GitHub repo, create a template following the _template directory conventions, fill in meta.json and open a Pull Request. We review against our quality checklist before publishing — see the "Submit a template" section in the docs.',
  },
  {
    q: 'How often are templates updated?',
    a: 'We ship content updates at least once a week, usually on weekends. Check the changelog and public roadmap for the exact cadence.',
  },
];

export interface QualityItem {
  title: string;
  description: string;
  icon: string;
  checks: string[];
}

export const QUALITY_EN: QualityItem[] = [
  {
    title: 'Zero dependencies, runs anywhere',
    icon: '⚙️',
    description: 'Every template must run standalone — no build tools, no private CDNs.',
    checks: ['Double-click the HTML to preview', 'No external resources beyond fonts', 'Automatically verified by the build script'],
  },
  {
    title: 'Fits every device',
    icon: '📐',
    description: 'From a 375px phone to a 4K desktop, the layout must not break.',
    checks: ['No breakage from 375px up', 'Manually checked at major breakpoints', 'Usable with touch and keyboard alike'],
  },
  {
    title: 'Detail and accessibility',
    icon: '🔍',
    description: 'Visuals that hold up when you zoom in, interactions that work for everyone.',
    checks: ['Semantic HTML structure', 'Keyboard reachable with visible focus', 'Respects reduced-motion preferences'],
  },
  {
    title: 'Documented and rebuildable',
    icon: '📝',
    description: 'Templates must not only work — AI and humans alike must be able to read and modify them.',
    checks: ['Complete AI rebuild prompt', 'Clear file structure', 'Realistic scenario copy'],
  },
];

export interface RoadmapItem {
  quarter: string;
  status: 'done' | 'active' | 'soon' | 'later';
  title: string;
  items: string[];
}

export const ROADMAP_EN: RoadmapItem[] = [
  {
    quarter: '2026 Q3',
    status: 'done',
    title: 'Lay the foundation',
    items: ['Template registry and automated builds', 'Online preview and ZIP downloads', 'One-click AI prompt copying'],
  },
  {
    quarter: '2026 Q4',
    status: 'active',
    title: 'Content growth and trust building',
    items: ['Template count past 20', 'Presentation category launched', 'Docs, team, quality and status pages made public'],
  },
  {
    quarter: '2027 Q1',
    status: 'soon',
    title: 'Smarter discovery',
    items: ['Keyword and tag search', 'Filtering by color / scenario', 'Template favorites'],
  },
  {
    quarter: '2027 Q2',
    status: 'later',
    title: 'Community co-creation',
    items: ['User submissions and ratings', 'Template showcase wall', 'PPTX packaging support for community templates'],
  },
];

export interface Service {
  name: string;
  status: 'operational' | 'degraded' | 'maintenance';
  uptime: string;
  note: string;
}

export const SERVICES_EN: Service[] = [
  { name: 'Website & page access', status: 'operational', uptime: '99.98%', note: 'Accelerated by a global CDN' },
  { name: 'Template live preview', status: 'operational', uptime: '99.95%', note: 'Static iframe sandbox' },
  { name: 'ZIP download service', status: 'operational', uptime: '100%', note: 'Static files served directly' },
  { name: 'Build & release pipeline', status: 'operational', uptime: '99.9%', note: 'Automated build on every commit' },
];

export const HOSTING_EN = {
  provider: 'Static hosting + CDN',
  region: 'Global edge nodes',
  build: 'Astro static site generation',
  updated: '2026-12-02',
};
