/* ============================================================
   拼途 PinTrip · 结伴旅行 AA 分摊计算器
   核心：整数分计算 + 最大余数法份额分配 + 贪心债务简化
   ============================================================ */
(function () {
  'use strict';

  var LS_KEY = 'pintrip-ledger-v1';
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var AV_COLORS = ['#ff6b4a', '#14b8a6', '#8b7cf6', '#e8a50c', '#5aa9e6', '#ff8fab', '#6fcf97', '#b0793f'];
  var CATS = {
    food: { label: '吃', emoji: '🍜', color: '#ff6b4a' },
    stay: { label: '住', emoji: '🏨', color: '#8b7cf6' },
    transit: { label: '行', emoji: '🚄', color: '#14b8a6' },
    fun: { label: '玩', emoji: '🎡', color: '#ffc53d' },
    shop: { label: '买', emoji: '🛍️', color: '#ff8fab' },
    misc: { label: '杂', emoji: '📦', color: '#8b8196' }
  };
  var CURS = {
    CNY: { sym: '¥', name: '人民币', hint: '记账本位币' },
    JPY: { sym: '円', name: '日元', hint: '日本 · JPY' },
    THB: { sym: '฿', name: '泰铢', hint: '泰国 · THB' },
    USD: { sym: '$', name: '美元', hint: '美国 · USD' },
    EUR: { sym: '€', name: '欧元', hint: '欧盟 · EUR' }
  };
  var DEFAULT_RATES = { CNY: 1, JPY: 0.047, THB: 0.21, USD: 7.1, EUR: 7.8 };

  /* ---------------- 状态 ---------------- */
  var state = {
    members: [],
    expenses: [],
    rates: Object.assign({}, DEFAULT_RATES),
    budget: 0
  };
  var ui = {
    payerId: null,
    shareSel: {},
    splitMode: 'equal',
    editingId: null,
    catFilter: 'all'
  };

  function uid() { return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function save() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify({
        members: state.members, expenses: state.expenses, rates: state.rates, budget: state.budget
      }));
    } catch (e) { /* 私密模式等场景静默失败 */ }
  }

  function load() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (!raw) return false;
      var d = JSON.parse(raw);
      if (!d || !Array.isArray(d.members)) return false;
      state.members = d.members;
      state.expenses = Array.isArray(d.expenses) ? d.expenses : [];
      state.rates = Object.assign({}, DEFAULT_RATES, d.rates || {});
      state.budget = typeof d.budget === 'number' ? d.budget : 0;
      return true;
    } catch (e) { return false; }
  }

  /* ---------------- 金额与汇率（分 = 整数计算） ---------------- */
  function toCents(amt, cur) {
    // amt 为外币金额（元），cur 为币种；返回折算后的人民币分（整数）
    var rate = state.rates[cur] || 1;
    return Math.round(amt * rate * 100);
  }
  function fmt(cents) {
    return '¥' + (cents / 100).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmt0(cents) {
    return '¥' + Math.round(cents / 100).toLocaleString('zh-CN');
  }
  function parseNum(str) {
    var v = parseFloat(String(str).replace(/[,\s]/g, ''));
    return isFinite(v) ? v : NaN;
  }

  /* ---------------- 份额分配：最大余数法，保证分毫不差 ---------------- */
  function distribute(totalCents, weights) {
    // weights: [{id, w}]，返回 {id: cents}
    var totalW = weights.reduce(function (s, x) { return s + x.w; }, 0);
    var exact = weights.map(function (x) { return { id: x.id, exact: totalCents * x.w / totalW }; });
    var base = exact.map(function (x) { return { id: x.id, v: Math.floor(x.exact), rem: x.exact - Math.floor(x.exact) }; });
    var sum = base.reduce(function (s, x) { return s + x.v; }, 0);
    var leftover = totalCents - sum;
    base.sort(function (a, b) { return b.rem - a.rem; });
    for (var i = 0; i < leftover; i++) base[i % base.length].v++;
    var out = {};
    base.forEach(function (x) { out[x.id] = x.v; });
    return out;
  }

  /* ---------------- 净额：paid - share ---------------- */
  function computeNets() {
    var nets = {};
    state.members.forEach(function (m) { nets[m.id] = 0; });
    state.expenses.forEach(function (exp) {
      if (nets[exp.payer] !== undefined) nets[exp.payer] += exp.cny;
      exp.shares.forEach(function (sid) {
        if (nets[sid] !== undefined) nets[sid] -= (exp.shareCents[sid] || 0);
      });
    });
    return nets;
  }

  /* ---------------- 贪心债务简化 ---------------- */
  function computeSettlements() {
    var nets = computeNets();
    var debtors = [], creditors = [];
    Object.keys(nets).forEach(function (id) {
      if (nets[id] < 0) debtors.push({ id: id, amt: -nets[id] });
      else if (nets[id] > 0) creditors.push({ id: id, amt: nets[id] });
    });
    debtors.sort(function (a, b) { return b.amt - a.amt; });
    creditors.sort(function (a, b) { return b.amt - a.amt; });
    var txs = [];
    var i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
      var pay = Math.min(debtors[i].amt, creditors[j].amt);
      if (pay > 0) txs.push({ from: debtors[i].id, to: creditors[j].id, cents: pay });
      debtors[i].amt -= pay;
      creditors[j].amt -= pay;
      if (debtors[i].amt <= 0) i++;
      if (creditors[j].amt <= 0) j++;
    }
    return { txs: txs, nets: nets };
  }

  /* ---------------- 成员维度统计 ---------------- */
  function computeMemberStats() {
    var stats = {};
    state.members.forEach(function (m) { stats[m.id] = { total: 0, cats: {} }; });
    state.expenses.forEach(function (exp) {
      exp.shares.forEach(function (sid) {
        if (!stats[sid]) return;
        var c = exp.shareCents[sid] || 0;
        stats[sid].total += c;
        stats[sid].cats[exp.cat] = (stats[sid].cats[exp.cat] || 0) + c;
      });
    });
    return stats;
  }

  function memberById(id) {
    for (var i = 0; i < state.members.length; i++) if (state.members[i].id === id) return state.members[i];
    return null;
  }
  function memberName(id) { var m = memberById(id); return m ? m.name : '？'; }
  function memberColor(m) { return AV_COLORS[m.colorIdx % AV_COLORS.length]; }

  /* ============================================================
     渲染
     ============================================================ */
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* --- 成员 chips --- */
  function renderMembers() {
    $('memberCount').textContent = state.members.length;
    var box = $('memberChips');
    box.innerHTML = '';
    state.members.forEach(function (m) {
      var chip = document.createElement('span');
      chip.className = 'member-chip';
      chip.innerHTML =
        '<span class="mc-av" style="background:' + memberColor(m) + '">' + esc(m.name.slice(0, 1)) + '</span>' +
        esc(m.name) +
        '<button class="mc-x" data-id="' + m.id + '" aria-label="移除 ' + esc(m.name) + '">✕</button>';
      box.appendChild(chip);
    });
    box.querySelectorAll('.mc-x').forEach(function (btn) {
      btn.addEventListener('click', function () { removeMember(btn.dataset.id); });
    });
  }

  function removeMember(id) {
    var m = memberById(id);
    if (!m) return;
    var involved = state.expenses.some(function (e) { return e.payer === id || e.shares.indexOf(id) >= 0; });
    if (involved && !window.confirm('「' + m.name + '」与现有账单有关。移除后其垫付/分摊记录会一并清除，确定吗？')) return;
    state.members = state.members.filter(function (x) { return x.id !== id; });
    state.expenses = state.expenses.filter(function (e) { return e.payer !== id; });
    state.expenses.forEach(function (e) {
      e.shares = e.shares.filter(function (s) { return s !== id; });
      // 重新计算份额
      rebuildShares(e);
    });
    state.expenses = state.expenses.filter(function (e) { return e.shares.length > 0; });
    if (ui.payerId === id) ui.payerId = null;
    delete ui.shareSel[id];
    save();
    renderAll();
    toast('已移除成员「' + m.name + '」');
  }

  function rebuildShares(exp) {
    var weights = exp.shares.map(function (sid) {
      var w = 1;
      if (exp.weights && typeof exp.weights[sid] === 'number') w = exp.weights[sid];
      return { id: sid, w: w };
    });
    exp.shareCents = weights.length ? distribute(exp.cny, weights) : {};
  }

  function addMember(name) {
    name = name.trim();
    if (!name) { toast('先输入昵称再添加'); return false; }
    if (state.members.length >= 8) { toast('最多 8 位成员，再多就得分两辆车了'); return false; }
    if (state.members.some(function (m) { return m.name === name; })) { toast('已经有同名成员啦'); return false; }
    var usedIdx = state.members.map(function (m) { return m.colorIdx; });
    var idx = 0;
    while (usedIdx.indexOf(idx) >= 0 && idx < AV_COLORS.length) idx++;
    if (idx >= AV_COLORS.length) idx = state.members.length % AV_COLORS.length;
    var m = { id: uid(), name: name, colorIdx: idx };
    state.members.push(m);
    ui.payerId = ui.payerId || m.id;
    ui.shareSel[m.id] = true;
    save();
    renderAll();
    return true;
  }

  /* --- 表单选择器（付款人 / 分摊人） --- */
  function renderPickers() {
    var pc = $('payerChips');
    pc.innerHTML = '';
    if (!ui.payerId && state.members.length) ui.payerId = state.members[0].id;
    state.members.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pick-chip' + (ui.payerId === m.id ? ' on payer-on' : '');
      b.innerHTML = '<span class="pc-dot" style="background:' + memberColor(m) + '">' + esc(m.name.slice(0, 1)) + '</span>' + esc(m.name);
      b.addEventListener('click', function () {
        ui.payerId = m.id;
        ui.shareSel[m.id] = true; // 付款人默认参与
        renderPickers();
      });
      pc.appendChild(b);
    });
    if (!state.members.length) {
      pc.innerHTML = '<span class="settle-empty" style="width:100%;border:none;padding:6px">先添加成员</span>';
    }

    var sc = $('shareChips');
    sc.innerHTML = '';
    state.members.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button';
      var on = !!ui.shareSel[m.id];
      b.className = 'pick-chip' + (on ? ' on' : '');
      b.innerHTML = '<span class="pc-dot" style="background:' + memberColor(m) + '">' + esc(m.name.slice(0, 1)) + '</span>' + esc(m.name);
      b.addEventListener('click', function () {
        ui.shareSel[m.id] = !ui.shareSel[m.id];
        renderPickers();
        renderRatioInputs();
      });
      sc.appendChild(b);
    });
    renderRatioInputs();
  }

  var ratioVals = {};
  function renderRatioInputs() {
    var box = $('ratioInputs');
    var hint = $('ratioHint');
    if (ui.splitMode !== 'custom') { box.hidden = true; hint.hidden = true; return; }
    box.hidden = false; hint.hidden = false;
    box.innerHTML = '';
    state.members.filter(function (m) { return ui.shareSel[m.id]; }).forEach(function (m) {
      var item = document.createElement('label');
      item.className = 'ratio-item';
      if (typeof ratioVals[m.id] !== 'number') ratioVals[m.id] = 1;
      item.innerHTML = esc(m.name) + ' <input type="text" inputmode="numeric" data-id="' + m.id + '" value="' + ratioVals[m.id] + '"> 份';
      box.appendChild(item);
    });
    box.querySelectorAll('input').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var v = parseNum(inp.value);
        ratioVals[inp.dataset.id] = isFinite(v) && v > 0 ? v : 1;
      });
    });
  }

  /* --- 账单列表 --- */
  function renderExpenses() {
    var list = $('expList');
    list.innerHTML = '';
    var items = state.expenses.filter(function (e) {
      return ui.catFilter === 'all' || e.cat === ui.catFilter;
    }).slice().reverse();
    $('expCount').textContent = state.expenses.length;
    $('expEmpty').hidden = items.length !== 0;
    var total = state.expenses.reduce(function (s, e) { return s + e.cny; }, 0);
    $('totalSpend').textContent = fmt(total);

    items.forEach(function (e) {
      var cat = CATS[e.cat] || CATS.misc;
      var div = document.createElement('div');
      div.className = 'exp-item' + (ui.editingId === e.id ? ' editing' : '');
      var shareNames = e.shares.map(memberName).join('、');
      var fxLine = '';
      if (e.cur !== 'CNY') {
        fxLine = '<span class="fx-line">' + CURS[e.cur].sym + e.origAmt.toLocaleString('zh-CN') + ' × ' + state.rates[e.cur] + '</span>';
      }
      div.innerHTML =
        '<span class="exp-cat-ic" style="background:' + cat.color + '22">' + cat.emoji + '</span>' +
        '<div class="exp-main">' +
          '<div class="exp-desc">' + esc(e.desc) + '</div>' +
          '<div class="exp-meta">' + esc(memberName(e.payer)) + ' 垫付 · ' + esc(shareNames) + ' 分摊</div>' +
        '</div>' +
        '<div class="exp-amt"><b>' + fmt(e.cny) + '</b>' + fxLine + '</div>' +
        '<div class="exp-ops">' +
          '<button class="op-edit" data-id="' + e.id + '" title="编辑">✏️</button>' +
          '<button class="op-del" data-id="' + e.id + '" title="删除">🗑️</button>' +
        '</div>';
      list.appendChild(div);
    });
    list.querySelectorAll('.op-del').forEach(function (b) {
      b.addEventListener('click', function () { deleteExpense(b.dataset.id); });
    });
    list.querySelectorAll('.op-edit').forEach(function (b) {
      b.addEventListener('click', function () { startEdit(b.dataset.id); });
    });
  }

  function deleteExpense(id) {
    var exp = null;
    state.expenses = state.expenses.filter(function (e) {
      if (e.id === id) { exp = e; return false; }
      return true;
    });
    if (ui.editingId === id) cancelEdit();
    save();
    renderAll();
    if (exp) toast('已删除「' + exp.desc + '」');
  }

  function startEdit(id) {
    var e = null;
    for (var i = 0; i < state.expenses.length; i++) if (state.expenses[i].id === id) e = state.expenses[i];
    if (!e) return;
    ui.editingId = id;
    $('expDesc').value = e.desc;
    $('expCat').value = e.cat;
    $('expAmount').value = e.origAmt;
    $('expCur').value = e.cur;
    ui.payerId = e.payer;
    ui.shareSel = {};
    state.members.forEach(function (m) { ui.shareSel[m.id] = false; });
    e.shares.forEach(function (sid) { ui.shareSel[sid] = true; });
    if (e.weights && Object.keys(e.weights).length) {
      ui.splitMode = 'custom';
      ratioVals = Object.assign({}, e.weights);
    } else {
      ui.splitMode = 'equal';
      ratioVals = {};
    }
    syncSplitToggle();
    $('expFormTitle').textContent = '编辑这笔';
    $('expSubmit').textContent = '保存修改';
    $('expCancel').hidden = false;
    renderPickers();
    renderExpenses();
    updateFxHint();
    $('expForm').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
  }

  function cancelEdit() {
    ui.editingId = null;
    $('expFormTitle').textContent = '记一笔';
    $('expSubmit').textContent = '入账';
    $('expCancel').hidden = true;
    $('expForm').reset();
    $('expCat').value = 'food';
    $('expCur').value = 'CNY';
    ui.splitMode = 'equal';
    ratioVals = {};
    syncSplitToggle();
    renderPickers();
    renderExpenses();
    updateFxHint();
  }

  function syncSplitToggle() {
    document.querySelectorAll('.st-btn').forEach(function (b) {
      b.classList.toggle('on', b.dataset.mode === ui.splitMode);
    });
  }

  /* --- 提交账单 --- */
  function submitExpense(ev) {
    ev.preventDefault();
    var desc = $('expDesc').value.trim();
    var amt = parseNum($('expAmount').value);
    var cur = $('expCur').value;
    var cat = $('expCat').value;

    if (!state.members.length) { toast('先添加成员才能记账'); return; }
    if (!desc) { toast('给这笔账起个名字吧，比如「章鱼烧」'); $('expDesc').focus(); return; }
    if (!isFinite(amt) || amt <= 0) { toast('金额要大于 0 哦'); $('expAmount').focus(); return; }
    if (amt > 100000000) { toast('这笔金额大得离谱，检查一下？'); return; }
    if (!ui.payerId || !memberById(ui.payerId)) { toast('选一下谁付的钱'); return; }
    var shareIds = state.members.filter(function (m) { return ui.shareSel[m.id]; }).map(function (m) { return m.id; });
    if (!shareIds.length) { toast('至少勾选一位分摊人'); return; }

    var cny = toCents(amt, cur);
    if (cny <= 0) { toast('折算后金额太小，还不到一分钱'); return; }

    var weights = null;
    if (ui.splitMode === 'custom') {
      weights = {};
      shareIds.forEach(function (sid) {
        var w = ratioVals[sid];
        if (typeof w !== 'number' || w <= 0) { w = 1; }
        weights[sid] = w;
      });
    }

    var exp = {
      id: ui.editingId || uid(),
      desc: desc,
      cat: cat,
      origAmt: amt,
      cur: cur,
      cny: cny,
      payer: ui.payerId,
      shares: shareIds,
      weights: ui.splitMode === 'custom' ? weights : null,
      ts: Date.now()
    };
    rebuildShares(exp);

    if (ui.editingId) {
      state.expenses = state.expenses.map(function (e) { return e.id === ui.editingId ? exp : e; });
      toast('已保存修改');
    } else {
      state.expenses.push(exp);
      toast('已入账 ' + fmt(exp.cny));
    }
    var wasEditing = !!ui.editingId;
    ui.editingId = null;
    $('expFormTitle').textContent = '记一笔';
    $('expSubmit').textContent = '入账';
    $('expCancel').hidden = true;
    $('expDesc').value = '';
    $('expAmount').value = '';
    if (wasEditing) cancelEdit();
    save();
    renderAll();
  }

  /* --- 结算渲染 --- */
  function renderSettlement() {
    var res = computeSettlements();
    var nb = $('netBars');
    nb.innerHTML = '';
    var maxAbs = 1;
    Object.keys(res.nets).forEach(function (id) { maxAbs = Math.max(maxAbs, Math.abs(res.nets[id])); });
    state.members.forEach(function (m) {
      var net = res.nets[m.id] || 0;
      var row = document.createElement('div');
      row.className = 'net-row';
      var pct = Math.abs(net) / maxAbs * 50;
      var fillStyle = net >= 0
        ? 'left:50%;width:' + pct + '%'
        : 'left:' + (50 - pct) + '%;width:' + pct + '%';
      row.innerHTML =
        '<span class="net-name">' + esc(m.name) + '</span>' +
        '<div class="net-track"><div class="net-fill ' + (net >= 0 ? 'pos' : 'neg') + '" style="' + fillStyle + '"></div></div>' +
        '<span class="net-val ' + (net >= 0 ? 'pos' : 'neg') + '">' + (net >= 0 ? '+' : '−') + fmt(Math.abs(net)).slice(1) + '</span>';
      nb.appendChild(row);
    });

    var sl = $('settleList');
    sl.innerHTML = '';
    var done = $('settleDone');
    var hasExpenses = state.expenses.length > 0;
    if (!hasExpenses) {
      done.hidden = true;
      sl.innerHTML = '<div class="settle-empty">还没有账单。记几笔之后，这里会算出「谁转给谁多少钱」的最少转账方案。</div>';
    } else if (!res.txs.length) {
      done.hidden = false;
    } else {
      done.hidden = true;
      res.txs.forEach(function (tx, i) {
        var from = memberById(tx.from), to = memberById(tx.to);
        var card = document.createElement('div');
        card.className = 'tx-card';
        card.style.animationDelay = (i * 0.07) + 's';
        card.innerHTML =
          '<span class="tx-av" style="background:' + (from ? memberColor(from) : '#999') + '">' + esc(memberName(tx.from).slice(0, 1)) + '</span>' +
          '<span class="tx-arrow">➜</span>' +
          '<span class="tx-av" style="background:' + (to ? memberColor(to) : '#999') + '">' + esc(memberName(tx.to).slice(0, 1)) + '</span>' +
          '<div class="tx-info">' + esc(memberName(tx.from)) + ' 转给 ' + esc(memberName(tx.to)) + '<small>转账完成后双方结清</small></div>' +
          '<span class="tx-amt">' + fmt(tx.cents) + '</span>';
        sl.appendChild(card);
      });
    }
    $('settleNote').textContent = res.txs.length
      ? '共 ' + res.txs.length + ' 笔转账即可全部结清'
      : '';
  }

  /* --- 结算单文本（复制 / 导出） --- */
  function buildSettleText() {
    if (!state.expenses.length) return null;
    var res = computeSettlements();
    var total = state.expenses.reduce(function (s, e) { return s + e.cny; }, 0);
    var stats = computeMemberStats();
    var lines = [];
    lines.push('🧾 拼途 · 旅行结算单');
    lines.push('——————————————');
    lines.push('👥 成员：' + state.members.map(function (m) { return m.name; }).join('、'));
    lines.push('💰 总支出：' + fmt(total) + '（共 ' + state.expenses.length + ' 笔）');
    lines.push('🙋 人均应出：' + fmt(Math.round(total / Math.max(1, state.members.length))) + '（按实际参与分摊）');
    lines.push('');
    lines.push('📋 每人净额：');
    state.members.forEach(function (m) {
      var net = res.nets[m.id] || 0;
      var share = stats[m.id] ? stats[m.id].total : 0;
      lines.push('· ' + m.name + '：应出 ' + fmt(share) + '，净额 ' + (net >= 0 ? '+' : '−') + fmt(Math.abs(net)).slice(1) + (net >= 0 ? '（应收回）' : '（应付出）'));
    });
    lines.push('');
    if (res.txs.length) {
      lines.push('💸 最少转账方案（' + res.txs.length + ' 笔结清）：');
      res.txs.forEach(function (tx, i) {
        lines.push((i + 1) + '. ' + memberName(tx.from) + ' 转给 ' + memberName(tx.to) + ' ' + fmt(tx.cents));
      });
    } else {
      lines.push('✓ 账目已两清，无需转账');
    }
    lines.push('');
    lines.push('—— 由「拼途 PinTrip」生成 · 好好玩，账好算');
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

  function exportSettle() {
    var text = buildSettleText();
    if (!text) { toast('还没有账单，先记几笔吧'); return; }
    copyText(text, '结算单已复制，去群里粘贴吧 📋');
  }

  /* --- 成员统计 + 预算 --- */
  function renderStats() {
    var stats = computeMemberStats();
    var box = $('memberStats');
    box.innerHTML = '';
    if (!state.members.length) {
      box.innerHTML = '<div class="ms-empty">添加成员后，这里会显示每个人的花费与预算进度</div>';
    }
    var budgetCents = state.budget > 0 ? Math.round(state.budget * 100) : 0;
    state.members.forEach(function (m) {
      var st = stats[m.id] || { total: 0 };
      var row = document.createElement('div');
      row.className = 'ms-row';
      var pct = 0, state2 = '', budgetLine = '';
      if (budgetCents > 0) {
        pct = Math.min(100, st.total / budgetCents * 100);
        if (st.total > budgetCents) {
          state2 = 'over';
          budgetLine = '超支 ' + fmt(st.total - budgetCents) + ' · 控制住这只手 🙈';
        } else if (st.total > budgetCents * 0.8) {
          state2 = 'warn';
          budgetLine = '已用 ' + Math.round(st.total / budgetCents * 100) + '% · 接近预算红线';
        } else {
          budgetLine = '已用 ' + Math.round(st.total / budgetCents * 100) + '% · 预算内，稳';
        }
      } else {
        pct = 0;
        budgetLine = '未设人均预算';
      }
      row.innerHTML =
        '<span class="ms-av" style="background:' + memberColor(m) + '">' + esc(m.name.slice(0, 1)) + '</span>' +
        '<div class="ms-main">' +
          '<div class="ms-top"><span class="ms-name">' + esc(m.name) + '</span><span class="ms-amt">' + fmt(st.total) + '</span></div>' +
          '<div class="ms-bar"><div class="ms-bar-fill ' + state2 + '" style="width:' + (budgetCents ? pct : 0) + '%"></div></div>' +
          '<div class="ms-budget-line ' + state2 + '">' + budgetLine + '</div>' +
        '</div>';
      box.appendChild(row);
    });

    // donut 按分类汇总（全员口径）
    var catTotals = {};
    var grand = 0;
    state.expenses.forEach(function (e) {
      catTotals[e.cat] = (catTotals[e.cat] || 0) + e.cny;
      grand += e.cny;
    });
    renderDonut(catTotals, grand);
  }

  function renderDonut(catTotals, grand) {
    var svg = $('donutSvg');
    var r = 52, cx = 65, cy = 65, circ = 2 * Math.PI * r;
    var html = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="rgba(43,35,55,.07)" stroke-width="17"/>';
    var offset = 0;
    var keys = Object.keys(CATS).filter(function (k) { return catTotals[k] > 0; });
    if (grand > 0) {
      keys.forEach(function (k) {
        var frac = catTotals[k] / grand;
        var len = Math.max(0, frac * circ - 1.5);
        html += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + CATS[k].color + '" stroke-width="17" stroke-dasharray="' + len + ' ' + (circ - len) + '" stroke-dashoffset="' + (-offset) + '" stroke-linecap="butt"/>';
        offset += frac * circ;
      });
    }
    svg.innerHTML = html;
    $('donutTotal').textContent = fmt0(grand);
    var leg = $('donutLegend');
    leg.innerHTML = '';
    keys.sort(function (a, b) { return catTotals[b] - catTotals[a]; }).forEach(function (k) {
      var li = document.createElement('li');
      li.innerHTML = '<i class="sw" style="background:' + CATS[k].color + '"></i>' + CATS[k].emoji + ' ' + CATS[k].label +
        '<b>' + fmt0(catTotals[k]) + ' · ' + Math.round(catTotals[k] / grand * 100) + '%</b>';
      leg.appendChild(li);
    });
    if (!keys.length) {
      leg.innerHTML = '<li style="color:var(--ink-3)">记一笔之后，这里会显示分类占比</li>';
    }
  }

  /* --- 汇率面板 --- */
  function renderRates() {
    var box = $('ratesRows');
    box.innerHTML = '';
    Object.keys(CURS).forEach(function (cur) {
      if (cur === 'CNY') return;
      var row = document.createElement('div');
      row.className = 'rate-row';
      var c = CURS[cur];
      row.innerHTML =
        '<span class="rate-sym" style="background:' + ({ JPY: '#ffe3d9', THB: '#d7f5f0', USD: '#e4edff', EUR: '#f3e9ff' }[cur] || '#eee') + '">' + c.sym + '</span>' +
        '<div class="rate-name">' + c.name + '<small>' + c.hint + '</small></div>' +
        '<label class="rate-input">1 ' + c.sym + ' = <input type="text" inputmode="decimal" data-cur="' + cur + '" value="' + state.rates[cur] + '" aria-label="' + c.name + '汇率"> ¥</label>';
      box.appendChild(row);
    });
    box.querySelectorAll('input').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var v = parseNum(inp.value);
        if (!isFinite(v) || v <= 0) {
          inp.value = state.rates[inp.dataset.cur];
          toast('汇率得是大于 0 的数字');
          return;
        }
        state.rates[inp.dataset.cur] = v;
        // 重算所有该币种账单的折算与份额
        state.expenses.forEach(function (e) {
          if (e.cur === inp.dataset.cur) {
            e.cny = toCents(e.origAmt, e.cur);
            rebuildShares(e);
          }
        });
        save();
        renderAll();
        toast('汇率已更新，账目重新折算完成');
      });
    });
    updateConv();
  }

  function updateConv() {
    var amt = parseNum($('convAmt').value);
    var cur = $('convCur').value;
    if (!isFinite(amt) || amt < 0) {
      $('convOut').textContent = '¥--.--';
      $('convSub').textContent = '';
      return;
    }
    var cents = toCents(amt, cur);
    $('convOut').textContent = fmt(cents);
    $('convSub').textContent = '汇率 1 ' + CURS[cur].sym + ' = ¥' + state.rates[cur] + ' · ' + CURS[cur].name;
  }

  function updateFxHint() {
    var cur = $('expCur').value;
    var hint = $('expFxHint');
    if (cur === 'CNY') {
      hint.innerHTML = '人民币账单直接入账，无需折算';
    } else {
      hint.innerHTML = '将按汇率 <b>1 ' + CURS[cur].sym + ' = ¥' + state.rates[cur] + '</b> 折算成人民币入账（下方可改汇率）';
    }
  }

  /* ---------------- 示例行程 ---------------- */
  function loadSample(quiet) {
    var names = ['阿哲', '小满', '西西', '大鹏'];
    state.members = names.map(function (n, i) { return { id: 'demo-' + i, name: n, colorIdx: i }; });
    state.rates = Object.assign({}, DEFAULT_RATES);
    state.budget = 6000;
    function mk(desc, cat, amt, cur, payerIdx, shareIdxs, weightsArr) {
      var shares = shareIdxs.map(function (i) { return 'demo-' + i; });
      var weights = null;
      if (weightsArr) {
        weights = {};
        shareIdxs.forEach(function (si, k) { weights['demo-' + si] = weightsArr[k]; });
      }
      var exp = {
        id: uid(), desc: desc, cat: cat, origAmt: amt, cur: cur,
        cny: toCents(amt, cur), payer: 'demo-' + payerIdx, shares: shares, weights: weights, ts: Date.now()
      };
      rebuildShares(exp);
      return exp;
    }
    state.expenses = [
      mk('关西机场→京都 JR 特急', 'transit', 14520, 'JPY', 0, [0, 1, 2, 3]),
      mk('町屋民宿两晚', 'stay', 52000, 'JPY', 1, [0, 1, 2, 3]),
      mk('一兰拉面宵夜', 'food', 5680, 'JPY', 0, [0, 1, 2, 3]),
      mk('清水寺门票+抽签', 'fun', 1600, 'JPY', 2, [0, 1, 2, 3]),
      mk('嵯峨野小火车', 'fun', 3520, 'JPY', 3, [0, 1, 2, 3]),
      mk('锦市场海鲜饭', 'food', 8400, 'JPY', 1, [0, 1, 2]),
      mk('环球影城门票', 'fun', 34400, 'JPY', 2, [0, 2, 3]),
      mk('药妆店扫货（公物）', 'shop', 9800, 'JPY', 1, [0, 1, 2, 3]),
      mk('和服体验（西西+小满）', 'fun', 11000, 'JPY', 2, [1, 2]),
      mk('大阪烧散伙饭', 'food', 7200, 'JPY', 3, [0, 1, 2, 3], [1, 1, 2, 1]),
      mk('机场大巴返程', 'transit', 6200, 'JPY', 0, [0, 1, 2, 3]),
      mk('移动 WiFi 全程', 'misc', 310, 'CNY', 3, [0, 1, 2, 3])
    ];
    ui.payerId = 'demo-0';
    ui.shareSel = {};
    state.members.forEach(function (m) { ui.shareSel[m.id] = true; });
    ui.editingId = null;
    $('budgetInput').value = state.budget;
    save();
    renderAll();
    if (!quiet) {
      toast('已加载「京都大阪 4 人 5 日」示例行程 🎒');
      var el = $('settleCard');
      if (el) el.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
    }
  }

  /* ---------------- 全量渲染 ---------------- */
  function renderAll() {
    renderMembers();
    renderPickers();
    renderExpenses();
    renderSettlement();
    renderStats();
    renderRates();
    updateFxHint();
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
    $('memberAddBtn').addEventListener('click', function () {
      if (addMember($('memberInput').value)) $('memberInput').value = '';
      $('memberInput').focus();
    });
    $('memberInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); $('memberAddBtn').click(); }
    });

    $('expForm').addEventListener('submit', submitExpense);
    $('expCancel').addEventListener('click', cancelEdit);
    $('expCur').addEventListener('change', updateFxHint);

    document.querySelectorAll('.st-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        ui.splitMode = b.dataset.mode;
        syncSplitToggle();
        renderRatioInputs();
      });
    });

    $('catFilter').querySelectorAll('.chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        $('catFilter').querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); });
        chip.classList.add('on');
        ui.catFilter = chip.dataset.cat;
        renderExpenses();
      });
    });

    $('clearExpenses').addEventListener('click', function () {
      if (!state.expenses.length) { toast('账单本来就是空的'); return; }
      if (!window.confirm('确定清空全部 ' + state.expenses.length + ' 笔账单吗？此操作不可撤销。')) return;
      state.expenses = [];
      cancelEdit();
      save();
      renderAll();
      toast('账单已清空');
    });

    $('copySettle').addEventListener('click', exportSettle);
    $('navExport').addEventListener('click', exportSettle);
    $('mnavExport').addEventListener('click', function () {
      $('mnav').classList.remove('open');
      exportSettle();
    });

    $('loadSample').addEventListener('click', function () {
      if (state.expenses.length && !window.confirm('加载示例会覆盖当前账本，确定继续吗？')) return;
      loadSample(false);
    });
    $('heroDemo').addEventListener('click', function () {
      if (state.expenses.length && !window.confirm('加载示例会覆盖当前账本，确定继续吗？')) return;
      loadSample(false);
    });

    $('budgetInput').addEventListener('change', function () {
      var v = parseNum($('budgetInput').value);
      if (!isFinite(v) || v <= 0) {
        state.budget = 0;
        $('budgetInput').value = '';
      } else {
        state.budget = v;
      }
      save();
      renderStats();
      if (state.budget) toast('人均预算已设为 ' + fmt(Math.round(state.budget * 100)));
    });

    // 汇率速算
    $('convAmt').addEventListener('input', updateConv);
    $('convCur').addEventListener('change', updateConv);
    $('convQuick').querySelectorAll('.chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        $('convAmt').value = chip.dataset.amt;
        $('convQuick').querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); });
        chip.classList.add('on');
        updateConv();
      });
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
    var spyTargets = ['tool', 'rates', 'budget', 'tips'];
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
    if (!hasData || !state.members.length) {
      // 首次访问直接加载示例行程，让页面「活」起来
      loadSample(true);
    } else {
      $('budgetInput').value = state.budget || '';
      // 恢复默认勾选
      state.members.forEach(function (m) { ui.shareSel[m.id] = true; });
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
