/* 毛球档案 · 宠物健康管理台 */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const today = new Date();
const STORE_KEY = 'maoqiu-health-v1';

const PETS = [
  { name:'豆包', emoji:'🐶', breed:'柯基串串', age:'2 岁', note:'性格亲人，喜欢散步，对零食没有抵抗力。',
    tags:['已绝育','已植入芯片',{t:'换季掉毛',warn:true}],
    weights:[{d:'2026-01-15',v:11.2},{d:'2026-02-15',v:11.5},{d:'2026-03-15',v:11.8},{d:'2026-04-15',v:12.0},{d:'2026-05-15',v:12.3},{d:'2026-06-15',v:12.2},{d:'2026-07-15',v:12.4},{d:'2026-08-15',v:12.6},{d:'2026-09-15',v:12.5},{d:'2026-10-15',v:12.7},{d:'2026-11-15',v:12.6},{d:'2026-12-15',v:12.8}],
    vaccines:[
      {name:'狂犬病疫苗',date:'2027-03-12',cycle:'每年一次',note:'需携带免疫证到指定接种点'},
      {name:'犬瘟热 + 细小加强',date:'2027-05-08',cycle:'每年一次',note:'首次免疫已完成，按年度加强'},
      {name:'体内驱虫',date:'2026-12-25',cycle:'每三个月',note:'空腹给药，观察排便'},
      {name:'体外驱虫',date:'2026-12-28',cycle:'每月一次',note:'滴剂滴于颈后皮肤'},
      {name:'年度体检',date:'2027-01-20',cycle:'每年一次',note:'含血常规与腹部 B 超'},
      {name:'牙齿清洁',date:'2027-02-14',cycle:'每半年',note:'牙结石轻度，建议洁牙'},
    ],
    visits:[
      {date:'2026-11-03',title:'年度健康体检',type:'常规体检',clinic:'安禾宠物医院 · 王医生',detail:'血常规、生化、腹部 B 超均正常。体重 12.6kg，牙结石轻度，建议洁牙。'},
      {date:'2026-09-18',title:'狂犬疫苗加强针',type:'疫苗接种',clinic:'社区动物免疫点',detail:'接种狂犬病灭活疫苗一针，观察 30 分钟无异常。下次加强时间为 2027-09-18。'},
      {date:'2026-07-22',title:'皮肤瘙痒复诊',type:'皮肤问题',clinic:'安禾宠物医院 · 李医生',detail:'夏季过敏性皮炎，外用洗剂每周两次，配合鱼油。两周后复诊症状明显缓解。'},
      {date:'2026-04-11',title:'软便咨询',type:'肠胃不适',clinic:'线上问诊',detail:'换粮过快引起，建议 7 日渐进换粮法。改粮后一周内恢复正常。'},
    ],
    meds:[
      {name:'体外驱虫滴剂',dose:'颈后一滴，一次一支',time:'20:00',done:false},
      {name:'鱼油软胶囊',dose:'每日一粒，随餐',time:'08:00',done:true},
      {name:'关节营养片',dose:'每日半片',time:'20:00',done:false},
    ],
  },
  { name:'芝麻', emoji:'🐱', breed:'狸花猫', age:'8 个月', note:'好奇心旺盛，喜欢纸箱和逗猫棒，怕陌生人。',
    tags:['未绝育',{t:'建议绝育',warn:true},'已植入 chip'],
    weights:[{d:'2026-07-15',v:2.1},{d:'2026-08-15',v:2.5},{d:'2026-09-15',v:2.9},{d:'2026-10-15',v:3.2},{d:'2026-11-15',v:3.4},{d:'2026-12-15',v:3.6}],
    vaccines:[
      {name:'猫三联第二针',date:'2026-12-20',cycle:'幼猫基础免疫',note:'与第一针间隔 21 天，注射后留观'},
      {name:'狂犬病疫苗',date:'2027-01-10',cycle:'每年一次',note:'满 3 月龄后可接种'},
      {name:'体内驱虫',date:'2026-12-30',cycle:'每三个月',note:'按体重给量'},
      {name:'体外驱虫',date:'2026-12-26',cycle:'每月一次',note:'滴剂，注意舔舐'},
      {name:'绝育手术预约',date:'2027-02-18',cycle:'一次性',note:'术前禁食 8 小时'},
      {name:'年度体检',date:'2027-07-15',cycle:'每年一次',note:'含猫鼻支抗体检测'},
    ],
    visits:[
      {date:'2026-11-28',title:'首次健康体检',type:'常规体检',clinic:'安禾宠物医院 · 王医生',detail:'耳螨轻度，开具滴耳液；心肺听诊正常，建议满 6 月龄后绝育。'},
      {date:'2026-11-15',title:'猫三联第一针',type:'疫苗接种',clinic:'安禾宠物医院',detail:'猫三联灭活疫苗第一针，精神状态良好，无不良反应。'},
      {date:'2026-10-02',title:'软便咨询',type:'肠胃不适',clinic:'线上问诊',detail:'换粮引起的短暂软便，继续使用当前主粮观察。'},
    ],
    meds:[
      {name:'滴耳液',dose:'双耳各两滴，每日一次',time:'09:00',done:false},
      {name:'体外驱虫滴剂',dose:'颈后一滴',time:'20:00',done:false},
    ],
  },
];

