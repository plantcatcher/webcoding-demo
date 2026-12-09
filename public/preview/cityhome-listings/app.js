/* ============ 澄家找房 · app.js ============ */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 房源数据（全部虚构） ---------- */
  var HOUSES = [
    { id: 1, community: '江屿原著', zone: '滨江区', metro: ['2号线', '4号线'], layout: '3室2厅2卫', rooms: 3, plan: 'B',
      area: 118, price: 385, face: '南', year: 2019, floor: '中层/32层', elevator: true,
      tags: ['满五唯一', '近地铁', '精装', '有电梯'], extra: ['江景'], isNew: true, drop: 0,
      agent: { name: '林小满', c1: '#1668dc', c2: '#0fb5c9' },
      desc: '一线江景横厅，主卧带独立卫浴，楼下就是滨江绿道。' },
    { id: 2, community: '银杏里', zone: '望潮区', metro: ['1号线'], layout: '2室2厅1卫', rooms: 2, plan: 'A',
      area: 89, price: 268, face: '南北', year: 2012, floor: '高层/18层', elevator: true,
      tags: ['学区房', '满五唯一', '有电梯'], extra: [], isNew: false, drop: 12,
      agent: { name: '周砚秋', c1: '#8a5fd0', c2: '#1668dc' },
      desc: '对口望潮实验小学，南北通透西边套，秋天开窗满院银杏。' },
    { id: 3, community: '澄湾壹号院', zone: '滨江区', metro: ['4号线'], layout: '4室2厅2卫', rooms: 4, plan: 'D',
      area: 143, price: 512, face: '南', year: 2021, floor: '低层/28层', elevator: true,
      tags: ['近地铁', '精装', '有电梯'], extra: ['江景'], isNew: true, drop: 0,
      agent: { name: '林小满', c1: '#1668dc', c2: '#0fb5c9' },
      desc: '次新改善四房，双套房设计，开发商精装未入住。' },
    { id: 4, community: '梧桐语墅', zone: '云麓区', metro: ['7号线'], layout: '4室2厅3卫', rooms: 4, plan: 'E',
      area: 168, price: 598, face: '南北', year: 2016, floor: '低层/11层', elevator: true,
      tags: ['学区房', '满五唯一', '有电梯'], extra: ['洋房', '带车位'], isNew: false, drop: 0,
      agent: { name: '陈默白', c1: '#22a06b', c2: '#0fb5c9' },
      desc: '电梯洋房一梯两户，带产权车位，梧桐树影里的安静楼层。' },
    { id: 5, community: '栖云里', zone: '栖云区', metro: ['2号线'], layout: '2室1厅1卫', rooms: 2, plan: 'C',
      area: 72, price: 156, face: '南', year: 2008, floor: '中层/6层', elevator: false,
      tags: ['满五唯一', '近地铁'], extra: [], isNew: false, drop: 5,
      agent: { name: '苏晚舟', c1: '#f6a33c', c2: '#e8543f' },
      desc: '地铁口三百米的老牌生活区，菜场、书店、糖水铺一应俱全。' },
    { id: 6, community: '拾光里', zone: '城南区', metro: ['1号线', '7号线'], layout: '1室1厅1卫', rooms: 1, plan: 'C',
      area: 56, price: 128, face: '东', year: 2015, floor: '高层/24层', elevator: true,
      tags: ['近地铁', '精装', '有电梯'], extra: ['小户型'], isNew: false, drop: 0,
      agent: { name: '周砚秋', c1: '#8a5fd0', c2: '#1668dc' },
      desc: '双地铁换乘站上盖，精装小户拎包入住，年轻人的第一套房。' },
    { id: 7, community: '云麓书院府', zone: '云麓区', metro: ['7号线'], layout: '3室2厅1卫', rooms: 3, plan: 'B',
      area: 98, price: 315, face: '南北', year: 2014, floor: '中层/18层', elevator: true,
      tags: ['学区房', '满五唯一', '有电梯'], extra: [], isNew: false, drop: 0,
      agent: { name: '陈默白', c1: '#22a06b', c2: '#0fb5c9' },
      desc: '书院路老牌学区房，得房率高，客厅能放下整面书墙。' },
    { id: 8, community: '望潮湾畔', zone: '望潮区', metro: ['2号线'], layout: '3室2厅2卫', rooms: 3, plan: 'B',
      area: 109, price: 342, face: '南', year: 2017, floor: '高层/33层', elevator: true,
      tags: ['满五唯一', '有电梯', '精装'], extra: ['江景'], isNew: false, drop: 8,
      agent: { name: '林小满', c1: '#1668dc', c2: '#0fb5c9' },
      desc: '高层望潮视野，傍晚能看见整条江的碎金。业主置换急售。' },
    { id: 9, community: '青梧坊', zone: '城南区', metro: ['4号线'], layout: '2室2厅1卫', rooms: 2, plan: 'A',
      area: 83, price: 142, face: '西南', year: 2005, floor: '低层/7层', elevator: false,
      tags: ['满五唯一'], extra: [], isNew: false, drop: 0,
      agent: { name: '苏晚舟', c1: '#f6a33c', c2: '#e8543f' },
      desc: '老城烟火气最浓的坊巷，总价门槛低，适合刚需上车。' },
    { id: 10, community: '滨江天境', zone: '滨江区', metro: ['2号线'], layout: '4室2厅2卫', rooms: 4, plan: 'E',
      area: 156, price: 688, face: '南北', year: 2022, floor: '高层/42层', elevator: true,
      tags: ['精装', '有电梯', '近地铁'], extra: ['大平层', '江景'], isNew: true, drop: 0,
      agent: { name: '陈默白', c1: '#22a06b', c2: '#0fb5c9' },
      desc: '42 层云端大平层，270° 环幕江景，澄江天际线触手可及。' },
    { id: 11, community: '鹿鸣雅苑', zone: '栖云区', metro: ['1号线'], layout: '3室1厅1卫', rooms: 3, plan: 'B',
      area: 92, price: 226, face: '东南', year: 2010, floor: '中层/15层', elevator: true,
      tags: ['学区房', '有电梯'], extra: [], isNew: false, drop: 6,
      agent: { name: '苏晚舟', c1: '#f6a33c', c2: '#e8543f' },
      desc: '栖云二小步行八分钟，东南向采光好，业主已购新房诚心让价。' },
    { id: 12, community: '澄心家园', zone: '栖云区', metro: ['4号线', '7号线'], layout: '2室1厅1卫', rooms: 2, plan: 'C',
      area: 68, price: 118, face: '北', year: 2002, floor: '中层/6层', elevator: false,
      tags: ['满五唯一', '近地铁'], extra: ['小户型'], isNew: false, drop: 0,
      agent: { name: '周砚秋', c1: '#8a5fd0', c2: '#1668dc' },
      desc: '双地铁交汇的成熟社区，总价百万出头，租金回报率高。' }
  ];

  var METRO_COLORS = { '1号线': '#e8543f', '2号线': '#1668dc', '4号线': '#22a06b', '7号线': '#8a5fd0' };
  var ZONES = ['滨江区', '望潮区', '栖云区', '云麓区', '城南区'];
  var METROS = ['1号线', '2号线', '4号线', '7号线'];
  var ROOM_OPTS = ['1室', '2室', '3室', '4室'];
  var AREA_OPTS = [
    { label: '70㎡以下', min: 0, max: 70 },
    { label: '70-90㎡', min: 70, max: 90 },
    { label: '90-110㎡', min: 90, max: 110 },
    { label: '110-140㎡', min: 110, max: 140 },
    { label: '140㎡以上', min: 140, max: 9999 }
  ];
  var FACES = ['南北', '南', '东南', '西南', '东', '北'];
  var TAGS = ['满五唯一', '近地铁', '学区房', '精装', '有电梯'];

  /* ---------- 筛选状态 ---------- */
  var state = {
    zones: [], metros: [], rooms: [], areas: [], faces: [], tags: [],
    priceMin: 80, priceMax: 800, kw: '', sort: 'default', view: 'grid'
  };
  var faved = {};
  var cmpList = [];

  /* ---------- 工具 ---------- */
  function $(s) { return document.querySelector(s); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function unitPrice(h) { return Math.round(h.price * 10000 / h.area); }
  function fmtWan(n) { return n >= 10000 ? (n / 10000).toFixed(2).replace(/\.?0+$/, '') + ' 亿' : n + ' 万'; }
  function toast(msg) {
    var t = el('div', 'toast', msg);
    $('#toastWrap').appendChild(t);
    setTimeout(function () { t.remove(); }, 2500);
  }

  /* ==================================================
     参数化 SVG 户型图生成器 —— 5 种制式
     每套房源带一个配色 palette 索引，客厅地板色随变
     ================================================== */
  var PALETTES = [
    { floor: '#dcecff', accent: '#1668dc' }, { floor: '#dff5f0', accent: '#0f9b8e' },
    { floor: '#fdeed8', accent: '#e0882a' }, { floor: '#ece6fb', accent: '#8a5fd0' },
    { floor: '#e3f3ff', accent: '#0fb5c9' }, { floor: '#fdeaea', accent: '#e8543f' }
  ];
  var WALL = '#3c5570', WALL_W = 5, WIN = '#79b6f2';

  // 每个制式：墙体轮廓 + 房间分隔 + 房间标签 + 门弧 + 窗
  // 画布 300x210，外墙内缩 12px
  function roomRect(x, y, w, h, fill, label, lx, ly) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"/>' +
      '<text x="' + (lx || x + w / 2) + '" y="' + (ly || y + h / 2 + 3) + '" font-size="11" fill="#5b6f8a" text-anchor="middle" font-weight="600">' + label + '</text>';
  }
  function wallLine(x1, y1, x2, y2) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + WALL + '" stroke-width="' + WALL_W + '" stroke-linecap="square"/>';
  }
  function doorArc(x, y, r, start) {
    // start: 0 右下, 1 左下, 2 左上, 3 右上 —— 四分圆摆门
    var pts = [[r, 0, 0, r], [0, 0, -r, r], [-r, 0, 0, -r], [0, 0, r, -r]][start];
    var cx = x + pts[0], cy = y + pts[1], ex = x + pts[2], ey = y + pts[3];
    return '<path d="M ' + cx + ' ' + cy + ' A ' + r + ' ' + r + ' 0 0 1 ' + ex + ' ' + ey +
      '" fill="none" stroke="#8ba3c0" stroke-width="1.3" stroke-dasharray="2.5,2"/>' +
      '<line x1="' + x + '" y1="' + y + '" x2="' + ex + '" y2="' + ey + '" stroke="#8ba3c0" stroke-width="2.4"/>';
  }
  function winMark(x, y, w, horiz) {
    if (horiz) return '<rect x="' + x + '" y="' + (y - 1.5) + '" width="' + w + '" height="3" fill="' + WIN + '"/>';
    return '<rect x="' + (x - 1.5) + '" y="' + y + '" width="3" height="' + w + '" fill="' + WIN + '"/>';
  }
  function bathDetail(x, y, w, h) {
    var s = '';
    for (var i = 1; i < 3; i++) s += '<line x1="' + (x + w / 3 * i) + '" y1="' + y + '" x2="' + (x + w / 3 * i) + '" y2="' + (y + h) + '" stroke="#c8ddf2" stroke-width=".8"/>';
    for (var j = 1; j < 3; j++) s += '<line x1="' + x + '" y1="' + (y + h / 3 * j) + '" x2="' + (x + w) + '" y2="' + (y + h / 3 * j) + '" stroke="#c8ddf2" stroke-width=".8"/>';
    return s;
  }
  function compass(x, y) {
    return '<g transform="translate(' + x + ',' + y + ')">' +
      '<circle r="10" fill="#fff" stroke="#c8d6e8" stroke-width="1"/>' +
      '<path d="M0 6 L3 -3 L0 -6 L-3 -3 Z" fill="' + '#e8543f' + '"/>' +
      '<text y="-12" font-size="8" fill="#7c8ca3" text-anchor="middle" font-weight="700">北</text></g>';
  }

  function planSVG(h, small) {
    var pal = PALETTES[h.id % PALETTES.length];
    var s = '';
    var OX = 16, OY = 14, OW = 268, OH = 182; // 外框
    var xr = OX + OW, yb = OY + OH;
    // 地板基调
    s += '<rect x="' + OX + '" y="' + OY + '" width="' + OW + '" height="' + OH + '" fill="#fbfdff"/>';

    if (h.plan === 'A') {
      // 两室两厅一卫：左上客厅、右上餐厨、下方双卧
      s += roomRect(OX, OY, 150, 96, pal.floor, '客厅');
      s += roomRect(166, OY, 118, 46, '#fdf3e3', '厨房');
      s += roomRect(166, 60, 118, 50, '#e8f1fb', '卫生间');
      s += roomRect(OX, 110, 130, 86, '#f6f0e8', '主卧');
      s += roomRect(146, 110, 138, 86, '#f6f0e8', '次卧');
      s += wallLine(166, OY, 166, yb); // 右列分隔
      s += wallLine(OX, 110, 166, 110); // 客厅/卧室
      s += wallLine(166, 60, xr, 60);   // 厨房/卫生间
      s += wallLine(146, 110, 146, yb); // 双卧
      s += doorArc(120, 110, 20, 0) + doorArc(170, 110, 18, 3) + doorArc(200, 60, 16, 3);
      s += winMark(50, OY, 70, true) + winMark(OX, 130, 44, false) + winMark(180, yb, 60, true);
    } else if (h.plan === 'B') {
      // 三室两厅两卫：大竖厅 + 右侧三开间
      s += roomRect(OX, OY, 120, 110, pal.floor, '客厅');
      s += roomRect(OX, 124, 120, 72, '#fdf3e3', '餐厅');
      s += roomRect(136, OY, 72, 52, '#fdf3e3', '厨房');
      s += roomRect(208, OY, 76, 52, '#e8f1fb', '主卫');
      s += roomRect(136, 52, 72, 58, '#e8f1fb', '次卫');
      s += roomRect(208, 52, 76, 58, '#f6f0e8', '书房');
      s += roomRect(136, 110, 74, 86, '#f6f0e8', '主卧');
      s += roomRect(210, 110, 74, 86, '#f6f0e8', '次卧');
      s += wallLine(136, OY, 136, yb);
      s += wallLine(OX, 124, 136, 124);
      s += wallLine(136, 52, xr, 52);
      s += wallLine(136, 110, xr, 110);
      s += wallLine(208, OY, 208, 110);
      s += wallLine(210, 110, 210, yb);
      s += doorArc(110, 124, 18, 0) + doorArc(150, 110, 16, 3) + doorArc(222, 110, 16, 3) + doorArc(140, 52, 14, 1);
      s += winMark(30, OY, 66, true) + winMark(OX, 140, 40, false) + winMark(150, yb, 44, true) + winMark(226, yb, 44, true);
      s += bathDetail(208, OY, 76, 52) + bathDetail(136, 52, 72, 58);
    } else if (h.plan === 'C') {
      // 紧凑小户：一厅一室or两室
      if (h.rooms === 1) {
        s += roomRect(OX, OY, 160, 110, pal.floor, '客厅');
        s += roomRect(176, OY, 108, 52, '#fdf3e3', '厨房');
        s += roomRect(176, 52, 108, 58, '#e8f1fb', '卫生间');
        s += roomRect(OX, 110, 170, 86, '#f6f0e8', '卧室');
        s += roomRect(180, 110, 104, 86, '#eef4fb', '阳台');
        s += wallLine(176, OY, 176, yb);
        s += wallLine(OX, 110, 176, 110);
        s += wallLine(176, 52, xr, 52);
        s += wallLine(180, 110, 180, yb);
        s += doorArc(130, 110, 18, 0) + doorArc(186, 52, 14, 3);
        s += winMark(40, OY, 80, true) + winMark(200, yb, 60, true);
        s += bathDetail(176, 52, 108, 58);
      } else {
        s += roomRect(OX, OY, 130, 100, pal.floor, '客厅');
        s += roomRect(146, OY, 138, 48, '#fdf3e3', '厨房');
        s += roomRect(146, 48, 138, 52, '#e8f1fb', '卫生间');
        s += roomRect(OX, 100, 130, 96, '#f6f0e8', '主卧');
        s += roomRect(130, 100, 154, 96, '#f6f0e8', '次卧');
        s += wallLine(146, OY, 146, 100);
        s += wallLine(OX, 100, xr, 100);
        s += wallLine(146, 48, xr, 48);
        s += wallLine(130, 100, 130, yb);
        s += doorArc(104, 100, 18, 0) + doorArc(150, 100, 16, 3) + doorArc(190, 48, 14, 3);
        s += winMark(36, OY, 60, true) + winMark(OX, 120, 46, false) + winMark(160, yb, 66, true);
        s += bathDetail(146, 48, 138, 52);
      }
    } else if (h.plan === 'D') {
      // 四室两厅两卫：横厅 + 四开间
      s += roomRect(OX, OY, 150, 100, pal.floor, '横厅');
      s += roomRect(166, OY, 118, 48, '#fdf3e3', '厨房');
      s += roomRect(166, 48, 118, 52, '#e8f1fb', '卫生间');
      s += roomRect(OX, 100, 76, 96, '#f6f0e8', '主卧');
      s += roomRect(92, 100, 74, 96, '#f6f0e8', '次卧');
      s += roomRect(166, 100, 60, 96, '#f6f0e8', '次卧');
      s += roomRect(226, 100, 58, 96, '#eef4fb', '书房');
      s += wallLine(166, OY, 166, yb);
      s += wallLine(OX, 100, 166, 100);
      s += wallLine(166, 48, xr, 48);
      s += wallLine(92, 100, 92, yb);
      s += wallLine(226, 100, 226, yb);
      s += wallLine(166, 100, xr, 100);
      s += doorArc(110, 100, 18, 0) + doorArc(170, 100, 15, 3) + doorArc(230, 100, 15, 3) + doorArc(196, 48, 14, 3);
      s += winMark(36, OY, 78, true) + winMark(OX, 118, 46, false) + winMark(100, yb, 46, true) + winMark(232, yb, 40, true);
      s += bathDetail(166, 48, 118, 52);
    } else {
      // E 大平层/洋房：宽厅 + 套房主卧
      s += roomRect(OX, OY, 180, 96, pal.floor, '宽厅');
      s += roomRect(196, OY, 88, 46, '#fdf3e3', '厨房');
      s += roomRect(196, 46, 88, 50, '#e8f1fb', '客卫');
      s += roomRect(OX, 96, 96, 100, '#f6f0e8', '主卧套房');
      s += roomRect(112, 96, 60, 46, '#e8f1fb', '主卫');
      s += roomRect(112, 142, 60, 54, '#f6f0e8', '次卧');
      s += roomRect(172, 96, 56, 100, '#f6f0e8', '次卧');
      s += roomRect(228, 96, 56, 100, '#eef4fb', '书房');
      s += wallLine(196, OY, 196, 96);
      s += wallLine(OX, 96, xr, 96);
      s += wallLine(196, 46, xr, 46);
      s += wallLine(112, 96, 112, yb);
      s += wallLine(112, 142, 172, 142);
      s += wallLine(172, 96, 172, yb);
      s += wallLine(228, 96, 228, yb);
      s += doorArc(96, 96, 18, 0) + doorArc(176, 96, 15, 3) + doorArc(232, 96, 15, 3) + doorArc(116, 142, 13, 2);
      s += winMark(40, OY, 96, true) + winMark(OX, 116, 50, false) + winMark(180, yb, 40, true) + winMark(236, yb, 36, true);
      s += bathDetail(112, 96, 60, 46) + bathDetail(196, 46, 88, 50);
    }

    // 外墙描边
    s += '<rect x="' + OX + '" y="' + OY + '" width="' + OW + '" height="' + OH + '" fill="none" stroke="' + WALL + '" stroke-width="' + (WALL_W + 1) + '"/>';
    // 指南针置于画布右下角的墙外留白，面积标注居中
    s += compass(272, 198);
    s += '<text x="150" y="213" font-size="10" fill="#9aabbf" text-anchor="middle" font-weight="600">' + h.layout + ' · ' + h.area + '㎡</text>';

    return '<svg viewBox="0 0 300 ' + (small ? 150 : 222) + '" ' + (small ? 'preserveAspectRatio="xMidYMid slice"' : '') +
      ' role="img" aria-label="' + h.community + '户型图">' + s + '</svg>';
  }

  /* ---------- 筛选 chips 渲染 ---------- */
  function buildChips(containerId, items, key, clsFn) {
    var box = $(containerId);
    box.innerHTML = '';
    items.forEach(function (it) {
      var label = typeof it === 'string' ? it : it.label;
      var b = el('button', 'chip', label);
      b.dataset.v = label;
      if (clsFn) clsFn(b, label);
      b.addEventListener('click', function () {
        var arr = state[key];
        var i = arr.indexOf(label);
        if (i >= 0) arr.splice(i, 1); else arr.push(label);
        b.classList.toggle('on');
        renderAll();
      });
      box.appendChild(b);
    });
  }
  buildChips('#zoneChips', ZONES, 'zones');
  buildChips('#metroChips', METROS, 'metros', function (b, label) {
    var n = label.charAt(0);
    b.classList.add('metro-c');
    b.dataset.line = n;
    b.innerHTML = '<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + METRO_COLORS[label] + ';margin-right:5px"></span>' + label;
    b.addEventListener('click', function () {
      // 彩色激活态：本监听器注册在主切换之前，需延迟到主监听器跑完再读状态
      setTimeout(function () {
        b.classList.toggle('metro-' + n, b.classList.contains('on'));
      }, 0);
    });
  });
  buildChips('#roomChips', ROOM_OPTS, 'rooms');
  buildChips('#areaChips', AREA_OPTS, 'areas');
  buildChips('#faceChips', FACES, 'faces');
  buildChips('#tagChips', TAGS, 'tags');

  /* ---------- 双滑块 ---------- */
  var pMin = $('#priceMin'), pMax = $('#priceMax'), drFill = $('#drFill'), priceLabel = $('#priceLabel');
  var GAP = 30;
  function syncPrice(fromMin) {
    var lo = +pMin.value, hi = +pMax.value;
    if (hi - lo < GAP) {
      if (fromMin) { lo = hi - GAP; pMin.value = lo; }
      else { hi = lo + GAP; pMax.value = hi; }
    }
    state.priceMin = lo; state.priceMax = hi;
    var min = +pMin.min, max = +pMin.max;
    var lp = (lo - min) / (max - min) * 100, rp = (hi - min) / (max - min) * 100;
    drFill.style.left = lp + '%';
    drFill.style.width = (rp - lp) + '%';
    priceLabel.textContent = lo + '万 – ' + (hi >= 800 ? '800万以上' : hi + '万');
    renderAll();
  }
  pMin.addEventListener('input', function () { syncPrice(true); });
  pMax.addEventListener('input', function () { syncPrice(false); });

  /* ---------- 过滤逻辑 ---------- */
  function matches(h) {
    if (state.zones.length && state.zones.indexOf(h.zone) < 0) return false;
    if (state.metros.length && !state.metros.some(function (m) { return h.metro.indexOf(m) >= 0; })) return false;
    if (h.price < state.priceMin || (state.priceMax < 800 && h.price > state.priceMax)) return false;
    if (state.rooms.length && state.rooms.indexOf(h.rooms + '室') < 0) return false;
    if (state.areas.length) {
      var ok = state.areas.some(function (label) {
        var opt = AREA_OPTS.filter(function (o) { return o.label === label; })[0];
        if (opt.label === '70㎡以下') return h.area < 70;
        if (opt.label === '140㎡以上') return h.area >= 140;
        return h.area >= opt.min && h.area < opt.max;
      });
      if (!ok) return false;
    }
    if (state.faces.length && state.faces.indexOf(h.face) < 0) return false;
    if (state.tags.length) {
      var hit = state.tags.every(function (t) {
        if (t === '有电梯') return h.elevator;
        return h.tags.indexOf(t) >= 0;
      });
      if (!hit) return false;
    }
    if (state.kw) {
      var hay = h.community + h.zone + h.layout + h.tags.join('') + h.extra.join('') + h.desc + '地铁';
      if (state.kw === '地铁') {
        if (!h.metro.length) return false;
      } else if (state.kw === '学区') {
        if (h.tags.indexOf('学区房') < 0) return false;
      } else if (state.kw === '满五') {
        if (h.tags.indexOf('满五唯一') < 0) return false;
      } else if (hay.indexOf(state.kw) < 0) return false;
    }
    return true;
  }

  function sortHouses(list) {
    var s = state.sort;
    var arr = list.slice();
    if (s === 'priceAsc') arr.sort(function (a, b) { return a.price - b.price; });
    else if (s === 'priceDesc') arr.sort(function (a, b) { return b.price - a.price; });
    else if (s === 'unitAsc') arr.sort(function (a, b) { return unitPrice(a) - unitPrice(b); });
    else if (s === 'areaDesc') arr.sort(function (a, b) { return b.area - a.area; });
    else if (s === 'yearDesc') arr.sort(function (a, b) { return b.year - a.year; });
    else arr.sort(function (a, b) { return (b.isNew - a.isNew) || (b.drop - a.drop) || (b.year - a.year); });
    return arr;
  }

  /* ---------- 已选条件条 ---------- */
  function renderActiveBar() {
    var pills = [];
    state.zones.forEach(function (z) { pills.push({ g: 'zones', v: z, t: z }); });
    state.metros.forEach(function (m) { pills.push({ g: 'metros', v: m, t: m }); });
    state.rooms.forEach(function (r) { pills.push({ g: 'rooms', v: r, t: r }); });
    state.areas.forEach(function (a) { pills.push({ g: 'areas', v: a, t: a }); });
    state.faces.forEach(function (f) { pills.push({ g: 'faces', v: f, t: '朝' + f }); });
    state.tags.forEach(function (t) { pills.push({ g: 'tags', v: t, t: t }); });
    if (state.priceMin > 80 || state.priceMax < 800) {
      pills.push({ g: 'price', v: '', t: state.priceMin + '万-' + (state.priceMax >= 800 ? '800万+' : state.priceMax + '万') });
    }
    var bar = $('#activeBar'), box = $('#activePills');
    bar.hidden = pills.length === 0;
    box.innerHTML = '';
    pills.forEach(function (p) {
      var pill = el('span', 'pill', p.t + '<button aria-label="移除该条件">✕</button>');
      pill.querySelector('button').addEventListener('click', function () {
        if (p.g === 'price') {
          pMin.value = 80; pMax.value = 800; syncPrice(false); return;
        }
        var arr = state[p.g];
        var i = arr.indexOf(p.v);
        if (i >= 0) arr.splice(i, 1);
        syncChips();
        renderAll();
      });
      box.appendChild(pill);
    });
  }

  function syncChips() {
    var map = { zoneChips: 'zones', metroChips: 'metros', roomChips: 'rooms', areaChips: 'areas', faceChips: 'faces', tagChips: 'tags' };
    Object.keys(map).forEach(function (cid) {
      var key = map[cid];
      document.querySelectorAll('#' + cid + ' .chip').forEach(function (c) {
        var on = state[key].indexOf(c.dataset.v) >= 0;
        c.classList.toggle('on', on);
        if (cid === 'metroChips') c.classList.toggle('metro-' + c.dataset.line, on);
      });
    });
  }

  function clearAllFilters() {
    state.zones = []; state.metros = []; state.rooms = []; state.areas = []; state.faces = []; state.tags = [];
    state.kw = ''; $('#heroKw').value = '';
    pMin.value = 80; pMax.value = 800;
    syncPrice(false);
    syncChips();
    renderAll();
    toast('已清空全部筛选条件');
  }
  $('#clearAll').addEventListener('click', clearAllFilters);
  $('#emptyReset').addEventListener('click', clearAllFilters);

  /* ---------- 房源卡片渲染 ---------- */
  var TAG_STYLE = { '满五唯一': 't-orange', '学区房': 't-green', '近地铁': '', '精装': 't-cyan', '有电梯': '' };

  function cardHTML(h, idx) {
    var tagsHtml = h.tags.map(function (t) {
      return '<span class="hc-tag ' + (TAG_STYLE[t] || '') + '">' + t + '</span>';
    }).join('') + h.extra.map(function (t) {
      return '<span class="hc-tag t-cyan">' + t + '</span>';
    }).join('');
    var metroHtml = h.metro.map(function (m) {
      return '<span class="hc-metro-line"><i class="hc-metro-dot" style="background:' + METRO_COLORS[m] + '"></i>' + m + '</span>';
    }).join(' ');
    var isFav = !!faved[h.id], inCmp = cmpList.indexOf(h.id) >= 0;
    var delay = reduced ? 0 : Math.min(idx * 55, 440);
    return '<article class="house-card" data-id="' + h.id + '" style="animation-delay:' + delay + 'ms">' +
      '<div class="plan-wrap">' + planSVG(h) +
      '<div class="plan-badges">' +
      (h.isNew ? '<span class="badge new">新上</span>' : '') +
      (h.drop ? '<span class="badge drop">降' + h.drop + '万</span>' : '') +
      '<span class="badge verify">已核验</span>' +
      '</div>' +
      '<div class="hc-actions">' +
      '<button class="icon-btn fav-btn' + (isFav ? ' faved' : '') + '" data-fav="' + h.id + '" aria-label="收藏该房源" title="收藏">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20.5 4.7 13a4.9 4.9 0 0 1 0-6.9 4.7 4.7 0 0 1 6.7 0l.6.7.6-.7a4.7 4.7 0 0 1 6.7 0 4.9 4.9 0 0 1 0 6.9L12 20.5z"/></svg></button>' +
      '<button class="icon-btn cmp-btn' + (inCmp ? ' incmp' : '') + '" data-cmp="' + h.id + '" aria-label="加入对比" title="加入对比">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 4v16M15 4v16M4 9h5M4 15h5M15 9h5M15 15h5"/></svg></button>' +
      '</div></div>' +
      '<div class="hc-body">' +
      '<div class="hc-price-row"><span class="hc-price">' + h.price + '<i> 万</i></span>' +
      '<span class="hc-unit">' + unitPrice(h).toLocaleString() + ' 元/㎡</span>' +
      (h.drop ? '<span class="hc-drop-tag">↓ 直降' + h.drop + '万</span>' : '') + '</div>' +
      '<h3 class="hc-name">' + h.community + ' <em>· ' + h.layout + '</em></h3>' +
      '<p class="hc-spec"><span>' + h.area + '㎡</span><span>朝' + h.face + '</span><span>' + h.floor + '</span><span>' + h.year + '年建</span></p>' +
      '<p class="hc-spec"><span>' + h.zone + '</span><span>' + (metroHtml || '距地铁较远') + '</span></p>' +
      '<div class="hc-tags">' + tagsHtml + '</div>' +
      '<p class="hc-spec" style="color:#8ba3bf;font-size:12.3px">' + h.desc + '</p>' +
      '<div class="hc-foot">' +
      '<span class="hc-agent"><i class="hc-agent-av" style="background:linear-gradient(135deg,' + h.agent.c1 + ',' + h.agent.c2 + ')">' + h.agent.name.charAt(0) + '</i>' + h.agent.name + ' · 认证经纪人</span>' +
      '<button class="hc-calc-btn" data-calc="' + h.id + '">算月供</button>' +
      '</div></div></article>';
  }

  function renderAll() {
    renderActiveBar();
    var list = sortHouses(HOUSES.filter(matches));
    var grid = $('#listingGrid');
    grid.className = 'listing-grid' + (state.view === 'list' ? ' list-view' : '');
    grid.innerHTML = list.map(cardHTML).join('');
    $('#emptyState').hidden = list.length > 0;
    $('#resultCount').textContent = list.length;
    // 关键词回显
    var echo = $('#kwEcho');
    echo.hidden = !state.kw;
    if (state.kw) $('#kwText').textContent = state.kw;
  }

  /* 卡片内按钮（事件委托） */
  $('#listingGrid').addEventListener('click', function (e) {
    var favBtn = e.target.closest('[data-fav]');
    if (favBtn) {
      var id = +favBtn.dataset.fav;
      faved[id] = !faved[id];
      if (!faved[id]) delete faved[id];
      var n = Object.keys(faved).length;
      $('#favCount').textContent = n;
      favBtn.classList.toggle('faved', !!faved[id]);
      if (faved[id]) {
        favBtn.classList.add('pop');
        setTimeout(function () { favBtn.classList.remove('pop'); }, 450);
      }
      var entry = $('#favEntry');
      entry.classList.remove('bump'); void entry.offsetWidth; entry.classList.add('bump');
      var h = HOUSES.filter(function (x) { return x.id === id; })[0];
      toast(faved[id] ? '已收藏「' + h.community + '」，降价会第一时间提醒你' : '已取消收藏「' + h.community + '」');
      return;
    }
    var cmpBtn = e.target.closest('[data-cmp]');
    if (cmpBtn) {
      var cid = +cmpBtn.dataset.cmp;
      var idx = cmpList.indexOf(cid);
      if (idx >= 0) {
        cmpList.splice(idx, 1);
      } else {
        if (cmpList.length >= 3) { toast('最多同时对比 3 套房源'); return; }
        cmpList.push(cid);
      }
      renderCmpBar();
      renderAll();
      return;
    }
    var calcBtn = e.target.closest('[data-calc]');
    if (calcBtn) {
      var hid = +calcBtn.dataset.calc;
      var house = HOUSES.filter(function (x) { return x.id === hid; })[0];
      openCalc(house);
    }
  });

  /* ---------- 排序 / 视图 ---------- */
  $('#sortTabs').addEventListener('click', function (e) {
    var b = e.target.closest('.st');
    if (!b) return;
    document.querySelectorAll('#sortTabs .st').forEach(function (x) { x.classList.remove('on'); });
    b.classList.add('on');
    state.sort = b.dataset.sort;
    renderAll();
  });
  $('#viewGrid').addEventListener('click', function () {
    state.view = 'grid';
    $('#viewGrid').classList.add('on'); $('#viewList').classList.remove('on');
    renderAll();
  });
  $('#viewList').addEventListener('click', function () {
    state.view = 'list';
    $('#viewList').classList.add('on'); $('#viewGrid').classList.remove('on');
    renderAll();
  });

  /* ---------- 搜索 ---------- */
  $('#heroSearch').addEventListener('submit', function (e) {
    e.preventDefault();
    state.kw = $('#heroKw').value.trim();
    renderAll();
    document.getElementById('listings').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });
  document.querySelectorAll('.hot-kw').forEach(function (b) {
    b.addEventListener('click', function () {
      state.kw = b.dataset.kw;
      $('#heroKw').value = b.dataset.kw === '地铁' || b.dataset.kw === '学区' || b.dataset.kw === '满五' ? '' : b.dataset.kw;
      renderAll();
      document.getElementById('listings').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });
  });
  $('#kwClear').addEventListener('click', function () {
    state.kw = ''; $('#heroKw').value = ''; renderAll();
  });

  /* ---------- 对比浮条 / 弹层 ---------- */
  function renderCmpBar() {
    var bar = $('#cmpBar');
    bar.hidden = cmpList.length === 0;
    $('#cmpCount').textContent = cmpList.length;
    var box = $('#cmpThumbs');
    box.innerHTML = '';
    cmpList.forEach(function (id) {
      var h = HOUSES.filter(function (x) { return x.id === id; })[0];
      var t = el('div', 'cmp-thumb', planSVG(h, true) + '<span>' + h.community + '</span><button aria-label="移除">✕</button>');
      t.querySelector('button').addEventListener('click', function () {
        cmpList.splice(cmpList.indexOf(id), 1);
        renderCmpBar(); renderAll();
      });
      box.appendChild(t);
    });
  }
  $('#cmpClear').addEventListener('click', function () {
    cmpList = []; renderCmpBar(); renderAll();
  });
  $('#cmpOpen').addEventListener('click', function () {
    if (cmpList.length < 2) { toast('再选一套，对比才有意义'); return; }
    var hs = cmpList.map(function (id) { return HOUSES.filter(function (x) { return x.id === id; })[0]; });
    var bestUnit = Math.min.apply(null, hs.map(unitPrice));
    var bestArea = Math.max.apply(null, hs.map(function (h) { return h.area; }));
    var bestYear = Math.max.apply(null, hs.map(function (h) { return h.year; }));
    var rows = [
      ['总价', function (h) { return '<span class="cmp-price-big">' + h.price + '</span> 万'; }],
      ['单价', function (h) { var u = unitPrice(h); return '<span class="' + (u === bestUnit ? 'cmp-best' : '') + '">' + u.toLocaleString() + '</span> 元/㎡'; }],
      ['户型', function (h) { return h.layout; }],
      ['面积', function (h) { return '<span class="' + (h.area === bestArea ? 'cmp-best' : '') + '">' + h.area + '</span> ㎡'; }],
      ['朝向', function (h) { return '朝' + h.face; }],
      ['楼层', function (h) { return h.floor; }],
      ['建成年份', function (h) { return '<span class="' + (h.year === bestYear ? 'cmp-best' : '') + '">' + h.year + '</span> 年'; }],
      ['电梯', function (h) { return h.elevator ? '有电梯' : '无电梯'; }],
      ['区域', function (h) { return h.zone + '<br><small style="color:#8ba3bf">' + h.metro.join(' / ') + '</small>'; }],
      ['标签', function (h) { return '<div class="cmp-tags-cell">' + h.tags.concat(h.extra).map(function (t) { return '<span class="hc-tag">' + t + '</span>'; }).join('') + '</div>'; }]
    ];
    var html = '<table class="cmp-table"><thead><tr><th></th>' + hs.map(function (h) {
      return '<td><div class="cmp-plan">' + planSVG(h, true) + '</div><div class="cmp-name">' + h.community + '</div></td>';
    }).join('') + '</tr></thead><tbody>' + rows.map(function (r) {
      return '<tr><td>' + r[0] + '</td>' + hs.map(function (h) { return '<td>' + r[1](h) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody></table>';
    $('#cmpTableWrap').innerHTML = html;
    openModal('cmpModal');
  });

  /* ---------- 弹层通用 ---------- */
  function openModal(id) {
    $('#' + id).hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeModal(id) {
    $('#' + id).hidden = true;
    document.body.style.overflow = '';
  }
  document.querySelectorAll('[data-close]').forEach(function (b) {
    b.addEventListener('click', function () { closeModal(b.dataset.close); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      ['cmpModal', 'calcModal'].forEach(function (id) {
        if (!$('#' + id).hidden) closeModal(id);
      });
    }
  });

  /* ---------- 房贷计算器 ---------- */
  var cPrice = $('#cPrice'), cDown = $('#cDown'), cRate = $('#cRate'), cTerm = $('#cTerm');
  var CIRC = 2 * Math.PI * 48;
  function sliderFill(input) {
    var pct = (input.value - input.min) / (input.max - input.min) * 100;
    input.style.setProperty('--fill', pct + '%');
  }
  function calcUpdate() {
    [cPrice, cDown, cRate, cTerm].forEach(sliderFill);
    var price = +cPrice.value, downPct = +cDown.value, rate = +cRate.value, years = +cTerm.value;
    var down = Math.round(price * downPct / 100);
    $('#cPriceLabel').textContent = price + ' 万';
    $('#cDownLabel').textContent = downPct + '% · ' + down + ' 万';
    $('#cRateLabel').textContent = rate.toFixed(2) + '%';
    $('#cTermLabel').textContent = years + ' 年';
    var P = (price - down) * 10000;
    var r = rate / 100 / 12, n = years * 12;
    var M = r > 0 ? P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : P / n;
    var total = M * n, interest = total - P;
    $('#cMonthly').textContent = Math.round(M).toLocaleString();
    $('#cLoan').textContent = (P / 10000).toFixed(0) + ' 万';
    $('#cInterest').textContent = (interest / 10000).toFixed(1) + ' 万';
    $('#cTotal').textContent = (total / 10000).toFixed(1) + ' 万';
    var pShare = P / total, iShare = interest / total;
    var dp = $('#donutPrincipal'), di = $('#donutInterest');
    di.style.strokeDasharray = (iShare * CIRC) + ' ' + CIRC;
    di.style.strokeDashoffset = 0;
    dp.style.strokeDasharray = (pShare * CIRC - 2) + ' ' + CIRC;
    dp.style.strokeDashoffset = -(iShare * CIRC);
  }
  [cPrice, cDown, cRate, cTerm].forEach(function (i) { i.addEventListener('input', calcUpdate); });
  function openCalc(house) {
    if (house) {
      cPrice.value = Math.min(800, Math.max(80, house.price));
      $('#calcFor').textContent = '· ' + house.community + ' ' + house.price + '万';
    } else {
      $('#calcFor').textContent = '';
    }
    calcUpdate();
    openModal('calcModal');
  }
  $('#navCalc').addEventListener('click', function () { openCalc(null); });
  document.querySelectorAll('[data-opencalc]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); openCalc(null); });
  });

  /* ---------- 收藏入口 ---------- */
  $('#favEntry').addEventListener('click', function () {
    var n = Object.keys(faved).length;
    if (!n) { toast('还没有收藏，点房源右上角的小心心试试'); return; }
    toast('你已收藏 ' + n + ' 套房源，降价提醒已开启');
  });

  /* ---------- 数字滚动 ---------- */
  function countUp(elm) {
    var to = +elm.dataset.to, suffix = elm.dataset.suffix || '';
    if (reduced) { elm.textContent = to.toLocaleString() + suffix; return; }
    var start = null, dur = 1300;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var ease = 1 - Math.pow(1 - p, 3);
      elm.textContent = Math.round(to * ease).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counted = false;
  var heroStats = document.querySelector('.hero-stats');
  if (heroStats) {
    var cObs = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting && !counted) {
          counted = true;
          document.querySelectorAll('.count').forEach(countUp);
          cObs.disconnect();
        }
      });
    }, { threshold: .4 });
    cObs.observe(heroStats);
  }

  /* ---------- Reveal ---------- */
  if (!reduced) {
    var rObs = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); rObs.unobserve(en.target); }
      });
    }, { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(function (x) { rObs.observe(x); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (x) { x.classList.add('in'); });
  }

  /* ---------- 导航 ---------- */
  var nav = $('#topnav');
  window.addEventListener('scroll', function () {
    nav.classList.toggle('scrolled', window.scrollY > 8);
  }, { passive: true });
  // scrollspy
  var spyLinks = document.querySelectorAll('.nav-links a.spy');
  var spyObs = new IntersectionObserver(function (ents) {
    ents.forEach(function (en) {
      if (en.isIntersecting) {
        spyLinks.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
        });
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  ['listings', 'market', 'service'].forEach(function (id) {
    var s = document.getElementById(id);
    if (s) spyObs.observe(s);
  });

  /* ---------- 初始化 ---------- */
  syncPrice(false);
  syncChips();
  calcUpdate();
  renderAll();
})();
