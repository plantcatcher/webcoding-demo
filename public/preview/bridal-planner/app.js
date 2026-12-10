/* ============================================================
   礼成 LiCheng · 备婚清单
   倒计时时间线 + 预算分配器 + 宾客名单 · 全部 localStorage
   ============================================================ */
(function () {
  'use strict';

  var LS_KEY = 'licheng-bridal-v1';
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DAY = 86400000;

  /* ---------------- 静态定义 ---------------- */
  var PHASES = [
    { id: 'm12', title: '倒计时 12 个月', sub: '定方向 · 抢资源', color: '#c95f6e',
      tasks: ['确定婚期与婚礼形式', '草拟总预算框架', '预订婚宴酒店', '拍摄婚纱照', '拟定宾客名单初稿'] },
    { id: 'm6', title: '倒计时 6 个月', sub: '试穿 · 试妆 · 定四大', color: '#e8a05a',
      tasks: ['选购婚纱与西装礼服', '预订化妆师并试妆', '确定摄影摄像团队', '预订婚庆布置方案', '敲定伴郎伴娘人选'] },
    { id: 'm3', title: '倒计时 3 个月', sub: '发请柬 · 走流程', color: '#c9a05a',
      tasks: ['设计并寄出请柬', '选购对戒与首饰', '敲定婚礼当天流程表', '预订婚车与接亲路线', '预订蜜月机票酒店'] },
    { id: 'm1', title: '倒计时 1 个月', sub: '核对 · 确认 · 收尾', color: '#7d9b76',
      tasks: ['最终确认宾客名单与桌数', '与酒店核对菜单酒水', '购买喜糖喜烟喜酒', '婚纱礼服最终试穿修改', '准备红包与礼金簿', '确认四大金刚当天档期'] },
    { id: 'w1', title: '倒计时 1 周', sub: '彩排 · 打包 · 深呼吸', color: '#8fa8c9',
      tasks: ['婚礼彩排走位', '再次确认所有供应商', '准备誓言词与答谢词', '美甲护肤护发收尾', '打包婚礼当天物品箱'] },
    { id: 'd0', title: '婚礼当天', sub: '享受这一天', color: '#b08fc9',
      tasks: ['吃早餐，别饿着上场', '对戒交给最靠谱的人保管', '誓词小抄塞进袖袋', '给父母一个拥抱', '享受属于你们的一天'] }
  ];

  var CATS = [
    { id: 'banquet', name: '婚宴酒席', emoji: '🍽️', color: '#c95f6e' },
    { id: 'decor', name: '婚庆布置', emoji: '💐', color: '#e8a05a' },
    { id: 'attire', name: '婚纱礼服', emoji: '👗', color: '#b08fc9' },
    { id: 'photo', name: '摄影摄像', emoji: '📷', color: '#8fa8c9' },
    { id: 'makeup', name: '化妆造型', emoji: '💄', color: '#e8a8ac' },
    { id: 'car', name: '婚车接亲', emoji: '🚗', color: '#7d9b76' },
    { id: 'candy', name: '喜糖请柬', emoji: '🍬', color: '#c9a05a' },
    { id: 'honeymoon', name: '蜜月旅行', emoji: '✈️', color: '#6ab0ab' }
  ];

  var SIDES = {
    hers: { label: '女方亲友', cls: 'hers' },
    his: { label: '男方亲友', cls: 'his' },
    both: { label: '共同朋友', cls: 'both' }
  };
  var RSVPS = {
    yes: { label: '出席', emoji: '🎉' },
    pending: { label: '待确认', emoji: '⏳' },
    no: { label: '缺席', emoji: '🙏' }
  };

  /* ---------------- 状态 ---------------- */
  var state = {
    dateStart: '',
    dateWedding: '',
    tasks: {},   // phaseId -> [{id, text, done}]
    budgetTotal: 0,
    budget: {},  // catId -> {alloc, actual}（元，整数）
    guests: []   // [{id, name, side, table, rsvp}]
  };
  var ui = {
    editingGuest: null,
    guestFilter: 'all',
    rsvpPick: 'pending',
    editingTask: null
  };

  function uid() { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function defaultTasks(doneMap) {
    var out = {};
    PHASES.forEach(function (p) {
      out[p.id] = p.tasks.map(function (t, i) {
        return { id: p.id + '-t' + i, text: t, done: !!(doneMap && doneMap[p.id] && doneMap[p.id][i]) };
      });
    });
    return out;
  }
  function defaultBudget() {
    var out = {};
    CATS.forEach(function (c) { out[c.id] = { alloc: 0, actual: 0 }; });
    return out;
  }

  function save() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({
        dateStart: state.dateStart, dateWedding: state.dateWedding,
        tasks: state.tasks, budgetTotal: state.budgetTotal, budget: state.budget, guests: state.guests
      }));
    } catch (e) { /* 私密模式静默失败 */ }
  }

  function load() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return false;
      var d = JSON.parse(raw);
      if (!d || typeof d !== 'object' || !d.tasks) return false;
      state.dateStart = d.dateStart || '';
      state.dateWedding = d.dateWedding || '';
      state.tasks = d.tasks;
      // 补齐可能新增的阶段
      PHASES.forEach(function (p) {
        if (!Array.isArray(state.tasks[p.id])) {
          state.tasks[p.id] = p.tasks.map(function (t, i) { return { id: p.id + '-t' + i, text: t, done: false }; });
        }
      });
      state.budgetTotal = typeof d.budgetTotal === 'number' ? d.budgetTotal : 0;
      state.budget = Object.assign(defaultBudget(), d.budget || {});
      state.guests = Array.isArray(d.guests) ? d.guests : [];
      return true;
    } catch (e) { return false; }
  }

  /* ---------------- 工具 ---------------- */
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtYuan(n) {
    return '¥' + Math.round(n).toLocaleString('zh-CN');
  }
  function fmtWan(n) {
    if (Math.abs(n) >= 10000) {
      var w = n / 10000;
      return (w % 1 === 0 ? w : w.toFixed(1)) + ' 万';
    }
    return Math.round(n).toLocaleString('zh-CN') + ' 元';
  }
  function parseNum(str) {
    var v = parseFloat(String(str).replace(/[,\s¥]/g, ''));
    return isFinite(v) ? v : NaN;
  }
  function todayMid() {
    var d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
  function parseDate(str) {
    if (!str) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3]);
  }
  function toISO(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /* ---------------- 倒计时环 ---------------- */
  function renderCountdown() {
    var wedding = parseDate(state.dateWedding);
    var start = parseDate(state.dateStart);
    var ringEl = $('ringProgress');
    var circ = 527.8;
    if (!wedding) {
      $('daysLeft').textContent = '--';
      $('ringSub').textContent = '设置婚期开始倒数';
      $('daysPassed').textContent = '--';
      $('daysTotal').textContent = '--';
      ringEl.style.strokeDashoffset = circ;
      return;
    }
    if (!start || start >= wedding) {
      start = new Date(wedding.getTime() - 365 * DAY);
    }
    var today = todayMid();
    var left = Math.round((wedding - today) / DAY);
    var total = Math.max(1, Math.round((wedding - start) / DAY));
    var passed = Math.round((today - start) / DAY);
    var frac = Math.min(1, Math.max(0, passed / total));
    ringEl.style.strokeDashoffset = circ * (1 - frac);

    if (left > 0) {
      $('daysLeft').textContent = left;
      $('ringSub').textContent = wedding.getFullYear() + ' 年 ' + (wedding.getMonth() + 1) + ' 月 ' + wedding.getDate() + ' 日 · 好好准备';
    } else if (left === 0) {
      $('daysLeft').textContent = '0';
      $('ringSub').textContent = '就是今天！礼成 ♥';
    } else {
      $('daysLeft').textContent = '♥';
      $('ringSub').textContent = '婚礼已礼成 ' + Math.abs(left) + ' 天 · 新婚快乐';
    }
    $('daysPassed').textContent = Math.max(0, passed).toLocaleString('zh-CN');
    $('daysTotal').textContent = total.toLocaleString('zh-CN');
  }

  /* ---------------- 时间线 ---------------- */
  function taskStats() {
    var total = 0, done = 0, perPhase = {};
    PHASES.forEach(function (p) {
      var list = state.tasks[p.id] || [];
      var d = list.filter(function (t) { return t.done; }).length;
      perPhase[p.id] = { total: list.length, done: d };
      total += list.length;
      done += d;
    });
    return { total: total, done: done, perPhase: perPhase };
  }

  function renderOverall() {
    var st = taskStats();
    var pct = st.total ? Math.round(st.done / st.total * 100) : 0;
    $('overallPct').textContent = pct + '%';
    $('overallFill').style.width = pct + '%';
    var note = '已完成 ' + st.done + ' / ' + st.total + ' 项任务';
    if (st.total && pct === 100) note += ' · 全部完成，坐等礼成 ♥';
    else if (pct >= 60) note += ' · 过半啦，保持节奏';
    $('overallNote').textContent = note;
  }

  function renderPhases() {
    var grid = $('phaseGrid');
    grid.innerHTML = '';
    var st = taskStats();
    PHASES.forEach(function (p) {
      var list = state.tasks[p.id] || [];
      var ps = st.perPhase[p.id];
      var pct = ps.total ? ps.done / ps.total : 0;
      var r = 21, c = 2 * Math.PI * r;
      var card = document.createElement('div');
      card.className = 'phase-card reveal in' + (ps.total > 0 && ps.done === ps.total ? ' done-phase' : '');
      card.style.setProperty('--phase-c', p.color);
      var tasksHtml = list.map(function (t) {
        var inner;
        if (ui.editingTask === t.id) {
          inner = '<input class="task-edit-input" data-edit-id="' + t.id + '" value="' + esc(t.text) + '" maxlength="30">';
        } else {
          inner = '<span class="task-text">' + esc(t.text) + '</span>';
        }
        return '<div class="task-item' + (t.done ? ' done' : '') + '" data-tid="' + t.id + '">' +
          '<button class="task-check" data-act="toggle" aria-label="完成切换"><svg viewBox="0 0 16 16"><path d="M2.5 8.5 L6.5 12 L13.5 4"/></svg></button>' +
          inner +
          '<span class="task-ops">' +
            '<button data-act="edit" title="编辑">✏️</button>' +
            '<button data-act="del" title="删除">🗑️</button>' +
          '</span>' +
        '</div>';
      }).join('');

      card.innerHTML =
        '<div class="phase-head">' +
          '<div class="phase-ring">' +
            '<svg viewBox="0 0 52 52">' +
              '<circle class="pr-bg" cx="26" cy="26" r="' + r + '" fill="none" stroke-width="5"/>' +
              '<circle class="pr-fg" cx="26" cy="26" r="' + r + '" fill="none" stroke="' + p.color + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - pct)).toFixed(1) + '"/>' +
            '</svg>' +
            '<span class="pr-num">' + Math.round(pct * 100) + '%</span>' +
          '</div>' +
          '<div class="phase-title"><h3>' + p.title + '</h3><span class="ph-sub">' + p.sub + ' · ' + ps.done + '/' + ps.total + ' 项</span></div>' +
        '</div>' +
        '<div class="task-list" data-phase="' + p.id + '">' +
          (tasksHtml || '<div class="phase-empty">这个阶段还没有任务，在下面加一条吧</div>') +
        '</div>' +
        '<div class="task-add">' +
          '<input type="text" maxlength="30" placeholder="添加自定义任务…" data-add-input="' + p.id + '">' +
          '<button type="button" data-add-btn="' + p.id + '" aria-label="添加任务">＋</button>' +
        '</div>';
      grid.appendChild(card);
    });

    // 事件委托
    grid.querySelectorAll('.task-item').forEach(function (item) {
      var tid = item.dataset.tid;
      var pid = item.parentElement.dataset.phase;
      item.querySelectorAll('[data-act]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var act = btn.dataset.act;
          if (act === 'toggle') toggleTask(pid, tid);
          else if (act === 'del') deleteTask(pid, tid);
          else if (act === 'edit') editTask(pid, tid);
        });
      });
    });
    grid.querySelectorAll('.task-edit-input').forEach(function (inp) {
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
      var committed = false;
      function commit(cancel) {
        if (committed) return;
        committed = true;
        var tid = inp.dataset.editId;
        var pid = findTaskPhase(tid);
        if (!pid) return;
        var t = findTask(pid, tid);
        if (!cancel && inp.value.trim()) {
          t.text = inp.value.trim();
          toast('任务已更新');
        }
        ui.editingTask = null;
        save();
        renderPhases();
      }
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') commit(false);
        else if (e.key === 'Escape') commit(true);
      });
      inp.addEventListener('blur', function () { commit(false); });
    });
    grid.querySelectorAll('[data-add-btn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.dataset.addBtn;
        var inp = grid.querySelector('[data-add-input="' + pid + '"]');
        addTask(pid, inp.value);
      });
    });
    grid.querySelectorAll('[data-add-input]').forEach(function (inp) {
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          addTask(inp.dataset.addInput, inp.value);
        }
      });
    });
  }

  function findTaskPhase(tid) {
    for (var i = 0; i < PHASES.length; i++) {
      var list = state.tasks[PHASES[i].id] || [];
      for (var j = 0; j < list.length; j++) if (list[j].id === tid) return PHASES[i].id;
    }
    return null;
  }
  function findTask(pid, tid) {
    var list = state.tasks[pid] || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === tid) return list[i];
    return null;
  }
  function toggleTask(pid, tid) {
    var t = findTask(pid, tid);
    if (!t) return;
    t.done = !t.done;
    save();
    renderPhases();
    renderOverall();
    if (t.done) {
      var st = taskStats();
      if (st.total && st.done === st.total) toast('全部任务完成！礼成在即 ♥');
    }
  }
  function deleteTask(pid, tid) {
    state.tasks[pid] = (state.tasks[pid] || []).filter(function (t) { return t.id !== tid; });
    if (ui.editingTask === tid) ui.editingTask = null;
    save();
    renderPhases();
    renderOverall();
    toast('任务已删除');
  }
  function editTask(pid, tid) {
    ui.editingTask = tid;
    renderPhases();
  }
  function addTask(pid, text) {
    text = (text || '').trim();
    if (!text) { toast('先写点内容再添加'); return; }
    state.tasks[pid] = state.tasks[pid] || [];
    state.tasks[pid].push({ id: uid(), text: text, done: false });
    save();
    renderPhases();
    renderOverall();
    toast('已加入「' + text + '」');
  }

  /* ---------------- 预算 ---------------- */
  function renderBudgetInputs() {
    $('totalBudgetInput').value = state.budgetTotal || '';
    var box = $('budgetCats');
    box.innerHTML = '';
    CATS.forEach(function (c) {
      var v = state.budget[c.id] || { alloc: 0, actual: 0 };
      var card = document.createElement('div');
      card.className = 'bcat-card';
      card.dataset.cat = c.id;
      card.style.setProperty('--bcat-c', c.color);
      card.innerHTML =
        '<div class="bcat-head">' +
          '<span class="bcat-ic" style="background:' + c.color + '22">' + c.emoji + '</span>' +
          '<span class="bcat-name">' + c.name + '</span>' +
          '<span class="bcat-pct" data-pct></span>' +
        '</div>' +
        '<div class="bcat-inputs">' +
          '<label class="bcat-in"><span>预算（元）</span><input type="text" inputmode="numeric" data-kind="alloc" value="' + (v.alloc || '') + '" placeholder="0"></label>' +
          '<label class="bcat-in actual"><span>已花（元）</span><input type="text" inputmode="numeric" data-kind="actual" value="' + (v.actual || '') + '" placeholder="0"></label>' +
        '</div>' +
        '<div class="bcat-bar"><div class="bcat-bar-fill" data-bar></div></div>' +
        '<div class="bcat-note" data-note></div>';
      box.appendChild(card);
    });
    box.querySelectorAll('input').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var catId = inp.closest('.bcat-card').dataset.cat;
        var kind = inp.dataset.kind;
        var v = parseNum(inp.value);
        state.budget[catId][kind] = isFinite(v) && v >= 0 ? Math.round(v) : 0;
        save();
        renderBudgetDerived();
      });
    });
    renderBudgetDerived();
  }

  function renderBudgetDerived() {
    var total = state.budgetTotal;
    var allocSum = 0, actualSum = 0;
    CATS.forEach(function (c) {
      allocSum += state.budget[c.id].alloc;
      actualSum += state.budget[c.id].actual;
    });

    // 每个科目的占比条与提示
    document.querySelectorAll('.bcat-card').forEach(function (card) {
      var catId = card.dataset.cat;
      var v = state.budget[catId];
      var pctOfTotal = total > 0 ? v.alloc / total * 100 : 0;
      card.querySelector('[data-pct]').textContent = total > 0 && v.alloc > 0 ? pctOfTotal.toFixed(1) + '%' : '';
      // 条宽 = 占总预算的比例（封顶 100% 视觉）
      var barW = Math.min(100, pctOfTotal);
      card.querySelector('[data-bar]').style.width = barW + '%';
      var noteEl = card.querySelector('[data-note]');
      var over = v.actual > 0 && v.alloc > 0 && v.actual > v.alloc;
      var noAlloc = v.actual > 0 && v.alloc === 0;
      card.classList.toggle('over', over || noAlloc);
      if (noAlloc) {
        noteEl.innerHTML = '<span class="overwarn">⚠ 未编列预算却已支出 ' + fmtYuan(v.actual) + '</span>';
      } else if (over) {
        noteEl.innerHTML = '<span class="overwarn">⚠ 已超支 ' + fmtYuan(v.actual - v.alloc) + '（' + Math.round(v.actual / v.alloc * 100) + '%）</span>';
      } else if (v.alloc > 0 && v.actual > 0) {
        var used = Math.round(v.actual / v.alloc * 100);
        noteEl.textContent = '已执行 ' + used + '% · 余 ' + fmtYuan(v.alloc - v.actual);
      } else if (v.alloc > 0) {
        noteEl.textContent = '尚未支出 · 占总预算 ' + pctOfTotal.toFixed(1) + '%';
      } else {
        noteEl.textContent = '还没编列预算';
      }
    });

    // 未分配/超分配
    var rem = total - allocSum;
    var remBox = $('remainderBox');
    if (!total) {
      $('remainderLabel').textContent = '未分配';
      $('remainderVal').textContent = '¥0';
      $('remainderHint').textContent = '先设置总预算';
      remBox.classList.remove('over');
    } else if (rem >= 0) {
      $('remainderLabel').textContent = '未分配余额';
      $('remainderVal').textContent = fmtYuan(rem);
      $('remainderHint').textContent = rem === 0 ? '分毫不差，完美' : '可作机动金，建议留 10%';
      remBox.classList.remove('over');
    } else {
      $('remainderLabel').textContent = '已超分配';
      $('remainderVal').textContent = fmtYuan(-rem);
      $('remainderHint').textContent = '科目合计超出总预算，需要砍一砍';
      remBox.classList.add('over');
    }

    renderBudgetDonut(allocSum);
    renderSpend(allocSum, actualSum);
  }

  function renderBudgetDonut(allocSum) {
    var svg = $('budgetDonut');
    var r = 52, cx = 65, cy = 65, circ = 2 * Math.PI * r;
    var html = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="rgba(64,48,63,.07)" stroke-width="17"/>';
    var offset = 0;
    var keys = CATS.filter(function (c) { return state.budget[c.id].alloc > 0; });
    if (allocSum > 0) {
      keys.forEach(function (c) {
        var frac = state.budget[c.id].alloc / allocSum;
        var len = Math.max(0, frac * circ - 1.5);
        html += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + c.color + '" stroke-width="17" stroke-dasharray="' + len + ' ' + (circ - len) + '" stroke-dashoffset="' + (-offset) + '" stroke-linecap="butt"/>';
        offset += frac * circ;
      });
    }
    svg.innerHTML = html;
    $('donutAlloc').textContent = allocSum >= 10000 ? fmtWan(allocSum) : fmtYuan(allocSum);
    var leg = $('budgetLegend');
    leg.innerHTML = '';
    keys.slice().sort(function (a, b) { return state.budget[b.id].alloc - state.budget[a.id].alloc; }).forEach(function (c) {
      var li = document.createElement('li');
      li.innerHTML = '<i class="sw" style="background:' + c.color + '"></i>' + c.emoji + ' ' + c.name +
        '<b>' + fmtYuan(state.budget[c.id].alloc) + ' · ' + Math.round(state.budget[c.id].alloc / allocSum * 100) + '%</b>';
      leg.appendChild(li);
    });
    if (!keys.length) {
      leg.innerHTML = '<li style="color:var(--ink-3)">录入各科目预算后，这里会显示分配占比</li>';
    }
  }

  function renderSpend(allocSum, actualSum) {
    $('spendTotal').textContent = fmtYuan(actualSum);
    if (allocSum > 0) {
      var pct = Math.round(actualSum / allocSum * 100);
      $('spendPct').textContent = pct + '%';
      $('spendFill').style.width = Math.min(100, pct) + '%';
      $('spendFill').classList.toggle('hot', pct > 85);
      $('spendNote').textContent = pct > 100
        ? '支出已经跑赢预算了，快看看哪个科目超了'
        : pct > 85 ? '执行率偏高，后续支出悠着点' : '执行节奏正常，继续保持记账习惯';
    } else {
      $('spendPct').textContent = '--%';
      $('spendFill').style.width = '0%';
      $('spendNote').textContent = '录入「已花」后这里会显示执行进度';
    }
  }

  /* ---------------- 宾客 ---------------- */
  function guestStatsCalc() {
    var yes = 0, pending = 0, no = 0;
    state.guests.forEach(function (g) {
      if (g.rsvp === 'yes') yes++;
      else if (g.rsvp === 'no') no++;
      else pending++;
    });
    var tables = Math.ceil((yes + pending) / 10);
    return { total: state.guests.length, yes: yes, pending: pending, no: no, tables: tables };
  }

  function renderGuestStats() {
    var s = guestStatsCalc();
    $('gsTotal').textContent = s.total;
    $('gsYes').textContent = s.yes;
    $('gsPending').textContent = s.pending;
    $('gsNo').textContent = s.no;
    $('gsTables').textContent = s.tables;
  }

  function renderGuests() {
    var tb = $('guestRows');
    tb.innerHTML = '';
    var rows = state.guests.filter(function (g) {
      return ui.guestFilter === 'all' || g.rsvp === ui.guestFilter;
    });
    $('guestCount').textContent = state.guests.length;
    $('guestEmpty').hidden = state.guests.length !== 0;
    rows.forEach(function (g) {
      var tr = document.createElement('tr');
      var side = SIDES[g.side] || SIDES.both;
      var rsvpBtns = Object.keys(RSVPS).map(function (k) {
        return '<button type="button" data-rsvp="' + k + '" class="' + (g.rsvp === k ? 'on' : '') + '" title="' + RSVPS[k].label + '">' + RSVPS[k].emoji + '</button>';
      }).join('');
      tr.innerHTML =
        '<td class="gt-name">' + esc(g.name) + '</td>' +
        '<td><span class="gt-side ' + side.cls + '">' + side.label + '</span></td>' +
        '<td>' + (g.table ? '<span class="gt-table-no">' + esc(String(g.table)) + ' 桌</span>' : '<span class="gt-table-no unset">待定</span>') + '</td>' +
        '<td><span class="gt-rsvp">' + rsvpBtns + '</span></td>' +
        '<td><span class="gt-ops">' +
          '<button type="button" data-op="edit" title="编辑">✏️</button>' +
          '<button type="button" data-op="del" title="删除">🗑️</button>' +
        '</span></td>';
      tb.appendChild(tr);

      tr.querySelectorAll('.gt-rsvp button').forEach(function (b) {
        b.addEventListener('click', function () {
          g.rsvp = b.dataset.rsvp;
          save();
          renderGuests();
          renderGuestStats();
        });
      });
      tr.querySelector('[data-op="del"]').addEventListener('click', function () {
        state.guests = state.guests.filter(function (x) { return x.id !== g.id; });
        if (ui.editingGuest === g.id) cancelGuestEdit();
        save();
        renderGuests();
        renderGuestStats();
        toast('已将「' + g.name + '」移出名单');
      });
      tr.querySelector('[data-op="edit"]').addEventListener('click', function () {
        ui.editingGuest = g.id;
        $('gName').value = g.name;
        $('gSide').value = g.side;
        $('gTable').value = g.table || '';
        ui.rsvpPick = g.rsvp;
        syncRsvpToggle();
        $('guestFormTitle').textContent = '编辑宾客';
        $('guestSubmit').textContent = '保存修改';
        $('guestCancel').hidden = false;
        $('guestForm').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
        $('gName').focus();
      });
    });
  }

  function syncRsvpToggle() {
    document.querySelectorAll('.rsvp-btn').forEach(function (b) {
      b.classList.toggle('on', b.dataset.rsvp === ui.rsvpPick);
    });
  }

  function cancelGuestEdit() {
    ui.editingGuest = null;
    $('guestFormTitle').textContent = '添加宾客';
    $('guestSubmit').textContent = '加入名单';
    $('guestCancel').hidden = true;
    $('guestForm').reset();
    ui.rsvpPick = 'pending';
    syncRsvpToggle();
  }

  function submitGuest(ev) {
    ev.preventDefault();
    var name = $('gName').value.trim();
    if (!name) { toast('先写宾客姓名或称呼'); $('gName').focus(); return; }
    var tableRaw = $('gTable').value.trim();
    var table = '';
    if (tableRaw) {
      var tn = parseNum(tableRaw);
      if (!isFinite(tn) || tn <= 0 || tn > 99) { toast('桌号要是 1-99 的数字'); return; }
      table = Math.round(tn);
    }
    var dup = state.guests.some(function (g) { return g.name === name && g.id !== ui.editingGuest; });
    if (dup) { toast('名单里已经有「' + name + '」了'); return; }
    if (ui.editingGuest) {
      var g = null;
      for (var i = 0; i < state.guests.length; i++) if (state.guests[i].id === ui.editingGuest) g = state.guests[i];
      if (g) {
        g.name = name;
        g.side = $('gSide').value;
        g.table = table;
        g.rsvp = ui.rsvpPick;
      }
      toast('已保存修改');
    } else {
      state.guests.push({ id: uid(), name: name, side: $('gSide').value, table: table, rsvp: ui.rsvpPick });
      toast('已加入名单：' + name);
    }
    cancelGuestEdit();
    save();
    renderGuests();
    renderGuestStats();
  }

  /* ---------------- 小结导出 ---------------- */
  function buildSummary() {
    var st = taskStats();
    var gs = guestStatsCalc();
    var wedding = parseDate(state.dateWedding);
    var lines = [];
    lines.push('💒 礼成 · 备婚小结');
    lines.push('——————————————');
    if (wedding) {
      var left = Math.round((wedding - todayMid()) / DAY);
      lines.push('📅 婚期：' + state.dateWedding + (left > 0 ? '（倒计时 ' + left + ' 天）' : left === 0 ? '（就是今天！）' : '（已礼成）'));
    } else {
      lines.push('📅 婚期：未定');
    }
    lines.push('✅ 备婚任务：已完成 ' + st.done + ' / ' + st.total + ' 项（' + (st.total ? Math.round(st.done / st.total * 100) : 0) + '%）');
    PHASES.forEach(function (p) {
      var ps = st.perPhase[p.id];
      lines.push('   · ' + p.title + '：' + ps.done + '/' + ps.total);
    });
    lines.push('');
    var allocSum = 0, actualSum = 0;
    CATS.forEach(function (c) { allocSum += state.budget[c.id].alloc; actualSum += state.budget[c.id].actual; });
    lines.push('💰 预算：总预算 ' + fmtYuan(state.budgetTotal) + '，已分配 ' + fmtYuan(allocSum) + '，已支出 ' + fmtYuan(actualSum));
    CATS.forEach(function (c) {
      var v = state.budget[c.id];
      if (v.alloc || v.actual) {
        var extra = v.alloc > 0 && v.actual > v.alloc ? '（⚠超支 ' + fmtYuan(v.actual - v.alloc) + '）' : '';
        lines.push('   · ' + c.name + '：预算 ' + fmtYuan(v.alloc) + ' / 已花 ' + fmtYuan(v.actual) + extra);
      }
    });
    lines.push('');
    lines.push('🪑 宾客：邀请 ' + gs.total + ' 人 · 出席 ' + gs.yes + ' · 待确认 ' + gs.pending + ' · 缺席 ' + gs.no);
    lines.push('🍽️ 预计桌数：' + gs.tables + ' 桌（按出席+待确认，10 人/桌）');
    lines.push('');
    lines.push('—— 由「礼成 LiCheng」生成 · 一件一件来，不慌');
    return lines.join('\n');
  }

  function copyText(text, okMsg) {
    function done() { toast(okMsg); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); }
      catch (e) { toast('复制失败，请手动长按复制'); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else fallback();
  }

  /* ---------------- 示例 / 重置 ---------------- */
  function loadSample(quiet) {
    var today = todayMid();
    var wedding = new Date(today.getTime() + 232 * DAY);
    var start = new Date(wedding.getTime() - 330 * DAY);
    state.dateWedding = toISO(wedding);
    state.dateStart = toISO(start);
    state.tasks = defaultTasks({
      m12: [true, true, true, true, false],
      m6: [true, true, false, false, false],
      m3: [false, false, false, false, false]
    });
    state.budgetTotal = 200000;
    state.budget = {
      banquet: { alloc: 80000, actual: 20000 },
      decor: { alloc: 28000, actual: 8000 },
      attire: { alloc: 18000, actual: 12500 },
      photo: { alloc: 16000, actual: 3000 },
      makeup: { alloc: 8000, actual: 0 },
      car: { alloc: 4000, actual: 0 },
      candy: { alloc: 6000, actual: 2200 },
      honeymoon: { alloc: 30000, actual: 9800 }
    };
    var G = [
      ['大舅一家', 'hers', 1, 'yes'], ['二姨一家', 'hers', 1, 'yes'], ['小姑一家', 'his', 2, 'yes'],
      ['表姐雯雯', 'hers', 3, 'yes'], ['发小阿超', 'his', 5, 'yes'], ['大学室友老周', 'his', 5, 'yes'],
      ['同事莉莉', 'both', 6, 'yes'], ['同事大鹏', 'both', 6, 'yes'], ['闺蜜小雅', 'hers', 3, 'yes'],
      ['伴郎阿杰', 'his', 4, 'yes'], ['伴娘晓彤', 'hers', 4, 'yes'],
      ['三叔一家', 'his', 2, 'pending'], ['高中同桌', 'hers', 6, 'pending'], ['远房表姑', 'hers', 0, 'pending'],
      ['领导王总', 'his', 7, 'pending'], ['邻居张阿姨', 'both', 7, 'pending'], ['健身房教练', 'both', 0, 'pending'],
      ['初中同学阿雯', 'hers', 6, 'pending'], ['甲方李经理', 'his', 0, 'pending'],
      ['国外表姐', 'hers', 0, 'no'], ['前同事老赵', 'his', 0, 'no'], ['大学辅导员', 'both', 0, 'no']
    ];
    state.guests = G.map(function (g) {
      return { id: uid(), name: g[0], side: g[1], table: g[2] || '', rsvp: g[3] };
    });
    ui.editingGuest = null;
    ui.editingTask = null;
    cancelGuestEdit();
    save();
    renderAll();
    if (!quiet) {
      toast('已载入「示例婚礼」· 倒计时 232 天 💐');
      var el = $('timeline');
      if (el) el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
    }
  }

  function resetAll() {
    state.dateStart = '';
    state.dateWedding = '';
    state.tasks = defaultTasks(null);
    state.budgetTotal = 0;
    state.budget = defaultBudget();
    state.guests = [];
    ui.editingGuest = null;
    ui.editingTask = null;
    cancelGuestEdit();
    save();
    renderAll();
    toast('已清空，从一张干净的清单重新开始');
  }

  /* ---------------- 全量渲染 ---------------- */
  function renderAll() {
    renderCountdown();
    renderPhases();
    renderOverall();
    renderBudgetInputs();
    renderGuests();
    renderGuestStats();
    if (state.dateWedding) $('weddingDate').value = state.dateWedding;
  }

  /* ---------------- toast ---------------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  /* ---------------- 事件绑定 ---------------- */
  function bind() {
    // 婚期
    $('weddingDate').addEventListener('change', function () {
      var v = $('weddingDate').value;
      if (!parseDate(v)) { toast('日期格式不太对，再选一次？'); return; }
      if (!state.dateWedding) {
        // 首次设置婚期：以今天为筹备起点
        state.dateStart = toISO(todayMid());
      }
      state.dateWedding = v;
      save();
      renderCountdown();
      toast('婚期已更新，倒计时重新开始 ⏳');
    });

    // 总预算
    $('totalBudgetInput').addEventListener('input', function () {
      var v = parseNum($('totalBudgetInput').value);
      state.budgetTotal = isFinite(v) && v >= 0 ? Math.round(v) : 0;
      save();
      renderBudgetDerived();
    });
    document.querySelectorAll('.bt-quick .chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        state.budgetTotal = parseInt(chip.dataset.budget, 10);
        $('totalBudgetInput').value = state.budgetTotal;
        save();
        renderBudgetDerived();
        toast('总预算已设为 ' + fmtWan(state.budgetTotal));
      });
    });

    // 宾客表单
    $('guestForm').addEventListener('submit', submitGuest);
    $('guestCancel').addEventListener('click', cancelGuestEdit);
    document.querySelectorAll('.rsvp-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        ui.rsvpPick = b.dataset.rsvp;
        syncRsvpToggle();
      });
    });
    $('guestFilter').querySelectorAll('.chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        $('guestFilter').querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); });
        chip.classList.add('on');
        ui.guestFilter = chip.dataset.f;
        renderGuests();
      });
    });

    // 示例 / 重置 / 导出
    function confirmSample() {
      var hasData = state.guests.length || state.dateWedding;
      if (hasData && !window.confirm('载入示例会覆盖当前所有数据，确定继续吗？')) return false;
      return true;
    }
    $('loadSampleBtn').addEventListener('click', function () { if (confirmSample()) loadSample(false); });
    $('heroSample').addEventListener('click', function () { if (confirmSample()) loadSample(false); });
    $('resetAllBtn').addEventListener('click', function () {
      if (!window.confirm('确定清空全部数据吗？婚期、任务进度、预算、宾客名单都会重置，此操作不可撤销。')) return;
      resetAll();
    });
    function exportSummary() {
      copyText(buildSummary(), '备婚小结已复制，发给另一半吧 📋');
    }
    $('copySummaryBtn').addEventListener('click', exportSummary);
    $('navExport').addEventListener('click', exportSummary);
    $('mnavExport').addEventListener('click', function () {
      $('mnav').classList.remove('open');
      exportSummary();
    });

    // FAQ 手风琴
    document.querySelectorAll('.faq-q').forEach(function (q) {
      q.addEventListener('click', function () {
        var item = q.parentElement;
        var wasOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item').forEach(function (it) {
          it.classList.remove('open');
          it.querySelector('.faq-a').style.maxHeight = '0px';
        });
        if (!wasOpen) {
          item.classList.add('open');
          var a = item.querySelector('.faq-a');
          a.style.maxHeight = a.scrollHeight + 'px';
        }
      });
    });

    // 导航
    var nav = $('topnav');
    window.addEventListener('scroll', function () {
      nav.classList.toggle('scrolled', window.scrollY > 8);
      $('toTop').classList.toggle('show', window.scrollY > 620);
    }, { passive: true });
    $('toTop').addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
    });
    $('navBurger').addEventListener('click', function () {
      $('mnav').classList.toggle('open');
    });
    $('mnav').querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { $('mnav').classList.remove('open'); });
    });

    // scrollspy
    var spyTargets = ['timeline', 'budget', 'guests', 'tips'];
    var spyObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        document.querySelectorAll('.nav-links a').forEach(function (a) {
          a.classList.toggle('active', a.dataset.spy === en.target.id);
        });
      });
    }, { rootMargin: '-30% 0px -55% 0px' });
    spyTargets.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spyObs.observe(el);
    });

    // reveal 动画
    if (!RM && 'IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            obs.unobserve(en.target);
          }
        });
      }, { threshold: 0.08 });
      document.querySelectorAll('.reveal').forEach(function (el) { obs.observe(el); });
    } else {
      document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    }

    // 滚动数字
    document.querySelectorAll('.count').forEach(function (el) {
      var to = parseInt(el.dataset.to, 10) || 0;
      if (RM) { el.textContent = to.toLocaleString('zh-CN'); return; }
      var started = false;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting || started) return;
          started = true;
          io.disconnect();
          var t0 = performance.now();
          var dur = 1300;
          (function tick(now) {
            var p = Math.min(1, (now - t0) / dur);
            var ease = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(to * ease).toLocaleString('zh-CN');
            if (p < 1) requestAnimationFrame(tick);
          })(t0);
        });
      }, { threshold: 0.4 });
      io.observe(el);
    });
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    bind();
    var hasData = load();
    if (!hasData) {
      loadSample(true);
    } else {
      renderAll();
    }
    // 首条 FAQ 默认展开
    var firstFaq = document.querySelector('.faq-item');
    if (firstFaq) {
      firstFaq.classList.add('open');
      var a = firstFaq.querySelector('.faq-a');
      requestAnimationFrame(function () { a.style.maxHeight = a.scrollHeight + 'px'; });
    }
  }

  init();
})();
