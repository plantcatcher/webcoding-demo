/* ============================================================
   Kotoba Dojo 言葉道場 — interactions
   ============================================================ */
"use strict";

/* ---------- data ---------- */

const SEION = [
  ["a", "あ"], ["i", "い"], ["u", "う"], ["e", "え"], ["o", "お"],
  ["ka", "か"], ["ki", "き"], ["ku", "く"], ["ke", "け"], ["ko", "こ"],
  ["sa", "さ"], ["shi", "し"], ["su", "す"], ["se", "せ"], ["so", "そ"],
  ["ta", "た"], ["chi", "ち"], ["tsu", "つ"], ["te", "て"], ["to", "と"],
  ["na", "な"], ["ni", "に"], ["nu", "ぬ"], ["ne", "ね"], ["no", "の"],
  ["ha", "は"], ["hi", "ひ"], ["fu", "ふ"], ["he", "へ"], ["ho", "ほ"],
  ["ma", "ま"], ["mi", "み"], ["mu", "む"], ["me", "め"], ["mo", "も"],
  ["ya", "や"], null, ["yu", "ゆ"], null, ["yo", "よ"],
  ["ra", "ら"], ["ri", "り"], ["ru", "る"], ["re", "れ"], ["ro", "ろ"],
  ["wa", "わ"], null, null, null, ["wo", "を"],
  ["n", "ん"], null, null, null, null,
];

const DAKUTEN = [
  ["ga", "が"], ["gi", "ぎ"], ["gu", "ぐ"], ["ge", "げ"], ["go", "ご"],
  ["za", "ざ"], ["ji", "じ"], ["zu", "ず"], ["ze", "ぜ"], ["zo", "ぞ"],
  ["da", "だ"], ["di", "ぢ"], ["du", "づ"], ["de", "で"], ["do", "ど"],
  ["ba", "ば"], ["bi", "び"], ["bu", "ぶ"], ["be", "べ"], ["bo", "ぼ"],
  ["pa", "ぱ"], ["pi", "ぴ"], ["pu", "ぷ"], ["pe", "ぺ"], ["po", "ぽ"],
];

const YOON = [
  ["kya", "きゃ"], null, ["kyu", "きゅ"], null, ["kyo", "きょ"],
  ["sha", "しゃ"], null, ["shu", "しゅ"], null, ["sho", "しょ"],
  ["cha", "ちゃ"], null, ["chu", "ちゅ"], null, ["cho", "ちょ"],
  ["nya", "にゃ"], null, ["nyu", "にゅ"], null, ["nyo", "にょ"],
  ["hya", "ひゃ"], null, ["hyu", "ひゅ"], null, ["hyo", "ひょ"],
  ["mya", "みゃ"], null, ["myu", "みゅ"], null, ["myo", "みょ"],
  ["rya", "りゃ"], null, ["ryu", "りゅ"], null, ["ryo", "りょ"],
  ["gya", "ぎゃ"], null, ["gyu", "ぎゅ"], null, ["gyo", "ぎょ"],
  ["ja", "じゃ"], null, ["ju", "じゅ"], null, ["jo", "じょ"],
  ["bya", "びゃ"], null, ["byu", "びゅ"], null, ["byo", "びょ"],
  ["pya", "ぴゃ"], null, ["pyu", "ぴゅ"], null, ["pyo", "ぴょ"],
];

const ROW_NAMES = ["vowel", "k", "s", "t", "n", "h", "m", "y", "r", "w", "n"];

const KANA_TIPS = {
  a: "Open wide, like the “a” in “father”. Never the flat “a” of “cat”.",
  i: "A sharp “ee” as in “machine” — lips spread, tongue high.",
  u: "Compressed lips, not rounded. Think of a whispered “oo”.",
  e: "Like the “e” in “bed”, crisp and short.",
  o: "A pure “oh” — no gliding into a “w” sound at the end.",
  shi: "Not “si”! A soft “shee”, as in “sheep”.",
  chi: "Not “ti”! Like the start of “cheese”.",
  tsu: "The trickiest one: a “ts” snap, as in “cats”.",
  fu: "Blow air through lightly pursed lips — closer to “hu” than “foo”.",
  r: "Japanese r-flaps are a single tap of the tongue, between “r”, “l” and “d”.",
  ri: "A single tongue tap — never a hard English “ree”.",
  wo: "Pronounced almost like “o” — the “w” is barely there.",
  n: "The only consonant that stands alone. Give it a full beat: ん.",
  ji: "Voiced “shi” — like the “gee” in “jeep”.",
  zu: "Voiced “su”. In づ it sounds nearly identical in standard speech.",
  ya: "One clean beat — “yah”, not “yay-ah”.",
  yu: "One clean beat — “you”, but clipped short.",
  yo: "One clean beat — “yoh”, no glide.",
};

