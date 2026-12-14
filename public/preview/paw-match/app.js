/* 缘分爪 · 领养匹配问卷交互 */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const QUESTIONS = [
  { cat:'生活节奏 · DAILY RHYTHM', title:'工作日你通常几点回家？', options:[
    { emoji:'🌤️', text:'18 点前，作息很规律', desc:'有稳定的早晚陪伴时间', w:{solo:1, calm:2, dog:1} },
    { emoji:'🌙', text:'20 点后，经常加班', desc:'回家后更想安静待着', w:{solo:3, cat:2, calm:1} },
    { emoji:'🔄', text:'不固定，轮班或出差多', desc:'需要能独立应对的伙伴', w:{solo:3, cat:2, independent:2} },
  ]},
  { cat:'居住环境 · HOME', title:'你住的地方，活动空间如何？', options:[
    { emoji:'🏡', text:'有院子或附近有公园', desc:'每天能保证户外运动', w:{dog:3, active:3} },
    { emoji:'🏠', text:'普通公寓，面积适中', desc:'室内活动为主，可规律遛弯', w:{dog:1, cat:1, calm:1} },
    { emoji:'🏢', text:'小户型或合租', desc:'空间紧凑，需要安静的伙伴', w:{cat:3, calm:2} },
  ]},
  { cat:'陪伴期待 · COMPANIONSHIP', title:'理想中的相处方式更像？', options:[
    { emoji:'🎾', text:'一起运动、一起探险', desc:'热情回应型，活力担当', w:{active:3, dog:2} },
    { emoji:'📖', text:'各忙各的，偶尔依偎', desc:'独立又亲密的相处感', w:{cat:2, independent:2, calm:1} },
    { emoji:'🛋️', text:'趴在身边睡着了也好', desc:'安静黏人，不折腾', w:{calm:3, dog:1} },
  ]},
  { cat:'护理预算 · CARE', title:'每月愿意为它花多少？', options:[
    { emoji:'🌱', text:'300 元以内', desc:'基础口粮与常规护理', w:{cat:2, small:2} },
    { emoji:'🍲', text:'300 – 800 元', desc:'主粮、零食与定期体检', w:{dog:2, cat:1, medium:2} },
    { emoji:'🩺', text:'800 元以上', desc:'含训练、保险与更好医疗', w:{dog:2, large:2, active:1} },
  ]},
  { cat:'家庭情况 · HOUSEHOLD', title:'家里还有哪些成员？', options:[
    { emoji:'👶', text:'有小孩或老人同住', desc:'需要性格稳定、耐心的伙伴', w:{calm:3, dog:1} },
    { emoji:'🐾', text:'已经有其他宠物', desc:'需要考虑相处与隔离期', w:{independent:2, cat:1, calm:1} },
    { emoji:'🫶', text:'只有我或和伴侣', desc:'可以全身心投入照顾', w:{dog:2, active:1, cat:1} },
  ]},
  { cat:'毛发与清洁 · GROOMING', title:'能接受怎样的掉毛量？', options:[
    { emoji:'✨', text:'几乎不掉毛最好', desc:'对清洁要求比较高', w:{cat:2, independent:1} },
    { emoji:'🧹', text:'偶尔掉一点，勤打理', desc:'可以接受定期梳毛', w:{cat:2, dog:1, small:1} },
    { emoji:'🛁', text:'换季掉毛也能接受', desc:'不介意洗护与清洁工作', w:{dog:3, large:1, active:1} },
  ]},
  { cat:'长期承诺 · COMMITMENT', title:'未来 10 年，你最看重什么？', options:[
    { emoji:'🧭', text:'陪我一起保持活力', desc:'健康、运动、一起出发', w:{dog:3, active:2} },
    { emoji:'🪴', text:'安静稳当的陪伴', desc:'不打扰，但一直都在', w:{cat:2, calm:2, independent:1} },
    { emoji:'🫂', text:'毫无保留的依恋', desc:'需要我，也被它需要', w:{dog:2, calm:1} },
  ]},
];

