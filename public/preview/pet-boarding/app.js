/* 尾巴旅馆 · 宠物寄养预约交互 */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const fmt = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parse = s => new Date(`${s}T00:00:00`);
const fmtCN = s => {const d=parse(s);return `${d.getMonth()+1}月${d.getDate()}日`};
let toastTimer;
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2300)}

const ROOMS = [
  { id:'sunny', name:'向阳套房', sub:'6㎡ 独立房间 · 落地窗 · 适合中小型犬', price:168, icon:'☀️', feats:['独立空调','每日 2 次散步','实时摄像头可选'], badge:'人气房型', color:'#eacd99' },
  { id:'cozy', name:'云朵猫阁', sub:'4㎡ 垂直空间 · 猫爬架 · 仅接待猫咪', price:138, icon:'🐱', feats:['三层猫爬架','猫砂盆每日 3 次清洁','费洛香薰'], badge:'猫咪专属', color:'#c7d6c2' },
  { id:'large', name:'林间大舍', sub:'12㎡ 带私院 · 适合中大型犬', price:268, icon:'🐕', feats:[' 私家小院','每日 3 次散步','洗澡一次'], badge:'大型犬友好', color:'#b9cbad' },
  { id:'tiny', name:'暖窝小居', sub:'3㎡ 静谧单间 · 适合小型犬与老年宠物', price:118, icon:'🧸', feats:['地暖垫','安静区域','喂药提醒'], badge:'入门之选', color:'#e8c5b4' },
  { id:'suite', name:'星空家庭房', sub:'18㎡ 双宠物同行 · 带沙发与电视', price:388, icon:'⭐', feats:['两只宠物同行','家居式布置','专属照护人'], badge:'双宠同行', color:'#d3c8dd' },
  { id:'quiet', name:'静养观察室', sub:'5㎡ 独立通风 · 适合术后或慢病宠物', price:228, icon:'✚', feats:['24h 医护巡查','喂药记录','医疗优先送医'], badge:'医疗照护', color:'#cbd7d8' },
];
const EXTRAS = [
  { id:'cam', name:'实时摄像头', desc:'全天回放，随时看它', price:20 },
  { id:'walk', name:'加长散步', desc:'每次多 30 分钟', price:25 },
  { id:'bath', name:'洗澡美容', desc:'离店前洗护一次', price:60 },
  { id:'med', name:'喂药服务', desc:'按时喂药并拍照记录', price:15 },
  { id:'report', name:'离店相册', desc:'离店时赠送实体照片册', price:35 },
  { id:'pickup', name:'上门接送', desc:'5 公里内单程接送', price:45 },
];
let selectedRoom = ROOMS[0];
let checkIn = null, checkOut = null;
let calMonth = new Date(todayYear(), todayMonth(), 1);
let fullDays = new Set();