const WORDS = [
  // daily / N5
  { word: "食べる", kana: "たべる", roma: "taberu", gloss: "to eat", pos: "verb · ichidan", level: "N5", theme: "daily", ex: "毎朝七時にパンを食べる。", exEn: "I eat bread at seven every morning." },
  { word: "飲む", kana: "のむ", roma: "nomu", gloss: "to drink", pos: "verb · godan", level: "N5", theme: "daily", ex: "寝る前に水を飲む。", exEn: "I drink water before bed." },
  { word: "行く", kana: "いく", roma: "iku", gloss: "to go", pos: "verb · godan", level: "N5", theme: "travel", ex: "明日、京都へ行く。", exEn: "I’m going to Kyoto tomorrow." },
  { word: "見る", kana: "みる", roma: "miru", gloss: "to see / to watch", pos: "verb · ichidan", level: "N5", theme: "daily", ex: "夜、映画を見る。", exEn: "I watch a film at night." },
  { word: "聞く", kana: "きく", roma: "kiku", gloss: "to listen / to ask", pos: "verb · godan", level: "N5", theme: "daily", ex: "ラジオで日本語を聞く。", exEn: "I listen to Japanese on the radio." },
  { word: "話す", kana: "はなす", roma: "hanasu", gloss: "to speak", pos: "verb · godan", level: "N5", theme: "daily", ex: "ゆっくり話してください。", exEn: "Please speak slowly." },
  { word: "読む", kana: "よむ", roma: "yomu", gloss: "to read", pos: "verb · godan", level: "N5", theme: "daily", ex: "毎晩、本を読む。", exEn: "I read a book every night." },
  { word: "書く", kana: "かく", roma: "kaku", gloss: "to write", pos: "verb · godan", level: "N5", theme: "daily", ex: "名前をここに書いてください。", exEn: "Please write your name here." },
  { word: "今日", kana: "きょう", roma: "kyō", gloss: "today", pos: "noun", level: "N5", theme: "daily", ex: "今日はいい天気だ。", exEn: "The weather is nice today." },
  { word: "駅", kana: "えき", roma: "eki", gloss: "train station", pos: "noun", level: "N5", theme: "travel", ex: "駅はどこですか。", exEn: "Where is the station?" },
  // food
  { word: "美味しい", kana: "おいしい", roma: "oishii", gloss: "delicious", pos: "i-adjective", level: "N5", theme: "food", ex: "このラーメンは美味しい！", exEn: "This ramen is delicious!" },
  { word: "寿司", kana: "すし", roma: "sushi", gloss: "sushi", pos: "noun", level: "N5", theme: "food", ex: "金曜日は寿司を食べる日だ。", exEn: "Friday is my sushi day." },
  { word: "お茶", kana: "おちゃ", roma: "ocha", gloss: "tea (green tea)", pos: "noun", level: "N5", theme: "food", ex: "食後にお茶を飲む。", exEn: "I drink tea after meals." },
  { word: "ご飯", kana: "ごはん", roma: "gohan", gloss: "rice / a meal", pos: "noun", level: "N5", theme: "food", ex: "ご飯が炊けたよ。", exEn: "The rice is done." },
  { word: "辛い", kana: "からい", roma: "karai", gloss: "spicy", pos: "i-adjective", level: "N5", theme: "food", ex: "このカレーはとても辛い。", exEn: "This curry is very spicy." },
  // travel
  { word: "電車", kana: "でんしゃ", roma: "densha", gloss: "train", pos: "noun", level: "N5", theme: "travel", ex: "電車が五分遅れている。", exEn: "The train is five minutes late." },
  { word: "切符", kana: "きっぷ", roma: "kippu", gloss: "ticket", pos: "noun", level: "N5", theme: "travel", ex: "切符を二枚ください。", exEn: "Two tickets, please." },
  { word: "旅", kana: "たび", roma: "tabi", gloss: "journey, travel", pos: "noun", level: "N4", theme: "travel", ex: "一人旅が好きだ。", exEn: "I love travelling alone." },
  { word: "道", kana: "みち", roma: "michi", gloss: "road, path, way", pos: "noun", level: "N5", theme: "travel", ex: "この道をまっすぐ行く。", exEn: "Go straight down this road." },
  { word: "荷物", kana: "にもつ", roma: "nimotsu", gloss: "luggage", pos: "noun", level: "N4", theme: "travel", ex: "荷物が重すぎる。", exEn: "My luggage is too heavy." },
  // emotion
  { word: "嬉しい", kana: "うれしい", roma: "ureshii", gloss: "happy, glad", pos: "i-adjective", level: "N4", theme: "emotion", ex: "合格して本当に嬉しい。", exEn: "I passed — I’m truly happy." },
  { word: "寂しい", kana: "さびしい", roma: "sabishii", gloss: "lonely", pos: "i-adjective", level: "N4", theme: "emotion", ex: "一人の夜は少し寂しい。", exEn: "Nights alone are a little lonely." },
  { word: "懐かしい", kana: "なつかしい", roma: "natsukashii", gloss: "nostalgic, fondly remembered", pos: "i-adjective", level: "N4", theme: "emotion", ex: "この歌を聞くと懐かしい。", exEn: "This song makes me nostalgic." },
  { word: "心配", kana: "しんぱい", roma: "shinpai", gloss: "worry, concern", pos: "noun / na-adj", level: "N4", theme: "emotion", ex: "明日の試験が心配だ。", exEn: "I’m worried about tomorrow’s exam." },
  { word: "ワクワク", kana: "わくわく", roma: "wakuwaku", gloss: "trembling with excitement", pos: "adverb (onomatopoeia)", level: "N4", theme: "emotion", ex: "旅行の前の日はワクワクする。", exEn: "The day before a trip, I buzz with excitement." },
  // more N4 mix
  { word: "趣味", kana: "しゅみ", roma: "shumi", gloss: "hobby", pos: "noun", level: "N4", theme: "daily", ex: "趣味は写真を撮ることだ。", exEn: "My hobby is taking photos." },
  { word: "約束", kana: "やくそく", roma: "yakusoku", gloss: "promise, appointment", pos: "noun", level: "N4", theme: "daily", ex: "約束は必ず守る。", exEn: "I always keep my promises." },
  { word: "諦める", kana: "あきらめる", roma: "akirameru", gloss: "to give up", pos: "verb · ichidan", level: "N4", theme: "emotion", ex: "簡単に諦めないで。", exEn: "Don’t give up so easily." },
  { word: "頑張る", kana: "がんばる", roma: "ganbaru", gloss: "to do one’s best, persevere", pos: "verb · godan", level: "N4", theme: "emotion", ex: "試験まであと三日、頑張るぞ。", exEn: "Three days to the exam — let’s do this." },
  { word: "渋い", kana: "しぶい", roma: "shibui", gloss: "understatedly cool, refined", pos: "i-adjective", level: "N4", theme: "emotion", ex: "彼の趣味は実に渋い。", exEn: "His taste is genuinely understated." },
];