const PROFILES = [
  { name:'柯基 / 中小型犬', en:'Corgi · Small & Medium Dog', tags:['dog','small'], scoreKeys:['dog','active','small'], desc:'精力足、社交性好，适合有固定遛弯时间、愿意花一点心思训练的家庭。掉毛量中等，换季需要勤梳。', traits:{活力:88,独立性:42,掉毛量:70,陪伴需求:85}, cost:'¥650 – 1,100', costNote:'含主粮、驱虫、疫苗与基础玩具；不含一次性领养押金。' },
  { name:'英短 / 短毛猫', en:'British Shorthair · Cat', tags:['cat','small'], scoreKeys:['cat','calm','independent'], desc:'情绪稳定、独立性强，适合上班族与小户型。每天两顿饭、每周梳毛两次，就能养得很好。', traits:{活力:42,独立性:90,掉毛量:55,陪伴需求:48}, cost:'¥300 – 650', costNote:'猫砂、主粮与年度体检为主；建议预留绝育手术费用。' },
  { name:'金毛 / 中大型犬', en:'Golden Retriever · Large Dog', tags:['dog','large'], scoreKeys:['dog','active','large'], desc:'性格温顺、对小孩耐心，适合有院子或公园资源的家庭。需要每天足量运动，换季掉毛明显。', traits:{活力:92,独立性:35,掉毛量:88,陪伴需求:92}, cost:'¥900 – 1,600', costNote:'大型犬主粮与体检开销更高，建议额外预留训练课程预算。' },
  { name:'田园猫 / 中华田园猫', en:'Chinese Garden Cat', tags:['cat','small'], scoreKeys:['cat','independent','small'], desc:'体质好、适应力强，是很多领养家庭的第一只猫。性格各有不同，见面时多观察它的主动探索欲。', traits:{活力:60,独立性:85,掉毛量:50,陪伴需求:55}, cost:'¥280 – 550', costNote:'性价比高，但首次体检、驱虫与疫苗仍建议做全。' },
  { name:'比熊 / 小型伴侣犬', en:'Bichon Frise · Small Dog', tags:['dog','small'], scoreKeys:['dog','calm','small'], desc:'体型小、不掉毛，适合公寓与老年人家庭。毛发需要定期修剪，情绪上对主人依恋度高。', traits:{活力:62,独立性:40,掉毛量:20,陪伴需求:88}, cost:'¥550 – 950', costNote:'含美容修剪预算；小型犬体检与牙齿护理同样不能省。' },
  { name:'布偶 / 长毛猫', en:'Ragdoll · Longhair Cat', tags:['cat','medium'], scoreKeys:['cat','calm'], desc:'性格温和亲人，被称为「小狗猫」。长毛需要每日梳理，适合愿意投入护理时间的人。', traits:{活力:45,独立性:55,掉毛量:85,陪伴需求:78}, cost:'¥500 – 900', costNote:'长毛猫护理与化毛用品是固定支出，需计入月度预算。' },
];

const PETS = [
  { name:'豆包', type:'dog', age:'2 岁', breed:'柯基串串', tags:['亲人','爱散步','会握手'], hl:['亲人'], profile:'柯基 / 中小型犬', color:'#e8a973' },
  { name:'芝麻', type:'cat', age:'8 个月', breed:'狸花猫', tags:['活泼','好奇心强','会用猫砂'], hl:['活泼'], profile:'田园猫 / 中华田园猫', color:'#a9987f' },
  { name:'可乐', type:'dog', age:'3 岁', breed:'金毛', tags:['温顺','喜欢小孩','会坐下'], hl:['温顺'], profile:'金毛 / 中大型犬', color:'#dcae72' },
  { name:'年糕', type:'cat', age:'1 岁', breed:'英短蓝白', tags:['安静','独立','不挑食'], hl:['安静'], profile:'英短 / 短毛猫', color:'#a8b2b5' },
  { name:'汤圆', type:'dog', age:'1 岁半', breed:'比熊', tags:['不掉毛','黏人','爱撒娇'], hl:['不掉毛'], profile:'比熊 / 小型伴侣犬', color:'#f5efe4' },
  { name:'云朵', type:'cat', age:'2 岁', breed:'布偶', tags:['温柔','长毛','爱跟随'], hl:['温柔'], profile:'布偶 / 长毛猫', color:'#d8c6b4' },
  { name:'小满', type:'dog', age:'4 个月', breed:'田园犬', tags:['活力足','学得快','需训练'], hl:['活力足'], profile:'柯基 / 中小型犬', color:'#c8a47c' },
  { name:'布丁', type:'cat', age:'3 岁', breed:'橘猫', tags:['贪吃','淡定','爱晒太阳'], hl:['淡定'], profile:'田园猫 / 中华田园猫', color:'#e8b46f' },
  { name:'栗子', type:'dog', age:'3 岁', breed:'比熊', tags:['爱干净','不掉毛','会转圈'], hl:['不掉毛'], profile:'比熊 / 小型伴侣犬', color:'#efe4d2' },
  { name:'花卷', type:'cat', age:'2 岁', breed:'三花猫', tags:['慢热','爱独处','会开门'], hl:['慢热'], profile:'田园猫 / 中华田园猫', color:'#d8c2a6' },
  { name:'阿福', type:'dog', age:'5 岁', breed:'金毛', tags:['沉稳','对老人耐心','爱游泳'], hl:['沉稳'], profile:'金毛 / 中大型犬', color:'#d9a86b' },
  { name:'雪球', type:'cat', age:'1 岁', breed:'英短银渐层', tags:['安静','圆脸','爱纸箱'], hl:['安静'], profile:'英短 / 短毛猫', color:'#c4c9cc' },
];

