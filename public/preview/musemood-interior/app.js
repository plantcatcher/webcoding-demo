/* ============ 栖色 MuseMood · app.js ============ */
(function () {
'use strict';

var SVGNS = 'http://www.w3.org/2000/svg';
var $ = function (s, c) { return (c || document).querySelector(s); };
var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 色彩工具 ---------- */
function shade(hex, f) {
  var n = parseInt(hex.slice(1), 16);
  var r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  var t = f < 0 ? 0 : 255, p = Math.abs(f);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

/* ---------- toast ---------- */
var toastEl = $('#toast'), toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2100);
}

/* ---------- 复制 ---------- */
function copyText(txt, msg) {
  function done() { toast(msg); }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(done, function () { fallback(); });
  } else { fallback(); }
  function fallback() {
    var ta = document.createElement('textarea');
    ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('复制失败，请手动复制'); }
    document.body.removeChild(ta);
  }
}

/* ============================================================
   SVG 客厅场景构建器 —— 同一构图，随风格参数化
   viewBox 900 x 600，地板起于 y=350
   ============================================================ */
function sceneSVG(theme, uid) {
  var wall = theme.wall, sofaCol = theme.sofa, trim = theme.trim || shade(wall, -0.16);
  var shadowC = theme.shadowC || '#3a2f22';
  var parts = [];

  /* ---- defs ---- */
  var defs = '<defs>'
    + '<linearGradient id="wg' + uid + '" x1="0" y1="0" x2="0" y2="1">'
    + '<stop offset="0" stop-color="' + shade(wall, 0.05) + '"/><stop offset="1" stop-color="' + shade(wall, -0.07) + '"/></linearGradient>'
    + '<linearGradient id="fd' + uid + '" x1="0" y1="0" x2="0" y2="1">'
    + '<stop offset="0" stop-color="' + shadowC + '" stop-opacity=".22"/><stop offset="1" stop-color="' + shadowC + '" stop-opacity="0"/></linearGradient>'
    + '<radialGradient id="gl' + uid + '" cx=".5" cy=".5" r=".5">'
    + '<stop offset="0" stop-color="#ffdf9e" stop-opacity=".5"/><stop offset="1" stop-color="#ffdf9e" stop-opacity="0"/></radialGradient>'
    + '<clipPath id="fc' + uid + '"><polygon points="0,352 900,352 900,600 0,600"/></clipPath>'
    + '</defs>';
  parts.push(defs);

  /* ---- 墙面 ---- */
  parts.push('<rect x="0" y="0" width="900" height="352" fill="url(#wg' + uid + ')"/>');

  /* ---- 窗边光区 ---- */
  parts.push('<ellipse cx="735" cy="330" rx="190" ry="120" fill="' + (theme.lightZone || '#ffffff') + '" opacity=".13"/>');

  /* ---- 法式石膏线 / 墙面装饰 ---- */
  if (theme.wallDecor === 'french') {
    parts.push('<g fill="none" stroke="' + trim + '" stroke-width="2" opacity=".7">'
      + '<rect x="36" y="34" width="220" height="140" rx="4"/>'
      + '<rect x="44" y="42" width="204" height="124" rx="3" stroke-width="1"/>'
      + '<rect x="290" y="34" width="150" height="110" rx="4"/>'
      + '<rect x="297" y="41" width="136" height="96" rx="3" stroke-width="1"/>'
      + '</g>');
  }

  /* ---- 窗与窗帘 ---- */
  if (theme.window !== false) {
    parts.push('<rect x="652" y="56" width="196" height="264" fill="' + shade(wall, -0.1) + '"/>'
      + '<rect x="660" y="64" width="180" height="248" fill="' + (theme.glass || '#e6edf0') + '"/>'
      + '<rect x="660" y="64" width="180" height="248" fill="#ffffff" opacity=".18"/>'
      + '<line x1="750" y1="64" x2="750" y2="312" stroke="' + shade(wall, -0.14) + '" stroke-width="5"/>'
      + '<line x1="660" y1="188" x2="840" y2="188" stroke="' + shade(wall, -0.14) + '" stroke-width="5"/>'
      + '<rect x="656" y="60" width="188" height="256" fill="none" stroke="' + shade(wall, -0.18) + '" stroke-width="4"/>');
    /* 帘杆 */
    parts.push('<rect x="636" y="46" width="228" height="5" rx="2.5" fill="' + (theme.rod || '#8a7a63') + '"/>'
      + '<circle cx="640" cy="48" r="5" fill="' + (theme.rod || '#8a7a63') + '"/>'
      + '<circle cx="860" cy="48" r="5" fill="' + (theme.rod || '#8a7a63') + '"/>');
    if (theme.curtain === 'sheer') {
      parts.push('<g opacity=".92">'
        + '<path d="M648 52 L856 52 L856 322 Q820 330 760 326 Q696 330 648 322 Z" fill="#f8f4ea" opacity=".62"/>'
        + '<g stroke="#ffffff" stroke-width="2" opacity=".55">'
        + '<path d="M676 54 Q672 190 678 322" fill="none"/>'
        + '<path d="M716 54 Q720 190 714 324" fill="none"/>'
        + '<path d="M758 54 Q754 190 760 325" fill="none"/>'
        + '<path d="M800 54 Q804 190 798 323" fill="none"/>'
        + '<path d="M836 54 Q832 190 838 320" fill="none"/>'
        + '</g></g>');
    } else {
      var lin = theme.curtainCol || '#b0a48c';
      parts.push('<g>'
        + '<path d="M646 52 L712 52 L716 322 Q684 334 650 326 Z" fill="' + lin + '"/>'
        + '<path d="M788 52 L854 52 L850 326 Q816 334 784 322 Z" fill="' + lin + '"/>'
        + '<path d="M656 54 Q652 180 658 322" stroke="' + shade(lin, -0.12) + '" stroke-width="2.4" fill="none" opacity=".7"/>'
        + '<path d="M676 54 Q680 180 674 324" stroke="' + shade(lin, -0.12) + '" stroke-width="2.4" fill="none" opacity=".7"/>'
        + '<path d="M696 54 Q692 180 698 320" stroke="' + shade(lin, -0.12) + '" stroke-width="2.4" fill="none" opacity=".7"/>'
        + '<path d="M800 54 Q796 180 802 322" stroke="' + shade(lin, -0.12) + '" stroke-width="2.4" fill="none" opacity=".7"/>'
        + '<path d="M820 54 Q824 180 818 324" stroke="' + shade(lin, -0.12) + '" stroke-width="2.4" fill="none" opacity=".7"/>'
        + '<path d="M840 54 Q836 180 842 320" stroke="' + shade(lin, -0.12) + '" stroke-width="2.4" fill="none" opacity=".7"/>'
        + '</g>');
    }
  }

  /* ---- 拱形装饰（奶油/侘寂） ---- */
  if (theme.arch) {
    parts.push('<path d="M40 340 L40 150 Q40 92 100 92 Q160 92 160 150 L160 340 Z" fill="' + shade(wall, -0.09) + '"/>'
      + '<path d="M40 340 L40 150 Q40 92 100 92 Q160 92 160 150 L160 340" fill="none" stroke="' + shade(wall, -0.16) + '" stroke-width="2"/>');
    if (theme.archLines) {
      parts.push('<g stroke="' + shade(wall, -0.2) + '" stroke-width="1.4" opacity=".55">'
        + '<line x1="52" y1="190" x2="148" y2="190"/><line x1="52" y1="238" x2="148" y2="238"/><line x1="52" y1="286" x2="148" y2="286"/>'
        + '</g>');
    }
  }

  /* ---- 格栅（新中式） ---- */
  if (theme.slats) {
    parts.push('<g fill="' + theme.slats + '" opacity=".9">'
      + '<rect x="38" y="80" width="7" height="260" rx="2"/><rect x="56" y="80" width="7" height="260" rx="2"/>'
      + '<rect x="74" y="80" width="7" height="260" rx="2"/><rect x="92" y="80" width="7" height="260" rx="2"/>'
      + '<rect x="110" y="80" width="7" height="260" rx="2"/>'
      + '</g>');
  }

  /* ---- 挂画 ---- */
  parts.push(art(theme));

  /* ---- 踢脚线 ---- */
  parts.push('<rect x="0" y="342" width="900" height="11" fill="' + shade(wall, 0.1) + '"/>'
    + '<rect x="0" y="342" width="900" height="2" fill="' + shade(wall, -0.14) + '" opacity=".5"/>');

  /* ---- 地板 ---- */
  parts.push(floor(theme, uid));

  /* ---- 地毯 ---- */
  parts.push(rug(theme));

  /* ---- 家具投影 ---- */
  parts.push('<ellipse cx="470" cy="520" rx="190" ry="17" fill="' + shadowC + '" opacity=".13"/>'
    + '<ellipse cx="196" cy="498" rx="86" ry="11" fill="' + shadowC + '" opacity=".1"/>'
    + '<ellipse cx="704" cy="516" rx="66" ry="10" fill="' + shadowC + '" opacity=".12"/>'
    + '<ellipse cx="105" cy="492" rx="52" ry="8" fill="' + shadowC + '" opacity=".1"/>');

  /* ---- 落地灯 ---- */
  parts.push(lamp(theme, uid));

  /* ---- 边柜（左） ---- */
  if (theme.cabinet) parts.push(cabinet(theme));

  /* ---- 沙发 ---- */
  parts.push(sofa(theme));

  /* ---- 茶几 ---- */
  parts.push(coffeeTable(theme));

  /* ---- 边几（右） ---- */
  parts.push(sideTable(theme));

  /* ---- 植物 ---- */
  parts.push(plant(theme));

  return '<svg viewBox="0 0 900 600" xmlns="' + SVGNS + '" role="img" aria-label="客厅风格场景插画">' + parts.join('') + '</svg>';
}

