const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}
function animateNum(el, end) {
  const start = performance.now();
  const step = now => {
    const p = Math.min((now - start) / 1000, 1);
    const e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(end * e).toLocaleString('zh-CN');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const whitePieces = ['♔','♕','♖','♗','♘','♙'];
const blackPieces = ['♚','♛','♜','♝','♞','♟'];
const boardSize = 6;
let board = Array(boardSize * boardSize).fill('');
let turn = 'w';
let moves = [];

function initBoard() {
  board = [
    'wR','wN','wB','wQ','wK','wB',
    'wP','wP','wP','wP','wP','wP',
    '','','','','','',
    '','','','','','',
    'bP','bP','bP','bP','bP','bP',
    'bR','bN','bB','bQ','bK','bB'
  ];
  turn = 'w';
  moves = [];
  renderBoard();
  renderMoves();
}
function pieceGlyph(code) {
  if (!code) return '';
  const side = code[0];
  const map = { K: 0, Q: 1, R: 2, B: 3, N: 4, P: 5 };
  return (side === 'w' ? whitePieces : blackPieces)[map[code[1]]];
}
function renderBoard() {
  $('#playBoard').innerHTML = board.map((code, i) => {
    const row = Math.floor(i / boardSize);
    const col = i % boardSize;
    const light = (row + col) % 2 === 0;
    const side = code ? code[0] : '';
    return `<button class="cell ${light ? 'light' : 'dark'} ${side === 'w' ? 'w' : ''}${side === 'b' ? 'b' : ''}" data-i="${i}" aria-label="第${row + 1}行第${col + 1}列${code ? '有棋子' : '空'}">${pieceGlyph(code)}</button>`;
  }).join('');
  $$('#playBoard .cell').forEach(c => c.addEventListener('click', () => playCell(+c.dataset.i)));
  $('#turnLabel').textContent = turn === 'w' ? '执白' : '执黑';
}
function playCell(i) {
  if (board[i]) {
    toast(board[i][0] === turn ? '这是己方棋子，请选空格落子' : '不能落在对方棋子上');
    return;
  }
  const side = turn;
  board[i] = side + 'P';
  const row = Math.floor(i / boardSize) + 1;
  const col = String.fromCharCode(65 + (i % boardSize));
  moves.push({ side: side === 'w' ? '白' : '黑', pos: `${col}${row}` });
  turn = side === 'w' ? 'b' : 'w';
  renderBoard();
  renderMoves();
  toast(`${side === 'w' ? '白方' : '黑方'}落子 ${col}${row}`);
}
function renderMoves() {
  $('#moveLog').innerHTML = moves.length
    ? moves.map((m, i) => `<div class="move-row"><em>${i + 1}.</em><b>${m.side}方 → ${m.pos}</b></div>`).join('')
    : '<div class="log-empty">点击格子落子，记录会显示在这里。</div>';
}
$('#undoBtn').addEventListener('click', () => {
  if (!moves.length) { toast('还没有可悔的棋'); return; }
  const last = moves.pop();
  for (let i = board.length - 1; i >= 0; i--) {
    if (board[i] === (last.side === '白' ? 'wP' : 'bP')) { board[i] = ''; break; }
  }
  turn = last.side === '白' ? 'w' : 'b';
  renderBoard();
  renderMoves();
  toast('已悔棋一步');
});
$('#resetBtn').addEventListener('click', () => { initBoard(); toast('已重新开局'); });

function renderHeroBoard() {
  const colors = ['#eee6d2', '#9db594'];
  $('#heroBoard').innerHTML = Array.from({ length: 16 }, (_, i) => {
    const row = Math.floor(i / 4);
    const col = i % 4;
    return `<i style="background:${(row + col) % 2 === 0 ? colors[0] : colors[1]}"></i>`;
  }).join('');
}
const puzzles = [
  { level: '入门', title: '一步将杀', desc: '白方先行，一步将死黑王。找到那个格子，点击落子。', cells: { 5: '♚', 8: '♔', 11: '♖' }, answer: 11, hint: '提示：车在角落，横线上只差一步。看看第 3 行最右的格子。' },
  { level: '进阶', title: '双车夹击', desc: '白方双车配合，两步逼黑王无处可逃。先找到关键格。', cells: { 1: '♚', 9: '♔', 6: '♖', 14: '♖' }, answer: 6, hint: '提示：先动上方那只车，控制黑王的横向退路。' },
  { level: '高手', title: '王翼突破', desc: '黑王被围，白后一着定胜负。找出能同时控制两条线的格子。', cells: { 3: '♚', 12: '♔', 7: '♕' }, answer: 7, hint: '提示：后已在第 2 行，斜线与直线交汇处就是答案。' }
];
let currentPuzzle = 0;
let hintShown = false;
function renderPuzzle() {
  const p = puzzles[currentPuzzle];
  $('#puzzleLevel').textContent = p.level;
  $('#puzzleTitle').textContent = p.title;
  $('#puzzleDesc').textContent = p.desc;
  $('#puzzleFeedback').className = 'puzzle-feedback';
  $('#puzzleFeedback').textContent = '提示会显示在这里。';
  hintShown = false;
  const cells = [];
  for (let i = 0; i < 16; i++) {
    const row = Math.floor(i / 4);
    const col = i % 4;
    const light = (row + col) % 2 === 0;
    const glyph = p.cells[i] || '';
    const cls = glyph && (glyph === '♚' || glyph === '♞' || glyph === '♝' || glyph === '♜') ? 'b' : 'w';
    cells.push(`<button class="cell ${light ? 'light' : 'dark'} ${cls}" data-i="${i}" aria-label="棋盘格${i + 1}">${glyph}</button>`);
  }
  $('#puzzleBoard').innerHTML = cells.join('');
  $$('#puzzleBoard .cell').forEach(c => c.addEventListener('click', () => {
    if (+c.dataset.i === p.answer) {
      $('#puzzleFeedback').className = 'puzzle-feedback good';
      $('#puzzleFeedback').textContent = '✓ 落子正确！这一步控住了关键线，黑王已无路可走。';
      toast('解对了！这局你赢了');
    } else {
      $('#puzzleFeedback').className = 'puzzle-feedback';
      $('#puzzleFeedback').textContent = '再想想，那个格子没有同时控制两条线。';
    }
  }));
}
$('#puzzleTabs').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  currentPuzzle = +b.dataset.p;
  $$('#puzzleTabs button').forEach(x => x.classList.toggle('active', x === b));
  renderPuzzle();
});
$('#hintBtn').addEventListener('click', () => {
  $('#puzzleFeedback').className = 'puzzle-feedback';
  $('#puzzleFeedback').textContent = hintShown ? puzzles[currentPuzzle].hint : '提示已给出，照着思路找那个格子吧。';
  hintShown = true;
  toast('提示已显示');
});
$('#solveBtn').addEventListener('click', () => {
  $('#puzzleFeedback').className = 'puzzle-feedback good';
  $('#puzzleFeedback').textContent = '✓ 已标记为解开，下一题等你挑战。';
  toast('厉害，继续下一题');
});
const events = [
  { icon: '♟️', cat: '国际象棋', title: '周六快棋擂台', desc: '10 分钟快棋，连胜三局赢取社徽一枚。', date: '12月6日 14:00', fee: '免费' },
  { icon: '⚫', cat: '围棋', title: '新手围棋启蒙', desc: '从气与目开始，两小时学会下一盘完整棋。', date: '12月13日 10:00', fee: '30 元' },
  { icon: '♜', cat: '中国象棋', title: '楚河汉界月赛', desc: '十六人单败淘汰，冠军带走手写棋谱。', date: '12月20日 13:30', fee: '20 元' },
  { icon: '♞', cat: '国际象棋', title: '残局解法分享', desc: '一起拆解本周三道残局，带棋盘来更尽兴。', date: '12月27日 15:00', fee: '免费' },
  { icon: '⚪', cat: '围棋', title: '复盘夜谈', desc: '带上你最近的一盘棋，大家帮你一起看。', date: '1月3日 19:00', fee: '免费' },
  { icon: '♝', cat: '中国象棋', title: '师生让子棋', desc: '老棋友让子指导，年轻人专场。', date: '1月10日 14:00', fee: '免费' }
];
let eventFilter = '全部';
function renderEventFilters() {
  const cats = ['全部', ...new Set(events.map(e => e.cat))];
  $('#eventFilters').innerHTML = cats.map(c =>
    `<button data-cat="${c}" class="${c === eventFilter ? 'active' : ''}">${c}</button>`
  ).join('');
  $$('#eventFilters button').forEach(b => b.addEventListener('click', () => {
    eventFilter = b.dataset.cat;
    renderEventFilters();
    renderEvents();
  }));
}
function renderEvents() {
  const list = events.filter(e => eventFilter === '全部' || e.cat === eventFilter);
  $('#eventsGrid').innerHTML = list.map(e => {
    const i = events.indexOf(e);
    return `<article class="event" data-i="${i}"><div class="ev-top"><span class="ev-icon">${e.icon}</span><span class="ev-tag">${e.cat}</span></div><h3>${e.title}</h3><p>${e.desc}</p><div class="ev-foot"><span>${e.date}</span><b>${e.fee}</b></div></article>`;
  }).join('');
  $$('.event').forEach(c => c.addEventListener('click', () => {
    const e = events[+c.dataset.i];
    toast(`${e.title} · ${e.date} · ${e.fee} · 到社报名即可`);
  }));
}
$('#hamburger').addEventListener('click', () => $('#nav').classList.toggle('open'));
$$('.nav a').forEach(a => a.addEventListener('click', () => {
  $$('.nav a').forEach(x => x.classList.remove('active'));
  a.classList.add('active');
  $('#nav').classList.remove('open');
}));
$('#joinForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#nameInput').value.trim();
  if (!name) { $('#joinMsg').style.color = 'var(--red)'; $('#joinMsg').textContent = '请先留下你的称呼'; return; }
  const game = $('#gameSelect option:checked').textContent;
  $('#joinMsg').style.color = 'var(--green)';
  $('#joinMsg').textContent = `${name}，你的${game}入社申请已提交，周六见。`;
  toast('入社申请已提交');
});
['statMembers', 'statGames', 'statEvents'].forEach((id, i) => animateNum($('#' + id), [128, 2360, 18][i]));
renderHeroBoard();
initBoard();
renderPuzzle();
renderEventFilters();
renderEvents();