const WOTD_POOL = [
  { kana: "しぶい", kanji: "渋い", roma: "shibui", gloss: "“understatedly cool” — refined, restrained taste", ex: "彼の趣味は実に渋い。", exEn: "His taste is genuinely understated." },
  { kana: "こだわり", kanji: "拘り", roma: "kodawari", gloss: "an uncompromising obsession with one’s craft", ex: "この店は素材にこだわりがある。", exEn: "This shop is obsessive about its ingredients." },
  { kana: "おもてなし", kanji: "おもてなし", roma: "omotenashi", gloss: "wholehearted hospitality, anticipating needs before they’re spoken", ex: "日本の旅館のおもてなしは世界一だ。", exEn: "The hospitality of Japanese inns is second to none." },
  { kana: "もののあわれ", kanji: "物の哀れ", roma: "mono no aware", gloss: "the gentle sadness of things passing — beauty because it fades", ex: "桜に物の哀れを感じる。", exEn: "Cherry blossoms stir a tender sense of impermanence." },
  { kana: "まじめ", kanji: "真面目", roma: "majime", gloss: "earnest, serious, taking things properly", ex: "彼女は真面目な学生だ。", exEn: "She is an earnest student." },
];

const SENTENCES = [
  {
    segments: [
      { text: "私は", roma: "watashi wa", cls: "noun", pos: "topic + particle は", note: "「私」“I”, marked by は (wa). The particle は doesn’t mean “is” — it simply announces: what follows is about me." },
      { text: "毎朝", roma: "maiasa", cls: "adv", pos: "time adverb", note: "「毎朝」“every morning”. Time words float freely in Japanese — no preposition needed, no ending attached." },
      { text: "七時に", roma: "shichi-ji ni", cls: "adv", pos: "time + particle に", note: "「に」pins an exact point in time: “at seven o’clock”. General times like 毎朝 don’t take に — specific ones do." },
      { text: "パンを", roma: "pan wo", cls: "noun", pos: "object + particle を", note: "「を」(pronounced “o”) marks the direct object — the thing being eaten. Bread is what receives the verb." },
      { text: "食べる", roma: "taberu", cls: "verb", pos: "verb · ichidan", note: "「食べる」“to eat”. Verbs always close the sentence in Japanese — everything before them is context." },
    ],
    full: "毎朝七時にパンを食べる — I eat bread at seven every morning.",
  },
  {
    segments: [
      { text: "京都へ", roma: "Kyōto e", cls: "noun", pos: "destination + particle へ", note: "「へ」(pronounced “e”) marks direction of movement. Think of it as an arrow: →Kyoto." },
      { text: "友達と", roma: "tomodachi to", cls: "noun", pos: "companion + particle と", note: "「と」means “with” when it follows a person. Traveling with friends — と keeps you company." },
      { text: "電車で", roma: "densha de", cls: "noun", pos: "means + particle で", note: "「で」marks the means or tool: “by train”. The same で also marks where an action happens." },
      { text: "行きます", roma: "ikimasu", cls: "verb", pos: "verb · polite form", note: "「行きます」is the polite -masu form of 行く. Use it with strangers, colleagues, and everyone you want to keep liking you." },
    ],
    full: "京都へ友達と電車で行きます — I go to Kyoto with a friend by train.",
  },
  {
    segments: [
      { text: "この", roma: "kono", cls: "adj", pos: "demonstrative", note: "「この」“this” always attaches directly to a noun — it can never stand alone. This ramen, right here." },
      { text: "ラーメンは", roma: "rāmen wa", cls: "noun", pos: "topic + particle は", note: "Ramen takes the topic slot: “as for this ramen…” Japanese loves framing the topic before commenting." },
      { text: "とても", roma: "totemo", cls: "adv", pos: "degree adverb", note: "「とても」“very”. Degree adverbs sit quietly before the adjective they amplify." },
      { text: "美味しいです", roma: "oishii desu", cls: "adj", pos: "i-adjective + copula", note: "「美味しい」already means “is delicious” — the final です adds politeness, not meaning. I-adjectives conjugate themselves." },
    ],
    full: "このラーメンはとても美味しいです — This ramen is very delicious.",
  },
  {
    segments: [
      { text: "日本語が", roma: "nihongo ga", cls: "noun", pos: "subject + particle が", note: "「が」points at the thing doing or being — often where English uses “the” subject. Japanese is what’s difficult here, not you." },
      { text: "少し", roma: "sukoshi", cls: "adv", pos: "degree adverb", note: "「少し」“a little”. The classic softener — humble, honest, and very Japanese in spirit." },
      { text: "ずつ", roma: "zutsu", cls: "particle", pos: "distributive particle", note: "「ずつ」sprinkles an even distribution: “little by little”, one piece at a time. One of the most satisfying particles." },
      { text: "上手に", roma: "jōzu ni", cls: "adj", pos: "na-adjective → adverb", note: "「上手」“skilled” becomes an adverb with に: “skillfully”. Na-adjectives need に to modify verbs." },
      { text: "なった", roma: "natta", cls: "verb", pos: "verb なる · past", note: "「なる」“to become” — the verb of gradual change. Past tense なった: the transformation already happened. Congratulations." },
    ],
    full: "日本語が少しずつ上手になった — Little by little, I’ve gotten better at Japanese.",
  },
];