const CHECKLIST = [
  '确认住所允许饲养，准备好围栏或猫砂盆',
  '采购主粮、食盆水碗与基础清洁用品',
  '预约首次体检与疫苗接种时间',
  '与家人约定喂食、遛弯与清洁分工',
  '准备航空箱或牵引绳，安排接送路线',
  '留出两周试养期，不急于改变原有习惯',
];

let answers = new Array(QUESTIONS.length).fill(null);
let current = 0;
let scores = null;
let petFilter = 'all';
let toastTimer;

function toast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>el.classList.remove('show'), 2200);
}

function renderQuiz(){
  const q = QUESTIONS[current];
  document.getElementById('progressLabel').textContent = `第 ${current+1} 题 / 共 ${QUESTIONS.length} 题`;
  const pct = Math.round(((current+1)/QUESTIONS.length)*100);
  document.getElementById('progressPercent').textContent = `${pct}%`;
  document.getElementById('progressFill').style.width = `${((current+1)/QUESTIONS.length)*100}%`;
  document.getElementById('quizDots').innerHTML = QUESTIONS.map((_,i)=>`<i class="${i<current?'done':i===current?'now':''}"></i>`).join('');
  document.getElementById('quizBody').innerHTML = `
    <p class="q-cat">${q.cat}</p>
    <h3 class="q-title">${q.title}</h3>
    <div class="q-options">${q.options.map((o,i)=>`
      <button class="q-option ${answers[current]===i?'selected':''}" data-opt="${i}">
        <span class="q-emoji" aria-hidden="true">${o.emoji}</span>
        <span class="q-opt-text"><b>${o.text}</b><small>${o.desc}</small></span>
        <span class="q-check" aria-hidden="true">✓</span>
      </button>`).join('')}</div>`;
  document.getElementById('prevBtn').disabled = current===0;
  const nextBtn = document.getElementById('nextBtn');
  nextBtn.disabled = answers[current]===null;
  nextBtn.textContent = current===QUESTIONS.length-1 ? '生成匹配报告 →' : '下一题 →';
  document.getElementById('quizHint').textContent = answers[current]===null ? '选一个最像你的答案' : '已选择，可继续下一题';
  document.getElementById('quizBody').querySelectorAll('.q-option').forEach(btn=>{
    btn.addEventListener('click',()=>{
      answers[current] = Number(btn.dataset.opt);
      renderQuiz();
    });
  });
}

function computeScores(){
  const s = {};
  QUESTIONS.forEach((q,i)=>{
    const opt = q.options[answers[i]];
    if(!opt) return;
    for(const [k,v] of Object.entries(opt.w)) s[k] = (s[k]||0) + v;
  });
  return s;
}

function rankProfiles(s){
  return PROFILES.map(p=>{
    let raw = 0;
    for(const k of p.scoreKeys) raw += s[k]||0;
    // 归一化到 60–97 区间，最高分拿 93–97，避免所有结果都是 100%
    return { ...p, raw };
  }).sort((a,b)=>b.raw-a.raw);
}