/* ---------- 地板 ---------- */
function floor(theme, uid) {
  var f = theme.floor, out = [];
  var poly = '0,352 900,352 900,600 0,600';
  if (f === 'cement') {
    out.push('<polygon points="' + poly + '" fill="#b5aea0"/>'
      + '<polygon points="' + poly + '" fill="#ffffff" opacity=".06"/>'
      + '<ellipse cx="300" cy="440" rx="180" ry="30" fill="#8f887a" opacity=".14"/>'
      + '<ellipse cx="680" cy="520" rx="150" ry="26" fill="#8f887a" opacity=".12"/>'
      + '<path d="M120 470 q120 -14 260 -4" stroke="#8f887a" stroke-width="1.6" fill="none" opacity=".22"/>'
      + '<path d="M540 420 q140 10 250 -2" stroke="#8f887a" stroke-width="1.4" fill="none" opacity=".18"/>');
  } else {
    var base = f === 'oak' ? '#decaa7' : f === 'herring' ? '#c99f6d' : '#c8a97e';
    var dark = f === 'oak' ? '#c9b189' : f === 'herring' ? '#b58a56' : '#b28f62';
    out.push('<polygon points="' + poly + '" fill="' + base + '"/>');
    out.push('<g clip-path="url(#fc' + uid + ')">');
    if (f === 'herring') {
      /* 锯齿形人字纹 */
      var rows = '';
      for (var y = 356; y < 610; y += 22) {
        var zig = '';
        for (var x = -20; x < 940; x += 44) {
          zig += 'M' + x + ' ' + (y + 11) + ' l22 -11 l22 11 ';
        }
        rows += '<path d="' + zig + '" stroke="' + dark + '" stroke-width="2.2" fill="none" opacity=".5"/>';
      }
      out.push(rows
        + '<rect x="0" y="352" width="900" height="248" fill="' + dark + '" opacity=".08"/>');
    } else {
      /* 直拼木板：放射状透视线 + 横缝 */
      var lines = '';
      for (var i = 0; i <= 12; i++) {
        var xt = 60 + i * 65, xb = -140 + i * 98;
        lines += '<line x1="' + xt + '" y1="352" x2="' + xb + '" y2="600" stroke="' + dark + '" stroke-width="1.6" opacity=".5"/>';
      }
      var seams = '';
      [388, 436, 496, 566].forEach(function (y) {
        seams += '<line x1="0" y1="' + y + '" x2="900" y2="' + y + '" stroke="' + dark + '" stroke-width="1.1" opacity=".35"/>';
      });
      /* 木纹细节 */
      var grain = '<path d="M150 420 q60 -8 130 -2" stroke="' + dark + '" stroke-width="1" fill="none" opacity=".3"/>'
        + '<path d="M480 500 q80 8 150 -4" stroke="' + dark + '" stroke-width="1" fill="none" opacity=".3"/>'
        + '<path d="M640 410 q50 -6 110 0" stroke="' + dark + '" stroke-width="1" fill="none" opacity=".28"/>'
        + '<path d="M240 540 q70 6 140 -2" stroke="' + dark + '" stroke-width="1" fill="none" opacity=".28"/>';
      out.push(lines + seams + grain);
    }
    out.push('</g>');
  }
  /* 地板远端暗角 */
  out.push('<polygon points="' + poly + '" fill="url(#fd' + uid + ')" opacity=".35" transform="rotate(180 450 476)"/>');
  /* 窗光落在地板上 */
  out.push('<polygon points="690,356 850,356 880,470 640,470" fill="#ffffff" opacity=".1"/>');
  return out.join('');
}

/* ---------- 挂画 ---------- */
function art(theme) {
  var x = 330, y = 84, w = 150, h = 118, cx = x + w / 2;
  var frame = theme.artFrame, inner = '';
  if (theme.art === 'abstract') {
    inner = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#faf5ea"/>'
      + '<circle cx="' + (x + 46) + '" cy="' + (y + 48) + '" r="26" fill="#e8d5bd"/>'
      + '<path d="M' + (x + 20) + ' ' + (y + 96) + ' q40 -34 110 -18" stroke="#b96a4b" stroke-width="5" fill="none" stroke-linecap="round"/>'
      + '<rect x="' + (x + 96) + '" y="' + (y + 26) + '" width="26" height="26" rx="3" fill="#7d8b74" opacity=".8"/>';
  } else if (theme.art === 'geo') {
    inner = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#efe6d2"/>'
      + '<rect x="' + (x + 22) + '" y="' + (y + 22) + '" width="52" height="52" fill="#3f5142"/>'
      + '<circle cx="' + (x + 104) + '" cy="' + (y + 48) + '" r="24" fill="#b07a45"/>'
      + '<path d="M' + (x + 20) + ' ' + (y + 100) + ' L' + (x + 130) + ' ' + (y + 100) + '" stroke="#26241f" stroke-width="3"/>'
      + '<circle cx="' + (x + 122) + '" cy="' + (y + 88) + '" r="7" fill="#c9a961"/>';
  } else if (theme.art === 'lines') {
    inner = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#f6f6f2"/>'
      + '<circle cx="' + (x + 75) + '" cy="' + (y + 55) + '" r="30" fill="none" stroke="#26241f" stroke-width="3"/>'
      + '<line x1="' + (x + 24) + '" y1="' + (y + 96) + '" x2="' + (x + 126) + '" y2="' + (y + 28) + '" stroke="#26241f" stroke-width="2.4"/>'
      + '<rect x="' + (x + 26) + '" y="' + (y + 24) + '" width="16" height="16" fill="none" stroke="#26241f" stroke-width="2.4"/>';
  } else if (theme.art === 'ink') {
    inner = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#f4eee0"/>'
      + '<path d="M' + (x + 8) + ' ' + (y + 88) + ' q34 -40 62 -34 q18 4 30 22 q16 -24 42 -20 z" fill="#3e4f65" opacity=".75"/>'
      + '<path d="M' + (x + 30) + ' ' + (y + 100) + ' q30 -18 90 -10" stroke="#6b4a35" stroke-width="2" fill="none" opacity=".6"/>'
      + '<circle cx="' + (x + 118) + '" cy="' + (y + 30) + '" r="9" fill="#b96a4b" opacity=".55"/>'
      + '<rect x="' + (x + 12) + '" y="' + (y + 12) + '" width="13" height="13" fill="#a44a3a" opacity=".8"/>';
  } else if (theme.art === 'torn') {
    inner = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#cfc8ba"/>'
      + '<polygon points="' + (x + 24) + ',' + (y + 20) + ' ' + (x + 84) + ',' + (y + 26) + ' ' + (x + 78) + ',' + (y + 88) + ' ' + (x + 30) + ',' + (y + 96) + ' ' + (x + 20) + ',' + (y + 58) + '" fill="#f0ead9"/>'
      + '<polygon points="' + (x + 84) + ',' + (y + 44) + ' ' + (x + 128) + ',' + (y + 36) + ' ' + (x + 124) + ',' + (y + 88) + ' ' + (x + 88) + ',' + (y + 92) + '" fill="#7c7263" opacity=".8"/>';
  } else {
    /* rose */
    inner = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#efe4d0"/>'
      + '<circle cx="' + cx + '" cy="' + (y + 58) + '" r="34" fill="#8d5a6b" opacity=".85"/>'
      + '<circle cx="' + (cx - 10) + '" cy="' + (y + 50) + '" r="13" fill="#c98a9a"/>'
      + '<circle cx="' + (cx + 14) + '" cy="' + (y + 66) + '" r="9" fill="#e3b7c2"/>'
      + '<path d="M' + (x + 16) + ' ' + (y + 100) + ' q60 -14 118 -6" stroke="#c9a961" stroke-width="2.4" fill="none"/>';
  }
  return '<g>'
    + '<rect x="' + (x - 8) + '" y="' + (y - 8) + '" width="' + (w + 16) + '" height="' + (h + 16) + '" fill="' + frame + '"/>'
    + '<rect x="' + (x - 8) + '" y="' + (y - 8) + '" width="' + (w + 16) + '" height="' + (h + 16) + '" fill="none" stroke="' + shade(frame, -0.2) + '" stroke-width="1.4"/>'
    + inner + '</g>';
}