/* ---------- speech ---------- */

let jpVoice = null;
function pickVoice() {
  const voices = speechSynthesis.getVoices();
  jpVoice =
    voices.find((v) => /ja[-_]JP/i.test(v.lang) && /female|kyoko|otoya|google/i.test(v.name)) ||
    voices.find((v) => /ja[-_]JP/i.test(v.lang)) ||
    voices.find((v) => /^ja/i.test(v.lang)) ||
    null;
}
if ("speechSynthesis" in window) {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

function speak(text) {
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  if (jpVoice) u.voice = jpVoice;
  u.rate = 0.85;
  speechSynthesis.speak(u);
}

/* ---------- tiny helpers ---------- */

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));
const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function bumpStat(key, val) {
  const el = document.querySelector(`[data-stat="${key}"]`);
  if (!el) return;
  el.textContent = val;
  el.classList.remove("bump");
  void el.offsetWidth;
  el.classList.add("bump");
}

/* ---------- persistent state ---------- */

const store = {
  get(k, fallback) {
    try {
      const v = localStorage.getItem("kotoba-" + k);
      return v === null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  },
  set(k, v) {
    try { localStorage.setItem("kotoba-" + k, JSON.stringify(v)); } catch { /* private mode */ }
  },
};

const state = {
  heard: new Set(store.get("heard", [])),
  mastered: store.get("mastered", {}), // word -> times graded "know"
  bestStreak: store.get("bestStreak", 0),
};

function syncStats() {
  bumpStat("kana", state.heard.size);
  const masteredCount = Object.values(state.mastered).filter((n) => n >= 2).length;
  bumpStat("words", masteredCount);
  bumpStat("streak", state.bestStreak);
}

/* ---------- nav: romaji toggle, mobile menu ---------- */

const romaToggle = $("#romaToggle");
romaToggle.addEventListener("click", () => {
  const on = romaToggle.getAttribute("aria-pressed") === "true";
  romaToggle.setAttribute("aria-pressed", String(!on));
  document.body.classList.toggle("no-roma", on);
});

const menuBtn = $("#menuBtn");
const mobileMenu = $("#mobileMenu");
menuBtn.addEventListener("click", () => {
  const open = menuBtn.getAttribute("aria-expanded") === "true";
  menuBtn.setAttribute("aria-expanded", String(!open));
  mobileMenu.hidden = open;
});
mobileMenu.addEventListener("click", (e) => {
  if (e.target.closest("a")) {
    menuBtn.setAttribute("aria-expanded", "false");
    mobileMenu.hidden = true;
  }
});

/* ---------- word of the day ---------- */

const wotd = $("#wotd");
(function initWotd() {
  const dayIndex = Math.floor(Date.now() / 86400000) % WOTD_POOL.length;
  const w = WOTD_POOL[dayIndex];
  $("#wotdKana").textContent = w.kana;
  $("#wotdKanji").textContent = w.kanji;
  $("#wotdRoma").textContent = w.roma;
  $("#wotdGloss").textContent = w.gloss;
  $("#wotdExample").textContent = w.ex;
  $("#wotdExampleEn").textContent = w.exEn;
  $("#wotdSpeak").addEventListener("click", (e) => {
    e.stopPropagation();
    speak(w.kanji + "。" + w.ex);
  });
})();

function flipWotd() { wotd.classList.toggle("flipped"); }
wotd.addEventListener("click", flipWotd);
wotd.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flipWotd(); }
});
// gentle invitation flip once on load
setTimeout(() => {
  wotd.classList.add("flipped");
  setTimeout(() => wotd.classList.remove("flipped"), 1600);
}, 1200);

