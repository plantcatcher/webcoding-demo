/* 食刻 SHIKE · 每日膳食营养仪表盘 */
'use strict';

/* ================= 基础工具 ================= */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const fmt1 = (n) => (Math.round(n * 10) / 10).toFixed(1);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

const TODAY = '2026-12-22';
const DATES = ['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22'];
const WD = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const STORE_KEY = 'mealtime-tracker:v1';

const VIEW_META = {
  today: { title: '今日膳食' },
  trend: { title: '营养趋势' },
  library: { title: '食物图鉴' },
  goals: { title: '目标设置' },
};

/* ================= 数据 ================= */
const CATS = ['主食', '肉蛋奶', '蔬菜', '水果', '豆类坚果', '油脂调味', '饮品'];
const CAT_TINT = {
  '主食': '#f5e6c8',
  '肉蛋奶': '#fae2d8',
  '蔬菜': '#e2f0e2',
  '水果': '#fde9c8',
  '豆类坚果': '#efe6d4',
  '油脂调味': '#f8ecd2',
  '饮品': '#e4eef6',
};

/* 每 100 g 的营养参考值：kcal / 蛋白质 g / 碳水 g / 脂肪 g */
const FOODS = [
  // 主食（8）
  { id: 'rice', name: '白米饭', emoji: '🍚', cat: '主食', kcal: 116, protein: 2.6, carbs: 25.9, fat: 0.3 },
  { id: 'brown-rice', name: '糙米饭', emoji: '🌾', cat: '主食', kcal: 111, protein: 2.6, carbs: 23.0, fat: 0.9 },
  { id: 'oats', name: '燕麦片', emoji: '🥣', cat: '主食', kcal: 377, protein: 15.0, carbs: 61.0, fat: 6.7 },
  { id: 'whole-bread', name: '全麦面包', emoji: '🍞', cat: '主食', kcal: 246, protein: 9.0, carbs: 42.0, fat: 3.3 },
  { id: 'sweet-potato', name: '红薯', emoji: '🍠', cat: '主食', kcal: 99, protein: 1.1, carbs: 24.7, fat: 0.2 },
  { id: 'corn', name: '甜玉米', emoji: '🌽', cat: '主食', kcal: 112, protein: 4.0, carbs: 22.8, fat: 1.2 },
  { id: 'noodles', name: '煮面条', emoji: '🍜', cat: '主食', kcal: 110, protein: 3.5, carbs: 22.0, fat: 0.6 },
  { id: 'millet', name: '小米粥', emoji: '🍲', cat: '主食', kcal: 46, protein: 1.4, carbs: 8.4, fat: 0.7 },
  // 肉蛋奶（10）
  { id: 'chicken', name: '鸡胸肉', emoji: '🍗', cat: '肉蛋奶', kcal: 133, protein: 24.6, carbs: 0.6, fat: 3.2 },
  { id: 'egg', name: '水煮蛋', emoji: '🥚', cat: '肉蛋奶', kcal: 144, protein: 13.3, carbs: 2.8, fat: 8.8 },
  { id: 'milk', name: '纯牛奶', emoji: '🥛', cat: '肉蛋奶', kcal: 65, protein: 3.0, carbs: 4.8, fat: 3.5 },
  { id: 'salmon', name: '三文鱼', emoji: '🐟', cat: '肉蛋奶', kcal: 180, protein: 20.0, carbs: 0.0, fat: 10.5 },
  { id: 'beef', name: '瘦牛肉', emoji: '🥩', cat: '肉蛋奶', kcal: 106, protein: 20.2, carbs: 1.2, fat: 2.3 },
  { id: 'pork', name: '猪里脊', emoji: '🍖', cat: '肉蛋奶', kcal: 143, protein: 20.3, carbs: 1.5, fat: 6.2 },
  { id: 'shrimp', name: '虾仁', emoji: '🦐', cat: '肉蛋奶', kcal: 93, protein: 18.6, carbs: 2.8, fat: 0.8 },
  { id: 'tofu', name: '北豆腐', emoji: '🧊', cat: '肉蛋奶', kcal: 98, protein: 12.2, carbs: 4.8, fat: 4.8 },
  { id: 'yogurt', name: '无糖酸奶', emoji: '🍶', cat: '肉蛋奶', kcal: 62, protein: 3.5, carbs: 4.7, fat: 3.3 },
  { id: 'cheese', name: '奶酪', emoji: '🧀', cat: '肉蛋奶', kcal: 328, protein: 25.7, carbs: 3.5, fat: 23.5 },
  // 蔬菜（8）
  { id: 'broccoli', name: '西兰花', emoji: '🥦', cat: '蔬菜', kcal: 36, protein: 4.1, carbs: 4.3, fat: 0.6 },
  { id: 'spinach', name: '菠菜', emoji: '🥬', cat: '蔬菜', kcal: 28, protein: 2.6, carbs: 4.5, fat: 0.3 },
  { id: 'tomato', name: '番茄', emoji: '🍅', cat: '蔬菜', kcal: 20, protein: 0.9, carbs: 4.0, fat: 0.2 },
  { id: 'cucumber', name: '黄瓜', emoji: '🥒', cat: '蔬菜', kcal: 16, protein: 0.8, carbs: 2.9, fat: 0.2 },
  { id: 'lettuce', name: '生菜', emoji: '🥬', cat: '蔬菜', kcal: 15, protein: 1.3, carbs: 2.1, fat: 0.3 },
  { id: 'carrot', name: '胡萝卜', emoji: '🥕', cat: '蔬菜', kcal: 39, protein: 1.0, carbs: 8.8, fat: 0.2 },
  { id: 'mushroom', name: '口蘑', emoji: '🍄', cat: '蔬菜', kcal: 24, protein: 2.7, carbs: 4.1, fat: 0.1 },
  { id: 'baby-cabbage', name: '娃娃菜', emoji: '🗂️', cat: '蔬菜', kcal: 17, protein: 1.4, carbs: 3.2, fat: 0.2 },
  // 水果（7）
  { id: 'apple', name: '苹果', emoji: '🍎', cat: '水果', kcal: 53, protein: 0.4, carbs: 13.7, fat: 0.2 },
  { id: 'banana', name: '香蕉', emoji: '🍌', cat: '水果', kcal: 93, protein: 1.4, carbs: 22.0, fat: 0.2 },
  { id: 'blueberry', name: '蓝莓', emoji: '🫐', cat: '水果', kcal: 57, protein: 0.7, carbs: 14.5, fat: 0.3 },
  { id: 'orange', name: '橙子', emoji: '🍊', cat: '水果', kcal: 48, protein: 0.8, carbs: 11.1, fat: 0.2 },
  { id: 'avocado', name: '牛油果', emoji: '🥑', cat: '水果', kcal: 161, protein: 2.0, carbs: 8.5, fat: 15.0 },
  { id: 'kiwi', name: '猕猴桃', emoji: '🥝', cat: '水果', kcal: 61, protein: 1.1, carbs: 14.5, fat: 0.5 },
  { id: 'strawberry', name: '草莓', emoji: '🍓', cat: '水果', kcal: 32, protein: 1.0, carbs: 7.1, fat: 0.2 },
  // 豆类坚果（6）
  { id: 'walnut', name: '核桃', emoji: '🌰', cat: '豆类坚果', kcal: 646, protein: 14.9, carbs: 19.1, fat: 58.8 },
  { id: 'almond', name: '杏仁', emoji: '🥜', cat: '豆类坚果', kcal: 578, protein: 21.0, carbs: 21.7, fat: 50.0 },
  { id: 'peanut', name: '花生', emoji: '🥜', cat: '豆类坚果', kcal: 574, protein: 24.8, carbs: 21.7, fat: 44.3 },
  { id: 'edamame', name: '毛豆', emoji: '🫛', cat: '豆类坚果', kcal: 131, protein: 13.1, carbs: 10.5, fat: 5.0 },
  { id: 'red-bean', name: '红豆（煮）', emoji: '🫘', cat: '豆类坚果', kcal: 127, protein: 8.0, carbs: 22.0, fat: 0.5 },
  { id: 'chickpea', name: '鹰嘴豆', emoji: '🫘', cat: '豆类坚果', kcal: 164, protein: 8.9, carbs: 27.4, fat: 2.6 },
  // 油脂调味（5）
  { id: 'olive-oil', name: '橄榄油', emoji: '🫒', cat: '油脂调味', kcal: 899, protein: 0.0, carbs: 0.0, fat: 99.9 },
  { id: 'peanut-oil', name: '花生油', emoji: '🧴', cat: '油脂调味', kcal: 899, protein: 0.0, carbs: 0.0, fat: 99.9 },
  { id: 'butter', name: '黄油', emoji: '🧈', cat: '油脂调味', kcal: 717, protein: 0.9, carbs: 0.1, fat: 81.1 },
  { id: 'sesame', name: '芝麻酱', emoji: '🫙', cat: '油脂调味', kcal: 618, protein: 19.2, carbs: 22.7, fat: 52.7 },
  { id: 'honey', name: '蜂蜜', emoji: '🍯', cat: '油脂调味', kcal: 321, protein: 0.4, carbs: 79.5, fat: 1.9 },
  // 饮品（6）
  { id: 'americano', name: '美式咖啡', emoji: '☕', cat: '饮品', kcal: 2, protein: 0.1, carbs: 0.4, fat: 0.0 },
  { id: 'soy-milk', name: '无糖豆浆', emoji: '🥛', cat: '饮品', kcal: 31, protein: 3.0, carbs: 1.2, fat: 1.6 },
  { id: 'oat-latte', name: '燕麦拿铁', emoji: '☕', cat: '饮品', kcal: 58, protein: 1.8, carbs: 8.2, fat: 2.2 },
  { id: 'sparkling', name: '气泡水', emoji: '🫧', cat: '饮品', kcal: 0, protein: 0.0, carbs: 0.0, fat: 0.0 },
  { id: 'orange-juice', name: '鲜榨橙汁', emoji: '🧃', cat: '饮品', kcal: 45, protein: 0.7, carbs: 10.4, fat: 0.2 },
  { id: 'green-tea', name: '无糖绿茶', emoji: '🍵', cat: '饮品', kcal: 1, protein: 0.1, carbs: 0.2, fat: 0.0 },
];
const FOOD_MAP = Object.fromEntries(FOODS.map((f) => [f.id, f]));