/* ---------- 地毯 ---------- */
function rug(theme) {
  var c = theme.rugCol, out = [];
  if (theme.rug === 'round') {
    out.push('<ellipse cx="430" cy="500" rx="240" ry="58" fill="' + c + '"/>'
      + '<ellipse cx="430" cy="500" rx="240" ry="58" fill="none" stroke="' + shade(c, -0.14) + '" stroke-width="3"/>'
      + '<ellipse cx="430" cy="500" rx="206" ry="47" fill="none" stroke="' + shade(c, -0.1) + '" stroke-width="1.6" opacity=".7"/>'
      + '<ellipse cx="430" cy="500" rx="172" ry="38" fill="none" stroke="' + shade(c, -0.1) + '" stroke-width="1.4" opacity=".55"/>'
      + '<ellipse cx="430" cy="500" rx="136" ry="30" fill="none" stroke="' + shade(c, -0.1) + '" stroke-width="1.2" opacity=".4"/>');
  } else if (theme.rug === 'geo') {
    out.push('<rect x="228" y="448" width="400" height="96" rx="4" fill="' + c + '"/>'
      + '<rect x="228" y="448" width="400" height="96" rx="4" fill="none" stroke="' + shade(c, -0.18) + '" stroke-width="2.4"/>'
      + '<g fill="' + shade(c, -0.24) + '" opacity=".75">'
      + '<path d="M280 470 l16 22 l-16 22 l-16 -22 z"/><path d="M348 470 l16 22 l-16 22 l-16 -22 z"/>'
      + '<path d="M416 470 l16 22 l-16 22 l-16 -22 z"/><path d="M484 470 l16 22 l-16 22 l-16 -22 z"/>'
      + '<path d="M552 470 l16 22 l-16 22 l-16 -22 z"/></g>');
  } else if (theme.rug === 'stripe') {
    out.push('<rect x="228" y="448" width="400" height="96" rx="3" fill="' + c + '"/>'
      + '<g fill="' + shade(c, -0.22) + '" opacity=".6">'
      + '<rect x="228" y="462" width="400" height="6"/><rect x="228" y="480" width="400" height="6"/>'
      + '<rect x="228" y="498" width="400" height="6"/><rect x="228" y="516" width="400" height="6"/></g>');
  } else if (theme.rug === 'tatami') {
    out.push('<rect x="228" y="452" width="400" height="88" fill="' + c + '"/>'
      + '<rect x="228" y="452" width="400" height="88" fill="none" stroke="' + shade(c, -0.2) + '" stroke-width="2"/>'
      + '<line x1="428" y1="452" x2="428" y2="540" stroke="' + shade(c, -0.18) + '" stroke-width="1.6"/>'
      + '<line x1="228" y1="496" x2="628" y2="496" stroke="' + shade(c, -0.18) + '" stroke-width="1.6"/>');
  } else if (theme.rug === 'org') {
    out.push('<path d="M232 470 Q300 442 420 446 Q560 444 626 472 Q646 500 610 528 Q480 552 330 542 Q240 534 226 502 Q222 484 232 470 Z" fill="' + c + '"/>'
      + '<path d="M232 470 Q300 442 420 446 Q560 444 626 472 Q646 500 610 528 Q480 552 330 542 Q240 534 226 502 Q222 484 232 470 Z" fill="none" stroke="' + shade(c, -0.16) + '" stroke-width="2" opacity=".8"/>');
  } else {
    /* persian */
    out.push('<rect x="228" y="448" width="400" height="96" rx="3" fill="' + c + '"/>'
      + '<rect x="228" y="448" width="400" height="96" rx="3" fill="none" stroke="' + theme.rugAccent + '" stroke-width="3"/>'
      + '<rect x="244" y="460" width="368" height="72" fill="none" stroke="' + theme.rugAccent + '" stroke-width="1.6" opacity=".8"/>'
      + '<path d="M428 468 l30 28 l-30 28 l-30 -28 z" fill="none" stroke="' + theme.rugAccent + '" stroke-width="2"/>'
      + '<circle cx="428" cy="496" r="7" fill="' + theme.rugAccent + '" opacity=".85"/>');
  }
  return out.join('');
}

/* ---------- 落地灯 ---------- */
function lamp(theme, uid) {
  var brass = '#c9a961', out = [];
  var glow = '<circle cx="286" cy="182" r="46" fill="url(#gl' + uid + ')"/>';
  if (theme.lamp === 'arc') {
    out.push('<ellipse cx="196" cy="476" rx="30" ry="7" fill="' + brass + '"/>'
      + '<path d="M196 474 C196 300 214 210 282 184" fill="none" stroke="' + brass + '" stroke-width="6" stroke-linecap="round"/>'
      + '<circle cx="286" cy="186" r="24" fill="#f6ead2" stroke="' + brass + '" stroke-width="2.4"/>'
      + '<circle cx="286" cy="186" r="24" fill="#ffdf9e" opacity=".35"/>'
      + glow);
  } else if (theme.lamp === 'straight') {
    out.push('<ellipse cx="196" cy="476" rx="22" ry="5.5" fill="#26241f"/>'
      + '<line x1="196" y1="474" x2="196" y2="176" stroke="#26241f" stroke-width="4"/>'
      + '<rect x="168" y="146" width="56" height="38" rx="4" fill="#e9e2d2" stroke="#26241f" stroke-width="2.4"/>'
      + '<circle cx="196" cy="200" r="34" fill="url(#gl' + uid + ')"/>');
  } else if (theme.lamp === 'paper') {
    out.push('<line x1="196" y1="474" x2="196" y2="208" stroke="#6b4a35" stroke-width="4"/>'
      + '<line x1="196" y1="474" x2="180" y2="486" stroke="#6b4a35" stroke-width="3"/>'
      + '<line x1="196" y1="474" x2="212" y2="486" stroke="#6b4a35" stroke-width="3"/>'
      + '<rect x="166" y="152" width="60" height="58" rx="6" fill="#f6eeda" stroke="#b08d57" stroke-width="2"/>'
      + '<line x1="166" y1="171" x2="226" y2="171" stroke="#b08d57" stroke-width="1.2" opacity=".7"/>'
      + '<line x1="166" y1="191" x2="226" y2="191" stroke="#b08d57" stroke-width="1.2" opacity=".7"/>'
      + '<circle cx="196" cy="216" r="36" fill="url(#gl' + uid + ')"/>');
  } else if (theme.lamp === 'candle') {
    out.push('<path d="M178 476 q18 -8 36 0 l-4 -8 h-28 z" fill="' + brass + '"/>'
      + '<rect x="192" y="330" width="8" height="140" fill="' + brass + '"/>'
      + '<rect x="184" y="326" width="24" height="8" rx="3" fill="' + brass + '"/>'
      + '<rect x="188" y="296" width="16" height="30" rx="2" fill="#f6ead2" opacity=".85" stroke="' + brass + '" stroke-width="1.6"/>'
      + '<rect x="193" y="282" width="6" height="14" fill="#fff"/>'
      + '<circle cx="196" cy="278" r="5" fill="#ffcf6e"/>'
      + '<circle cx="196" cy="280" r="30" fill="url(#gl' + uid + ')"/>');
  } else {
    /* dome 奶油风圆顶灯 */
    out.push('<ellipse cx="196" cy="476" rx="24" ry="6" fill="#a8906c"/>'
      + '<line x1="196" y1="474" x2="196" y2="196" stroke="#c8a97e" stroke-width="5"/>'
      + '<path d="M164 196 a32 32 0 0 1 64 0 z" fill="#f3ead9" stroke="#c8a97e" stroke-width="2.2"/>'
      + '<circle cx="196" cy="208" r="9" fill="#ffe9bd"/>'
      + '<circle cx="196" cy="212" r="34" fill="url(#gl' + uid + ')"/>');
  }
  return out.join('');
}