/* ---------- kana chart ---------- */

const KANA_TABLES = { seion: SEION, dakuten: DAKUTEN, yoon: YOON };
let kanaTab = "seion";
let useKatakana = false;
const kanaGrid = $("#kanaGrid");

function toKatakana(ch) {
  return String.fromCharCode(ch.charCodeAt(0) + 0x60);
}

function renderKana() {
  const table = KANA_TABLES[kanaTab];
  kanaGrid.innerHTML = "";
  table.forEach((cell) => {
    const div = document.createElement("button");
    div.type = "button";
    if (!cell) {
      div.className = "kana-cell empty";
      div.tabIndex = -1;
      div.setAttribute("aria-hidden", "true");
    } else {
      const [roma, hira] = cell;
      const glyph = useKatakana ? hira.split("").map(toKatakana).join("") : hira;
      div.className = "kana-cell" + (state.heard.has(roma) ? " heard" : "");
      div.dataset.roma = roma;
      div.dataset.hira = hira;
      div.innerHTML = `<span class="cell-kana">${glyph}</span><span class="cell-roma">${roma}</span>`;
      div.addEventListener("click", () => selectKana(div, roma, hira));
    }
    kanaGrid.appendChild(div);
  });
  const filled = table.filter(Boolean).length;
  $("#kanaTotal").textContent = filled;
  updateKanaProgress();
}

function selectKana(cellEl, roma, hira) {
  $$(".kana-cell.selected").forEach((c) => c.classList.remove("selected"));
  cellEl.classList.add("selected");

  const kata = hira.split("").map(toKatakana).join("");
  $("#kanaDetailEmpty").hidden = true;
  const body = $("#kanaDetailBody");
  body.hidden = false;
  $("#detailGlyph").textContent = useKatakana ? kata : hira;
  $("#detailKata").textContent = useKatakana ? hira : kata;
  $("#detailRoma").textContent = roma;
  const table = KANA_TABLES[kanaTab];
  const idx = table.findIndex((c) => c && c[0] === roma);
  const rowIdx = Math.floor(idx / 5);
  $("#detailRow").textContent = (ROW_NAMES[rowIdx] || "combo") + (kanaTab === "yoon" ? " combination" : " row");
  $("#detailType").textContent = kanaTab;
  $("#detailTip").textContent =
    KANA_TIPS[roma] ||
    (roma.startsWith("r") ? KANA_TIPS.r : `${hira} is read “${roma}” — one clean, even beat. Say it with the cells around it.`);

  if (!state.heard.has(roma)) {
    state.heard.add(roma);
    cellEl.classList.add("heard");
    store.set("heard", [...state.heard]);
    syncStats();
    updateKanaProgress();
  }
  speak(hira);
  $("#detailSpeak").onclick = () => speak(hira);
  $("#detailNext").onclick = () => {
    const filled = table.filter(Boolean);
    const pos = filled.findIndex((c) => c[0] === roma);
    const next = filled[(pos + 1) % filled.length];
    const nextEl = kanaGrid.querySelector(`[data-roma="${next[0]}"]`);
    if (nextEl) { nextEl.scrollIntoView({ block: "nearest", behavior: "smooth" }); selectKana(nextEl, next[0], next[1]); }
  };
}