const MEALS = [
  { key: 'breakfast', name: '早餐', emoji: '🍳', time: '07:00 – 09:00', tint: '#fdf0d3' },
  { key: 'lunch', name: '午餐', emoji: '🍱', time: '11:30 – 13:30', tint: '#e7f3ed' },
  { key: 'dinner', name: '晚餐', emoji: '🍲', time: '17:30 – 19:30', tint: '#fae3d8' },
  { key: 'snack', name: '加餐', emoji: '🍎', time: '上午 / 下午茶', tint: '#e4eef6' },
];
const MEAL_MAP = Object.fromEntries(MEALS.map((m) => [m.key, m]));

const MACRO_UI = {
  p: { name: '蛋白质', short: '蛋白', color: '#d9553f', kcalPer: 4 },
  c: { name: '碳水化合物', short: '碳水', color: '#e98a3a', kcalPer: 4 },
  f: { name: '脂肪', short: '脂肪', color: '#f3c765', kcalPer: 9 },
};

const PRESETS = {
  cut: { kcal: 1500, p: 30, c: 40, f: 30 },
  balance: { kcal: 1800, p: 20, c: 50, f: 30 },
  bulk: { kcal: 2400, p: 25, c: 50, f: 25 },
};

/* 初始演示数据：12-16 至 12-22（今天） */
const DEMO = {
  '2026-12-16': {
    water: 6,
    meals: {
      breakfast: [['whole-bread', 80], ['milk', 250], ['egg', 55]],
      lunch: [['rice', 180], ['pork', 120], ['spinach', 150], ['olive-oil', 8]],
      dinner: [['noodles', 200], ['tomato', 150], ['shrimp', 100], ['olive-oil', 6]],
      snack: [['banana', 100], ['walnut', 15], ['peanut', 15]],
    },
  },
  '2026-12-17': {
    water: 8,
    meals: {
      breakfast: [['oats', 50], ['milk', 250], ['blueberry', 80]],
      lunch: [['brown-rice', 200], ['chicken', 150], ['broccoli', 150], ['olive-oil', 8]],
      dinner: [['sweet-potato', 200], ['salmon', 120], ['lettuce', 150], ['olive-oil', 6]],
      snack: [['yogurt', 150], ['almond', 20]],
    },
  },
  '2026-12-18': {
    water: 5,
    meals: {
      breakfast: [['millet', 250], ['egg', 55], ['whole-bread', 60]],
      lunch: [['rice', 200], ['beef', 130], ['tomato', 150], ['olive-oil', 8]],
      dinner: [['corn', 200], ['shrimp', 120], ['broccoli', 150], ['olive-oil', 6]],
      snack: [['apple', 200], ['peanut', 20]],
    },
  },
  '2026-12-19': {
    water: 4,
    meals: {
      breakfast: [['oats', 60], ['milk', 250], ['banana', 120]],
      lunch: [['rice', 220], ['pork', 150], ['cucumber', 150], ['peanut-oil', 10]],
      dinner: [['noodles', 250], ['beef', 150], ['spinach', 150], ['sesame', 20], ['olive-oil', 6]],
      snack: [['cheese', 30], ['orange', 200], ['oat-latte', 300]],
    },
  },
  '2026-12-20': {
    water: 7,
    meals: {
      breakfast: [['whole-bread', 80], ['milk', 250], ['avocado', 80]],
      lunch: [['brown-rice', 180], ['chicken', 160], ['broccoli', 200], ['olive-oil', 8]],
      dinner: [['sweet-potato', 250], ['yogurt', 150], ['blueberry', 100], ['almond', 15]],
      snack: [['apple', 150]],
    },
  },
  '2026-12-21': {
    water: 6,
    meals: {
      breakfast: [['millet', 300], ['egg', 55], ['whole-bread', 50]],
      lunch: [['rice', 200], ['pork', 130], ['mushroom', 150], ['olive-oil', 10]],
      dinner: [['noodles', 220], ['tomato', 200], ['shrimp', 120], ['olive-oil', 6]],
      snack: [['yogurt', 150], ['strawberry', 150], ['americano', 300]],
    },
  },
  '2026-12-22': {
    water: 4,
    meals: {
      breakfast: [['oats', 60], ['milk', 250], ['egg', 55]],
      lunch: [['brown-rice', 180], ['chicken', 150], ['broccoli', 150]],
      dinner: [],
      snack: [['apple', 150]],
    },
  },
};

/* ================= 状态与持久化 ================= */
function emptyMeals() {
  return { breakfast: [], lunch: [], dinner: [], snack: [] };
}

function defaultState() {
  const days = {};
  for (const key of DATES) {
    const src = DEMO[key];
    const meals = emptyMeals();
    for (const m of ['breakfast', 'lunch', 'dinner', 'snack']) {
      meals[m] = src.meals[m].map(([id, g]) => ({ id, g }));
    }
    days[key] = { meals, water: src.water };
  }
  return {
    view: 'today',
    date: TODAY,
    goals: { kcal: 1800, p: 20, c: 50, f: 30 },
    days,
  };
}

function normalizeState(raw) {
  const def = defaultState();
  if (!raw || typeof raw !== 'object') return def;
  const out = {
    view: Object.prototype.hasOwnProperty.call(VIEW_META, raw.view) ? raw.view : 'today',
    date: DATES.includes(raw.date) ? raw.date : TODAY,
    goals: { ...def.goals },
    days: {},
  };
  if (raw.goals && typeof raw.goals === 'object') {
    const k = Number(raw.goals.kcal);
    if (Number.isFinite(k) && k >= 800 && k <= 5000) out.goals.kcal = Math.round(k);
    const p = Number(raw.goals.p);
    const c = Number(raw.goals.c);
    const f = Number(raw.goals.f);
    if ([p, c, f].every((n) => Number.isFinite(n) && n >= 10 && n <= 60) && Math.round(p + c + f) === 100) {
      out.goals.p = Math.round(p);
      out.goals.c = Math.round(c);
      out.goals.f = Math.round(f);
    }
  }
  for (const key of DATES) {
    const src = raw.days && typeof raw.days === 'object' ? raw.days[key] : null;
    if (!src || typeof src !== 'object') {
      out.days[key] = def.days[key];
      continue;
    }
    const day = { meals: emptyMeals(), water: 0 };
    if (src.meals && typeof src.meals === 'object') {
      for (const m of ['breakfast', 'lunch', 'dinner', 'snack']) {
        const arr = Array.isArray(src.meals[m]) ? src.meals[m] : [];
        day.meals[m] = arr
          .filter((it) => it && typeof it === 'object' && FOOD_MAP[it.id] && Number.isFinite(Number(it.g)) && Number(it.g) > 0)
          .map((it) => ({ id: it.id, g: clamp(Math.round(Number(it.g)), 5, 2000) }));
      }
    }
    const w = Number(src.water);
    if (Number.isFinite(w)) day.water = clamp(Math.round(w), 0, 8);
    out.days[key] = day;
  }
  return out;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    /* 本地存储不可用时静默降级，仅本次会话内生效 */
  }
}

function ensureDay(key) {
  if (!state.days[key]) state.days[key] = { meals: emptyMeals(), water: 0 };
  if (!state.days[key].meals) state.days[key].meals = emptyMeals();
  return state.days[key];
}

/* ================= 计算 ================= */
function dateInfo(key) {
  const [y, m, d] = key.split('-').map(Number);
  const wd = WD[new Date(y, m - 1, d).getDay()];
  return {
    key, y, m, d, wd,
    short: `${m} 月 ${d} 日`,
    dot: `${m}/${d}`,
    long: `${m} 月 ${d} 日 · ${wd}`,
  };
}

function goalGrams(goals = state.goals) {
  return {
    kcal: goals.kcal,
    p: Math.round((goals.kcal * goals.p) / 100 / 4),
    c: Math.round((goals.kcal * goals.c) / 100 / 4),
    f: Math.round((goals.kcal * goals.f) / 100 / 9),
  };
}

function dayTotals(key) {
  const day = state.days[key] || { meals: emptyMeals(), water: 0 };
  const total = {
    kcal: 0, protein: 0, carbs: 0, fat: 0,
    vegFruit: 0, itemCount: 0, mealCount: 0,
    water: day.water || 0,
    meals: {},
  };
  for (const meal of MEALS) {
    const mt = { kcal: 0, protein: 0, carbs: 0, fat: 0, items: [] };
    const arr = (day.meals && day.meals[meal.key]) || [];
    for (const it of arr) {
      const f = FOOD_MAP[it.id];
      if (!f) continue;
      const r = it.g / 100;
      const m = { kcal: f.kcal * r, protein: f.protein * r, carbs: f.carbs * r, fat: f.fat * r };
      mt.kcal += m.kcal;
      mt.protein += m.protein;
      mt.carbs += m.carbs;
      mt.fat += m.fat;
      mt.items.push({ id: it.id, g: it.g, food: f, kcal: m.kcal, protein: m.protein, carbs: m.carbs, fat: m.fat });
      if (f.cat === '蔬菜' || f.cat === '水果') total.vegFruit += it.g;
      total.itemCount++;
    }
    if (mt.items.length) total.mealCount++;
    total.kcal += mt.kcal;
    total.protein += mt.protein;
    total.carbs += mt.carbs;
    total.fat += mt.fat;
    total.meals[meal.key] = mt;
  }
  return total;
}