/* ---------- 边柜 ---------- */
function cabinet(theme) {
  var w = theme.wood, out = [];
  if (theme.cabinet === 'rattan') {
    out.push('<rect x="52" y="392" width="106" height="66" rx="8" fill="' + w + '"/>'
      + '<rect x="62" y="402" width="86" height="20" rx="5" fill="#e6d3ae"/>'
      + '<rect x="62" y="428" width="86" height="20" rx="5" fill="#e6d3ae"/>'
      + '<g stroke="' + shade(w, -0.2) + '" stroke-width="1" opacity=".55">'
      + '<line x1="66" y1="406" x2="144" y2="406"/><line x1="66" y1="412" x2="144" y2="412"/><line x1="66" y1="418" x2="144" y2="418"/>'
      + '<line x1="66" y1="432" x2="144" y2="432"/><line x1="66" y1="438" x2="144" y2="438"/><line x1="66" y1="444" x2="144" y2="444"/></g>'
      + '<rect x="60" y="458" width="8" height="26" rx="3" fill="' + shade(w, -0.16) + '"/>'
      + '<rect x="142" y="458" width="8" height="26" rx="3" fill="' + shade(w, -0.16) + '"/>'
      + '<ellipse cx="105" cy="392" rx="20" ry="4" fill="' + shade(w, -0.1) + '"/>'
      + '<path d="M96 388 q-4 -22 6 -30 q4 14 4 30 z" fill="#7d8b74"/>'
      + '<path d="M106 388 q0 -26 12 -32 q0 16 -4 32 z" fill="#8fa083"/>'
      + '<rect x="94" y="382" width="24" height="10" rx="4" fill="#b96a4b"/>');
  } else {
    /* tea 茶柜 */
    out.push('<rect x="52" y="396" width="106" height="52" rx="3" fill="' + w + '"/>'
      + '<rect x="52" y="416" width="106" height="3" fill="' + shade(w, -0.2) + '"/>'
      + '<circle cx="105" cy="407" r="4" fill="#b08d57"/>'
      + '<circle cx="105" cy="433" r="4" fill="#b08d57"/>'
      + '<rect x="58" y="448" width="7" height="30" fill="' + shade(w, -0.18) + '"/>'
      + '<rect x="145" y="448" width="7" height="30" fill="' + shade(w, -0.18) + '"/>'
      + '<ellipse cx="86" cy="390" rx="12" ry="7" fill="#3e4f65"/>'
      + '<rect x="80" y="380" width="12" height="8" rx="3" fill="#3e4f65"/>'
      + '<circle cx="116" cy="388" r="6" fill="#f4eee0" stroke="#3e4f65" stroke-width="1.4"/>');
  }
  return out.join('');
}

/* ---------- 沙发 ---------- */
function sofa(theme) {
  var c = theme.sofa, out = [];
  var pillow1 = theme.pillowA, pillow2 = theme.pillowB;
  function pillows(py) {
    return '<rect x="312" y="' + py + '" width="44" height="40" rx="9" fill="' + pillow1 + '" transform="rotate(-6 334 ' + (py + 20) + ')"/>'
      + '<rect x="566" y="' + py + '" width="44" height="40" rx="9" fill="' + pillow2 + '" transform="rotate(7 588 ' + (py + 20) + ')"/>';
  }
  if (theme.sofaType === 'cloud') {
    out.push('<rect x="290" y="330" width="300" height="96" rx="44" fill="' + c + '"/>'
      + '<rect x="300" y="392" width="136" height="64" rx="26" fill="' + shade(c, -0.05) + '"/>'
      + '<rect x="444" y="392" width="136" height="64" rx="26" fill="' + shade(c, -0.05) + '"/>'
      + '<rect x="266" y="356" width="66" height="104" rx="30" fill="' + c + '"/>'
      + '<rect x="560" y="356" width="66" height="104" rx="30" fill="' + c + '"/>'
      + '<ellipse cx="440" cy="352" rx="150" ry="12" fill="' + shade(c, 0.1) + '" opacity=".8"/>'
      + pillows(352)
      + '<rect x="316" y="458" width="14" height="26" rx="6" fill="' + theme.legCol + '"/>'
      + '<rect x="552" y="458" width="14" height="26" rx="6" fill="' + theme.legCol + '"/>');
  } else if (theme.sofaType === 'mid') {
    out.push('<line x1="312" y1="452" x2="300" y2="486" stroke="' + theme.legCol + '" stroke-width="8" stroke-linecap="round"/>'
      + '<line x1="566" y1="452" x2="580" y2="486" stroke="' + theme.legCol + '" stroke-width="8" stroke-linecap="round"/>'
      + '<line x1="360" y1="452" x2="352" y2="484" stroke="' + theme.legCol + '" stroke-width="7" stroke-linecap="round"/>'
      + '<line x1="520" y1="452" x2="528" y2="484" stroke="' + theme.legCol + '" stroke-width="7" stroke-linecap="round"/>'
      + '<rect x="292" y="400" width="296" height="54" rx="10" fill="' + shade(c, -0.1) + '"/>'
      + '<rect x="292" y="316" width="296" height="66" rx="12" fill="' + c + '"/>'
      + '<line x1="440" y1="318" x2="440" y2="380" stroke="' + shade(c, -0.18) + '" stroke-width="2"/>'
      + '<rect x="284" y="340" width="30" height="100" rx="10" fill="' + shade(c, -0.06) + '"/>'
      + '<rect x="566" y="340" width="30" height="100" rx="10" fill="' + shade(c, -0.06) + '"/>'
      + '<rect x="306" y="384" width="126" height="42" rx="9" fill="' + shade(c, 0.06) + '"/>'
      + '<rect x="448" y="384" width="126" height="42" rx="9" fill="' + shade(c, 0.06) + '"/>'
      + '<g fill="' + shade(c, -0.26) + '">'
      + '<circle cx="345" cy="348" r="3.4"/><circle cx="392" cy="348" r="3.4"/><circle cx="488" cy="348" r="3.4"/><circle cx="535" cy="348" r="3.4"/></g>'
      + pillows(338));
  } else if (theme.sofaType === 'clean') {
    out.push('<rect x="306" y="456" width="10" height="24" fill="#26241f"/>'
      + '<rect x="564" y="456" width="10" height="24" fill="#26241f"/>'
      + '<rect x="296" y="322" width="288" height="72" rx="8" fill="' + c + '"/>'
      + '<rect x="296" y="386" width="288" height="70" rx="8" fill="' + shade(c, -0.07) + '"/>'
      + '<line x1="440" y1="388" x2="440" y2="454" stroke="' + shade(c, -0.16) + '" stroke-width="1.8"/>'
      + '<rect x="290" y="338" width="24" height="106" rx="8" fill="' + shade(c, -0.04) + '"/>'
      + '<rect x="566" y="338" width="24" height="106" rx="8" fill="' + shade(c, -0.04) + '"/>'
      + '<line x1="300" y1="326" x2="580" y2="326" stroke="' + shade(c, 0.16) + '" stroke-width="3"/>'
      + pillows(342));
  } else if (theme.sofaType === 'low') {
    out.push('<rect x="284" y="428" width="312" height="30" rx="4" fill="' + theme.woodDark + '"/>'
      + '<rect x="300" y="368" width="280" height="64" rx="14" fill="' + c + '"/>'
      + '<rect x="292" y="336" width="296" height="42" rx="14" fill="' + shade(c, 0.05) + '"/>'
      + '<rect x="300" y="458" width="12" height="20" fill="' + shade(theme.woodDark, -0.1) + '"/>'
      + '<rect x="568" y="458" width="12" height="20" fill="' + shade(theme.woodDark, -0.1) + '"/>'
      + pillows(344));
  } else {
    /* roll 法式卷臂 */
    out.push('<path d="M310 458 q-6 20 -14 22 l10 6 q10 -4 12 -28 z" fill="' + theme.woodDark + '"/>'
      + '<path d="M572 458 q6 20 14 22 l-10 6 q-10 -4 -12 -28 z" fill="' + theme.woodDark + '"/>'
      + '<path d="M310 386 Q310 316 440 310 Q570 316 570 386 L570 448 L310 448 Z" fill="' + c + '"/>'
      + '<path d="M310 386 Q310 316 440 310 Q570 316 570 386" fill="none" stroke="' + shade(c, -0.16) + '" stroke-width="2.4"/>'
      + '<ellipse cx="292" cy="392" rx="26" ry="52" fill="' + shade(c, 0.05) + '"/>'
      + '<ellipse cx="588" cy="392" rx="26" ry="52" fill="' + shade(c, 0.05) + '"/>'
      + '<ellipse cx="292" cy="350" rx="26" ry="16" fill="' + shade(c, 0.1) + '"/>'
      + '<ellipse cx="588" cy="350" rx="26" ry="16" fill="' + shade(c, 0.1) + '"/>'
      + '<rect x="316" y="396" width="116" height="44" rx="12" fill="' + shade(c, 0.08) + '"/>'
      + '<rect x="446" y="396" width="116" height="44" rx="12" fill="' + shade(c, 0.08) + '"/>'
      + '<rect x="310" y="440" width="260" height="18" rx="8" fill="' + shade(c, -0.12) + '"/>'
      + '<g fill="' + (theme.studCol || '#c9a961') + '">'
      + '<circle cx="282" cy="368" r="2.6"/><circle cx="278" cy="390" r="2.6"/><circle cx="278" cy="412" r="2.6"/>'
      + '<circle cx="598" cy="368" r="2.6"/><circle cx="602" cy="390" r="2.6"/><circle cx="602" cy="412" r="2.6"/></g>'
      + pillows(352));
  }
  return out.join('');
}