function showResult(){
  scores = computeScores();
  const ranked = rankProfiles(scores);
  const top = ranked[0], second = ranked[1];
  const maxRaw = ranked[0].raw || 1;
  const pctOf = p => Math.max(61, Math.min(97, Math.round(60 + (p.raw/maxRaw)*37)));
  document.getElementById('resultSub').textContent = `基于你的 ${QUESTIONS.length} 个答案，结合作息 / 空间 / 预算 / 护理偏好加权计算 · 生成于 ${new Date().toLocaleDateString('zh-CN')}`;
  document.getElementById('matchName').textContent = top.name;
  document.getElementById('matchEn').textContent = top.en;
  document.getElementById('matchScore').textContent = `${pctOf(top)}%`;
  document.getElementById('matchDesc').textContent = top.desc;
  document.getElementById('secondName').textContent = second.name;
  document.getElementById('secondDesc').textContent = `${second.desc.slice(0,42)}…`;
  document.getElementById('costValue').textContent = top.cost;
  document.getElementById('costNote').textContent = top.costNote;
  document.getElementById('traitBars').innerHTML = Object.entries(top.traits).map(([k,v])=>`
    <div class="trait-row"><span class="t-name">${k}</span><div class="t-track"><div class="t-fill" data-w="${v}"></div></div><span class="t-val">${v}</span></div>`).join('');
  document.getElementById('checklistItems').innerHTML = CHECKLIST.map((c,i)=>`
    <label class="check-item" data-i="${i}"><input type="checkbox"> <span>${c}</span></label>`).join('');
  updateChecklist();
  document.getElementById('quizCard').hidden = true;
  document.getElementById('resultCard').hidden = false;
  document.getElementById('resultCard').scrollIntoView({behavior:reduceMotion?'auto':'smooth',block:'start'});
  requestAnimationFrame(()=>document.querySelectorAll('.t-fill').forEach(el=>{el.style.width = `${el.dataset.w}%`}));
  renderPets(top.name);
  toast('匹配报告已生成 ✦');
}

function updateChecklist(){
  const items = [...document.querySelectorAll('.check-item')];
  const done = items.filter(el=>el.querySelector('input').checked).length;
  items.forEach(el=>el.classList.toggle('done',el.querySelector('input').checked));
  document.getElementById('checklistCount').textContent = `${done} / ${CHECKLIST.length} 已完成`;
  document.getElementById('checklistBarFill').style.width = `${(done/CHECKLIST.length)*100}%`;
}

function petArt(p){
  const c = p.color;
  if(p.type==='cat') return `<svg viewBox="0 0 200 168" aria-label="${p.name}的猫咪插画">
    <ellipse cx="100" cy="147" rx="62" ry="9" fill="#000" opacity=".07"/>
    <path d="M62 118c-10-25 1-55 19-65 8-5 30-5 38 0 18 10 29 40 19 65-14 10-62 10-76 0Z" fill="${c}"/>
    <path d="M66 62 58 34l27 17M134 62l8-28-27 17" fill="${c}"/>
    <path d="M67 53 63 41l11 8M133 53l4-12-11 8" fill="#e6b9ae"/>
    <ellipse cx="100" cy="81" rx="37" ry="33" fill="${c}"/>
    <ellipse cx="86" cy="78" rx="5" ry="7" fill="#3d3732"/><ellipse cx="114" cy="78" rx="5" ry="7" fill="#3d3732"/>
    <circle cx="87" cy="76" r="1.7" fill="#fff"/><circle cx="115" cy="76" r="1.7" fill="#fff"/>
    <path d="m100 91-4 3h8l-4-3Z" fill="#b9796f"/><path d="M100 94v4m0 0c-4 5-9 5-12 1m12-1c4 5 9 5 12 1" stroke="#6d5c52" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M70 92h-14m14 6-13 3M130 92h14m-14 6 13 3" stroke="#f5eee4" stroke-width="1.3"/>
    <path d="M88 130c-4 9-2 16 3 18m34-18c4 9 2 16-3 18" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round"/>
  </svg>`;
  return `<svg viewBox="0 0 200 168" aria-label="${p.name}的小狗插画">
    <ellipse cx="100" cy="147" rx="62" ry="9" fill="#000" opacity=".07"/>
    <path d="M70 112c-6-27 4-50 30-53 26 3 36 26 30 53-17 11-43 11-60 0Z" fill="${c}"/>
    <path d="M74 70c-9-22-6-36 2-35 8 1 15 15 16 29M126 70c9-22 6-36-2-35-8 1-15 15-16 29" fill="${c}" opacity=".82"/>
    <ellipse cx="100" cy="77" rx="39" ry="36" fill="${c}"/>
    <ellipse cx="100" cy="95" rx="18" ry="14" fill="#fbf3e7"/>
    <ellipse cx="85" cy="74" rx="5" ry="6" fill="#3d3732"/><ellipse cx="115" cy="74" rx="5" ry="6" fill="#3d3732"/>
    <circle cx="86" cy="72" r="1.8" fill="#fff"/><circle cx="116" cy="72" r="1.8" fill="#fff"/>
    <ellipse cx="100" cy="89" rx="8" ry="6" fill="#3d3732"/>
    <path d="M100 95v5m0 0c-6 7-14 7-18 1m18-1c6 7 14 7 18 1" stroke="#6d5c52" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M78 120c-6 8-5 18 0 22m44-22c6 8 5 18 0 22" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M138 105c13-9 17-2 12 8-3 7-9 9-14 6" fill="${c}"/>
  </svg>`;
}