function dayStatus(kcal, goal) {
  if (kcal <= 0) return { key: 'none', label: '未记录', cls: 'st-none', color: '#d9cfbd' };
  const r = kcal / goal;
  if (r < 0.85) return { key: 'low', label: '偏低', cls: 'st-low', color: '#e98a3a' };
  if (r <= 1.1) return { key: 'good', label: '达标', cls: 'st-good', color: '#3e8e6b' };
  return { key: 'over', label: '超标', cls: 'st-over', color: '#d9553f' };
}

function goalsEqual(a, b) {
  return a.kcal === b.kcal && a.p === b.p && a.c === b.c && a.f === b.f;
}

/* ================= Toast ================= */
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
}

/* ================= 数字滚动动画 ================= */
function animateNumber(el, to) {
  const from = typeof el._shown === 'number' ? el._shown : 0;
  const target = Math.round(to);
  if (el._raf) cancelAnimationFrame(el._raf);
  if (reduceMotion || from === target) {
    el.textContent = fmt(target);
    el._shown = target;
    return;
  }
  const start = performance.now();
  const dur = 650;
  const tick = (now) => {
    const t = Math.min(1, (now - start) / dur);
    const e = 1 - Math.pow(1 - t, 3);
    const val = from + (target - from) * e;
    el._shown = val;
    el.textContent = fmt(val);
    if (t < 1) {
      el._raf = requestAnimationFrame(tick);
    } else {
      el._shown = target;
      el.textContent = fmt(target);
      el._raf = null;
    }
  };
  el._raf = requestAnimationFrame(tick);
}

/* ================= 全局状态 ================= */
let state = loadState();
let draft = { ...state.goals };
let libQuery = '';
let libCat = '全部';
let modal = null; // 添加食物弹窗状态
let pinnedDonut = null;

/* ================= 顶栏 / 侧栏 ================= */
function renderShell() {
  const info = dateInfo(state.date);
  $('#sideDate').textContent = dateInfo(TODAY).long;
  const todayTotals = dayTotals(TODAY);
  $('#sideIntake').textContent = `今日已摄入 ${fmt(todayTotals.kcal)} kcal`;
  $('#datePill').textContent = info.long;
  const idx = DATES.indexOf(state.date);
  $('#prevDay').disabled = idx <= 0;
  $('#nextDay').disabled = idx >= DATES.length - 1;
}