function updateKanaProgress() {
  const table = KANA_TABLES[kanaTab].filter(Boolean).map((c) => c[0]);
  const heardInTable = table.filter((r) => state.heard.has(r)).length;
  $("#kanaHeard").textContent = heardInTable;
  const praise =
    heardInTable === 0 ? "the dojo is listening." :
    heardInTable < table.length / 2 ? "a good start — まだまだ these are." :
    heardInTable < table.length ? "almost there — もう少し!" :
    "表制覇! This table is yours.";
  $("#kanaPraise").textContent = praise;
}

$$(".kana-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    $$(".kana-tab").forEach((t) => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    kanaTab = tab.dataset.tab;
    renderKana();
    $("#kanaDetailEmpty").hidden = false;
    $("#kanaDetailBody").hidden = true;
  });
});

const scriptSwitch = $("#scriptSwitch");
scriptSwitch.addEventListener("click", () => {
  useKatakana = !useKatakana;
  scriptSwitch.classList.toggle("katakana", useKatakana);
  scriptSwitch.setAttribute("aria-pressed", String(useKatakana));
  renderKana();
  const detailOpen = !$("#kanaDetailBody").hidden;
  if (detailOpen) {
    const roma = $("#detailRoma").textContent;
    const table = KANA_TABLES[kanaTab];
    const cell = table.find((c) => c && c[0] === roma);
    if (cell) {
      const kata = cell[1].split("").map(toKatakana).join("");
      $("#detailGlyph").textContent = useKatakana ? kata : cell[1];
      $("#detailKata").textContent = useKatakana ? cell[1] : kata;
    }
  }
});

renderKana();

/* ---------- flashcards ---------- */

const fcard = $("#fcard");
let deck = [];
let deckPos = 0;
let activeLevel = "all";
let activeTheme = "all";
let flipping = false;

function buildDeck() {
  deck = shuffle(
    WORDS.filter((w) =>
      (activeLevel === "all" || w.level === activeLevel) &&
      (activeTheme === "all" || w.theme === activeTheme) &&
      (state.mastered[w.word] || 0) < 2
    )
  );
  deckPos = 0;
  renderCard();
  updateMeter();
}

function renderCard() {
  fcard.classList.remove("flipped", "slide-out-right", "slide-out-left");
  const empty = deck.length === 0 || deckPos >= deck.length;
  $("#deckEmpty").hidden = !empty;
  fcard.style.visibility = empty ? "hidden" : "visible";
  $$(".grade-btn").forEach((b) => (b.disabled = empty));
  if (empty) return;
  const w = deck[deckPos];
  $("#fcLevel").textContent = w.level;
  $("#fcWord").textContent = w.word;
  $("#fcKana").textContent = w.kana;
  $("#fcRoma").textContent = w.roma;
  $("#fcPos").textContent = w.pos;
  $("#fcGloss").textContent = w.gloss;
  $("#fcExample").textContent = w.ex;
  $("#fcExampleEn").textContent = w.exEn;
  $("#fcSpeak").onclick = (e) => { e.stopPropagation(); speak(w.word + "。" + w.ex); };
}

function updateMeter() {
  const pool = WORDS.filter((w) =>
    (activeLevel === "all" || w.level === activeLevel) &&
    (activeTheme === "all" || w.theme === activeTheme)
  );
  const retired = pool.filter((w) => (state.mastered[w.word] || 0) >= 2).length;
  $("#deckCount").textContent = `${retired} / ${pool.length}`;
  $("#deckFill").style.width = pool.length ? `${(retired / pool.length) * 100}%` : "0%";
}

fcard.addEventListener("click", () => {
  if (flipping || $("#deckEmpty").hidden === false) return;
  fcard.classList.toggle("flipped");
});
fcard.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fcard.classList.toggle("flipped"); }
});

function grade(known) {
  if (deckPos >= deck.length) return;
  const w = deck[deckPos];
  flipping = true;
  fcard.classList.add(known ? "slide-out-right" : "slide-out-left");
  setTimeout(() => {
    if (known) {
      state.mastered[w.word] = (state.mastered[w.word] || 0) + 1;
      store.set("mastered", state.mastered);
      if ((state.mastered[w.word] || 0) >= 2) {
        deck.splice(deckPos, 1); // retire — do not advance pos
      } else {
        deckPos++;
      }
      syncStats();
    } else {
      // send to the back of the queue
      deck.push(deck.splice(deckPos, 1)[0]);
    }
    flipping = false;
    renderCard();
    updateMeter();
  }, 340);
}