/* ---------- 茶几 ---------- */
function coffeeTable(theme) {
  var out = [], w = theme.wood;
  if (theme.table === 'round') {
    out.push('<rect x="416" y="492" width="8" height="42" rx="3" fill="' + shade(w, -0.14) + '" transform="rotate(6 420 510)"/>'
      + '<rect x="468" y="492" width="8" height="42" rx="3" fill="' + shade(w, -0.14) + '" transform="rotate(-6 472 510)"/>'
      + '<ellipse cx="446" cy="488" rx="86" ry="19" fill="' + w + '"/>'
      + '<ellipse cx="446" cy="484" rx="86" ry="18" fill="' + shade(w, 0.08) + '"/>'
      + '<rect x="400" y="470" width="52" height="8" rx="2" fill="#b96a4b"/>'
      + '<rect x="406" y="462" width="44" height="8" rx="2" fill="#7d8b74"/>');
  } else if (theme.table === 'rect') {
    out.push('<rect x="368" y="470" width="156" height="12" rx="4" fill="' + shade(w, 0.06) + '"/>'
      + '<rect x="368" y="482" width="156" height="7" fill="' + shade(w, -0.12) + '"/>'
      + '<line x1="384" y1="489" x2="376" y2="528" stroke="' + shade(w, -0.18) + '" stroke-width="6" stroke-linecap="round"/>'
      + '<line x1="508" y1="489" x2="516" y2="528" stroke="' + shade(w, -0.18) + '" stroke-width="6" stroke-linecap="round"/>'
      + '<ellipse cx="420" cy="466" rx="14" ry="4.5" fill="#26241f"/>'
      + '<path d="M410 466 q-2 -10 4 -14 l4 8 q4 -6 8 -2 q2 5 -2 8 z" fill="#c9a961"/>'
      + '<rect x="466" y="458" width="34" height="9" rx="2" fill="#3f5142"/>');
  } else if (theme.table === 'drum') {
    out.push('<path d="M392 466 L400 530 Q446 542 492 530 L500 466 Z" fill="#a89f8e"/>'
      + '<ellipse cx="446" cy="466" rx="54" ry="13" fill="#c0b9a9"/>'
      + '<ellipse cx="446" cy="464" rx="54" ry="12" fill="#cdc6b6"/>'
      + '<ellipse cx="430" cy="458" rx="11" ry="5" fill="#8a8172"/>'
      + '<path d="M425 456 q-3 -12 4 -16 q3 8 3 16 z" fill="#5d564a"/>');
  } else if (theme.table === 'brass') {
    out.push('<line x1="408" y1="490" x2="398" y2="532" stroke="#c9a961" stroke-width="4"/>'
      + '<line x1="484" y1="490" x2="494" y2="532" stroke="#c9a961" stroke-width="4"/>'
      + '<ellipse cx="446" cy="486" rx="72" ry="16" fill="#f2ecdf" stroke="#c9a961" stroke-width="3"/>'
      + '<rect x="414" y="468" width="10" height="16" rx="2" fill="#c9a961"/>'
      + '<circle cx="419" cy="464" r="4" fill="#ffcf6e"/>'
      + '<rect x="452" y="470" width="30" height="7" rx="2" fill="#8d5a6b"/>');
  } else {
    /* zen 低矮茶台 */
    out.push('<rect x="376" y="476" width="140" height="10" rx="3" fill="' + shade(w, 0.05) + '"/>'
      + '<rect x="384" y="486" width="10" height="26" fill="' + shade(w, -0.16) + '"/>'
      + '<rect x="498" y="486" width="10" height="26" fill="' + shade(w, -0.16) + '"/>'
      + '<ellipse cx="420" cy="472" rx="13" ry="5" fill="#3e4f65"/>'
      + '<circle cx="458" cy="470" r="5.5" fill="#f4eee0" stroke="#3e4f65" stroke-width="1.2"/>'
      + '<circle cx="474" cy="470" r="5.5" fill="#f4eee0" stroke="#3e4f65" stroke-width="1.2"/>');
  }
  return out.join('');
}

/* ---------- 边几（右侧） ---------- */
function sideTable(theme) {
  var out = [], w = theme.wood;
  if (theme.side === 'tripod') {
    out.push('<line x1="700" y1="470" x2="688" y2="514" stroke="' + shade(w, -0.15) + '" stroke-width="5" stroke-linecap="round"/>'
      + '<line x1="700" y1="470" x2="712" y2="514" stroke="' + shade(w, -0.15) + '" stroke-width="5" stroke-linecap="round"/>'
      + '<line x1="700" y1="470" x2="700" y2="516" stroke="' + shade(w, -0.15) + '" stroke-width="5" stroke-linecap="round"/>'
      + '<ellipse cx="700" cy="468" rx="42" ry="11" fill="' + w + '"/>'
      + '<ellipse cx="700" cy="465" rx="42" ry="10" fill="' + shade(w, 0.08) + '"/>');
  } else if (theme.side === 'stump') {
    out.push('<path d="M672 468 L676 514 Q700 522 724 514 L728 468 Z" fill="' + shade(w, -0.05) + '"/>'
      + '<ellipse cx="700" cy="468" rx="28" ry="8" fill="' + shade(w, 0.1) + '"/>'
      + '<ellipse cx="700" cy="468" rx="18" ry="5" fill="none" stroke="' + shade(w, -0.18) + '" stroke-width="1.4" opacity=".7"/>'
      + '<ellipse cx="700" cy="468" rx="9" ry="2.6" fill="none" stroke="' + shade(w, -0.18) + '" stroke-width="1.2" opacity=".7"/>');
  } else {
    /* brass 黄铜玻璃边几 */
    out.push('<line x1="686" y1="470" x2="680" y2="514" stroke="#c9a961" stroke-width="3.4"/>'
      + '<line x1="714" y1="470" x2="720" y2="514" stroke="#c9a961" stroke-width="3.4"/>'
      + '<line x1="700" y1="470" x2="700" y2="514" stroke="#c9a961" stroke-width="3.4"/>'
      + '<ellipse cx="700" cy="468" rx="38" ry="10" fill="#f2ecdf" opacity=".85" stroke="#c9a961" stroke-width="2.6"/>');
  }
  /* 台面物件 */
  if (theme.sideProps === 'tea') {
    out.push('<ellipse cx="692" cy="458" rx="11" ry="5" fill="#3e4f65"/>'
      + '<rect x="686" y="448" width="12" height="7" rx="2.5" fill="#3e4f65"/>'
      + '<circle cx="712" cy="456" r="5" fill="#f4eee0" stroke="#3e4f65" stroke-width="1.1"/>');
  } else if (theme.sideProps === 'candle') {
    out.push('<rect x="694" y="440" width="9" height="22" rx="2" fill="#f6ead2" stroke="#c9a961" stroke-width="1.4"/>'
      + '<circle cx="698.5" cy="436" r="3.6" fill="#ffcf6e"/>'
      + '<rect x="668" y="452" width="20" height="9" rx="2" fill="#8d5a6b"/>');
  } else if (theme.sideProps === 'pottery') {
    out.push('<path d="M688 462 q-10 -16 2 -24 q-4 -8 4 -12 q10 2 8 12 q12 6 2 24 z" fill="#a8906c"/>'
      + '<path d="M696 430 q-8 -18 -2 -30" stroke="#5d564a" stroke-width="2.4" fill="none"/>'
      + '<path d="M696 430 q6 -14 14 -20" stroke="#5d564a" stroke-width="2" fill="none"/>');
  } else {
    /* books 书 + 杯 */
    out.push('<rect x="680" y="452" width="30" height="7" rx="1.5" fill="#7d8b74"/>'
      + '<rect x="684" y="445" width="24" height="7" rx="1.5" fill="#b96a4b"/>'
      + '<rect x="716" y="446" width="10" height="13" rx="2" fill="#f6f0e5" stroke="#8a7a63" stroke-width="1.2"/>');
  }
  return out.join('');
}