function renderPets(recommendedProfile){
  const grid = document.getElementById('petGrid');
  const pets = PETS.filter(p=>petFilter==='all'||p.type===petFilter);
  grid.innerHTML = pets.map(p=>`
    <article class="pet-card ${p.profile===recommendedProfile?'recommended':''}" data-name="${p.name}" tabindex="0">
      <span class="pet-rec">✦ 与你最契合</span>
      <div class="pet-art">${petArt(p)}</div>
      <div class="pet-info"><h3>${p.name}</h3><p class="meta">${p.age} · ${p.breed}</p>
        <div class="pet-tags">${p.tags.map(t=>`<span class="${p.hl.includes(t)?'hl':''}">${t}</span>`).join('')}</div>
      </div>
    </article>`).join('');
  grid.querySelectorAll('.pet-card').forEach(card=>{
    const handler = ()=>{
      const pet = PETS.find(p=>p.name===card.dataset.name);
      toast(`${pet.name} 性格标签：${pet.tags.join(' · ')}`);
    };
    card.addEventListener('click',handler);
    card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();handler()}});
  });
}

document.getElementById('nextBtn').addEventListener('click',()=>{
  if(current<QUESTIONS.length-1){current++;renderQuiz()}
  else showResult();
});
document.getElementById('prevBtn').addEventListener('click',()=>{if(current>0){current--;renderQuiz()}});
document.getElementById('restartBtn').addEventListener('click',()=>{
  answers = new Array(QUESTIONS.length).fill(null);
  current = 0; scores = null;
  document.getElementById('resultCard').hidden = true;
  document.getElementById('quizCard').hidden = false;
  renderQuiz();
  document.getElementById('quiz').scrollIntoView({behavior:reduceMotion?'auto':'smooth',block:'start'});
});
document.getElementById('copyResultBtn').addEventListener('click',async()=>{
  const text = [
    '【缘分爪 · 领养匹配报告】',
    `本命类型：${document.getElementById('matchName').textContent}（匹配度 ${document.getElementById('matchScore').textContent}）`,
    `备选类型：${document.getElementById('secondName').textContent}`,
    `首月预算：${document.getElementById('costValue').textContent}`,
    document.getElementById('matchDesc').textContent,
    '领养准备清单：'+CHECKLIST.join('；'),
  ].join('\n');
  try{await navigator.clipboard.writeText(text);toast('匹配报告已复制，可粘贴保存')}
  catch{toast('当前浏览器不支持自动复制，请手动截图保存')}
});
document.getElementById('checklistItems').addEventListener('change',updateChecklist);
document.getElementById('petFilters').addEventListener('click',e=>{
  const chip = e.target.closest('.filter-chip');
  if(!chip) return;
  petFilter = chip.dataset.type;
  document.querySelectorAll('.filter-chip').forEach(c=>c.classList.toggle('active',c===chip));
  renderPets(scores?rankProfiles(scores)[0].name:null);
});

const hamburger = document.getElementById('hamburger');
hamburger.addEventListener('click',()=>{
  const open = hamburger.classList.toggle('open');
  document.getElementById('navLinks').classList.toggle('open',open);
  hamburger.setAttribute('aria-expanded',String(open));
});
document.querySelectorAll('#navLinks a').forEach(a=>a.addEventListener('click',()=>{
  hamburger.classList.remove('open');
  document.getElementById('navLinks').classList.remove('open');
  hamburger.setAttribute('aria-expanded','false');
}));
window.addEventListener('scroll',()=>document.getElementById('nav').classList.toggle('scrolled',window.scrollY>8),{passive:true});

const sections = [...document.querySelectorAll('.section')];
sections.forEach(s=>s.classList.add('reveal'));
if('IntersectionObserver' in window && !reduceMotion){
  const io = new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}
  }),{threshold:.08});
  sections.forEach(s=>io.observe(s));
}else sections.forEach(s=>s.classList.add('in'));

const navAnchors = [...document.querySelectorAll('.nav-links a')];
if('IntersectionObserver' in window){
  const spy = new IntersectionObserver(entries=>{
    entries.forEach(e=>{
      if(!e.isIntersecting) return;
      navAnchors.forEach(a=>a.classList.toggle('active',a.getAttribute('href')===`#${e.target.id}`));
    });
  },{rootMargin:'-40% 0px -52% 0px'});
  ['how','quiz','pets','guide'].forEach(id=>{const el=document.getElementById(id);if(el)spy.observe(el)});
}

renderQuiz();
renderPets(null);