$("#gradeKnow").addEventListener("click", () => grade(true));
$("#gradeMiss").addEventListener("click", () => grade(false));
document.addEventListener("keydown", (e) => {
  if (!fcard.offsetParent) return;
  const inCards = $("#cards").getBoundingClientRect();
  if (inCards.top > window.innerHeight || inCards.bottom < 0) return;
  if (e.key === "ArrowRight") grade(true);
  if (e.key === "ArrowLeft") grade(false);
});

$("#levelChips").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  $$("#levelChips .chip").forEach((c) => c.classList.remove("active"));
  chip.classList.add("active");
  activeLevel = chip.dataset.level;
  buildDeck();
});
$("#themeChips").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  $$("#themeChips .chip").forEach((c) => c.classList.remove("active"));
  chip.classList.add("active");
  activeTheme = chip.dataset.theme;
  buildDeck();
});

buildDeck();

/* ---------- quiz ---------- */

const QUIZ_LEN = 10;
let quiz = null;
let timerRaf = null;
const QUESTION_TIME = 12000;

const kanaPool = SEION.filter(Boolean).concat(DAKUTEN.filter(Boolean));

function makeKanaQuestion() {
  const pick = kanaPool[Math.floor(Math.random() * kanaPool.length)];
  const distract = shuffle(kanaPool.filter((c) => c[0] !== pick[0])).slice(0, 3);
  const options = shuffle([pick, ...distract]).map((c) => ({ label: c[0], correct: c[0] === pick[0] }));
  return {
    label: "Which romaji matches this kana?",
    main: pick[1],
    mainClass: "",
    options,
    note: `${pick[1]} is read “${pick[0]}”.`,
  };
}

function makeVocabQuestion() {
  const pick = WORDS[Math.floor(Math.random() * WORDS.length)];
  const distract = shuffle(WORDS.filter((w) => w.gloss !== pick.gloss)).slice(0, 3);
  const options = shuffle([pick, ...distract]).map((w) => ({ label: w.gloss, correct: w.word === pick.word }));
  return {
    label: `What does 「${pick.kana}」 mean?`,
    main: pick.word,
    mainClass: "word-size",
    options,
    note: `${pick.word} (${pick.roma}) — ${pick.gloss}. Example: ${pick.ex}`,
  };
}

function makeListenQuestion() {
  const pick = kanaPool[Math.floor(Math.random() * kanaPool.length)];
  const distract = shuffle(kanaPool.filter((c) => c[0] !== pick[0])).slice(0, 3);
  const options = shuffle([pick, ...distract]).map((c) => ({ label: c[1], correct: c[0] === pick[0] }));
  return {
    label: "Listen — which kana do you hear?",
    main: "🔊",
    mainClass: "",
    listen: pick[1],
    options,
    note: `That was ${pick[1]} — “${pick[0]}”.`,
  };
}

function makeQuestion(mode) {
  if (mode === "kana") return makeKanaQuestion();
  if (mode === "vocab") return makeVocabQuestion();
  const makers = [makeKanaQuestion, makeVocabQuestion, makeListenQuestion];
  return makers[Math.floor(Math.random() * makers.length)]();
}

function startQuiz(mode) {
  quiz = { mode, num: 0, score: 0, streak: 0, locked: false };
  $("#quizIntro").hidden = true;
  $("#quizResult").hidden = true;
  $("#quizLive").hidden = false;
  nextQuestion();
}

function nextQuestion() {
  if (quiz.num >= QUIZ_LEN) return endQuiz();
  quiz.num++;
  quiz.locked = false;
  const q = makeQuestion(quiz.mode);
  quiz.current = q;
  $("#qNum").textContent = quiz.num;
  $("#qLabel").textContent = q.label;
  const main = $("#qMain");
  main.textContent = q.main;
  main.className = "q-main " + (q.mainClass || "");
  const listenBtn = $("#qListen");
  listenBtn.hidden = !q.listen;
  if (q.listen) {
    listenBtn.onclick = () => speak(q.listen);
    setTimeout(() => speak(q.listen), 450);
  }
  $("#qFeedback").className = "quiz-feedback";
  $("#qFeedback").innerHTML = "";
  const box = $("#qOptions");
  box.innerHTML = "";
  q.options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-opt";
    btn.textContent = opt.label;
    btn.addEventListener("click", () => answer(btn, opt, q));
    box.appendChild(btn);
  });
  startTimer();
}

function startTimer() {
  cancelAnimationFrame(timerRaf);
  const fill = $("#qTimerFill");
  const start = performance.now();
  const tick = (now) => {
    const elapsed = now - start;
    const left = Math.max(0, 1 - elapsed / QUESTION_TIME);
    fill.style.transform = `scaleX(${left})`;
    if (left > 0 && !quiz.locked) {
      timerRaf = requestAnimationFrame(tick);
    } else if (!quiz.locked) {
      // time out = wrong
      answer(null, { label: "", correct: false }, quiz.current, true);
    }
  };
  timerRaf = requestAnimationFrame(tick);
}