/* ---------- 植物 ---------- */
function plant(theme) {
  var out = [], px = 806, py = 512;
  var pot = theme.pot;
  function potShape() {
    if (theme.potShape === 'basket') {
      return '<path d="M' + (px - 30) + ' 470 L' + (px - 24) + ' ' + py + ' Q' + px + ' ' + (py + 8) + ' ' + (px + 24) + ' ' + py + ' L' + (px + 30) + ' 470 Z" fill="' + pot + '"/>'
        + '<g stroke="' + shade(pot, -0.2) + '" stroke-width="1.2" opacity=".6">'
        + '<line x1="' + (px - 28) + '" y1="480" x2="' + (px + 28) + '" y2="480"/>'
        + '<line x1="' + (px - 26) + '" y1="490" x2="' + (px + 26) + '" y2="490"/>'
        + '<line x1="' + (px - 24) + '" y1="500" x2="' + (px + 24) + '" y2="500"/></g>';
    }
    if (theme.potShape === 'terra') {
      return '<path d="M' + (px - 24) + ' 462 L' + (px - 30) + ' ' + (py - 4) + ' Q' + px + ' ' + (py + 8) + ' ' + (px + 30) + ' ' + (py - 4) + ' L' + (px + 24) + ' 462 Q' + px + ' 470 ' + (px - 24) + ' 462 Z" fill="' + pot + '"/>'
        + '<rect x="' + (px - 26) + '" y="456" width="52" height="10" rx="4" fill="' + shade(pot, 0.08) + '"/>';
    }
    return '<path d="M' + (px - 26) + ' 464 L' + (px - 22) + ' ' + py + ' Q' + px + ' ' + (py + 8) + ' ' + (px + 22) + ' ' + py + ' L' + (px + 26) + ' 464 Z" fill="' + pot + '"/>'
      + '<ellipse cx="' + px + '" cy="464" rx="26" ry="6" fill="' + shade(pot, 0.1) + '"/>';
  }
  out.push('<ellipse cx="' + px + '" cy="' + (py + 8) + '" rx="40" ry="7" fill="#3a2f22" opacity=".12"/>');
  if (theme.plant === 'fig') {
    var leaves = '';
    var lp = [[-14, 400, -18], [12, 388, 16], [-20, 362, -26], [16, 350, 24], [-8, 330, -8], [6, 312, 10], [-18, 300, -22], [14, 292, 20]];
    lp.forEach(function (L) {
      leaves += '<ellipse cx="' + (px + L[0]) + '" cy="' + L[1] + '" rx="15" ry="24" fill="' + (L[2] < 0 ? '#5f7a55' : '#6f8a63') + '" transform="rotate(' + L[2] + ' ' + (px + L[0]) + ' ' + L[1] + ')"/>';
    });
    out.push('<path d="M' + px + ' 462 Q' + (px - 4) + ' 380 ' + (px - 6) + ' 308" stroke="#6b5236" stroke-width="4.5" fill="none"/>'
      + leaves);
  } else if (theme.plant === 'olive') {
    var ol = '';
    [[-18, 380], [10, 372], [-8, 350], [16, 340], [-20, 336], [2, 318], [-12, 306], [14, 310], [0, 340]].forEach(function (L, i) {
      ol += '<ellipse cx="' + (px + L[0]) + '" cy="' + L[1] + '" rx="9" ry="16" fill="' + (i % 2 ? '#8fa083' : '#7d9070') + '" transform="rotate(' + (i * 37 % 50 - 25) + ' ' + (px + L[0]) + ' ' + L[1] + ')"/>';
    });
    out.push('<path d="M' + px + ' 460 Q' + (px + 4) + ' 390 ' + px + ' 320" stroke="#8a7a63" stroke-width="3.6" fill="none"/>'
      + '<path d="M' + px + ' 400 q-14 -14 -20 -30" stroke="#8a7a63" stroke-width="2.6" fill="none"/>'
      + '<path d="M' + px + ' 380 q14 -12 18 -28" stroke="#8a7a63" stroke-width="2.6" fill="none"/>'
      + ol);
  } else if (theme.plant === 'dry') {
    out.push('<g stroke="#5d564a" fill="none" stroke-linecap="round">'
      + '<path d="M' + px + ' 456 Q' + (px - 6) + ' 380 ' + (px - 14) + ' 306" stroke-width="3.4"/>'
      + '<path d="M' + (px - 6) + ' 380 q-20 -12 -28 -34" stroke-width="2.4"/>'
      + '<path d="M' + (px - 10) + ' 344 q14 -10 18 -30" stroke-width="2"/>'
      + '<path d="M' + px + ' 420 q18 -10 26 -30" stroke-width="2.4"/>'
      + '<path d="M' + (px + 2) + ' 448 q16 -4 24 -18" stroke-width="2"/></g>'
      + '<circle cx="' + (px - 34) + '" cy="344" r="3" fill="#8a8172"/>'
      + '<circle cx="' + (px + 26) + '" cy="388" r="3" fill="#8a8172"/>'
      + '<circle cx="' + (px + 8) + '" cy="312" r="2.6" fill="#8a8172"/>');
  } else if (theme.plant === 'palm') {
    var fan = '';
    for (var a = -70; a <= 70; a += 28) {
      fan += '<path d="M' + px + ' 330 q ' + (a * 0.9) + ' -34 ' + (a * 1.5) + ' -52" stroke="' + (a % 56 === 0 ? '#5f7a55' : '#6f8a63') + '" stroke-width="7" fill="none" stroke-linecap="round"/>';
    }
    out.push('<path d="M' + px + ' 460 L' + px + ' 336" stroke="#6b5236" stroke-width="4" fill="none"/>' + fan);
  } else {
    /* fern 蕨类 */
    var fronds = '';
    for (var f2 = -3; f2 <= 3; f2++) {
      var ang = f2 * 16;
      fronds += '<path d="M' + px + ' 462 q ' + (f2 * 14) + ' -60 ' + (f2 * 26) + ' -96" stroke="' + (f2 % 2 ? '#6f8a63' : '#7fa070') + '" stroke-width="3" fill="none"/>'
        + '<path d="M' + (px + f2 * 8) + ' ' + (430 - Math.abs(f2) * 4) + ' q ' + (f2 * 4) + ' -8 ' + (f2 * 10) + ' -12" stroke="' + (f2 % 2 ? '#6f8a63' : '#7fa070') + '" stroke-width="2" fill="none" opacity=".8"/>';
    }
    out.push(fronds);
  }
  out.push(potShape());
  return out.join('');
}

/* ============================================================
   主题配置
   ============================================================ */