function todayYear(){return new Date().getFullYear()}
function todayMonth(){return new Date().getMonth()}
function roomSvg(room){
  const c=room.color;
  return `<svg viewBox="0 0 360 180" aria-hidden="true">
    <rect width="360" height="180" fill="${c}" opacity=".45"/>
    <rect x="0" y="132" width="360" height="48" fill="#c9a878" opacity=".6"/>
    <path d="M0 132h360" stroke="#a88155" stroke-width="3"/>
    <rect x="30" y="34" width="96" height="84" rx="6" fill="#f9f3e8" stroke="#8d7559" stroke-width="4"/>
    <path d="M78 34v84M30 76h96" stroke="#8d7559" stroke-width="3"/>
    <circle cx="120" cy="58" r="10" fill="#f3d58c"/>
    <rect x="160" y="98" width="130" height="34" rx="10" fill="#a06e50"/>
    <rect x="166" y="94" width="118" height="22" rx="9" fill="#f5e7d4"/>
    <ellipse cx="225" cy="112" rx="42" ry="7" fill="#e3c6a3"/>
    <path d="M196 96c-3-15 3-24 15-25 12 1 18 10 15 25-9 5-21 5-30 0Z" fill="#d9a876"/>
    <ellipse cx="211" cy="80" rx="14" ry="13" fill="#d9a876"/>
    <path d="M200 70l-2-11 9 6M222 70l2-11-9 6" fill="#c9905c"/>
    <ellipse cx="206" cy="79" rx="2" ry="2.7" fill="#3b332c"/><ellipse cx="216" cy="79" rx="2" ry="2.7" fill="#3b332c"/>
    <ellipse cx="211" cy="88" rx="5" ry="3.5" fill="#fdf3e5"/>
    <path d="M320 42v90M310 42h20" stroke="#7e9c8c" stroke-width="3"/>
    <circle cx="320" cy="32" r="8" fill="#f3d58c"/>
    <rect x="268" y="60" width="28" height="34" rx="3" fill="#fff9ed" stroke="#bba683" stroke-width="2"/>
  </svg>`;
}
function renderRooms(){
  // 房卡与预约单中的房型按钮每次重渲染后重新绑定
  $('#roomGrid').innerHTML = ROOMS.map(r=>`<article class="room-card ${r.id===selectedRoom.id?'selected':''}" data-id="${r.id}" tabindex="0">
    <span class="room-badge">${r.badge}</span><div class="room-art">${roomSvg(r)}</div>
    <div class="room-info"><h3>${r.name}</h3><p class="sub">${r.sub}</p>
      <div class="room-feats">${r.feats.map(f=>`<span>${f}</span>`).join('')}</div>
      <div class="room-price"><b>¥${r.price}<small> / 晚</small></b><span>${r.id==='quiet'?'需健康评估':'含双次散步'}</span></div>
    </div></article>`).join('');
  $('#roomSelect').innerHTML = ROOMS.map(r=>`<button type="button" class="room-opt ${r.id===selectedRoom.id?'selected':''}" data-id="${r.id}">
    <span class="opt-ico">${r.icon}</span><span><b>${r.name}</b><small>${r.sub.split(' · ')[0]}</small></span><span class="opt-price">¥${r.price}</span></button>`).join('');
  document.querySelectorAll('.room-card').forEach(c=>{
    const pick=()=>{const room=ROOMS.find(r=>r.id===c.dataset.id);chooseRoom(room)};
    c.addEventListener('click',pick);
    c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}});
  });
  $('#roomSelect').addEventListener('click',e=>{
    const b=e.target.closest('.room-opt'); if(b)chooseRoom(ROOMS.find(r=>r.id===b.dataset.id));
  });
}
function chooseRoom(room){
  selectedRoom=room;
  renderRooms(); renderQuote();
  toast(`已选择「${room.name}」`);
}
function initFullDays(){
  // 用确定性规则生成满房日（每月 8/17/26 号），让日历三态可见
  fullDays=new Set();
  for(let m=0;m<14;m++){
    const d=new Date(todayYear(),todayMonth()+m,1);
    for(const day of [8,17,26]) fullDays.add(fmt(new Date(d.getFullYear(),d.getMonth(),day)));
  }
}
function renderCalendar(){
  const y=calMonth.getFullYear(),m=calMonth.getMonth();
  $('#calTitle').textContent=`${y} 年 ${m+1} 月`;
  const first=new Date(y,m,1), start=(first.getDay()+6)%7, days=new Date(y,m+1,0).getDate();
  let html='';
  for(let i=0;i<start;i++) html+='<span class="cal-day empty"></span>';
  for(let d=1;d<=days;d++){
    const ds=fmt(new Date(y,m,d));
    const disabled=ds<fmt(new Date(todayYear(),todayMonth(),new Date().getDate()))||fullDays.has(ds);
    let cls='cal-day';
    if(checkIn&&checkOut&&ds>checkIn&&ds<checkOut) cls+=' in-range';
    if(ds===checkIn) cls+=' in';
    if(ds===checkOut) cls+=' out';
    const dot=ds===checkIn?'<i></i>':ds===checkOut?'<i></i>':'';
    html+=`<button type="button" class="${cls}" data-d="${ds}" ${disabled?'disabled':''}>${d}${dot}</button>`;
  }
  $('#calDays').innerHTML=html;
}
$('#calPrev').addEventListener('click',()=>{calMonth=new Date(calMonth.getFullYear(),calMonth.getMonth()-1,1);renderCalendar()});
$('#calNext').addEventListener('click',()=>{calMonth=new Date(calMonth.getFullYear(),calMonth.getMonth()+1,1);renderCalendar()});
function pickDate(ds){
  if(!checkIn||checkOut||ds<=checkIn){checkIn=ds;checkOut=null}
  else{
    // 区间内不能有满房日
    const start=parse(checkIn),end=parse(ds);
    let blocked=false;
    for(const d of fullDays){const x=parse(d);if(x>start&&x<end){blocked=true;break}}
    if(blocked){toast('所选区间内有满房日期，请重新选择');checkIn=ds;checkOut=null}
    else checkOut=ds;
  }
  renderCalendar();renderQuote();
}
function renderExtras(){
  $('#extras').innerHTML=EXTRAS.map(e=>`<label class="extra"><input type="checkbox" value="${e.id}" data-price="${e.price}"><span class="e-text"><b>${e.name}</b><small>${e.desc}</small></span><span class="e-price">+¥${e.price}/天</span></label>`).join('');
}
function nights(){
  if(!checkIn||!checkOut) return 0;
  return Math.round((parse(checkOut)-parse(checkIn))/86400000);
}
function renderQuote(){
  const n=nights();
  $('#quoteRoom').innerHTML=`<b>${selectedRoom.icon} ${selectedRoom.name}</b><small>${checkIn?`${fmtCN(checkIn)} 入住${checkOut?` · ${fmtCN(checkOut)} 离店`:' · 请选择离店日'}`:'请选择入住与离店日期'}</small>`;
  if(!n){
    $('#quoteRows').innerHTML='<div class="q-row"><span>请先选择日期</span><b>—</b></div>';
    $('#quoteTotal').textContent='¥0';
    $('#quoteNote').textContent='选择房型与日期后显示明细';
    return;
  }
  const base=selectedRoom.price*n;
  const extras=[...document.querySelectorAll('.extra input:checked')].map(i=>({name:EXTRAS.find(e=>e.id===i.value).name,price:Number(i.dataset.price)}));
  const extraTotal=extras.reduce((s,e)=>s+e.price*n,0);
  let rows=`<div class="q-row"><span>${selectedRoom.name} × ${n} 晚</span><b>¥${base}</b></div>`;
  for(const e of extras) rows+=`<div class="q-row sub"><span>${e.name} × ${n} 天</span><b>¥${e.price*n}</b></div>`;
  $('#quoteRows').innerHTML=rows;
  $('#quoteTotal').textContent=`¥${base+extraTotal}`;
  $('#quoteNote').textContent=`已含基础照护服务。疫苗审核通过后确认房态，入住前 48 小时可免费取消。`;
}
$('#extras').addEventListener('change',renderQuote);