let state = loadState();
let petIndex = 0;
let currentView = 'overview';
let remindDays = state.remindDays || 7;
let weightRange = 6;
let weightUnit = 'kg';
let visitFilter = 'all';
let toastTimer;

function loadState(){
  try{
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    return {
      meds: Array.isArray(raw.meds) ? raw.meds : null,
      visits: Array.isArray(raw.visits) ? raw.visits : null,
      weights: Array.isArray(raw.weights) ? raw.weights : null,
      remindDays: Number(raw.remindDays) || 7,
    };
  }catch{ return {meds:null,visits:null,weights:null,remindDays:7}; }
}
function saveState(){
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }catch{}
}
function pet(){ return PETS[petIndex]; }
function meds(){ return state.meds?.[petIndex] ?? pet().meds.map(m=>({...m})); }
function visits(){ return state.visits?.[petIndex] ?? pet().visits.map(v=>({...v})); }
function weights(){ return state.weights?.[petIndex] ?? pet().weights.map(w=>({...w})); }
function daysUntil(dateStr){
  const d = new Date(`${dateStr}T00:00:00`);
  return Math.ceil((d - new Date(today.getFullYear(),today.getMonth(),today.getDate()))/86400000);
}
function fmtDate(dateStr){ const d=new Date(`${dateStr}T00:00:00`); return `${d.getMonth()+1}月${d.getDate()}日`; }
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2200)}