var THEMES = {
  cream: {
    wall: '#f2ead9', trim: '#e0d4bd', sofa: '#efe7d8', sofaType: 'cloud', legCol: '#c8a97e',
    wood: '#c8a97e', woodDark: '#a8875e', floor: 'wood', rug: 'round', rugCol: '#f4ecdc',
    art: 'abstract', artFrame: '#c8a97e', lamp: 'dome', curtain: 'sheer', plant: 'olive',
    pot: '#c8a97e', potShape: 'basket', table: 'round', side: 'tripod', sideProps: 'books',
    arch: true, archLines: false, cabinet: 'rattan', glass: '#efe9dc', rod: '#c8a97e',
    pillowA: '#e8d5bd', pillowB: '#7d8b74', shadowC: '#6b5a42'
  },
  midcentury: {
    wall: '#ece0c9', trim: '#d8c8a8', sofa: '#3f5142', sofaType: 'mid', legCol: '#8a5a33',
    wood: '#b07a45', woodDark: '#8a5a33', floor: 'herring', rug: 'geo', rugCol: '#d9c8a4',
    art: 'geo', artFrame: '#26241f', lamp: 'arc', curtain: 'linen', curtainCol: '#a8946f',
    plant: 'fig', pot: '#b07a45', potShape: 'terra', table: 'rect', side: 'tripod',
    sideProps: 'candle', arch: false, cabinet: null, glass: '#e8e2d2', rod: '#c9a961',
    pillowA: '#c9a961', pillowB: '#e8d5bd', shadowC: '#4a3a24'
  },
  nordic: {
    wall: '#f0efec', trim: '#d9d7d0', sofa: '#d8d8d3', sofaType: 'clean', legCol: '#26241f',
    wood: '#c9b58e', woodDark: '#a8946f', floor: 'oak', rug: 'stripe', rugCol: '#e6e2d8',
    art: 'lines', artFrame: '#26241f', lamp: 'straight', curtain: 'sheer', plant: 'palm',
    pot: '#f0efec', potShape: 'plain', table: 'round', side: 'tripod', sideProps: 'books',
    arch: false, cabinet: null, glass: '#e3ecf0', rod: '#26241f',
    pillowA: '#26241f', pillowB: '#c9b58e', shadowC: '#55504a'
  },
  newchinese: {
    wall: '#f0e9d8', trim: '#ddd2b8', sofa: '#e6ddc9', sofaType: 'low', legCol: '#6b4a35',
    wood: '#6b4a35', woodDark: '#54382a', floor: 'wood', rug: 'tatami', rugCol: '#ddd0b0',
    art: 'ink', artFrame: '#54382a', lamp: 'paper', curtain: 'linen', curtainCol: '#c4b394',
    plant: 'olive', pot: '#8c8578', potShape: 'plain', table: 'zen', side: 'stump',
    sideProps: 'tea', arch: false, cabinet: 'tea', slats: '#6b4a35', glass: '#e9e4d4', rod: '#54382a',
    pillowA: '#3e4f65', pillowB: '#b08d57', shadowC: '#4a3e2e'
  },
  wabi: {
    wall: '#c6c0b2', trim: '#ada697', sofa: '#b3ab99', sofaType: 'low', legCol: '#6e6656',
    wood: '#8a8172', woodDark: '#6e6656', floor: 'cement', rug: 'org', rugCol: '#c9c1af',
    art: 'torn', artFrame: '#8a8172', lamp: 'paper', curtain: 'linen', curtainCol: '#a89f8e',
    plant: 'dry', pot: '#b96a4b', potShape: 'terra', table: 'drum', side: 'stump',
    sideProps: 'pottery', arch: true, archLines: false, cabinet: null, glass: '#dcd8cc', rod: '#6e6656',
    pillowA: '#8a8172', pillowB: '#d6cebb', shadowC: '#4f493d', lightZone: '#fff4e0'
  },
  french: {
    wall: '#f3ecdd', trim: '#dccfb2', sofa: '#8d5a6b', sofaType: 'roll', legCol: '#7a5a40',
    wood: '#a97e52', woodDark: '#7a5a40', floor: 'herring', rug: 'persian', rugCol: '#e4d6c0',
    rugAccent: '#8d5a6b', art: 'rose', artFrame: '#c9a961', lamp: 'candle', curtain: 'linen',
    curtainCol: '#d9c9b0', plant: 'fern', pot: '#f3ecdd', potShape: 'terra', table: 'brass',
    side: 'brass', sideProps: 'candle', arch: false, wallDecor: 'french', cabinet: null,
    glass: '#ece6d8', rod: '#c9a961', pillowA: '#c9a961', pillowB: '#f3ecdd', shadowC: '#5a4632'
  }
};

/* 换装间独立配置 */
var WALLS = [
  { hex: '#f2ead9' }, { hex: '#dedbd2' }, { hex: '#a9b39e' },
  { hex: '#e4c9b2' }, { hex: '#7f8a99' }, { hex: '#a45f47' }
];
var SOFAS = [
  { hex: '#efe7d8' }, { hex: '#5a6e5e' }, { hex: '#b96a4b' }, { hex: '#4e5866' }
];
var STYLE_ORDER = ['cream', 'midcentury', 'nordic', 'newchinese', 'wabi', 'french'];

/* ============================================================
   渲染挂载
   ============================================================ */
var uidSeq = 0;
function mountScene(container, theme) {
  container.innerHTML = sceneSVG(theme, 'u' + (++uidSeq));
}

/* ---- 图库：6 面板场景 + 色票 ---- */
var panelScenes = {};
function initGallery() {
  $$('.spanel').forEach(function (panel) {
    var key = panel.dataset.style;
    /* 色票 */
    var cols = panel.dataset.cols.split(',');
    var names = panel.dataset.names.split(',');
    var pal = $('.palette', panel);
    cols.forEach(function (hex, i) {
      var btn = document.createElement('button');
      btn.className = 'swatch';
      btn.setAttribute('aria-label', '复制色号 ' + hex);
      btn.innerHTML = '<i style="background:' + hex + '"></i><small>' + names[i] + '<b>' + hex + '</b></small>';
      btn.addEventListener('click', function () {
        copyText(hex, '色号 ' + hex + ' 已复制');
      });
      pal.appendChild(btn);
    });
    /* 场景懒渲染标记 */
    panelScenes[key] = { panel: panel, rendered: false };
  });
  renderPanel('cream');
}
function renderPanel(key) {
  var rec = panelScenes[key];
  if (!rec || rec.rendered) return;
  var box = $('[data-scene]', rec.panel);
  if (box) { mountScene(box, THEMES[key]); rec.rendered = true; }
}
initGallery();

