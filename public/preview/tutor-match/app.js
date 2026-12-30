/* 师友 SHIYOU · 一对一家教匹配 */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const DRAFT_KEY = 'tutor-match:draft:v1';
  const CONSULT_KEY = 'tutor-match:consult:v1';
  const money = (n) => '¥' + Math.round(n).toLocaleString('en-US');
  const pad = (n) => String(n).padStart(2, '0');
  const PHONE_RE = /^1[3-9]\d{9}$/;

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  /* ---------- SVG 头像生成 ---------- */
  function avatarSVG(a) {
    // a: {skin, hair, hairColor, style, glasses, shirt}
    const hairBack = {
      short: '',
      bun: `<circle cx="20" cy="7" r="6" fill="${a.hair}"/><circle cx="17" cy="5" r="1.6" fill="#000" opacity=".12"/>`,
      bob: `<path d="M5 22c0-9 6-15 15-15s15 6 15 15v4c-4-3-8-4-15-4s-11 1-15 4Z" fill="${a.hair}"/>`,
      long: `<path d="M5 20c0-10 6-16 15-16s15 6 15 16v8c-5-3-9-4-15-4s-10 1-15 4Z" fill="${a.hair}"/>`,
      curly: `<g fill="${a.hair}"><circle cx="9" cy="13" r="6"/><circle cx="20" cy="8" r="6.5"/><circle cx="31" cy="13" r="6"/><circle cx="6" cy="20" r="5"/><circle cx="34" cy="20" r="5"/></g>`,
      side: `<path d="M6 20c0-9 6-15 14-15 8 0 14 6 14 15v3c-4-3-8-4-14-4s-10 1-14 4Z" fill="${a.hair}"/>`,
    };
    const hairTop = {
      short: `<path d="M7 21c0-9 6-15 13-15s13 6 13 15c-4-3-8-4-13-4s-9 1-13 4Z" fill="${a.hair}"/><path d="M20 6l7 8c-3-1-6-1-8-1s-4 0-6 1Z" fill="${a.hair}" opacity=".85"/>`,
      bun: `<path d="M8 20c0-9 5-15 12-15s12 6 12 15c-4-3-7-4-12-4s-8 1-12 4Z" fill="${a.hair}"/>`,
      bob: `<path d="M7 21c0-9 6-15 13-15s13 6 13 15c-4-3-8-4-13-4s-9 1-13 4Z" fill="${a.hair}"/>`,
      long: `<path d="M8 21c0-9 5-15 12-15s12 6 12 15c-4-3-7-4-12-4s-8 1-12 4Z" fill="${a.hair}"/>`,
      curly: `<g fill="${a.hair}"><circle cx="11" cy="14" r="5.5"/><circle cx="20" cy="9" r="6"/><circle cx="29" cy="14" r="5.5"/></g>`,
      side: `<path d="M8 21c0-9 5-15 12-15s12 6 12 15c-4-3-7-4-12-4s-8 1-12 4Z" fill="${a.hair}"/><path d="M8 19c4-6 10-9 18-7-5 1-9 4-11 8Z" fill="${a.hair}"/>`,
    };
    const glasses = a.glasses
      ? `<g fill="none" stroke="#4a4038" stroke-width="1.8"><circle cx="14.5" cy="22.5" r="4.6"/><circle cx="25.5" cy="22.5" r="4.6"/><path d="M19.1 22.5h1.8M10 22l-4-1M30 22l4-1"/></g>`
      : '';
    return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${a.name || '老师'}头像">
      <circle cx="20" cy="20" r="20" fill="${a.bg || '#e0f0ec'}"/>
      ${hairBack[a.style] || ''}
      <path d="M11 37c1.5-8 5-11.5 9-11.5s7.5 3.5 9 11.5Z" fill="${a.shirt || '#0f6b5c'}"/>
      <circle cx="20" cy="23" r="8.5" fill="${a.skin}"/>
      <circle cx="16.8" cy="23.5" r="1.1" fill="#26221d"/>
      <circle cx="23.2" cy="23.5" r="1.1" fill="#26221d"/>
      <path d="M17 27.5c1.8 1.6 4.2 1.6 6 0" stroke="#b06a4a" stroke-width="1.4" stroke-linecap="round" fill="none"/>
      ${hairTop[a.style] || ''}
      ${glasses}
    </svg>`;
  }

  /* ---------- 数据：教师 ---------- */
  const SUBJECT_CLASS = { '数学': 'math', '英语': 'english', '物理': 'physics', '语文': 'chinese', '编程': 'coding' };
  const TEACHERS = [
    {
      id: 't01', name: '林语桐', subjects: ['数学', '英语'], grades: ['小学', '初中'], price: 120,
      rating: 4.9, hours: 326, intro: '教育学硕士，10 年教龄，主打计算思维与英语口语，耐心细致。',
      badges: ['985 硕士', '10 年教龄', '家长好评率 98%'],
      avatar: { skin: '#f4d3b6', hair: '#2f2a26', hairColor: '#2f2a26', style: 'long', glasses: false, shirt: '#0f6b5c', bg: '#e0f0ec', name: '林语桐' },
    },
    {
      id: 't02', name: '陈砚舟', subjects: ['物理'], grades: ['高中', '成人'], price: 180,
      rating: 4.8, hours: 412, intro: '前重点中学物理教师，高考物理阅卷组成员，力学与电磁学见长。',
      badges: ['前重点教师', '12 年教龄', '高考阅卷组'],
      avatar: { skin: '#eec39a', hair: '#4a3423', hairColor: '#4a3423', style: 'short', glasses: true, shirt: '#3d6452', bg: '#f3e7d1', name: '陈砚舟' },
    },
    {
      id: 't03', name: '苏晚晴', subjects: ['语文'], grades: ['小学', '初中'], price: 110,
      rating: 4.9, hours: 287, intro: '汉语言文学硕士，作文与古诗文教学见长，让孩子爱上读写。',
      badges: ['文学硕士', '8 年教龄', '作文提分 20%'],
      avatar: { skin: '#f8dcc4', hair: '#5b3a24', hairColor: '#5b3a24', style: 'bun', glasses: false, shirt: '#c96f4a', bg: '#f9e8df', name: '苏晚晴' },
    },
    {
      id: 't04', name: '许一帆', subjects: ['编程'], grades: ['初中', '高中', '成人'], price: 150,
      rating: 4.8, hours: 198, intro: '前互联网工程师转行，Python / Web 开发项目制教学，学以致用。',
      badges: ['前大厂工程师', '项目制教学', '竞赛教练'],
      avatar: { skin: '#f0c9a0', hair: '#2f2a26', hairColor: '#2f2a26', style: 'curly', glasses: true, shirt: '#6a4a9e', bg: '#efe6f7', name: '许一帆' },
    },
    {
      id: 't05', name: '周牧野', subjects: ['数学'], grades: ['高中'], price: 160,
      rating: 4.7, hours: 245, intro: '高考数学压轴题专家，讲题清晰有条理，冲刺提分经验丰富。',
      badges: ['压轴题专家', '9 年教龄', '冲刺班主讲'],
      avatar: { skin: '#e8b48a', hair: '#8a5a3a', hairColor: '#8a5a3a', style: 'side', glasses: false, shirt: '#0a4f44', bg: '#e8f4ee', name: '周牧野' },
    },
    {
      id: 't06', name: '顾清和', subjects: ['英语'], grades: ['小学', '初中', '成人'], price: 100,
      rating: 4.9, hours: 356, intro: '雅思 8.5，专攻口语纠音与阅读写作，课堂氛围轻松有趣。',
      badges: ['雅思 8.5', '口语纠音', '8 年教龄'],
      avatar: { skin: '#f4d3b6', hair: '#c9b18a', hairColor: '#c9b18a', style: 'bob', glasses: false, shirt: '#b98a45', bg: '#fdf0d8', name: '顾清和' },
    },
    {
      id: 't07', name: '沈知夏', subjects: ['物理'], grades: ['初中', '高中'], price: 140,
      rating: 4.8, hours: 176, intro: '师范双学位背景，实验探究教学，帮孩子建立物理直觉。',
      badges: ['双师背景', '实验探究派', '7 年教龄'],
      avatar: { skin: '#f0c9a0', hair: '#3b2a20', hairColor: '#3b2a20', style: 'long', glasses: true, shirt: '#2f5d9e', bg: '#e3eefb', name: '沈知夏' },
    },
    {
      id: 't08', name: '江晚舟', subjects: ['编程'], grades: ['小学', '初中'], price: 130,
      rating: 4.7, hours: 154, intro: 'Scratch / Python 青少年编程讲师，机器人竞赛教练，寓教于乐。',
      badges: ['竞赛教练', '寓教于乐', '6 年教龄'],
      avatar: { skin: '#f8dcc4', hair: '#7a3b3b', hairColor: '#7a3b3b', style: 'short', glasses: false, shirt: '#c96f4a', bg: '#fbe9e4', name: '江晚舟' },
    },
    {
      id: 't09', name: '方子昂', subjects: ['语文', '英语'], grades: ['高中', '成人'], price: 170,
      rating: 4.9, hours: 203, intro: '高考语文阅读与英语写作双料教练，作文批改细致到标点。',
      badges: ['双科教练', '作文批改', '10 年教龄'],
      avatar: { skin: '#eec39a', hair: '#2f2a26', hairColor: '#2f2a26', style: 'side', glasses: true, shirt: '#0f6b5c', bg: '#e0f0ec', name: '方子昂' },
    },
  ];

  /* ---------- 状态 ---------- */
  const state = { subject: 'all', grade: 'all', price: 'all', sort: 'default' };
  let currentTeacher = null;
  let bookDraft = { date: null, time: null, name: '', phone: '' };

  /* ---------- 科目 tab ---------- */
  function renderTabs() {
    const tabs = [['all', '全部'], ['数学', '数学'], ['英语', '英语'], ['物理', '物理'], ['语文', '语文'], ['编程', '编程']];
    const counts = tabs.map(([key]) => key === 'all'
      ? TEACHERS.length
      : TEACHERS.filter((t) => t.subjects.includes(key)).length);
    $('#subjectTabs').innerHTML = tabs.map(([key, label], i) =>
      `<button type="button" class="subject-tab" role="tab" aria-selected="${state.subject === key}" data-subject="${key}">${label}<span class="count">${counts[i]}</span></button>`
    ).join('');
    $$('#subjectTabs .subject-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.subject = btn.dataset.subject;
        renderTabs();
        renderGrid();
      });
    });
  }

  /* ---------- 筛选 ---------- */
  function inPrice(t, key) {
    if (key === 'all') return true;
    // 区间定义：p1 ≤ ¥100，p2 ¥100–150，p3 > ¥150
    if (key === 'p1') return t.price <= 100;
    if (key === 'p2') return t.price > 100 && t.price <= 150;
    return t.price > 150;
  }
  function filteredTeachers() {
    let list = TEACHERS.filter((t) => {
      if (state.subject !== 'all' && !t.subjects.includes(state.subject)) return false;
      if (state.grade !== 'all' && !t.grades.includes(state.grade)) return false;
      if (!inPrice(t, state.price)) return false;
      return true;
    });
    if (state.sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating || b.hours - a.hours);
    else if (state.sort === 'priceAsc') list = [...list].sort((a, b) => a.price - b.price);
    else if (state.sort === 'priceDesc') list = [...list].sort((a, b) => b.price - a.price);
    else list = [...list].sort((a, b) => b.rating * Math.log(b.hours + 1) - a.rating * Math.log(a.hours + 1));
    return list;
  }

  function starsHTML(rating) {
    let out = '';
    for (let i = 0; i < 5; i++) {
      if (i < Math.floor(rating)) out += '<span class="full">★</span>';
      else if (i < rating) out += '<span class="half">★</span>';
      else out += '<span class="empty">★</span>';
    }
    return `<span class="stars" aria-hidden="true">${out}</span>`;
  }

  function teacherCardHTML(t) {
    const tags = t.subjects.map((s) => `<span class="t-tag ${SUBJECT_CLASS[s]}">${s}</span>`).join('');
    const badges = t.badges.map((b) => `<span class="t-badge${b.includes('好评') || b.includes('提分') ? ' terra' : ''}">${b}</span>`).join('');
    return `<article class="teacher-card reveal in">
      <div class="teacher-top">
        <span class="teacher-avatar">${avatarSVG(t.avatar)}</span>
        <div>
          <h3 class="teacher-name">${t.name}<span class="verify-badge"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 14.5 4.6l3.3-.5.9 3.2 2.8 1.8-1.4 3 1.4 3-2.8 1.8-.9 3.2-3.3-.5L12 22l-2.5-2.4-3.3.5-.9-3.2-2.8-1.8L4 13l-1.4-3 2.8-1.8.9-3.2 3.3.5Z"/><path d="m9 12.5 2 2 4-4.5" fill="none" stroke="#0f6b5c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>认证名师</span></h3>
          <div class="teacher-subjects">${tags}</div>
          <p class="teacher-grades">适合 <b>${t.grades.join(' / ')}</b></p>
        </div>
        <div class="teacher-price"><strong>${money(t.price)}<i>/课时</i></strong><small>60 分钟 · 线上/上门</small></div>
      </div>
      <div class="teacher-rating">${starsHTML(t.rating)}<b>${t.rating.toFixed(1)}</b><span>· ${t.hours} 课时</span></div>
      <p class="teacher-bio">${t.intro}</p>
      <div class="teacher-badges">${badges}</div>
      <div class="teacher-actions"><button type="button" class="btn btn-primary btn-book" data-book="${t.id}">预约试课</button></div>
    </article>`;
  }

  function renderChips() {
    const chips = [];
    if (state.subject !== 'all') chips.push({ key: 'subject', label: `科目：${state.subject}` });
    if (state.grade !== 'all') chips.push({ key: 'grade', label: `年级：${state.grade}` });
    if (state.price !== 'all') {
      const map = { p1: '¥100 以内', p2: '¥100–150', p3: '¥150 以上' };
      chips.push({ key: 'price', label: `价位：${map[state.price]}` });
    }
    $('#filterChips').innerHTML = chips.map((c) =>
      `<span class="f-chip">${c.label}<button type="button" data-chip="${c.key}" aria-label="移除筛选 ${c.label}">×</button></span>`
    ).join('');
    $$('#filterChips [data-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state[btn.dataset.chip] = 'all';
        syncControls();
        renderTabs();
        renderGrid();
      });
    });
  }

  function syncControls() {
    $('#gradeSelect').value = state.grade;
    $('#priceSelect').value = state.price;
    $('#sortSelect').value = state.sort;
  }

  function renderGrid() {
    const list = filteredTeachers();
    $('#teacherGrid').innerHTML = list.map(teacherCardHTML).join('');
    $('#teacherGrid').style.display = list.length ? 'grid' : 'none';
    $('#emptyState').hidden = list.length > 0;
    const total = TEACHERS.length;
    $('#resultCount').innerHTML = `共 <strong>${list.length}</strong> 位老师在册（全部 ${total} 位）`;
    renderChips();
    $$('#teacherGrid [data-book]').forEach((btn) => {
      btn.addEventListener('click', () => openBooking(TEACHERS.find((t) => t.id === btn.dataset.book)));
    });
    observeReveals();
  }

  /* ---------- 筛选事件 ---------- */
  $('#gradeSelect').addEventListener('change', (e) => { state.grade = e.target.value; renderGrid(); });
  $('#priceSelect').addEventListener('change', (e) => { state.price = e.target.value; renderGrid(); });
  $('#sortSelect').addEventListener('change', (e) => { state.sort = e.target.value; renderGrid(); });
  function resetFilters() {
    state.subject = 'all'; state.grade = 'all'; state.price = 'all'; state.sort = 'default';
    syncControls();
    renderTabs();
    renderGrid();
    toast('已重置全部筛选条件');
  }
  $('#resetFilters').addEventListener('click', resetFilters);
  $('#emptyReset').addEventListener('click', resetFilters);

  /* ---------- 预约模态 ---------- */
  const modal = $('#bookModal');
  const bookView = $('#bookView');
  const successView = $('#successView');
  let lastFocus = null;
  const SLOTS = ['16:00', '18:00', '19:30', '20:30'];
  const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

  function thisWeek() {
    const now = new Date();
    const day = (now.getDay() + 6) % 7; // 周一为 0
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  }
  const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fmtCN = (d) => `${d.getMonth() + 1}月${d.getDate()}日`;
  const todayKey = () => dateKey(new Date());

  function loadDraft(teacherId) {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      const d = JSON.parse(raw);
      if (d.teacherId !== teacherId) return null;
      // 只允许今天或未来的日期
      if (d.date && d.date < todayKey()) d.date = null;
      if (d.time && !SLOTS.includes(d.time)) d.time = null;
      return { date: d.date || null, time: d.time || null, name: typeof d.name === 'string' ? d.name.slice(0, 20) : '', phone: typeof d.phone === 'string' ? d.phone.replace(/\D/g, '').slice(0, 11) : '' };
    } catch { return null; }
  }
  function saveDraft() {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ teacherId: currentTeacher.id, ...bookDraft }));
    } catch { /* 隐私模式等静默失败 */ }
  }
  function clearDraft() {
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* noop */ }
  }

  function renderBookTeacher() {
    const t = currentTeacher;
    $('#bookTeacher').innerHTML = `
      <span class="teacher-avatar">${avatarSVG(t.avatar)}</span>
      <div>
        <strong>${t.name}</strong>
        <span class="bt-sub">${t.subjects.join(' / ')} · ${t.grades.join(' / ')} · ${t.hours} 课时</span>
      </div>
      <div class="bt-price"><strong>${money(t.price)}<i>/课时</i></strong><small>试课 60 分钟免费</small></div>`;
  }

  function renderWeek() {
    const days = thisWeek();
    const today = todayKey();
    $('#weekCal').innerHTML = days.map((d, i) => {
      const k = dateKey(d);
      const disabled = k < today;
      const sel = bookDraft.date === k;
      return `<button type="button" class="week-day${k === today ? ' today' : ''}${sel ? ' selected' : ''}" data-date="${k}" data-label="${fmtCN(d)}" ${disabled ? 'disabled' : ''} aria-pressed="${sel}">
        <span class="wd">${WEEKDAYS[i]}</span><span class="dn">${d.getDate()}</span>
      </button>`;
    }).join('');
    $$('#weekCal .week-day:not(:disabled)').forEach((btn) => {
      btn.addEventListener('click', () => {
        bookDraft.date = btn.dataset.date;
        saveDraft();
        $$('#weekCal .week-day').forEach((b) => {
          const on = b.dataset.date === bookDraft.date;
          b.classList.toggle('selected', on);
          b.setAttribute('aria-pressed', on);
        });
        hideError('dateError');
      });
    });
  }

  function renderSlots() {
    $('#slotRow').innerHTML = SLOTS.map((s) =>
      `<button type="button" class="slot-chip${bookDraft.time === s ? ' selected' : ''}" data-slot="${s}" role="radio" aria-checked="${bookDraft.time === s}">${s}<small>60 分钟</small></button>`
    ).join('');
    $$('#slotRow .slot-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        bookDraft.time = btn.dataset.slot;
        saveDraft();
        $$('#slotRow .slot-chip').forEach((b) => {
          const on = b.dataset.slot === bookDraft.time;
          b.classList.toggle('selected', on);
          b.setAttribute('aria-checked', on);
        });
        hideError('slotError');
      });
    });
  }

  function openBooking(teacher) {
    currentTeacher = teacher;
    const draft = loadDraft(teacher.id);
    bookDraft = draft || { date: null, time: null, name: '', phone: '' };
    renderBookTeacher();
    renderWeek();
    renderSlots();
    $('#bookName').value = bookDraft.name;
    $('#bookPhone').value = bookDraft.phone;
    ['bookNameError', 'bookPhoneError', 'dateError', 'slotError'].forEach(hideError);
    bookView.hidden = false;
    successView.hidden = true;
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    lastFocus = document.activeElement;
    setTimeout(() => $('#bookName').focus(), 60);
  }

  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function showError(id, msg) {
    const el = $('#' + id);
    el.textContent = msg;
    el.hidden = false;
    const input = el.closest('.text-field')?.querySelector('input,textarea,select');
    if (input) input.classList.add('err');
  }
  function hideError(id) {
    const el = $('#' + id);
    if (!el) return;
    el.hidden = true;
    el.textContent = '';
    el.closest('.text-field')?.querySelector('input,textarea,select')?.classList.remove('err');
  }

  $('#bookName').addEventListener('input', (e) => {
    bookDraft.name = e.target.value.slice(0, 20);
    hideError('bookNameError');
    saveDraft();
  });
  $('#bookPhone').addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 11);
    bookDraft.phone = e.target.value;
    hideError('bookPhoneError');
    saveDraft();
  });
  $('#bookPhone').addEventListener('blur', () => {
    const v = $('#bookPhone').value;
    if (v && !PHONE_RE.test(v)) showError('bookPhoneError', '请输入 11 位有效手机号（1 开头）');
  });

  function validateBook() {
    let ok = true;
    let firstErr = null;
    if (!bookDraft.date) { showError('dateError', '请选择本周的上课日期'); firstErr = firstErr || 'dateError'; ok = false; }
    if (!bookDraft.time) { showError('slotError', '请选择上课时段'); firstErr = firstErr || 'slotError'; ok = false; }
    if (!bookDraft.name.trim()) { showError('bookNameError', '请填写家长称呼'); firstErr = firstErr || 'bookNameError'; ok = false; }
    if (!bookDraft.phone) { showError('bookPhoneError', '请填写手机号，方便老师课前联系'); firstErr = firstErr || 'bookPhoneError'; ok = false; }
    else if (!PHONE_RE.test(bookDraft.phone)) { showError('bookPhoneError', '请输入 11 位有效手机号（1 开头）'); firstErr = firstErr || 'bookPhoneError'; ok = false; }
    if (!ok) {
      toast('请先完成预约信息的填写');
      const errEl = firstErr ? $('#' + firstErr) : null;
      if (errEl) {
        errEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        const shakeTarget = firstErr === 'dateError' ? $('#weekCal') : firstErr === 'slotError' ? $('#slotRow') : errEl.closest('.text-field')?.querySelector('input');
        if (shakeTarget) { shakeTarget.classList.remove('shake'); void shakeTarget.offsetWidth; shakeTarget.classList.add('shake'); }
        (shakeTarget || errEl).focus?.();
      }
    }
    return ok;
  }

  function orderNo(dateKeyStr) {
    const ymd = dateKeyStr.replace(/-/g, '');
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return `SF-${ymd}-${s}`;
  }

  function showSuccess() {
    const t = currentTeacher;
    const d = new Date(bookDraft.date + 'T00:00:00');
    const masked = bookDraft.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
    $('#receiptNo').textContent = orderNo(bookDraft.date);
    $('#receiptList').innerHTML = [
      ['授课老师', `${t.name}（${t.subjects.join(' / ')}）`],
      ['上课日期', `${fmtCN(d)} · ${WEEKDAYS[(d.getDay() + 6) % 7]}`],
      ['上课时段', bookDraft.time],
      ['联系方式', `${bookDraft.name.trim()} · ${masked}`],
      ['课程费用', '首节试课免费'],
    ].map(([k, v]) => `<div class="r-line"><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    bookView.hidden = true;
    successView.hidden = false;
    clearDraft();
  }

  $('#bookSubmit').addEventListener('click', () => {
    if (!validateBook()) return;
    showSuccess();
    toast('试课预约成功，顾问稍后联系你');
  });

  $('#copyReceipt').addEventListener('click', async () => {
    const t = currentTeacher;
    const d = new Date(bookDraft.date + 'T00:00:00');
    const text = [
      `师友试课预约 · ${$('#receiptNo').textContent}`,
      `老师：${t.name}（${t.subjects.join('/')}）`,
      `时间：${fmtCN(d)} ${bookDraft.time}`,
      `联系人：${bookDraft.name.trim()} ${bookDraft.phone}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast('预约信息已复制');
      $('#copyReceipt').textContent = '已复制 ✓';
      setTimeout(() => { $('#copyReceipt').textContent = '复制预约信息'; }, 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        toast('预约信息已复制');
        $('#copyReceipt').textContent = '已复制 ✓';
        setTimeout(() => { $('#copyReceipt').textContent = '复制预约信息'; }, 2000);
      } catch {
        toast('复制失败，请手动记下预约编号');
      }
      ta.remove();
    }
  });

  modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

  /* ---------- 免费咨询表单 ---------- */
  const consultForm = $('#consultForm');
  function consultValidate() {
    let ok = true;
    const grade = $('#consultGrade').value;
    const subject = $('#consultSubject').value;
    const name = $('#consultName').value.trim();
    const phone = $('#consultPhone').value.trim();
    if (!grade) { showError('consultGradeError', '请选择孩子年级'); ok = false; } else hideError('consultGradeError');
    if (!subject) { showError('consultSubjectError', '请选择需要辅导的科目'); ok = false; } else hideError('consultSubjectError');
    if (!name) { showError('consultNameError', '请填写家长称呼'); ok = false; } else hideError('consultNameError');
    if (!phone) { showError('consultPhoneError', '请填写手机号'); ok = false; }
    else if (!PHONE_RE.test(phone)) { showError('consultPhoneError', '请输入 11 位有效手机号'); ok = false; }
    else hideError('consultPhoneError');
    return ok;
  }
  consultForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!consultValidate()) { toast('请先完成表单填写'); return; }
    try {
      localStorage.setItem(CONSULT_KEY, JSON.stringify({
        grade: $('#consultGrade').value, subject: $('#consultSubject').value,
        name: $('#consultName').value.trim(), phone: $('#consultPhone').value.trim(),
        note: $('#consultNote').value.trim(), at: Date.now(),
      }));
    } catch { /* noop */ }
    consultForm.reset();
    toast('咨询已提交，顾问将在 30 分钟内联系你');
  });
  $('#consultPhone').addEventListener('input', (e) => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 11);
  });

  /* ---------- FAQ 手风琴 ---------- */
  $$('.faq-item').forEach((item) => {
    const q = $('.faq-q', item);
    const a = $('.faq-a', item);
    q.addEventListener('click', () => {
      const open = item.classList.contains('open');
      $$('.faq-item.open').forEach((o) => {
        o.classList.remove('open');
        $('.faq-a', o).style.maxHeight = '0px';
        $('.faq-q', o).setAttribute('aria-expanded', 'false');
      });
      if (!open) {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
        q.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- 导航交互 ---------- */
  const nav = $('#nav');
  const progressBar = $('#progressBar');
  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 10);
    const h = document.documentElement;
    const p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    progressBar.style.width = (p * 100).toFixed(2) + '%';
    // 吸顶导航高亮
    const links = $$('.nav-links a');
    const sections = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
    let active = null;
    sections.forEach((sec) => { if (sec && sec.offsetTop - 140 <= window.scrollY) active = sec.id; });
    links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + active));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const hamburger = $('#hamburger');
  const mobileMenu = $('#mobileMenu');
  function setMenu(open) {
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', open);
    hamburger.setAttribute('aria-label', open ? '收起菜单' : '展开菜单');
    mobileMenu.hidden = !open;
  }
  hamburger.addEventListener('click', () => setMenu(mobileMenu.hidden));
  $$('#mobileMenu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Reveal ---------- */
  let revealObserver = null;
  function observeReveals() {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      $$('.reveal').forEach((el) => el.classList.add('in'));
      return;
    }
    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          const delay = [...en.target.parentElement.children].indexOf(en.target) * 90;
          setTimeout(() => en.target.classList.add('in'), Math.min(delay, 400));
          revealObserver.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    $$('.reveal:not(.in)').forEach((el) => revealObserver.observe(el));
  }

  /* ---------- 初始化 ---------- */
  renderTabs();
  syncControls();
  renderGrid();
  observeReveals();
})();