/* ---------- SVG 插画 ---------- */
function petSvg(emoji, color){
  const isCat = emoji==='🐱';
  return `<svg viewBox="0 0 160 140" aria-hidden="true"><circle cx="80" cy="69" r="58" fill="${color}" opacity=".28"/>
    <ellipse cx="80" cy="121" rx="47" ry="7" fill="#000" opacity=".07"/>
    ${isCat?`
      <path d="M48 112c-7-23 3-46 17-53 7-4 23-4 30 0 14 7 24 30 17 53-13 8-51 8-64 0Z" fill="${color}"/>
      <path d="M51 63 45 38l20 12M109 63l6-25-20 12" fill="${color}"/>
      <ellipse cx="80" cy="68" rx="29" ry="27" fill="${color}"/>
      <ellipse cx="69" cy="66" rx="3.5" ry="5" fill="#31433d"/><ellipse cx="91" cy="66" rx="3.5" ry="5" fill="#31433d"/>
      <path d="m80 78-3 2h6l-3-2Z" fill="#b27a73"/><path d="M80 80v3m0 0c-3 4-7 4-9 1m9-1c3 4 7 4 9 1" stroke="#5d6b64" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M56 78H44m12 5-11 3M104 78h12m-12 5 11 3" stroke="#fff" stroke-width="1.2" opacity=".85"/>`
    :`
      <path d="M55 105c-5-22 3-40 25-43 22 3 30 21 25 43-14 9-36 9-50 0Z" fill="${color}"/>
      <path d="M58 65c-7-17-5-28 1-27 6 1 11 11 12 22M102 65c7-17 5-28-1-27-6 1-11 11-12 22" fill="${color}" opacity=".85"/>
      <ellipse cx="80" cy="65" rx="31" ry="28" fill="${color}"/>
      <ellipse cx="80" cy="79" rx="14" ry="10" fill="#fcf3e6"/>
      <ellipse cx="68" cy="62" rx="4" ry="5" fill="#31433d"/><ellipse cx="92" cy="62" rx="4" ry="5" fill="#31433d"/>
      <ellipse cx="80" cy="76" rx="6" ry="4.5" fill="#31433d"/>
      <path d="M80 81v4m0 0c-5 5-11 5-14 1m14-1c5 5 11 5 14 1" stroke="#6b5c50" stroke-width="1.8" fill="none" stroke-linecap="round"/>`}
    <text x="80" y="136" text-anchor="middle" font-size="9" fill="#77908a" font-family="sans-serif" letter-spacing="2">HEALTH PROFILE</text></svg>`;
}

/* ---------- 折线图 ---------- */
function drawChart(container, data, opts={}){
  const big = opts.big || false;
  const W = big?760:520, H = big?300:210;
  const pad = {l:42,r:16,t:20,b:34};
  const iw = W-pad.l-pad.r, ih = H-pad.t-pad.b;
  const vals = data.map(d=>weightUnit==='jin' ? +(d.v*2).toFixed(1) : d.v);
  const minV = Math.floor(Math.min(...vals)-.6), maxV = Math.ceil(Math.max(...vals)+.6);
  const x = i => pad.l + (data.length===1?iw/2:i/(data.length-1)*iw);
  const y = v => pad.t + ih - ((v-minV)/(maxV-minV||1))*ih;
  const grid = Array.from({length:5},(_,i)=>{
    const v = minV+(maxV-minV)*i/4, yy=y(v);
    return `<line x1="${pad.l}" y1="${yy}" x2="${W-pad.r}" y2="${yy}" stroke="#eef3f0"/>
      <text x="${pad.l-8}" y="${yy+4}" text-anchor="end" font-size="10" fill="#9aaca5" font-family="DM Sans,sans-serif">${v.toFixed(1)}</text>`;
  }).join('');
  const labelStep = data.length>8?Math.ceil(data.length/6):1;
  const labels = data.map((d,i)=> (i%labelStep===0||i===data.length-1)?`<text x="${x(i)}" y="${H-10}" text-anchor="middle" font-size="10" fill="#9aaca5" font-family="sans-serif">${fmtDate(d.d)}</text>`:'').join('');
  const path = vals.map((v,i)=>`${i?'L':'M'} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const area = `${path} L ${x(data.length-1)} ${pad.t+ih} L ${x(0)} ${pad.t+ih} Z`;
  const dots = vals.map((v,i)=>`<g class="chart-dot" data-i="${i}" data-v="${v}" data-d="${data[i].d}" style="cursor:pointer">
      <circle cx="${x(i)}" cy="${y(v)}" r="10" fill="transparent"/>
      <circle cx="${x(i)}" cy="${y(v)}" r="4.2" fill="#fff" stroke="#5b9685" stroke-width="2.5"/>
    </g>`).join('');
  container.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="体重折线图">
    <defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fb3a3" stop-opacity=".3"/><stop offset="1" stop-color="#7fb3a3" stop-opacity="0"/></linearGradient></defs>
    ${grid}<path d="${area}" fill="url(#areaGrad)"/><path d="${path}" fill="none" stroke="#5b9685" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>${labels}${dots}
  </svg><div class="chart-tooltip"></div>`;
  const tip = container.querySelector('.chart-tooltip');
  container.querySelectorAll('.chart-dot').forEach(dot=>{
    const show = ()=>{
      const v = Number(dot.dataset.v);
      tip.textContent = `${fmtDate(dot.dataset.d)} · ${v} ${weightUnit==='jin'?'斤':'kg'}`;
      tip.style.left = `${(Number(dot.querySelector('circle:last-child').getAttribute('cx'))/W)*100}%`;
      tip.style.top = `${(Number(dot.querySelector('circle:last-child').getAttribute('cy'))/H)*100}%`;
      tip.style.opacity = 1;
    };
    dot.addEventListener('mouseenter',show);
    dot.addEventListener('mouseleave',()=>tip.style.opacity=0);
    dot.addEventListener('click',()=>{show();setTimeout(()=>tip.style.opacity=0,1800)});
  });
}

/* ---------- 各视图渲染 ---------- */
function renderOverview(){
  const p = pet();
  $('#petHeroArt').innerHTML = petSvg(p.emoji,'#e8b98f');
  $('#petHeroName').textContent = p.name;
  $('#petHeroMeta').textContent = `${p.breed} · ${p.age}${p.tags[0]&&typeof p.tags[0]==='string'?' · '+p.tags[0]:''}`;
  $('#petHeroTags').innerHTML = p.tags.map(t=>typeof t==='string'?`<span>${t}</span>`:`<span class="${t.warn?'warn':''}">${t.t}</span>`).join('');
  $('#petHeroNote').textContent = p.note;
  const nextVac = p.vaccines.map(v=>({...v,days:daysUntil(v.date)})).filter(v=>v.days>=0).sort((a,b)=>a.days-b.days)[0];
  const ws = weights(); const curW = ws.at(-1)?.v||0;
  const vs = visits();
  const ms = meds().filter(m=>!m.done);
  $('#kpiVaccine').textContent = nextVac?fmtDate(nextVac.date):'已全部完成';
  $('#kpiVaccineSub').textContent = nextVac?`${nextVac.name} · ${nextVac.days} 天后`:'记得定期更新计划';
  $('#kpiWeight').textContent = `${curW} kg`;
  const first = ws[0]?.v||curW;
  $('#kpiWeightSub').textContent = `较首次记录 ${curW>=first?'+':''}${(curW-first).toFixed(1)} kg`;
  $('#kpiVisits').textContent = `${vs.length} 次`;
  $('#kpiVisitsSub').textContent = `最近 ${vs.length?fmtDate(vs[0].date):'—'}`;
  $('#kpiMeds').textContent = `${ms.length} 项`;
  $('#kpiMedsSub').textContent = ms.length?`最早 ${ms[0].time}`:'今日全部完成';
  const upcoming = [
    ...p.vaccines.map(v=>({...v,kind:'疫苗',days:daysUntil(v.date),ico:'✚',cls:'pink'})),
    ...p.vaccines.filter(v=>v.cycle.includes('驱虫')).map(v=>({...v,kind:'驱虫',days:daysUntil(v.date),ico:'◈',cls:'mint'})),
    ...ms.map(m=>({name:m.name,days:0,kind:'用药',time:m.time,ico:'◷',cls:'blue'})),
  ].filter(t=>t.days<=45).sort((a,b)=>a.days-b.days).slice(0,5);
  $('#todoList').innerHTML = upcoming.map(t=>{
    const cls = t.days<0?'over':t.days<=remindDays?'soon':'';
    const label = t.days<0?`逾期 ${-t.days} 天`:t.days===0?'今天':`${t.days} 天后`;
    return `<div class="todo"><span class="todo-ico ${t.cls==='pink'?'pink':t.cls==='mint'?'mint':'blue'}">${t.ico}</span>
      <div class="todo-body"><b>${t.name}</b><small>${t.kind} · ${t.time||t.date||'今日'}</small></div>
      <span class="todo-days ${cls}">${t.days===0&&t.kind==='用药'?t.time:label}<small>${t.days===0&&t.kind==='用药'?'今日':'倒计时'}</small></span></div>`;
  }).join('')||'<p style="color:var(--muted);font-size:13px;padding:20px 0">近 45 天没有待办，保持得很好 ✦</p>';
  drawChart($('#overviewChart'), ws.slice(-6));
  $('#weightRangeChip').textContent = '近 6 个月';
  const done = meds().filter(m=>m.done).length, total = meds().length;
  const score = Math.min(99, 62 + done*8 + Math.max(0,upcoming.filter(t=>t.days>remindDays).length)*3 + Math.min(ws.length,6)*2);
  $('#healthScore').textContent = score;
  $('#scoreArc').style.transition = reduceMotion?'none':'stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1)';
  $('#scoreArc').style.strokeDashoffset = String(282.7*(1-score/100));
}

function renderVaccines(){
  const items = pet().vaccines.map(v=>({...v,days:daysUntil(v.date)})).sort((a,b)=>a.days-b.days);
  $('#vaccineGrid').innerHTML = items.map(v=>{
    const cls = v.days<0?'over':v.days<=remindDays?'soon':'';
    const status = v.days<0?`逾期 ${-v.days} 天`:v.days===0?'今天到期':v.days<=remindDays?`${v.days} 天后到期`:'计划中';
    return `<article class="vaccine card ${cls}"><div class="vaccine-top"><div><b>${v.name}</b><span> · ${v.cycle}</span></div><span class="vaccine-status">${status}</span></div>
      <div class="vaccine-date">${v.date}</div><p class="vaccine-note">${v.note}</p></article>`;
  }).join('');
  document.querySelectorAll('.rem-btn').forEach(b=>b.classList.toggle('active',Number(b.dataset.days)===remindDays));
}

function renderWeight(){
  const ws = weights();
  const shown = ws.slice(-weightRange);
  $('#weightChartTitle').textContent = `近 ${weightRange} 个月体重记录`;
  $('#rangeLabel').textContent = `近 ${weightRange} 个月 · ${shown.length} 条记录`;
  drawChart($('#weightChart'),shown,{big:true});
  const first = shown[0]?.v||0, last = shown.at(-1)?.v||0, diff = +(last-first).toFixed(1);
  const stable = Math.max(...shown.map(w=>w.v))-Math.min(...shown.map(w=>w.v)) < 1;
  $('#weightSummary').textContent = `这段时间内体重从 ${first} kg 变化到 ${last} kg（${diff>=0?'+':''}${diff} kg）。${stable?'波动在 1kg 以内，整体稳定，继续保持当前喂养节奏。':'波动略明显，建议固定称重时间并记录零食与换粮情况，必要时咨询兽医。'} 参考区间因品种与年龄而异，请以兽医建议为准。`;
}

function renderVisits(){
  const list = visits().filter(v=>visitFilter==='all'||v.type===visitFilter);
  $('#visitTimeline').innerHTML = list.map(v=>`<details class="visit"><summary class="visit-summary">
      <span class="visit-date">${v.date}</span><span class="visit-title">${v.title}</span><span class="visit-type">${v.type}</span>
    </summary><div class="visit-detail"><b>就诊机构：</b>${v.clinic}<br><b>诊断与处理：</b>${v.detail}<br><b>病历编号：</b>VD-${v.date.replaceAll('-','')}-${Math.abs(v.title.length*7)}</div></details>`).join('')||'<p style="color:var(--muted)">该类型暂无记录</p>';
  document.querySelectorAll('#visitFilters .filter-chip').forEach(c=>c.classList.toggle('active',c.dataset.type===visitFilter));
}

function renderMeds(){
  $('#medGrid').innerHTML = meds().map((m,i)=>`<article class="med card ${m.done?'done':''}" data-i="${i}">
      <button class="med-check" data-act="toggle" aria-label="标记${m.done?'未完成':'已完成'}">${m.done?'✓':''}</button>
      <div class="med-body"><b>${m.name}</b><small>${m.dose}</small></div>
      <span class="med-time">${m.time}</span><button class="med-del" data-act="del" aria-label="删除提醒">×</button>
    </article>`).join('');
}

function renderAll(){
  $('#crumbView').textContent = ({overview:'健康总览',vaccines:'疫苗驱虫',weight:'体重曲线',visits:'就诊记录',meds:'用药提醒'})[currentView];
  $('#pageTitle').textContent = $('#crumbView').textContent;
  $('#todayText').textContent = `今天 ${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  $('#todayInline').textContent = $('#todayText').textContent.replace('今天 ','');
  $('#petSwitchName').textContent = pet().name;
  $('#petSwitchAvatar').textContent = pet().emoji;
  ['overview','vaccines','weight','visits','meds'].forEach(v=>$('#view-'+v).classList.toggle('active',v===currentView));
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===currentView));
  renderOverview(); renderVaccines(); renderWeight(); renderVisits(); renderMeds();
}