$('#bookingForm').addEventListener('submit',e=>{
  e.preventDefault();
  if(!checkIn||!checkOut){toast('请先在日历中选择入住与离店日期');return}
  const name=$('#petName').value.trim();
  if(!name){toast('请填写宠物名字');return}
  const type=$('#petType').value==='dog'?'狗狗':'猫咪';
  if(selectedRoom.id==='cozy'&&type!=='猫咪'){toast('云朵猫阁仅接待猫咪，请更换房型');return}
  if(selectedRoom.id==='large'&&type!=='狗狗'){toast('林间大舍仅接待狗狗，请更换房型');return}
  const n=nights(),base=selectedRoom.price*n;
  const extras=[...document.querySelectorAll('.extra input:checked')].map(i=>EXTRAS.find(x=>x.id===i.value));
  const extraTotal=extras.reduce((s,x)=>s+x.price*n,0);
  const code=`TW${Date.now().toString().slice(-8)}`;
  $('#successLead').textContent=`${name} 的 ${n} 晚假期已经记下啦，以下是预约单摘要。`;
  $('#successTicket').innerHTML=`
    <div><span>预约编号</span><b>${code}</b></div>
    <div><span>宠物</span><b>${name} · ${type}</b></div>
    <div><span>房型</span><b>${selectedRoom.name}</b></div>
    <div><span>入住日期</span><b>${checkIn} → ${checkOut}</b></div>
    <div><span>加购服务</span><b>${extras.length?extras.map(x=>x.name).join('、'):'无'}</b></div>
    <div><span>预估合计</span><b>¥${base+extraTotal}</b></div>`;
  $('#successBackdrop').hidden=false;
});
function closeSuccess(){$('#successBackdrop').hidden=true}
$('#successClose').addEventListener('click',closeSuccess);
$('#successDone').addEventListener('click',closeSuccess);
$('#successBackdrop').addEventListener('click',e=>{if(e.target===$('#successBackdrop'))closeSuccess()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSuccess()});
$('#calDays').addEventListener('click',e=>{
  const b=e.target.closest('.cal-day[data-d]'); if(b&&!b.disabled)pickDate(b.dataset.d);
});

const hamburger=$('#hamburger');
hamburger.addEventListener('click',()=>{
  const open=hamburger.classList.toggle('open');
  $('#navLinks').classList.toggle('open',open);
  hamburger.setAttribute('aria-expanded',String(open));
});
document.querySelectorAll('#navLinks a').forEach(a=>a.addEventListener('click',()=>{
  hamburger.classList.remove('open');$('#navLinks').classList.remove('open');hamburger.setAttribute('aria-expanded','false');
}));
window.addEventListener('scroll',()=>$('#nav').classList.toggle('scrolled',window.scrollY>8),{passive:true});

const sections=[...document.querySelectorAll('.section')];
sections.forEach(s=>s.classList.add('reveal'));
if('IntersectionObserver' in window&&!reduceMotion){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.07});
  sections.forEach(s=>io.observe(s));
}else sections.forEach(s=>s.classList.add('in'));
const navAnchors=[...document.querySelectorAll('.nav-links a')];
if('IntersectionObserver' in window){
  const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)navAnchors.forEach(a=>a.classList.toggle('active',a.getAttribute('href')===`#${e.target.id}`))}),{rootMargin:'-40% 0px -52% 0px'});
  ['rooms','service','booking','faq'].forEach(id=>{const el=document.getElementById(id);if(el)spy.observe(el)});
}

initFullDays();
renderRooms();
renderCalendar();
renderExtras();
renderQuote();