function answer(btn, opt, q, timedOut = false) {
  if (quiz.locked) return;
  quiz.locked = true;
  cancelAnimationFrame(timerRaf);
  const buttons = $$("#qOptions .quiz-opt");
  buttons.forEach((b, i) => {
    b.disabled = true;
    if (q.options[i].correct) b.classList.add("correct");
    else if (b !== btn) b.classList.add("dim");
  });

  const fb = $("#qFeedback");
  if (opt.correct) {
    quiz.score++;
    quiz.streak++;
    const streakEl = $("#qStreakWrap");
    $("#qStreak").textContent = quiz.streak;
    streakEl.classList.remove("hot");
    void streakEl.offsetWidth;
    streakEl.classList.add("hot");
    fb.innerHTML = `<span class="fb-good">正解!</span> ${q.note}`;
  } else {
    quiz.streak = 0;
    $("#qStreak").textContent = 0;
    if (btn) btn.classList.add("wrong");
    fb.innerHTML = timedOut
      ? `<span class="fb-bad">時間切れ — time's up.</span> ${q.note}`
      : `<span class="fb-bad">残念…</span> ${q.note}`;
  }
  fb.classList.add("show");
  if (quiz.streak > state.bestStreak) {
    state.bestStreak = quiz.streak;
    store.set("bestStreak", state.bestStreak);
    syncStats();
  }
  setTimeout(nextQuestion, 2100);
}

function endQuiz() {
  $("#quizLive").hidden = true;
  $("#quizResult").hidden = false;
  const pct = (quiz.score / QUIZ_LEN) * 100;
  const ring = $("#resultRing");
  ring.style.setProperty("--pct", 0);
  $("#resultScore").textContent = quiz.score;
  requestAnimationFrame(() => requestAnimationFrame(() => ring.style.setProperty("--pct", pct)));

  const belts = [
    [9, "黒帯 · black belt", "完璧に近い。The dojo bows to you — now teach someone else."],
    [7, "茶帯 · brown belt", "Strong round. A few more reps and the black belt is yours."],
    [5, "緑帯 · green belt", "Growing steadily — 継続は力なり, consistency is power."],
    [3, "黄帯 · yellow belt", "The foundation is forming. Drill the kana chart once more."],
    [0, "白帯 · white belt", "Every master was once a beginner. Step back in."],
  ];
  const [, title, note] = belts.find(([min]) => quiz.score >= min);
  $("#resultTitle").textContent = title;
  $("#resultNote").textContent = note;
}

$$(".mode-card").forEach((card) => {
  card.addEventListener("click", () => startQuiz(card.dataset.mode));
});
$("#quizAgain").addEventListener("click", () => startQuiz(quiz.mode));
$("#quizModes").addEventListener("click", () => {
  $("#quizResult").hidden = true;
  $("#quizIntro").hidden = false;
});

/* ---------- sentence anatomy ---------- */

let sentIdx = 0;

function renderSentence() {
  const s = SENTENCES[sentIdx];
  const line = $("#sentenceLine");
  line.innerHTML = "";
  s.segments.forEach((seg) => {
    const el = document.createElement("span");
    el.className = `seg seg-${seg.cls}`;
    el.innerHTML = `${seg.text}<small>${seg.roma}</small>`;
    const activate = () => {
      $$(".seg").forEach((x) => x.classList.remove("active"));
      el.classList.add("active");
      $("#sdPos").textContent = seg.pos;
      $("#sdNote").textContent = seg.note;
    };
    el.addEventListener("mouseenter", activate);
    el.addEventListener("click", activate);
    line.appendChild(el);
  });
  $("#sentIndex").textContent = `${sentIdx + 1} / ${SENTENCES.length}`;
  $("#sdPos").textContent = "full sentence";
  $("#sdNote").textContent = s.full + " — hover a block to dissect it.";
}

$("#sentPrev").addEventListener("click", () => {
  sentIdx = (sentIdx - 1 + SENTENCES.length) % SENTENCES.length;
  renderSentence();
});
$("#sentNext").addEventListener("click", () => {
  sentIdx = (sentIdx + 1) % SENTENCES.length;
  renderSentence();
});
renderSentence();

/* ---------- roadmap fill on scroll ---------- */

const roadFill = $("#roadFill");
if (roadFill) {
  roadFill.style.width = "0%";
  roadFill.style.transition = "width 1.4s cubic-bezier(0.3, 1, 0.4, 1)";
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        roadFill.style.width = "100%";
        io.disconnect();
      }
    });
  }, { threshold: 0.25 });
  io.observe($("#roadSteps"));
}

/* ---------- boot ---------- */

syncStats();