/* ---------- 交互 ---------- */
document.querySelectorAll('.nav-item').forEach(btn=>btn.addEventListener('click',()=>{
  currentView = btn.dataset.view;
  renderAll();
  $('#sidebar').classList.remove('open');
  window.scrollTo({top:0,behavior:reduceMotion?'auto':'smooth'});
}));
$('#mobileMenu').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#petSwitch').addEventListener('click',()=>{
  petIndex = (petIndex+1)%PETS.length;
  renderAll();
  toast(`已切换到 ${pet().name} 的健康档案`);
});
document.querySelectorAll('.rem-btn').forEach(b=>b.addEventListener('click',()=>{
  remindDays = Number(b.dataset.days);
  state.remindDays = remindDays; saveState();
  renderVaccines(); renderOverview();
  toast(`提醒阈值已设为提前 ${remindDays} 天`);
}));
$('#rangeSlider').addEventListener('input',e=>{weightRange=Number(e.target.value);renderWeight()});
document.querySelectorAll('.unit-toggle button').forEach(b=>b.addEventListener('click',()=>{
  weightUnit = b.dataset.unit;
  document.querySelectorAll('.unit-toggle button').forEach(x=>x.classList.toggle('active',x===b));
  renderWeight(); renderOverview();
}));
$('#visitFilters').addEventListener('click',e=>{
  const chip=e.target.closest('.filter-chip'); if(!chip)return;
  visitFilter=chip.dataset.type; renderVisits();
});
$('#medGrid').addEventListener('click',e=>{
  const btn=e.target.closest('[data-act]'); if(!btn)return;
  const i=Number(btn.closest('.med').dataset.i);
  const ms=meds();
  if(btn.dataset.act==='toggle') ms[i].done=!ms[i].done;
  else { const name=ms[i].name; ms.splice(i,1); toast(`已删除「${name}」提醒`); }
  if(!state.meds) state.meds=PETS.map((p,idx)=>idx===petIndex?p.meds.map(m=>({...m})):p.meds.map(m=>({...m})));
  state.meds[petIndex]=ms; saveState(); renderMeds(); renderOverview();
});
$('#medForm').addEventListener('submit',e=>{
  e.preventDefault();
  const name=$('#medName').value.trim(),dose=$('#medDose').value.trim(),time=$('#medTime').value;
  if(!name||!dose)return;
  const ms=meds();
  ms.push({name,dose,time,done:false});
  if(!state.meds) state.meds=PETS.map(p=>p.meds.map(m=>({...m})));
  state.meds[petIndex]=ms; saveState();
  e.target.reset(); $('#medTime').value=time;
  renderMeds(); renderOverview(); toast('提醒已添加');
});