function setView(view) {
  if (!Object.prototype.hasOwnProperty.call(VIEW_META, view)) view = 'today';
  state.view = view;
  saveState();

  $$('.nav-btn').forEach((btn) => {
    const on = btn.dataset.view === view;
    btn.classList.toggle('active', on);
    if (on) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  $('#crumbView').textContent = VIEW_META[view].title;
  $('#pageTitle').textContent = VIEW_META[view].title;

  Object.keys(VIEW_META).forEach((v) => {
    const el = $('#view-' + v);
    const on = v === view;
    el.hidden = !on;
    el.classList.toggle('active', on);
  });

  if (view === 'today') renderToday();
  if (view === 'trend') renderTrend();
  if (view === 'library') renderLibrary();
  if (view === 'goals') {
    draft = { ...state.goals };
    renderGoals();
  }

  const active = $('#view-' + view);
  active.style.animation = 'none';
  void active.offsetWidth;
  active.style.animation = '';
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function commit() {
  saveState();
  renderShell();
  renderToday();
  renderTrend();
}

/* ================= 视图一：今日膳食 ================= */
function renderToday() {
  const key = state.date;
  const info = dateInfo(key);
  const isToday = key === TODAY;
  const t = dayTotals(key);
  const g = goalGrams();

  // 头部
  $('#todayKicker').textContent = isToday ? 'DAILY PLATE · 今日膳食' : `DAILY PLATE · ${info.short}`;
  $('#todayTitle').textContent = isToday ? '今天也要好好吃饭。' : `${info.short}，${info.wd}的餐桌。`;
  const kinds = new Set();
  for (const meal of MEALS) {
    for (const it of t.meals[meal.key].items) kinds.add(it.id);
  }
  $('#todaySub').textContent = t.kcal <= 0
    ? '这一天还没有记录，从第一餐开始吧。'
    : `已记录 ${t.mealCount} 餐 · ${kinds.size} 种食物 · 合计 ${fmt(t.kcal)} kcal`;

  // KPI
  $('#kpiIntakeLabel').textContent = isToday ? '今日摄入' : '当日摄入';
  animateNumber($('#kpiIntake'), t.kcal);
  $('#kpiIntakeBar').style.width = `${clamp((t.kcal / g.kcal) * 100, 0, 100)}%`;
  const featured = $('.kpi-featured');
  featured.classList.toggle('over', t.kcal > g.kcal);
  if (t.kcal <= 0) {
    $('#kpiIntakeFoot').textContent = '还没有记录，快去添加第一餐';
  } else if (t.kcal <= g.kcal) {
    $('#kpiIntakeFoot').textContent = `还差 ${fmt(g.kcal - t.kcal)} kcal · 已完成 ${Math.round((t.kcal / g.kcal) * 100)}%`;
  } else {
    $('#kpiIntakeFoot').textContent = `已超出目标 ${fmt(t.kcal - g.kcal)} kcal`;
  }

  const macros = [
    { k: 'p', grams: t.protein, goal: g.p },
    { k: 'c', grams: t.carbs, goal: g.c },
    { k: 'f', grams: t.fat, goal: g.f },
  ];
  for (const m of macros) {
    const pct = m.goal > 0 ? Math.round((m.grams / m.goal) * 100) : 0;
    animateNumber($('#kpi' + m.k.toUpperCase()), m.grams);
    $('#kpi' + m.k.toUpperCase() + 'Bar').style.width = `${clamp(pct, 0, 100)}%`;
    $('#kpi' + m.k.toUpperCase() + 'Foot').textContent = `目标 ${m.goal} g · 已完成 ${pct}%`;
  }

  // 三餐
  $('#mealsSub').textContent = t.itemCount > 0 ? `共 ${t.itemCount} 条记录 · 合计 ${fmt(t.kcal)} kcal` : '按餐次记录每一口食物';
  renderMeals(t);

  // 营养构成
  renderDonut(t);

  // 营养建议
  const advice = buildAdvice(t, g, t.water);
  $('#adviceList').innerHTML = advice.map((a, i) => `
    <li class="advice-item tone-${a.tone}" style="animation-delay:${i * 45}ms">
      <span class="adv-ico" aria-hidden="true">${TONE_ICON[a.tone] || TONE_ICON.info}</span>
      <div class="adv-body">
        <div class="adv-title">${a.title}</div>
        <p class="adv-text">${a.text}</p>
      </div>
    </li>`).join('');

  // 饮水
  renderWater(t);
}

function renderMeals(t) {
  const html = MEALS.map((meal) => {
    const mt = t.meals[meal.key];
    const itemsHtml = mt.items.length
      ? mt.items.map((it, idx) => `
        <div class="meal-item">
          <div class="mi-main">
            <div class="mi-name">${it.food.name}<span class="mi-grams">${it.g} g</span></div>
            <div class="mi-macros">蛋白 <b>${fmt1(it.protein)} g</b> · 碳水 <b>${fmt1(it.carbs)} g</b> · 脂肪 <b>${fmt1(it.fat)} g</b></div>
          </div>
          <span class="mi-kcal">${fmt(it.kcal)}<small>kcal</small></span>
          <button type="button" class="mi-del" data-meal="${meal.key}" data-index="${idx}" aria-label="删除 ${it.food.name}">×</button>
        </div>`).join('')
      : `<div class="meal-empty">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.2 2.1 1.8 3.5 1.8s2.5-.6 3.5-1.8"/><path d="M9 9.5h.01M15 9.5h.01"/></svg>
          <span>${meal.name}还没有记录</span>
        </div>`;
    return `
      <div class="meal-card">
        <div class="meal-head">
          <span class="meal-icon" style="background:${meal.tint}" aria-hidden="true">${meal.emoji}</span>
          <div class="meal-title">
            <div class="meal-name">${meal.name}</div>
            <div class="meal-time">${meal.time}</div>
          </div>
          <span class="meal-kcal">${fmt(mt.kcal)}<small>kcal</small></span>
        </div>
        <div class="meal-items">${itemsHtml}</div>
        <button type="button" class="add-food-btn" data-add-meal="${meal.key}">＋ 添加食物</button>
      </div>`;
  }).join('');
  $('#mealList').innerHTML = html;
}

/* ---------- 环形图 ---------- */
function renderDonut(t) {
  const svg = $('#donutSvg');
  const legend = $('#donutLegend');
  const R = 72;
  const C = 2 * Math.PI * R;
  const energy = t.protein * 4 + t.carbs * 4 + t.fat * 9;
  const parts = [
    { key: 'p', name: '蛋白质', color: MACRO_UI.p.color, grams: t.protein, kcal: t.protein * 4 },
    { key: 'c', name: '碳水', color: MACRO_UI.c.color, grams: t.carbs, kcal: t.carbs * 4 },
    { key: 'f', name: '脂肪', color: MACRO_UI.f.color, grams: t.fat, kcal: t.fat * 9 },
  ];
  for (const p of parts) p.pct = energy > 0 ? Math.round((p.kcal / energy) * 100) : 0;
  // 修正四舍五入后百分比之和
  if (energy > 0) {
    const diff = 100 - parts.reduce((s, p) => s + p.pct, 0);
    if (diff !== 0) {
      const biggest = parts.reduce((a, b) => (b.kcal > a.kcal ? b : a), parts[0]);
      biggest.pct += diff;
    }
  }

  const setCenter = (label, value, unit) => {
    $('#dcLabel').textContent = label;
    $('#dcValue').textContent = value;
    $('#dcUnit').textContent = unit;
  };
  const resetCenter = () => setCenter('总摄入', fmt(t.kcal), 'kcal');

  if (energy <= 0) {
    svg.innerHTML = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="#ece4d4" stroke-width="26"/>
      <circle cx="100" cy="100" r="${R}" fill="none" stroke="#d9cfbd" stroke-width="2" stroke-dasharray="2 7" opacity=".7"/>`;
    legend.innerHTML = parts.map((p) => `
      <div class="lg-item" style="pointer-events:none">
        <i class="lg-dot" style="background:${p.color}"></i>
        <span class="lg-name">${p.name}</span>
        <span class="lg-val"><b>0 g</b> · 0%</span>
      </div>`).join('');
    setCenter('还没有记录', '0', 'kcal');
    return;
  }

  const gap = 4;
  let acc = 0;
  let segsHtml = '';
  for (const p of parts) {
    const frac = p.kcal / energy;
    const len = Math.max(frac * C - gap, 0.6);
    const offset = -(acc * C + gap / 2);
    segsHtml += `<circle class="donut-seg" data-key="${p.key}" cx="100" cy="100" r="${R}" fill="none" stroke="${p.color}" stroke-width="26" stroke-dasharray="${len.toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" transform="rotate(-90 100 100)" tabindex="0" role="button" aria-label="${p.name} ${Math.round(p.grams)} 克，供能占比 ${p.pct}%"/>`;
    acc += frac;
  }
  svg.innerHTML = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="#f1eadc" stroke-width="26"/>${segsHtml}`;
  legend.innerHTML = parts.map((p) => `
    <button type="button" class="lg-item" data-key="${p.key}" aria-pressed="false">
      <i class="lg-dot" style="background:${p.color}"></i>
      <span class="lg-name">${p.name}</span>
      <span class="lg-val"><b>${fmt(p.grams)} g</b> · ${p.pct}%</span>
    </button>`).join('');

  const segEls = $$('.donut-seg', svg);
  const lgEls = $$('.lg-item', legend);
  let hoverKey = null;

  const apply = (activeKey) => {
    segEls.forEach((s) => {
      const on = s.dataset.key === activeKey;
      s.classList.toggle('active', on);
      s.classList.toggle('dim', !!activeKey && !on);
    });
    lgEls.forEach((it) => {
      const on = it.dataset.key === activeKey;
      it.classList.toggle('active', on);
      it.classList.toggle('dim', !!activeKey && !on);
      it.setAttribute('aria-pressed', String(pinnedDonut === it.dataset.key));
    });
    resetCenter();
    if (activeKey) {
      const p = parts.find((x) => x.key === activeKey);
      if (p) setCenter(p.name, `${fmt(p.grams)} g`, `${p.pct}% 供能`);
    }
  };
  const refresh = () => apply(hoverKey || pinnedDonut);

  const bindHover = (el) => {
    const key = el.dataset.key;
    el.addEventListener('mouseenter', () => { hoverKey = key; refresh(); });
    el.addEventListener('mouseleave', () => { hoverKey = null; refresh(); });
    el.addEventListener('focus', () => { hoverKey = key; refresh(); });
    el.addEventListener('blur', () => { hoverKey = null; refresh(); });
    el.addEventListener('click', () => {
      pinnedDonut = pinnedDonut === key ? null : key;
      refresh();
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pinnedDonut = pinnedDonut === key ? null : key;
        refresh();
      }
    });
  };
  segEls.forEach(bindHover);
  lgEls.forEach(bindHover);
  refresh();
}

/* ---------- 营养建议 ---------- */
const TONE_ICON = {
  good: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  info: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  warn: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4 3.5 19h17L12 4Z"/><path d="M12 10v4.5M12 17h.01"/></svg>',
  alert: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V13M12 16.5h.01"/></svg>',
};

function buildAdvice(t, g, waterCups) {
  const items = [];
  if (t.kcal <= 0) {
    items.push({
      tone: 'info', rank: 0, title: '还没有用餐记录',
      text: '从一份有主食、有蛋白、有蔬菜的早餐开始记录，这里会给出针对当天的建议。',
    });
    items.push({
      tone: 'info', rank: 2, title: '试试均衡餐盘',
      text: '一半蔬菜、四分之一主食、四分之一优质蛋白，是最好记的一餐搭配公式。',
    });
    if (waterCups >= 6) items.push({ tone: 'good', rank: 1, title: '饮水充足', text: `已喝 ${waterCups} 杯（${waterCups * 250} ml），继续保持。` });
    else items.push({ tone: waterCups >= 3 ? 'info' : 'warn', rank: 1, title: `喝水 ${waterCups} / 8 杯`, text: `还没怎么喝水，记得每小时补一杯，每天喝满 8 杯（2,000 ml）。` });
    items.sort((a, b) => a.rank - b.rank);
    return items;
  }

  const goal = g.kcal;
  const ratio = goal > 0 ? t.kcal / goal : 0;
  if (ratio > 1.1) {
    items.push({
      tone: 'alert', rank: 0, title: `热量已超出目标 ${fmt(t.kcal - goal)} kcal`,
      text: `已摄入 ${fmt(t.kcal)} kcal，占目标的 ${Math.round(ratio * 100)}%。下一餐可以清淡些，多选蔬菜和优质蛋白。`,
    });
  } else if (ratio >= 0.85) {
    items.push({
      tone: 'good', rank: 3, title: '热量落在目标区间内',
      text: `已摄入 ${fmt(t.kcal)} kcal，占目标 ${Math.round(ratio * 100)}%，保持这个节奏就很好。`,
    });
  } else if (ratio >= 0.5) {
    items.push({
      tone: 'info', rank: 2, title: `距离热量目标还差 ${fmt(goal - t.kcal)} kcal`,
      text: `已摄入 ${fmt(t.kcal)} kcal，占目标 ${Math.round(ratio * 100)}%。正餐没吃全的话，可以补一份主食加一份蛋白质。`,
    });
  } else {
    items.push({
      tone: 'warn', rank: 1, title: `热量摄入偏低，还差 ${fmt(goal - t.kcal)} kcal`,
      text: `目前只摄入了目标的 ${Math.round(ratio * 100)}%，长期吃太少容易掉肌肉，记得按时吃饭。`,
    });
  }

  const pRatio = g.p > 0 ? t.protein / g.p : 0;
  if (pRatio >= 0.9) {
    items.push({
      tone: 'good', rank: 4, title: '蛋白质摄入达标',
      text: `已摄入 ${fmt(t.protein)} g，达到目标 ${g.p} g 的 ${Math.round(pRatio * 100)}%，肌肉修复有保障。`,
    });
  } else if (pRatio >= 0.6) {
    items.push({
      tone: 'info', rank: 2, title: `蛋白质还差 ${fmt(Math.max(0, g.p - t.protein))} g`,
      text: `已摄入 ${fmt(t.protein)} g / 目标 ${g.p} g，下一餐加个鸡蛋、一杯牛奶或一份豆腐就差不多了。`,
    });
  } else {
    items.push({
      tone: 'warn', rank: 1, title: '蛋白质明显不足',
      text: `目前 ${fmt(t.protein)} g，仅完成目标的 ${Math.round(pRatio * 100)}%。建议补充鸡胸肉、鱼虾、鸡蛋或豆制品。`,
    });
  }

  const energy = t.protein * 4 + t.carbs * 4 + t.fat * 9;
  if (energy > 0) {
    const fatPct = Math.round((t.fat * 9 / energy) * 100);
    if (fatPct > 35) {
      items.push({
        tone: 'warn', rank: 1, title: `脂肪供能比偏高（${fatPct}%）`,
        text: '建议控制在 20%–35%。少用煎炸和重油调味，换成蒸、煮、快炒会轻松很多。',
      });
    } else if (fatPct < 20) {
      items.push({
        tone: 'info', rank: 2, title: `脂肪供能比偏低（${fatPct}%）`,
        text: '适量优质脂肪有助于吸收脂溶性维生素，可以每天加一小把坚果或几滴橄榄油。',
      });
    } else {
      items.push({
        tone: 'good', rank: 4, title: `脂肪供能比适中（${fatPct}%）`,
        text: '三大营养素供能比例比较均衡，继续保持。',
      });
    }
  }

  if (t.vegFruit >= 400) {
    items.push({
      tone: 'good', rank: 4, title: '蔬果摄入充足',
      text: `今天吃了 ${fmt(t.vegFruit)} g 蔬菜与水果，膳食纤维和维生素都有着落。`,
    });
  } else if (t.vegFruit >= 200) {
    items.push({
      tone: 'info', rank: 2, title: `蔬果吃了 ${fmt(t.vegFruit)} g，再添一点`,
      text: '建议每天蔬菜 300–500 g、水果 200–350 g，晚餐加一份绿叶菜或一个水果就差不多啦。',
    });
  } else {
    items.push({
      tone: 'warn', rank: 1, title: '蔬果摄入不足',
      text: `目前只有 ${fmt(t.vegFruit)} g。建议每天吃到 400 g 以上，深色蔬菜占一半。`,
    });
  }

  if (waterCups >= 7) {
    items.push({ tone: 'good', rank: 4, title: '饮水充足', text: `已喝 ${waterCups} 杯（${waterCups * 250} ml），继续保持。` });
  } else if (waterCups >= 4) {
    items.push({ tone: 'info', rank: 2, title: `喝水 ${waterCups} / 8 杯`, text: `再喝 ${8 - waterCups} 杯就达标了，久坐时记得随手抿一口。` });
  } else {
    items.push({ tone: 'warn', rank: 1, title: '饮水偏少', text: `今天只喝了 ${waterCups} 杯（${waterCups * 250} ml），建议每小时补一杯水。` });
  }

  items.sort((a, b) => a.rank - b.rank);
  return items.slice(0, 4);
}

/* ---------- 饮水记录 ---------- */
function renderWater(t) {
  const cups = t.water;
  $('#waterCount').textContent = `${cups} / 8 杯`;
  $('#waterMl').textContent = `${cups * 250} ml`;
  $('#waterBar').style.width = `${(cups / 8) * 100}%`;
  let html = '';
  for (let i = 0; i < 8; i++) {
    const filled = i < cups;
    html += `<button type="button" class="cup-btn ${filled ? 'filled' : ''}" data-cup="${i}" aria-label="第 ${i + 1} 杯水，250 毫升" aria-pressed="${filled}">
      <svg viewBox="0 0 26 32" aria-hidden="true">
        <path class="cup-glass" d="M4 4h18l-2.4 24a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8L4 4Z"/>
        <path class="cup-water" d="M5.7 15h14.6L19 27.9a1 1 0 0 1-1 .9H8a1 1 0 0 1-1-.9L5.7 15Z"/>
      </svg>
      <span class="cup-num">${i + 1}</span>
    </button>`;
  }
  $('#waterCups').innerHTML = html;
}

/* ================= 视图二：营养趋势 ================= */
function renderTrend() {
  const g = goalGrams();
  const days = DATES.map((k) => ({ ...dateInfo(k), ...dayTotals(k) }));
  $('#trendSub').textContent = `12 月 16 日 – 12 月 22 日 · 每日目标 ${fmt(g.kcal)} kcal`;

  const sumKcal = days.reduce((s, d) => s + d.kcal, 0);
  const avgKcal = Math.round(sumKcal / days.length);
  const achieved = days.filter((d) => d.kcal > 0 && d.kcal >= g.kcal * 0.85 && d.kcal <= g.kcal * 1.1).length;
  const avgP = Math.round(days.reduce((s, d) => s + d.protein, 0) / days.length);
  const sumC = days.reduce((s, d) => s + d.carbs, 0);
  const sumF = days.reduce((s, d) => s + d.fat, 0);
  const ratio = sumF > 0.5 ? (sumC / sumF).toFixed(1) : null;

  $('#weekStats').innerHTML = `
    <div class="stat-card">
      <span class="stat-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2.5 3.2 5 5.6 5 9a5 5 0 0 1-10 0c0-1.6.7-2.8 1.6-4 .4 1 1 1.6 1.7 1.9C10 7.9 10.6 5.4 12 3Z"/></svg></span>
      <span class="stat-label">日均热量</span>
      <div class="stat-value">${fmt(avgKcal)}<small>kcal</small></div>
      <p class="stat-foot">7 天合计 ${fmt(sumKcal)} kcal · 目标 ${fmt(g.kcal)} kcal / 天</p>
    </div>
    <div class="stat-card">
      <span class="stat-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.2 9.8"/></svg></span>
      <span class="stat-label">达标天数</span>
      <div class="stat-value">${achieved}<small>/ ${days.length} 天</small></div>
      <p class="stat-foot">达标区间：目标的 85% – 110%</p>
    </div>
    <div class="stat-card">
      <span class="stat-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M7 12c0-3.3 2.2-6 5-6s5 2.7 5 6-2.2 6-5 6-5-2.7-5-6Z"/><path d="M12 6c0-1.7 1-3 2.5-3.5"/></svg></span>
      <span class="stat-label">平均蛋白质</span>
      <div class="stat-value">${fmt(avgP)}<small>g / 天</small></div>
      <p class="stat-foot">每日目标 ${g.p} g · 平均完成 ${g.p > 0 ? Math.round((avgP / g.p) * 100) : 0}%</p>
    </div>
    <div class="stat-card">
      <span class="stat-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v16M6 8h12M6 16h12"/><circle cx="12" cy="4" r="1.6"/><circle cx="12" cy="20" r="1.6"/></svg></span>
      <span class="stat-label">碳水 / 脂肪</span>
      <div class="stat-value">${ratio ? `${ratio}<small>: 1</small>` : '—'}</div>
      <p class="stat-foot">日均碳水 ${Math.round(sumC / days.length)} g · 脂肪 ${Math.round(sumF / days.length)} g</p>
    </div>`;

  renderTrendChart(days, g.kcal);
  renderMacroChart(days, g);
  renderDailyList(days, g.kcal);
}

function niceStep(raw) {
  const candidates = [100, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500];
  for (const c of candidates) if (c >= raw) return c;
  return Math.ceil(raw / 500) * 500;
}

function showChartTip(tip, wrap, targetEl, html) {
  tip.innerHTML = html;
  tip.classList.add('show');
  const tr = targetEl.getBoundingClientRect();
  const wr = wrap.getBoundingClientRect();
  const tipW = tip.offsetWidth || 140;
  const tipH = tip.offsetHeight || 64;
  const x = tr.left - wr.left + tr.width / 2;
  const clampedX = clamp(x, tipW / 2 + 2, Math.max(tipW / 2 + 2, wr.width - tipW / 2 - 2));
  tip.style.left = `${clampedX}px`;
  const barTop = tr.top - wr.top;
  const barBottom = tr.bottom - wr.top;
  let top = barTop - tipH - 10;
  if (top < 2) {
    const below = barBottom + 10;
    if (below + tipH <= wr.height - 2) top = below;
    else top = 2;
  } else if (top + tipH > wr.height - 2) {
    top = Math.max(2, wr.height - tipH - 2);
  }
  tip.style.top = `${top}px`;
}

function bindChartHover(svg, wrap, tip, days, tipBuilder) {
  $$('.chart-hit', svg).forEach((g) => {
    const d = days[Number(g.dataset.i)];
    const html = tipBuilder(d);
    const bar = g.querySelector('.trend-bar, .macro-bar');
    const targetEl = bar || g.querySelector('.hit-band') || g;
    const show = () => showChartTip(tip, wrap, targetEl, html);
    const hide = () => tip.classList.remove('show');
    g.addEventListener('mouseenter', show);
    g.addEventListener('mouseleave', hide);
    g.addEventListener('focus', show);
    g.addEventListener('blur', hide);
  });
}

function renderTrendChart(days, goal) {
  const svg = $('#trendSvg');
  const W = 640;
  const L = 52;
  const R = 628;
  const T = 22;
  const B = 196;
  const maxVal = Math.max(goal * 1.2, ...days.map((d) => d.kcal), 100);
  const step = niceStep(maxVal / 4);
  const yMax = step * 4;
  const y = (v) => B - (v / yMax) * (B - T);
  const band = (R - L) / days.length;

  let grid = '';
  for (let i = 0; i <= 4; i++) {
    const v = step * i;
    const yv = y(v);
    grid += `<line x1="${L}" x2="${R}" y1="${yv}" y2="${yv}" stroke="#efe7d8" stroke-width="1"/>
      <text x="${L - 8}" y="${yv + 3.5}" text-anchor="end" font-size="10.5" fill="#9aa59b">${v === 0 ? '0' : fmt(v)}</text>`;
  }

  // 目标虚线
  const yGoal = y(goal);
  const goalLine = `<line x1="${L}" x2="${R}" y1="${yGoal}" y2="${yGoal}" stroke="#184235" stroke-width="1.5" stroke-dasharray="5 5" opacity=".62"/>
    <text x="${R}" y="${yGoal - 7}" text-anchor="end" font-size="10.5" font-weight="700" fill="#184235" stroke="#fffdf8" stroke-width="3.5" paint-order="stroke">目标 ${fmt(goal)}</text>`;

  let bars = '';
  let labels = '';
  let hits = '';
  const barW = 32;
  days.forEach((d, i) => {
    const cx = L + band * (i + 0.5);
    const st = dayStatus(d.kcal, goal);
    const h = Math.max(0, B - y(d.kcal));
    const bar = d.kcal > 0
      ? `<rect class="trend-bar" x="${(cx - barW / 2).toFixed(1)}" y="${y(d.kcal).toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" rx="7" fill="${st.color}" style="--i:${i}"/>`
      : `<rect class="trend-bar" x="${(cx - barW / 2).toFixed(1)}" y="${B - 3}" width="${barW}" height="3" rx="1.5" fill="#ded5c4" style="--i:${i}"/>`;
    bars += bar;
    const isSel = d.key === state.date;
    const isToday = d.key === TODAY;
    labels += `<text x="${cx.toFixed(1)}" y="216" text-anchor="middle" font-size="11.5" font-weight="${isSel ? 800 : 600}" fill="${isSel ? '#184235' : '#4c5a52'}">${d.dot}</text>
      <text x="${cx.toFixed(1)}" y="232" text-anchor="middle" font-size="10.5" font-weight="${isToday ? 700 : 500}" fill="${isToday ? '#b07d24' : '#9aa59b'}">${isToday ? '今天' : d.wd}</text>`;
    const diff = Math.round(d.kcal - goal);
    const aria = d.kcal > 0
      ? `${d.short} ${d.wd}，摄入 ${fmt(d.kcal)} 千卡，${st.label}，${diff > 0 ? '高出' : '低于'}目标 ${fmt(Math.abs(diff))} 千卡`
      : `${d.short} ${d.wd}，未记录`;
    hits += `<g class="chart-hit" tabindex="0" role="img" aria-label="${aria}" data-i="${i}">
      <rect class="hit-band" x="${(L + band * i).toFixed(1)}" y="${T}" width="${band.toFixed(1)}" height="${B - T}" fill="transparent"/>
      ${bar}
    </g>`;
  });

  svg.innerHTML = `${grid}${goalLine}${hits}${labels}`;

  const tip = $('#trendTip');
  const wrap = $('#trendWrap');
  bindChartHover(svg, wrap, tip, days, (d) => {
    const st = dayStatus(d.kcal, goal);
    const diff = Math.round(d.kcal - goal);
    let diffHtml;
    if (d.kcal <= 0) diffHtml = `<div class="tip-row tip-muted">这一天还没有记录</div>`;
    else if (diff > 0) diffHtml = `<div class="tip-row ${st.key === 'over' ? 'tip-alert' : 'tip-muted'}">${st.label} · 超出目标 ${fmt(diff)} kcal</div>`;
    else if (diff === 0) diffHtml = `<div class="tip-row tip-good">${st.label} · 刚好达成目标</div>`;
    else diffHtml = `<div class="tip-row ${st.key === 'good' ? 'tip-good' : 'tip-warn'}">${st.label} · 低于目标 ${fmt(-diff)} kcal</div>`;
    return `<strong>${d.short} · ${d.wd}</strong>
      <div class="tip-row">${fmt(d.kcal)} kcal <span class="tip-muted">/ 目标 ${fmt(goal)}</span></div>${diffHtml}`;
  });
}

function renderMacroChart(days, g) {
  const svg = $('#macroSvg');
  const L = 52;
  const R = 628;
  const T = 22;
  const B = 190;
  const MAXP = 120;
  const y = (pct) => B - (clamp(pct, 0, MAXP) / MAXP) * (B - T);
  const band = (R - L) / days.length;

  let grid = '';
  for (const v of [0, 40, 80, 120]) {
    const yv = y(v);
    grid += `<line x1="${L}" x2="${R}" y1="${yv}" y2="${yv}" stroke="#efe7d8" stroke-width="1"/>
      <text x="${L - 8}" y="${yv + 3.5}" text-anchor="end" font-size="10.5" fill="#9aa59b">${v}%</text>`;
  }
  const y100 = y(100);
  const targetLine = `<line x1="${L}" x2="${R}" y1="${y100}" y2="${y100}" stroke="#184235" stroke-width="1.5" stroke-dasharray="5 5" opacity=".55"/>
    <text x="${R}" y="${y100 - 7}" text-anchor="end" font-size="10.5" font-weight="700" fill="#184235" stroke="#fffdf8" stroke-width="3.5" paint-order="stroke">目标 100%</text>`;

  const keys = ['p', 'c', 'f'];
  const goals = { p: g.p, c: g.c, f: g.f };
  const barW = 14;
  const gap = 3;
  let bars = '';
  let labels = '';
  let hits = '';

  days.forEach((d, i) => {
    const cx = L + band * (i + 0.5);
    const startX = cx - (barW * 3 + gap * 2) / 2;
    let groupHtml = '';
    keys.forEach((k, j) => {
      const grams = k === 'p' ? d.protein : k === 'c' ? d.carbs : d.fat;
      const pct = goals[k] > 0 ? (grams / goals[k]) * 100 : 0;
      const yTop = y(pct);
      const h = Math.max(0, B - yTop);
      if (h > 0.5) {
        groupHtml += `<rect class="macro-bar" x="${(startX + j * (barW + gap)).toFixed(1)}" y="${yTop.toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" rx="4" fill="${MACRO_UI[k].color}" style="--i:${i};--j:${j}"/>`;
      }
    });
    const pctP = goals.p > 0 ? Math.round((d.protein / goals.p) * 100) : 0;
    const pctC = goals.c > 0 ? Math.round((d.carbs / goals.c) * 100) : 0;
    const pctF = goals.f > 0 ? Math.round((d.fat / goals.f) * 100) : 0;
    const aria = `${d.short} ${d.wd}，蛋白质达标 ${pctP}%，碳水达标 ${pctC}%，脂肪达标 ${pctF}%`;
    hits += `<g class="chart-hit" tabindex="0" role="img" aria-label="${aria}" data-i="${i}">
      <rect class="hit-band" x="${(L + band * i).toFixed(1)}" y="${T}" width="${band.toFixed(1)}" height="${B - T}" fill="transparent"/>
      ${groupHtml}
    </g>`;
    const isSel = d.key === state.date;
    const isToday = d.key === TODAY;
    labels += `<text x="${cx.toFixed(1)}" y="210" text-anchor="middle" font-size="11.5" font-weight="${isSel ? 800 : 600}" fill="${isSel ? '#184235' : '#4c5a52'}">${d.dot}</text>
      <text x="${cx.toFixed(1)}" y="226" text-anchor="middle" font-size="10.5" font-weight="${isToday ? 700 : 500}" fill="${isToday ? '#b07d24' : '#9aa59b'}">${isToday ? '今天' : d.wd}</text>`;
  });

  svg.innerHTML = `${grid}${targetLine}${hits}${labels}`;
  const tip = $('#macroTip');
  const wrap = $('#macroWrap');
  bindChartHover(svg, wrap, tip, days, (d) => {
    const rows = keys.map((k) => {
      const grams = k === 'p' ? d.protein : k === 'c' ? d.carbs : d.fat;
      const pct = goals[k] > 0 ? Math.round((grams / goals[k]) * 100) : 0;
      const tone = pct >= 90 ? 'tip-good' : pct >= 60 ? 'tip-warn' : 'tip-alert';
      return `<div class="tip-row"><i style="background:${MACRO_UI[k].color}"></i><span class="${tone}">${MACRO_UI[k].short} ${pct}%</span> <span class="tip-muted">${fmt(grams)} / ${goals[k]} g</span></div>`;
    }).join('');
    return `<strong>${d.short} · ${d.wd}</strong>${rows}`;
  });
}

function renderDailyList(days, goal) {
  $('#dailyList').innerHTML = days.map((d) => {
    const st = dayStatus(d.kcal, goal);
    const isToday = d.key === TODAY;
    return `<button type="button" class="daily-row ${d.key === state.date ? 'selected' : ''}" data-date="${d.key}">
      <span class="dr-date">${d.short}<small>${d.wd}</small>${isToday ? '<span class="dr-today">今天</span>' : ''}</span>
      <span class="dr-kcal">${fmt(d.kcal)}<small>kcal</small></span>
      <span class="dr-macros">蛋白 ${fmt1(d.protein)} g · 碳水 ${fmt1(d.carbs)} g · 脂肪 ${fmt1(d.fat)} g</span>
      <span class="dr-status ${st.cls}">${st.label}</span>
      <span class="dr-chevron" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9.5 6 6 6-6 6"/></svg></span>
    </button>`;
  }).join('');
}

/* ================= 视图三：食物图鉴 ================= */
function renderLibrary() {
  const counts = { '全部': FOODS.length };
  for (const c of CATS) counts[c] = FOODS.filter((f) => f.cat === c).length;
  $('#libChips').innerHTML = ['全部', ...CATS].map((c) => `
    <button type="button" class="chip ${libCat === c ? 'active' : ''}" data-cat="${c}" aria-pressed="${libCat === c}">${c}<span class="chip-n">${counts[c]}</span></button>`).join('');

  const q = libQuery.trim().toLowerCase();
  const list = FOODS.filter((f) => (libCat === '全部' || f.cat === libCat)
    && (!q || f.name.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q)));
  const filtering = libCat !== '全部' || q.length > 0;
  $('#libCount').textContent = filtering ? `筛选到 ${list.length} 种食物（共 ${FOODS.length} 种）` : `共 ${FOODS.length} 种食物 · 每 100 g 营养参考`;
  $('#libClear').hidden = libQuery.length === 0;
  $('#libSub').textContent = `${FOODS.length} 种常见食物 · 每 100 g 营养参考 · 点击即可加入今日膳食`;

  const grid = $('#libGrid');
  const empty = $('#libEmpty');
  if (!list.length) {
    grid.innerHTML = '';
    grid.hidden = true;
    empty.hidden = false;
    return;
  }
  grid.hidden = false;
  empty.hidden = true;
  grid.innerHTML = list.map((f) => {
    const pW = clamp((f.protein / 30) * 100, 0, 100);
    const cW = clamp((f.carbs / 60) * 100, 0, 100);
    const fW = clamp((f.fat / 30) * 100, 0, 100);
    return `<article class="food-card">
      <div class="fc-head">
        <span class="fc-emoji" style="background:${CAT_TINT[f.cat]}" aria-hidden="true">${f.emoji}</span>
        <div class="fc-name-wrap">
          <div class="fc-name">${f.name}</div>
          <div class="fc-cat">${f.cat}</div>
        </div>
        <div class="fc-kcal"><strong>${f.kcal}</strong><span>kcal / 100g</span></div>
      </div>
      <div class="fc-macros">
        <div class="fcm"><span class="fcm-label">蛋白</span><div class="fcm-track"><i class="fcm-fill" style="width:${pW.toFixed(1)}%;background:#d9553f"></i></div><span class="fcm-val">${f.protein.toFixed(1)} g</span></div>
        <div class="fcm"><span class="fcm-label">碳水</span><div class="fcm-track"><i class="fcm-fill" style="width:${cW.toFixed(1)}%;background:#e98a3a"></i></div><span class="fcm-val">${f.carbs.toFixed(1)} g</span></div>
        <div class="fcm"><span class="fcm-label">脂肪</span><div class="fcm-track"><i class="fcm-fill" style="width:${fW.toFixed(1)}%;background:#f3c765"></i></div><span class="fcm-val">${f.fat.toFixed(1)} g</span></div>
      </div>
      <button type="button" class="fc-add" data-food="${f.id}">＋ 加入今日</button>
    </article>`;
  }).join('');
}

/* ================= 视图四：目标设置 ================= */
function redistribute(macro, value) {
  const v = clamp(Math.round(value), 10, 60);
  const others = ['p', 'c', 'f'].filter((k) => k !== macro);
  const [a, b] = others;
  const rem = 100 - v;
  let oa = draft[a];
  let ob = draft[b];
  if (oa + ob <= 0) { oa = 1; ob = 1; }
  let na = Math.round((rem * oa) / (oa + ob));
  const minA = Math.max(10, rem - 60);
  const maxA = Math.min(60, rem - 10);
  na = clamp(na, minA, maxA);
  const nb = rem - na;
  draft[macro] = v;
  draft[a] = na;
  draft[b] = nb;
}

function renderGoals() {
  const input = $('#goalKcalInput');
  input.value = draft.kcal;
  $('#goalKcalError').hidden = true;

  $('#sliderList').innerHTML = ['p', 'c', 'f'].map((k) => {
    const M = MACRO_UI[k];
    return `<div class="slider-row">
      <div class="sr-head">
        <span class="sr-name"><i class="dot dot-${k}"></i>${M.name}</span>
        <span class="sr-val"><b id="srVal-${k}">${draft[k]}%</b><span id="srGrams-${k}"></span></span>
      </div>
      <input class="sr-range ${k}" type="range" min="10" max="60" step="1" value="${draft[k]}" data-macro="${k}" aria-label="${M.name}供能占比" style="--pct:${((draft[k] - 10) / 50) * 100}%">
    </div>`;
  }).join('');

  $$('.sr-range', $('#sliderList')).forEach((inp) => {
    inp.addEventListener('input', () => {
      redistribute(inp.dataset.macro, Number(inp.value));
      syncGoalSliders();
      updateGoalPreview();
    });
  });

  updateGoalPreview();
}

function syncGoalSliders() {
  const g = goalGrams(draft);
  for (const k of ['p', 'c', 'f']) {
    const inp = $(`.sr-range[data-macro="${k}"]`);
    if (inp) {
      inp.value = draft[k];
      inp.style.setProperty('--pct', `${((draft[k] - 10) / 50) * 100}%`);
    }
    const valEl = $('#srVal-' + k);
    const gramsEl = $('#srGrams-' + k);
    if (valEl) valEl.textContent = `${draft[k]}%`;
    if (gramsEl) gramsEl.textContent = `${g[k]} g · ${fmt(Math.round((draft.kcal * draft[k]) / 100))} kcal`;
  }
}

function updateGoalPreview() {
  const g = goalGrams(draft);
  const kcal = draft.kcal;
  syncGoalSliders();

  $('#sumKcal').textContent = fmt(kcal);
  $('#sumPPct').textContent = `${draft.p}%`;
  $('#sumCPct').textContent = `${draft.c}%`;
  $('#sumFPct').textContent = `${draft.f}%`;
  $('#sumPG').textContent = `${g.p} g`;
  $('#sumCG').textContent = `${g.c} g`;
  $('#sumFG').textContent = `${g.f} g`;
  $('#sumPKcal').textContent = `${fmt(Math.round((kcal * draft.p) / 100))} kcal`;
  $('#sumCKcal').textContent = `${fmt(Math.round((kcal * draft.c) / 100))} kcal`;
  $('#sumFKcal').textContent = `${fmt(Math.round((kcal * draft.f) / 100))} kcal`;
  $('#splitBar').innerHTML = `<i style="width:${draft.p}%;background:#d9553f"></i><i style="width:${draft.c}%;background:#e98a3a"></i><i style="width:${draft.f}%;background:#f3c765"></i>`;

  $$('.preset-btn').forEach((btn) => {
    const p = PRESETS[btn.dataset.preset];
    const on = p.kcal === kcal && p.p === draft.p && p.c === draft.c && p.f === draft.f;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', String(on));
  });

  const dirty = !goalsEqual(draft, state.goals);
  $('#goalDirtyChip').hidden = !dirty;
  $('#saveGoals').disabled = !dirty;
  const sg = goalGrams(state.goals);
  $('#goalsHint').textContent = dirty
    ? '有未保存的修改，点击「保存目标」后应用到仪表盘、趋势图与营养建议。'
    : `当前目标：${fmt(state.goals.kcal)} kcal · 蛋白 ${sg.p} g · 碳水 ${sg.c} g · 脂肪 ${sg.f} g`;
}

function saveGoals() {
  const val = Number($('#goalKcalInput').value);
  if (!Number.isFinite(val) || val < 800 || val > 5000) {
    $('#goalKcalError').hidden = false;
    return;
  }
  draft.kcal = clamp(Math.round(val), 800, 5000);
  const dirty = !goalsEqual(draft, state.goals);
  if (!dirty) {
    toast('目标没有变化');
    return;
  }
  state.goals = { ...draft };
  saveState();
  const g = goalGrams(state.goals);
  renderShell();
  renderToday();
  renderTrend();
  renderGoals();
  toast(`目标已保存：${fmt(state.goals.kcal)} kcal · 蛋白 ${g.p} g · 碳水 ${g.c} g · 脂肪 ${g.f} g`);
}

/* ================= 添加食物弹窗 ================= */
function defaultMealByHour() {
  const h = new Date().getHours();
  if (h < 10) return 'breakfast';
  if (h < 15) return 'lunch';
  if (h < 21) return 'dinner';
  return 'snack';
}

function openAddModal(opts = {}) {
  const meal = opts.meal || defaultMealByHour();
  modal = {
    step: opts.foodId ? 2 : 1,
    meal,
    foodId: opts.foodId || null,
    grams: 100,
    query: '',
    cat: '全部',
    dateKey: opts.dateKey || state.date,
  };
  $('#addModal').hidden = false;
  document.body.classList.add('no-scroll');
  $('#addSearch').value = '';
  renderAddModal();
  setTimeout(() => {
    if (!modal) return;
    if (modal.step === 1) $('#addSearch').focus();
    else $('#portionRange').focus();
  }, 40);
}

function closeAddModal() {
  $('#addModal').hidden = true;
  modal = null;
  if ($('#resetModal').hidden) document.body.classList.remove('no-scroll');
}

function renderAddModal() {
  if (!modal) return;
  const step1 = $('#addStep1');
  const step2 = $('#addStep2');
  step1.hidden = modal.step !== 1;
  step2.hidden = modal.step !== 2;
  if (modal.step === 1) {
    $('#addModalSub').textContent = '先选餐次，再挑食物与份量';
    renderAddMealSeg();
    renderAddChips();
    renderAddList();
  } else {
    $('#addModalSub').textContent = `为 ${MEAL_MAP[modal.meal].name} 添加食物`;
    renderPortion();
  }
}

function renderAddMealSeg() {
  $('#addMealSeg').innerHTML = MEALS.map((m) => `
    <button type="button" class="seg-btn ${modal.meal === m.key ? 'active' : ''}" data-meal="${m.key}" aria-pressed="${modal.meal === m.key}">
      <span aria-hidden="true">${m.emoji}</span>${m.name}
    </button>`).join('');
}

function renderAddChips() {
  $('#addChips').innerHTML = ['全部', ...CATS].map((c) => `
    <button type="button" class="chip ${modal.cat === c ? 'active' : ''}" data-cat="${c}" aria-pressed="${modal.cat === c}">${c}</button>`).join('');
}

function renderAddList() {
  const q = (modal.query || '').trim().toLowerCase();
  const list = FOODS.filter((f) => (modal.cat === '全部' || f.cat === modal.cat)
    && (!q || f.name.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q)));
  const wrap = $('#addFoodList');
  if (!list.length) {
    wrap.innerHTML = `<div class="add-empty">没有找到匹配的食物，换个关键词试试。</div>`;
    return;
  }
  wrap.innerHTML = list.map((f) => `
    <button type="button" class="afl-item" data-food="${f.id}">
      <span class="afl-emoji" style="background:${CAT_TINT[f.cat]}" aria-hidden="true">${f.emoji}</span>
      <span class="afl-main">
        <span class="afl-name">${f.name}</span>
        <span class="afl-cat">${f.cat} · 蛋白 ${f.protein.toFixed(1)} g</span>
      </span>
      <span class="afl-kcal">${f.kcal}<small>kcal/100g</small></span>
      <span class="afl-go" aria-hidden="true"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9.5 6 6 6-6 6"/></svg></span>
    </button>`).join('');
}

function renderPortion() {
  const f = FOOD_MAP[modal.foodId];
  if (!f) return;
  $('#portionFood').innerHTML = `
    <span class="pf-emoji" style="background:${CAT_TINT[f.cat]}" aria-hidden="true">${f.emoji}</span>
    <div>
      <div class="pf-name">${f.name}</div>
      <div class="pf-per">${f.cat} · 每 100 g ${f.kcal} kcal · 蛋白 ${f.protein.toFixed(1)} g / 碳水 ${f.carbs.toFixed(1)} g / 脂肪 ${f.fat.toFixed(1)} g</div>
    </div>`;
  const range = $('#portionRange');
  range.value = modal.grams;
  updatePortion();
}

function updatePortion() {
  if (!modal || !modal.foodId) return;
  const f = FOOD_MAP[modal.foodId];
  const g = modal.grams;
  const r = g / 100;
  const kcal = f.kcal * r;
  const p = f.protein * r;
  const c = f.carbs * r;
  const fat = f.fat * r;

  $('#portionGrams').textContent = g;
  const range = $('#portionRange');
  range.value = g;
  range.style.setProperty('--pct', `${((g - 50) / (500 - 50)) * 100}%`);
  $('#portionQuick').innerHTML = [50, 100, 150, 200].map((v) => `
    <button type="button" class="pq-btn ${v === g ? 'active' : ''}" data-g="${v}" aria-pressed="${v === g}">${v} g</button>`).join('');
  $('#portionPreview').innerHTML = `
    <div>
      <div class="pp-kcal-label">这份 ${g} g 约含</div>
      <div class="pp-kcal"><strong>${fmt(kcal)}</strong><span>kcal</span></div>
    </div>
    <div class="pp-macros">
      <div class="pp-m"><i class="dot dot-p"></i>蛋白质 <b>${fmt1(p)} g</b></div>
      <div class="pp-m"><i class="dot dot-c"></i>碳水 <b>${fmt1(c)} g</b></div>
      <div class="pp-m"><i class="dot dot-f"></i>脂肪 <b>${fmt1(fat)} g</b></div>
    </div>`;
  const mealName = MEAL_MAP[modal.meal].name;
  $('#portionConfirm').textContent = modal.dateKey === TODAY ? `加入${mealName}` : `加入${dateInfo(modal.dateKey).short}${mealName}`;
}

function confirmAdd() {
  if (!modal || !modal.foodId || !FOOD_MAP[modal.foodId]) return;
  const f = FOOD_MAP[modal.foodId];
  const meal = MEAL_MAP[modal.meal];
  const dateKey = modal.dateKey || state.date;
  const grams = modal.grams;
  const day = ensureDay(dateKey);
  day.meals[modal.meal].push({ id: f.id, g: grams });
  if (state.date !== dateKey) state.date = dateKey;
  closeAddModal();
  commit();
  toast(`已把 ${f.name} ${grams} g 加入${meal.name}`);
}

/* ================= 重置弹窗 ================= */
function openResetModal() {
  $('#resetModal').hidden = false;
  document.body.classList.add('no-scroll');
  setTimeout(() => $('#resetCancel').focus(), 40);
}

function closeResetModal() {
  $('#resetModal').hidden = true;
  if ($('#addModal').hidden) document.body.classList.remove('no-scroll');
}

function confirmReset() {
  const prevView = state.view;
  state = defaultState();
  draft = { ...state.goals };
  saveState();
  closeResetModal();
  renderAll();
  setView(prevView === 'goals' ? 'today' : prevView);
  toast('演示数据已重置');
}

/* ================= 日期切换 ================= */
function shiftDate(delta) {
  const idx = DATES.indexOf(state.date);
  const next = clamp(idx + delta, 0, DATES.length - 1);
  if (next === idx) return;
  state.date = DATES[next];
  saveState();
  renderShell();
  renderToday();
  renderTrend();
}

/* ================= 事件绑定 ================= */
function bindEvents() {
  // 侧栏导航
  $$('.nav-btn').forEach((btn) => btn.addEventListener('click', () => setView(btn.dataset.view)));
  $('#brandHome').addEventListener('click', (e) => { e.preventDefault(); setView('today'); });

  // 日期切换与重置
  $('#prevDay').addEventListener('click', () => shiftDate(-1));
  $('#nextDay').addEventListener('click', () => shiftDate(1));
  $('#resetBtn').addEventListener('click', openResetModal);
  $('#resetCancel').addEventListener('click', closeResetModal);
  $('#resetConfirm').addEventListener('click', confirmReset);
  $('#resetModal').addEventListener('click', (e) => { if (e.target === $('#resetModal')) closeResetModal(); });

  // 三餐区域（事件委托）
  $('#mealList').addEventListener('click', (e) => {
    const del = e.target.closest('.mi-del');
    if (del) {
      const mealKey = del.dataset.meal;
      const idx = Number(del.dataset.index);
      const day = ensureDay(state.date);
      const arr = day.meals[mealKey];
      if (!arr || !arr[idx]) return;
      const f = FOOD_MAP[arr[idx].id];
      arr.splice(idx, 1);
      commit();
      toast(`已删除 ${f ? f.name : '食物'}`);
      return;
    }
    const addBtn = e.target.closest('.add-food-btn');
    if (addBtn) openAddModal({ meal: addBtn.dataset.addMeal });
  });
  $('#quickAddBtn').addEventListener('click', () => openAddModal({}));

  // 饮水
  $('#waterCups').addEventListener('click', (e) => {
    const btn = e.target.closest('.cup-btn');
    if (!btn) return;
    const idx = Number(btn.dataset.cup);
    const day = ensureDay(state.date);
    const prev = day.water || 0;
    const next = prev === idx + 1 ? idx : idx + 1;
    day.water = next;
    commit();
    toast(next > prev ? `已记录饮水 · ${next} / 8 杯（${next * 250} ml）` : `已撤销一杯水 · ${next} / 8 杯`);
  });

  // 营养趋势：每日明细跳转
  $('#dailyList').addEventListener('click', (e) => {
    const row = e.target.closest('.daily-row');
    if (!row) return;
    state.date = row.dataset.date;
    saveState();
    renderShell();
    renderToday();
    setView('today');
  });

  // 食物图鉴
  $('#libSearch').addEventListener('input', (e) => { libQuery = e.target.value; renderLibrary(); });
  $('#libClear').addEventListener('click', () => { libQuery = ''; $('#libSearch').value = ''; renderLibrary(); $('#libSearch').focus(); });
  $('#libChips').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    libCat = chip.dataset.cat;
    renderLibrary();
  });
  $('#libGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('.fc-add');
    if (!btn) return;
    openAddModal({ foodId: btn.dataset.food, dateKey: TODAY });
  });

  // 目标设置
  $('#goalMinus').addEventListener('click', () => {
    draft.kcal = clamp(draft.kcal - 50, 800, 5000);
    $('#goalKcalInput').value = draft.kcal;
    $('#goalKcalError').hidden = true;
    updateGoalPreview();
  });
  $('#goalPlus').addEventListener('click', () => {
    draft.kcal = clamp(draft.kcal + 50, 800, 5000);
    $('#goalKcalInput').value = draft.kcal;
    $('#goalKcalError').hidden = true;
    updateGoalPreview();
  });
  const kcalInput = $('#goalKcalInput');
  kcalInput.addEventListener('input', () => {
    const raw = kcalInput.value.trim();
    const val = Number(raw);
    if (raw !== '' && Number.isFinite(val) && val >= 800 && val <= 5000) {
      draft.kcal = Math.round(val);
      $('#goalKcalError').hidden = true;
      updateGoalPreview();
    } else {
      $('#goalKcalError').hidden = false;
    }
  });
  kcalInput.addEventListener('blur', () => {
    const val = Number(kcalInput.value);
    if (!Number.isFinite(val) || val < 800 || val > 5000) {
      kcalInput.value = draft.kcal;
      $('#goalKcalError').hidden = true;
    } else {
      draft.kcal = clamp(Math.round(val), 800, 5000);
      kcalInput.value = draft.kcal;
      updateGoalPreview();
    }
  });
  kcalInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') kcalInput.blur(); });

  $('#presetRow').addEventListener('click', (e) => {
    const btn = e.target.closest('.preset-btn');
    if (!btn) return;
    const p = PRESETS[btn.dataset.preset];
    if (!p) return;
    draft = { ...p };
    kcalInput.value = draft.kcal;
    $('#goalKcalError').hidden = true;
    updateGoalPreview();
  });
  $('#saveGoals').addEventListener('click', saveGoals);
  $('#revertGoals').addEventListener('click', () => {
    if (goalsEqual(draft, state.goals)) {
      toast('当前没有未保存的修改');
      return;
    }
    draft = { ...state.goals };
    kcalInput.value = draft.kcal;
    $('#goalKcalError').hidden = true;
    updateGoalPreview();
    toast('已撤销未保存的修改');
  });

  // 添加食物弹窗
  $('#addClose').addEventListener('click', closeAddModal);
  $('#addModal').addEventListener('click', (e) => { if (e.target === $('#addModal')) closeAddModal(); });
  $('#addMealSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn || !modal) return;
    modal.meal = btn.dataset.meal;
    renderAddMealSeg();
    if (modal.step === 2) updatePortion();
  });
  $('#addSearch').addEventListener('input', (e) => {
    if (!modal) return;
    modal.query = e.target.value;
    renderAddList();
  });
  $('#addChips').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip || !modal) return;
    modal.cat = chip.dataset.cat;
    renderAddChips();
    renderAddList();
  });
  $('#addFoodList').addEventListener('click', (e) => {
    const item = e.target.closest('.afl-item');
    if (!item || !modal) return;
    modal.foodId = item.dataset.food;
    modal.step = 2;
    modal.grams = 100;
    renderAddModal();
    setTimeout(() => { if (modal && modal.step === 2) $('#portionRange').focus(); }, 30);
  });
  $('#addBack').addEventListener('click', () => {
    if (!modal) return;
    modal.step = 1;
    modal.foodId = null;
    renderAddModal();
    setTimeout(() => { if (modal && modal.step === 1) $('#addSearch').focus(); }, 30);
  });
  $('#portionRange').addEventListener('input', (e) => {
    if (!modal) return;
    modal.grams = Number(e.target.value);
    updatePortion();
  });
  $('#portionQuick').addEventListener('click', (e) => {
    const btn = e.target.closest('.pq-btn');
    if (!btn || !modal) return;
    modal.grams = Number(btn.dataset.g);
    updatePortion();
  });
  $('#portionCancel').addEventListener('click', closeAddModal);
  $('#portionConfirm').addEventListener('click', confirmAdd);

  // Esc 关闭弹窗
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (modal) { closeAddModal(); return; }
    if (!$('#resetModal').hidden) closeResetModal();
  });
}

/* ================= 启动 ================= */
function renderAll() {
  renderShell();
  renderToday();
  renderTrend();
  renderLibrary();
  if (state.view === 'goals') renderGoals();
}

bindEvents();
renderAll();
setView(state.view);