/* tab 切换 */
$$('.stab').forEach(function (tab) {
  tab.addEventListener('click', function () {
    activateStyle(tab.dataset.style);
  });
});
function activateStyle(key) {
  $$('.stab').forEach(function (t) {
    var on = t.dataset.style === key;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  $$('.spanel').forEach(function (p) {
    var on = p.dataset.style === key;
    p.hidden = !on;
    p.classList.toggle('is-active', on);
  });
  renderPanel(key);
}

/* ---- 首屏色票轮播 ---- */
var heroSwatches = $$('.hsw');
var heroIdx = 0, heroTimer = null;
function heroRotate() {
  heroSwatches.forEach(function (s, i) { s.classList.toggle('is-hot', i === heroIdx); });
  heroIdx = (heroIdx + 1) % heroSwatches.length;
}
function startHeroRotate() {
  if (reduced) return;
  stopHeroRotate();
  heroTimer = setInterval(heroRotate, 2400);
}
function stopHeroRotate() { if (heroTimer) clearInterval(heroTimer); heroTimer = null; }
heroSwatches.forEach(function (sw) {
  sw.addEventListener('mouseenter', function () {
    stopHeroRotate();
    heroSwatches.forEach(function (s) { s.classList.remove('is-hot'); });
    sw.classList.add('is-hot');
  });
  sw.addEventListener('mouseleave', function () { startHeroRotate(); });
  sw.addEventListener('click', function () {
    activateStyle(sw.dataset.style);
    document.getElementById('gallery').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  });
});
startHeroRotate();

/* ============================================================
   换装间
   ============================================================ */
var studioState = { wall: 0, floor: 'wood', sofa: 0 };

function studioTheme() {
  var base = {};
  for (var k in THEMES.cream) base[k] = THEMES.cream[k];
  var wallHex = WALLS[studioState.wall].hex;
  base.wall = wallHex;
  base.trim = shade(wallHex, -0.16);
  base.floor = studioState.floor;
  base.sofa = SOFAS[studioState.sofa].hex;
  base.arch = false;
  return base;
}
function renderStudio() {
  mountScene($('#studioFrame'), studioTheme());
}
renderStudio();

function bindOpts(rowSel, btnSel, key, readoutId) {
  $$(btnSel, $(rowSel)).forEach(function (btn) {
    btn.addEventListener('click', function () {
      $$(btnSel, $(rowSel)).forEach(function (b) {
        b.classList.remove('is-active');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-checked', 'true');
      var v = btn.dataset[key];
      studioState[key] = key === 'floor' ? v : parseInt(v, 10);
      var labelEl = $(readoutId);
      if (labelEl) labelEl.textContent = btn.textContent.trim();
      renderStudio();
    });
  });
}
bindOpts('#wallOpts', '.wopt', 'wall', '#roWall');
bindOpts('#floorOpts', '.fopt', 'floor', '#roFloor');
bindOpts('#sofaOpts', '.wopt', 'sofa', '#roSofa');

/* ============================================================
   灵感板（localStorage）
   ============================================================ */
var LS_KEY = 'musemood-board-v1';
function loadBoard() {
  try {
    var raw = localStorage.getItem(LS_KEY);
    var arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
}
function saveBoard(arr) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(arr)); } catch (e) { /* 忽略 */ }
}
function fmtTime(ts) {
  var d = new Date(ts);
  function p(n) { return (n < 10 ? '0' : '') + n; }
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}

var boardGrid = $('#boardGrid'), boardEmpty = $('#boardEmpty'), boardTools = $('#boardTools'), boardCount = $('#boardCount');

function renderBoard() {
  var items = loadBoard();
  boardGrid.innerHTML = '';
  boardEmpty.style.display = items.length ? 'none' : '';
  boardTools.hidden = !items.length;
  boardCount.textContent = '已存 ' + items.length + ' 张';
  items.forEach(function (it) {
    var card = document.createElement('div');
    card.className = 'mcard';
    var strip = '<div class="mcard-strip">' + it.colors.map(function (c) {
      return '<i style="background:' + c + '" data-hex="' + c + '"></i>';
    }).join('') + '</div>';
    card.innerHTML = strip
      + '<div class="mcard-name"></div>'
      + '<div class="mcard-meta">' + it.kind + ' · ' + fmtTime(it.ts) + '</div>'
      + '<div class="mcard-hex">' + it.colors.join('  ') + '</div>'
      + '<button class="mcard-del" aria-label="删除这张灵感卡">×</button>';
    $('.mcard-name', card).textContent = it.name;
    /* 色票点击复制 */
    $$('.mcard-strip i', card).forEach(function (dot) {
      dot.addEventListener('click', function () {
        copyText(dot.dataset.hex, '色号 ' + dot.dataset.hex + ' 已复制');
      });
    });
    /* 删除 */
    $('.mcard-del', card).addEventListener('click', function () {
      card.classList.add('removing');
      var arr = loadBoard().filter(function (x) { return x.id !== it.id; });
      saveBoard(arr);
      setTimeout(renderBoard, 290);
      toast('已移除一张灵感卡');
    });
    boardGrid.appendChild(card);
  });
}
function addToBoard(entry) {
  var arr = loadBoard();
  arr.unshift(entry);
  if (arr.length > 24) arr = arr.slice(0, 24);
  saveBoard(arr);
  renderBoard();
}
renderBoard();

/* 生成灵感卡（换装间快照） */
$('#saveCombo').addEventListener('click', function () {
  var wallHex = WALLS[studioState.wall].hex;
  var sofaHex = SOFAS[studioState.sofa].hex;
  var floorHexMap = { wood: '#c8a97e', oak: '#decaa7', herring: '#c99f6d', cement: '#b5aea0' };
  var floorHex = floorHexMap[studioState.floor];
  var wallName = $('#roWall').textContent.trim();
  var floorName = $('#roFloor').textContent.trim();
  var sofaName = $('#roSofa').textContent.trim();
  addToBoard({
    id: 'c' + Date.now(),
    name: wallName + ' · ' + sofaName,
    kind: '换装间组合 · ' + floorName,
    colors: [wallHex, sofaHex, floorHex, '#7d8b74', '#26241f'],
    ts: Date.now()
  });
  toast('灵感卡已存入灵感板');
});

/* 复制全部配色 / 清空 */
$('#copyAll').addEventListener('click', function () {
  var items = loadBoard();
  if (!items.length) { toast('灵感板还是空的'); return; }
  var txt = items.map(function (it) {
    return it.name + '：' + it.colors.join(' ');
  }).join('\n');
  copyText(txt, '全部配色已复制到剪贴板');
});
$('#clearBoard').addEventListener('click', function () {
  if (!loadBoard().length) { toast('灵感板已经是空的'); return; }
  saveBoard([]);
  renderBoard();
  toast('灵感板已清空');
});

/* ============================================================
   风格测试
   ============================================================ */
var STYLE_META = {
  cream: { key: 'cream' },
  midcentury: { key: 'midcentury' },
  nordic: { key: 'nordic' },
  newchinese: { key: 'newchinese' },
  wabi: { key: 'wabi' },
  french: { key: 'french' }
};
/* 从图库面板提取风格展示数据 */
function styleInfo(key) {
  var panel = $('.spanel[data-style="' + key + '"]');
  return {
    name: $('h3', panel).textContent.trim(),
    en: $('.kicker', panel).textContent.trim(),
    desc: $('.spanel-desc', panel).textContent.trim(),
    cols: panel.dataset.cols.split(','),
    price: $('.sf b.num', panel).textContent.trim()
  };
}

var quizSteps = $$('.qstep');
var quizIdx = 0;
var quizScores = {};
var quizBar = $('#quizBar'), quizStepLabel = $('#quizStep');

function resetQuiz() {
  quizIdx = 0;
  quizScores = {};
  STYLE_ORDER.forEach(function (k) { quizScores[k] = 0; });
  $('#quizResult').hidden = true;
  quizSteps.forEach(function (s, i) {
    s.hidden = i !== 0;
    s.classList.toggle('is-active', i === 0);
  });
  updateQuizProgress();
}
function updateQuizProgress() {
  quizBar.style.width = ((quizIdx) / 5 * 100) + '%';
  quizStepLabel.textContent = '第 ' + Math.min(quizIdx + 1, 5) + ' / 5 题';
}
resetQuiz();

$$('.qopt').forEach(function (opt) {
  opt.addEventListener('click', function () {
    var w = JSON.parse(opt.dataset.w);
    Object.keys(w).forEach(function (k) { quizScores[k] = (quizScores[k] || 0) + w[k]; });
    var step = opt.closest('.qstep');
    step.hidden = true;
    step.classList.remove('is-active');
    quizIdx++;
    if (quizIdx < quizSteps.length) {
      var next = quizSteps[quizIdx];
      next.hidden = false;
      next.classList.add('is-active');
      updateQuizProgress();
    } else {
      quizBar.style.width = '100%';
      quizStepLabel.textContent = '已出结果';
      showResult();
    }
  });
});

function showResult() {
  var ranked = STYLE_ORDER.slice().sort(function (a, b) { return quizScores[b] - quizScores[a]; });
  var top1 = ranked[0], top2 = ranked[1];
  var max = quizScores[top1] || 1;
  var pct1 = Math.min(97, 84 + Math.round((quizScores[top1] / 15) * 13));
  var pct2 = Math.max(62, pct1 - 6 - Math.round((quizScores[top1] - quizScores[top2]) * 2));
  var box = $('#resultCards');
  box.innerHTML = '';
  [[top1, pct1, 'TOP 1 · 本命风格'], [top2, pct2, 'TOP 2 · 潜力风格']].forEach(function (pair, i) {
    var info = styleInfo(pair[0]);
    var card = document.createElement('div');
    card.className = 'rcard' + (i === 0 ? ' top1' : '');
    card.innerHTML = '<span class="rank">' + pair[2] + ' · ' + pair[1] + '%</span>'
      + '<h4></h4><div class="rsub"></div>'
      + '<div class="rstrip">' + info.cols.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</div>'
      + '<p></p>'
      + '<div class="rbtns">'
      + '<button class="btn-primary view-style" type="button">查看该风格</button>'
      + '<button class="btn-ghost save-style" type="button">存入灵感板</button>'
      + '</div>';
    $('h4', card).textContent = info.name;
    $('.rsub', card).textContent = info.en + ' · 参考造价 ' + info.price;
    $('p', card).textContent = info.desc;
    $('.view-style', card).addEventListener('click', function () {
      activateStyle(pair[0]);
      document.getElementById('gallery').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    });
    $('.save-style', card).addEventListener('click', function () {
      addToBoard({
        id: 's' + Date.now() + i,
        name: info.name + ' · 测试推荐',
        kind: '风格测试 · 匹配 ' + pair[1] + '%',
        colors: info.cols,
        ts: Date.now()
      });
      toast('已存入灵感板');
    });
    box.appendChild(card);
  });
  $('#quizResult').hidden = false;
}
$('#quizRetake').addEventListener('click', function () {
  resetQuiz();
  toast('已重置，再测一次吧');
});

/* ============================================================
   订阅表单
   ============================================================ */
$('#nlForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var input = $('#nlEmail'), msg = $('#nlMsg');
  var v = input.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
    msg.textContent = '邮箱格式好像不对，再检查一下？';
    msg.className = 'nl-msg err';
    input.focus();
    return;
  }
  msg.textContent = '订阅成功，第一封色票信正在路上 ✦';
  msg.className = 'nl-msg ok';
  input.value = '';
  toast('订阅成功');
});

/* ============================================================
   导航：scrollspy / 滚动收缩 / 汉堡
   ============================================================ */
var topEl = $('#top');
var navLinks = $$('#nav a');
window.addEventListener('scroll', function () {
  topEl.classList.toggle('scrolled', window.scrollY > 8);
}, { passive: true });

if ('IntersectionObserver' in window) {
  var spyMap = {};
  navLinks.forEach(function (a) { spyMap[a.getAttribute('href').slice(1)] = a; });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && spyMap[en.target.id]) {
        navLinks.forEach(function (a) { a.classList.remove('on'); });
        spyMap[en.target.id].classList.add('on');
      }
    });
  }, { rootMargin: '-40% 0px -52% 0px' });
  ['gallery', 'studio', 'quiz', 'board'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) spy.observe(el);
  });
}

var burger = $('#burger'), nav = $('#nav');
burger.addEventListener('click', function () {
  var open = nav.classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open ? 'true' : 'false');
});
navLinks.forEach(function (a) {
  a.addEventListener('click', function () {
    nav.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  });
});

/* ============================================================
   入场动画
   ============================================================ */
if (!reduced && 'IntersectionObserver' in window) {
  var rvTargets = $$('.sec-head, .spanel-grid, .studio-stage, .studio-ctrls, .quiz-stage, .board-in, .nl-in, .hero-copy, .hero-art');
  rvTargets.forEach(function (el) { el.classList.add('rv'); });
  var rvObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        rvObs.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  rvTargets.forEach(function (el) { rvObs.observe(el); });
}

})();