/* 新增记录弹窗 */
const backdrop=$('#modalBackdrop');
function openModal(){ $('#recDate').value=today.toISOString().slice(0,10); backdrop.hidden=false; }
function closeModal(){ backdrop.hidden=true; }
$('#addRecordBtn').addEventListener('click',openModal);
$('#modalClose').addEventListener('click',closeModal);
backdrop.addEventListener('click',e=>{if(e.target===backdrop)closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
$('#recType').addEventListener('change',e=>{
  const labels={weight:['数值（kg）','例如 12.4','number'],visit:['就诊主题','例如：年度体检','text'],med:['药品名称','例如：体外驱虫滴剂','text']};
  const [label,ph,type]=labels[e.target.value];
  $('#recValueLabel').firstChild.textContent=label+' ';
  $('#recValue').type=type; $('#recValue').placeholder=ph;
});
$('#recordForm').addEventListener('submit',e=>{
  e.preventDefault();
  const type=$('#recType').value,date=$('#recDate').value,value=$('#recValue').value.trim(),note=$('#recNote').value.trim();
  if(type==='weight'){
    const ws=weights(); ws.push({d:date,v:Number(value)}); ws.sort((a,b)=>a.d.localeCompare(b.d));
    if(!state.weights) state.weights=PETS.map(p=>p.weights.map(w=>({...w})));
    state.weights[petIndex]=ws;
  }else if(type==='visit'){
    const vs=visits(); vs.unshift({date,title:value,type:'常规体检',clinic:'手动录入',detail:note||'无更多详情'});
    if(!state.visits) state.visits=PETS.map(p=>p.visits.map(v=>({...v})));
    state.visits[petIndex]=vs;
  }else{
    const ms=meds(); ms.push({name:value,dose:note||'遵医嘱',time:'20:00',done:false});
    if(!state.meds) state.meds=PETS.map(p=>p.meds.map(m=>({...m})));
    state.meds[petIndex]=ms;
  }
  saveState(); closeModal(); e.target.reset(); renderAll();
  toast('记录已保存到当前档案');
});

if(!reduceMotion && 'IntersectionObserver' in window){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.style.opacity=1;e.target.style.transform='none';io.unobserve(e.target)}}),{threshold:.05});
  document.querySelectorAll('.kpi,.card').forEach(el=>{el.style.opacity=0;el.style.transform='translateY(14px)';el.style.transition='opacity .45s,transform .45s';io.observe(el)});
}
state.remindDays = remindDays;
renderAll();
