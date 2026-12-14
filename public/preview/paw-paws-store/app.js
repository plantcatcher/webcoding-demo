/* 爪爪铺子 · 宠物用品电商交互 */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
let toastTimer;
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2200)}

const PRODUCTS = [
  { id:'p1', name:'鲜肉冻干拌饭 · 鸡肉配方', cat:'主粮', pet:'dog', price:69, hot:96, badge:'热卖第 1', badgeCls:'', desc:'90% 鲜鸡肉，冻干锁鲜，拌饭一勺解决挑食。无谷无薯，肠胃敏感也能吃。', specs:{口味:['鸡肉','牛肉','鱼肉'],规格:['120g','300g','500g']}, specDelta:{'120g':-30,'300g':0,'500g':40}, icon:'bowl', color:'#e8a870' },
  { id:'p2', name:'云朵猫爬架 · 三层剑麻柱', cat:'玩具', pet:'cat', price:199, hot:88, badge:'猫咪推荐', badgeCls:'sage', desc:'实木底座 + 可替换剑麻柱，三层跳台加一个半封闭窝，小户型也能放。', specs:{颜色:['奶油白','燕麦灰'],层数:['三层','五层']}, specDelta:{'奶油白':0,'燕麦灰':0,'三层':0,'五层':80}, icon:'cat', color:'#b8c6b2' },
  { id:'p3', name:'洁齿冻干罐 · 鸡肉味', cat:'零食', pet:'dog', price:39, hot:91, badge:'新品', badgeCls:'gold', desc:'十字造型帮助刮除牙垢，硬度经过 12 只测试犬验证。每天 2–3 粒即可。', specs:{口味:['鸡肉','鸭肉'],规格:['80g','180g']}, specDelta:{'80g':0,'180g':35}, icon:'jar', color:'#f0c96f' },
  { id:'p4', name:'豆腐混合猫砂 · 2.5kg', cat:'护理', pet:'cat', price:29, hot:93, badge:'回购王', badgeCls:'', desc:'豆腐 + 膨润土混合，结团快、不粘底，冲厕所可降解。低粉尘，铲屎不呛。', specs:{香型:['原味','绿茶','奶香'],规格:['2.5kg','6kg']}, specDelta:{'原味':0,'绿茶':0,'奶香':0,'2.5kg':0,'6kg':45}, icon:'litter', color:'#d8d2c4' },
  { id:'p5', name:'耐咬橡胶咬绳 · 拔河款', cat:'玩具', pet:'dog', price:45, hot:76, badge:'', badgeCls:'', desc:'食品级橡胶，中间编织棉绳。适合每天 10 分钟拔河互动，消耗精力又护牙。', specs:{尺寸:['S 小型','M 中型','L 大型']}, specDelta:{'S 小型':-10,'M 中型':0,'L 大型':15}, icon:'rope', color:'#9db4a2' },
  { id:'p6', name:'猫用梳毛手套 · 去浮毛', cat:'护理', pet:'cat', price:35, hot:72, badge:'', badgeCls:'', desc:'硅胶软梳齿，摸两下浮毛就下来了。长毛短毛都适用，洗澡时也能按摩。', specs:{颜色:['薄荷绿','奶油杏']}, specDelta:{}, icon:'glove', color:'#a9c8b5' },
  { id:'p7', name:'车载安全座椅 · 小型犬专用', cat:'出行', pet:'dog', price:159, hot:68, badge:'', badgeCls:'', desc:'ISOFIX 固定 + 加厚缓冲，急刹车时把毛孩子稳稳兜住。可拆洗内衬。', specs:{尺寸:['S','M'],颜色:['深灰','米棕']}, specDelta:{'S':0,'M':25,'深灰':0,'米棕':0}, icon:'seat', color:'#9aa8b2' },
  { id:'p8', name:'三文鱼冻干·猫咪零食', cat:'零食', pet:'cat', price:49, hot:84, badge:'高适口', badgeCls:'sage', desc:'单一三文鱼原料，冻干保留鲜味。训练奖励或拌粮都合适，多猫家庭可入大罐。', specs:{规格:['50g','150g']}, specDelta:{'50g':0,'150g':60}, icon:'fish', color:'#e9a39a' },
  { id:'p9', name:'航空箱 · 软边可折叠', cat:'出行', pet:'cat', price:129, hot:64, badge:'', badgeCls:'', desc:'可上高铁与大部分航司客舱，三面透气窗，承重 12kg。不用时可压扁收纳。', specs:{尺寸:['S 8kg 内','M 12kg 内'],颜色:['藏青','浅灰']}, specDelta:{'S 8kg 内':-20,'M 12kg 内':0,'藏青':0,'浅灰':0}, icon:'carrier', color:'#a5b4bd' },
  { id:'p10', name:'低敏主粮 · 鸭肉梨配方', cat:'主粮', pet:'dog', price:168, hot:80, badge:'敏感肌友好', badgeCls:'sage', desc:'单一动物蛋白来源，添加梨与菊花，适合皮肤易痒、泪痕重的狗狗。', specs:{规格:['2kg','5kg']}, specDelta:{'2kg':0,'5kg':220}, icon:'bag', color:'#c8b79c' },
  { id:'p11', name:'慢食碗 · 防滑吸盘底', cat:'护理', pet:'dog', price:39, hot:61, badge:'', badgeCls:'', desc:'迷宫纹路让吃饭慢下来，减少吞气与呕吐。吸盘底固定，推不翻。', specs:{颜色:['湖蓝','奶黄'],尺寸:['小号','大号']}, specDelta:{'小号':0,'大号':10}, icon:'bowl', color:'#9fc1c6' },
  { id:'p12', name:'羽毛逗猫棒 · 替换头套装', cat:'玩具', pet:'cat', price:25, hot:87, badge:'', badgeCls:'', desc:'竿身轻巧，羽毛替换头 3 只装。每天 15 分钟模拟狩猎，猫咪睡得更香。', specs:{长度:['40cm','60cm']}, specDelta:{'40cm':0,'60cm':8}, icon:'wand', color:'#d9b6c8' },
];

function productSvg(p){
  const c=p.color, icon=p.icon;
  const common='<ellipse cx="100" cy="176" rx="58" ry="9" fill="#000" opacity=".07"/>';
  let s='';
  if(icon==='bowl') s=`<path d="M30 108h140c0 44-30 62-70 62S30 152 30 108Z" fill="${c}"/><ellipse cx="100" cy="108" rx="70" ry="17" fill="#f9eddd" stroke="${c}" stroke-width="4"/><ellipse cx="100" cy="108" rx="53" ry="10" fill="${c}" opacity=".5"/><circle cx="82" cy="105" r="6" fill="#d59059"/><circle cx="110" cy="110" r="5" fill="#8dae82"/><circle cx="124" cy="104" r="4" fill="#e0a96d"/><path d="M78 96c-4-10-2-16 0-15 3 2 4 8 3 13M112 97c4-10 2-16 0-15-3 2-4 8-3 13" fill="#f3e2cd"/>`;
  else if(icon==='cat') s=`<rect x="30" y="130" width="140" height="42" rx="8" fill="#a58e72"/><rect x="55" y="70" width="90" height="62" rx="10" fill="${c}"/><ellipse cx="100" cy="66" rx="40" ry="12" fill="#f2e8da"/><rect x="84" y="88" width="32" height="44" rx="6" fill="#e5d9c7"/><path d="M50 130V82M150 130V82" stroke="#b49c7e" stroke-width="14" stroke-linecap="round"/><path d="M56 88h10m-5-7v14M144 98h10m-5-7v14" stroke="#e6d6bf" stroke-width="4"/>`;
  else if(icon==='jar') s=`<rect x="54" y="68" width="92" height="106" rx="14" fill="${c}"/><rect x="48" y="56" width="104" height="22" rx="8" fill="#d8a74f"/><rect x="66" y="100" width="68" height="48" rx="7" fill="#fff5e3"/><path d="M82 132v-16m0 8c-12-6-12-16-2-16 6 0 8 6 2 8-4 2 0 8 0 8m18 0v-16m0 8c-12-6-12-16-2-16 6 0 8 6 2 8-4 2 0 8 0 8" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  else if(icon==='litter') s=`<path d="M38 82h124l-12 92H50L38 82Z" fill="${c}"/><rect x="30" y="66" width="140" height="24" rx="8" fill="#eee8dc"/><ellipse cx="100" cy="82" rx="56" ry="10" fill="#fffaf1"/><g fill="#a9a091"><circle cx="84" cy="80" r="4"/><circle cx="106" cy="83" r="4"/><circle cx="120" cy="78" r="3"/></g><path d="M74 144h52" stroke="#b9b1a3" stroke-width="5" stroke-linecap="round"/>`;
  else if(icon==='rope') s=`<path d="M62 46c34 22 42 58 22 106M138 46c-34 22-42 58-22 106" stroke="${c}" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M62 60c14 10 20 20 24 30m52-30c-14 10-20 20-24 30M70 96c8 10 12 20 14 30m46-30c-8 10-12 20-14 30" stroke="#f2e4ca" stroke-width="3"/><circle cx="84" cy="152" r="15" fill="#d6a57c"/><circle cx="116" cy="152" r="15" fill="#d6a57c"/>`;
  else if(icon==='glove') s=`<path d="M52 148c-10-24-6-54 6-62 8-5 14 3 16 14V56c0-10 14-10 14 0v34c0-10 14-10 14 0v30c0-8 14-8 14 2v16c0 16-14 26-32 26H52Z" fill="${c}"/><g stroke="#7fa58d" stroke-width="3"><path d="M70 112v24m12-32v32m12-24v24m12-16v16"/></g>`;
  else if(icon==='seat') s=`<path d="M46 68h108l-10 92H56L46 68Z" fill="${c}"/><path d="M60 88h80" stroke="#e3e8e6" stroke-width="4"/><ellipse cx="100" cy="112" rx="26" ry="24" fill="#f5e7d6"/><path d="M84 104c-4-15-2-25 1-24 4 1 7 10 8 18M116 104c4-15 2-25-1-24-4 1-7 10-8 18" fill="#c9966b"/><ellipse cx="100" cy="110" rx="22" ry="20" fill="#c9966b"/><ellipse cx="92" cy="108" rx="2.6" ry="3.4" fill="#3b332c"/><ellipse cx="108" cy="108" rx="2.6" ry="3.4" fill="#3b332c"/><ellipse cx="100" cy="119" rx="7" ry="5" fill="#fdf3e5"/><path d="M32 164h136" stroke="#6c7d85" stroke-width="6" stroke-linecap="round"/>`;
  else if(icon==='fish') s=`<path d="M36 112c26-38 88-42 122-8-34 34-96 30-122 8Z" fill="${c}"/><path d="M158 104l26-20v54l-26-20" fill="${c}" opacity=".8"/><circle cx="68" cy="109" r="4" fill="#3b332c"/><path d="M90 102c8 8 8 18 0 26m20-34c10 12 10 30 0 42" stroke="#fff3e8" stroke-width="3" fill="none" opacity=".7"/>`;
  else if(icon==='carrier') s=`<path d="M42 78h116v84H42Z" fill="${c}"/><path d="M100 78c0-24 16-34 30-34" fill="none" stroke="#7b8992" stroke-width="6"/><rect x="56" y="92" width="42" height="38" rx="6" fill="#dce8e8" opacity=".9"/><rect x="104" y="92" width="40" height="38" rx="6" fill="#dce8e8" opacity=".9"/><path d="M42 120h116" stroke="#7b8992" stroke-width="3"/><path d="M70 152c-4-18 3-28 18-29 15 1 22 11 18 29-11 6-25 6-36 0Z" fill="#e0c0a2"/><ellipse cx="88" cy="133" rx="15" ry="14" fill="#e0c0a2"/><ellipse cx="83" cy="131" rx="2.2" ry="3" fill="#3b332c"/><ellipse cx="93" cy="131" rx="2.2" ry="3" fill="#3b332c"/>`;
  else if(icon==='bag') s=`<path d="M48 72h104l-10 104H58L48 72Z" fill="${c}"/><path d="M48 72c0-20 12-30 26-30h52c14 0 26 10 26 30" fill="none" stroke="#a58e72" stroke-width="8"/><circle cx="100" cy="120" r="30" fill="#fff5e3"/><path d="M88 128c-4-18 4-28 18-28s22 10 18 28c-11 7-25 7-36 0Z" fill="#c9966b"/><ellipse cx="106" cy="111" rx="13" ry="12" fill="#c9966b"/><ellipse cx="101" cy="109" rx="2" ry="2.7" fill="#3b332c"/><ellipse cx="111" cy="109" rx="2" ry="2.7" fill="#3b332c"/>`;
  else if(icon==='wand') s=`<path d="M52 158 142 48" stroke="#b58e73" stroke-width="9" stroke-linecap="round"/><circle cx="146" cy="44" r="15" fill="#e2c0cd"/><path d="M146 26v-12m0 60V62m18-18h12m-60 0h12m34-13 9-9m-52 52-9 9m52 0 9 9m-52-52-9-9" stroke="#d9b6c8" stroke-width="4" stroke-linecap="round"/><circle cx="146" cy="44" r="6" fill="#f6e3eb"/>`;
  return `<svg viewBox="0 0 200 190" aria-hidden="true">${common}${s}</svg>`;
}

let filters={pet:'all',cat:'all',price:'all'};
let sort='default';
let cart=[];
let detail=null;

function basePrice(p){return p.price}
function renderProducts(){
  let list=PRODUCTS.filter(p=>
    (filters.pet==='all'||p.pet===filters.pet)&&
    (filters.cat==='all'||p.cat===filters.cat)&&
    (filters.price==='all'||(filters.price==='under50'&&basePrice(p)<50)||(filters.price==='50to150'&&basePrice(p)>=50&&basePrice(p)<=150)||(filters.price==='over150'&&basePrice(p)>150))
  );
  if(sort==='priceAsc')list.sort((a,b)=>basePrice(a)-basePrice(b));
  if(sort==='priceDesc')list.sort((a,b)=>basePrice(b)-basePrice(a));
  if(sort==='hot')list.sort((a,b)=>b.hot-a.hot);
  $('#resultCount').textContent=`共 ${list.length} 件商品`;
  $('#emptyState').hidden=list.length>0;
  $('#productGrid').innerHTML=list.map(p=>`<article class="product" data-id="${p.id}" tabindex="0">
    ${p.badge?`<span class="product-badge ${p.badgeCls}">${p.badge}</span>`:''}
    <div class="product-art">${productSvg(p)}</div>
    <div class="product-info"><span class="cat">${p.cat} · ${p.pet==='dog'?'狗狗':'猫咪'}</span><h3>${p.name}</h3><p class="desc">${p.desc}</p>
      <div class="product-bottom"><span class="product-price"><b>¥${basePrice(p)}</b><small> 起</small><span>已售 ${p.hot*13} 件</span></span><button class="quick-add" data-add="${p.id}">＋ 加购</button></div>
    </div></article>`).join('');
  document.querySelectorAll('.product').forEach(card=>{
    const open=()=>openDetail(card.dataset.id);
    card.addEventListener('click',open);
    card.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
  });
  document.querySelectorAll('.quick-add').forEach(b=>b.addEventListener('click',e=>{
    e.stopPropagation();
    const p=PRODUCTS.find(x=>x.id===b.dataset.add);
    const spec={};Object.entries(p.specs).forEach(([k,v])=>spec[k]=v[0]);
    addToCart(p,spec,1);
  }));
}
function openFilterReset(){
  filters={pet:'all',cat:'all',price:'all'};
  document.querySelectorAll('.filter-opts button').forEach(b=>b.classList.toggle('active',b.dataset.v==='all'));
  renderProducts();
}
['filterPet','filterCat','filterPrice'].forEach((id,idx)=>{
  const key=['pet','cat','price'][idx];
  document.getElementById(id).addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    filters[key]=b.dataset.v;
    e.currentTarget.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));
    renderProducts();
  });
});
$('#resetFilters').addEventListener('click',openFilterReset);
$('#emptyReset').addEventListener('click',openFilterReset);
document.querySelectorAll('.sort-btn').forEach(b=>b.addEventListener('click',()=>{
  sort=b.dataset.sort;
  document.querySelectorAll('.sort-btn').forEach(x=>x.classList.toggle('active',x===b));
  renderProducts();
}));
document.querySelectorAll('.cat-card').forEach(b=>b.addEventListener('click',()=>{
  const cat=b.dataset.cat;
  filters.cat=cat;filters.pet='all';filters.price='all';
  document.querySelectorAll('#filterCat button').forEach(x=>x.classList.toggle('active',x.dataset.v===cat));
  document.querySelectorAll('#filterPet button,#filterPrice button').forEach(x=>x.classList.toggle('active',x.dataset.v==='all'));
  renderProducts();
  $('#products').scrollIntoView({behavior:reduceMotion?'auto':'smooth',block:'start'});
}));

/* 详情抽屉 + 规格状态机 */
function effectivePrice(p,spec){
  let price=basePrice(p);
  Object.values(spec).forEach(v=>{price+=p.specDelta?.[v]||0});
  return price;
}
function openDetail(id){
  const p=PRODUCTS.find(x=>x.id===id);
  const spec={};Object.entries(p.specs).forEach(([k,v])=>spec[k]=v[0]);
  detail={p,spec,qty:1};
  renderDetail();
  $('#drawer').classList.add('open');
  $('#drawerBackdrop').hidden=false;
  $('#drawer').setAttribute('aria-hidden','false');
}
function renderDetail(){
  const {p,spec,qty}=detail;
  const price=effectivePrice(p,spec);
  const stock=(p.hot%5===0)?0:Math.max(2,(p.hot%13)+2);
  $('#drawerBody').innerHTML=`
    <div class="detail-art">${productSvg(p)}</div>
    <p class="detail-cat">${p.cat.toUpperCase()} · ${p.pet==='dog'?'狗狗':'猫咪'}</p>
    <h2>${p.name}</h2><p class="detail-desc">${p.desc}</p>
    ${Object.entries(p.specs).map(([k,vals])=>`<div class="spec-group"><b>${k}</b><div class="spec-opts">${vals.map(v=>`<button class="spec ${spec[k]===v?'active':''}" data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div></div>`).join('')}
    <div class="detail-price"><b>¥${price}</b><small>${Object.keys(p.specs).length>1?'按所选规格计价':'含税价'}</small></div>
    <p class="stock-line ${stock===0?'out':''}">${stock===0?'⛔ 当前规格暂时缺货':`✓ 现货 ${stock} 件 · 24 小时内发出`}</p>
    <div class="qty-row"><span>数量</span><div class="qty-ctrl"><button data-q="-1" aria-label="减少">−</button><b>${qty}</b><button data-q="1" aria-label="增加">＋</button></div></div>
    <button class="btn btn-primary detail-add" ${stock===0?'disabled':''}>${stock===0?'暂时缺货':'加入购物袋 · ¥'+(price*qty)}</button>`;
  $('#drawerBody').querySelectorAll('.spec').forEach(b=>b.addEventListener('click',()=>{
    detail.spec[b.dataset.k]=b.dataset.v;renderDetail();
  }));
  $('#drawerBody').querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{
    detail.qty=Math.max(1,detail.qty+Number(b.dataset.q));renderDetail();
  }));
  $('.detail-add').addEventListener('click',()=>{
    addToCart(p,{...detail.spec},detail.qty);closeDetail();
  });
}
function closeDetail(){
  $('#drawer').classList.remove('open');$('#drawerBackdrop').hidden=true;$('#drawer').setAttribute('aria-hidden','true');
}
$('#drawerClose').addEventListener('click',closeDetail);
$('#drawerBackdrop').addEventListener('click',closeDetail);

/* 购物袋 */
function addToCart(p,spec,qty){
  const price=effectivePrice(p,spec);
  const key=p.id+JSON.stringify(spec);
  const found=cart.find(i=>i.key===key);
  if(found)found.qty+=qty;
  else cart.push({key,p,spec,qty,price});
  renderCart();
  toast(`已把「${p.name}」加入购物袋`);
}
function renderCart(){
  const total=cart.reduce((s,i)=>s+i.price*i.qty,0);
  const count=cart.reduce((s,i)=>s+i.qty,0);
  $('#cartCount').textContent=count;
  $('#cartTitleCount').textContent=`(${count})`;
  $('#cartItems').innerHTML=cart.length?cart.map((i,idx)=>`<div class="cart-item" data-i="${idx}">
    <span class="mini">${productSvg(i.p)}</span>
    <div class="ci-body"><b>${i.p.name}</b><small>${Object.entries(i.spec).map(([k,v])=>`${k}: ${v}`).join(' · ')}</small>
      <div class="ci-bottom"><span class="ci-price">¥${i.price*i.qty}</span>
        <div class="ci-qty"><button data-act="minus" aria-label="减少">−</button><span>${i.qty}</span><button data-act="plus" aria-label="增加">＋</button><button data-act="del" aria-label="删除">×</button></div>
      </div></div></div>`).join(''):'<div class="cart-empty"><span>🛍️</span><p>购物袋还是空的，去挑几件好东西吧。</p></div>';
  $('#cartTotal').textContent=`¥${total}`;
  const pct=Math.min(100,total/199*100);
  $('#shippingFill').style.width=`${pct}%`;
  $('#shippingText').textContent=total>=199?'🎉 已满足满 ¥199 包邮':`再买 ¥${199-total} 即可包邮`;
  $('#checkoutBtn').textContent=`去结算（演示） · ¥${total}`;
}
$('#cartItems').addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const i=Number(b.closest('.cart-item').dataset.i);
  if(b.dataset.act==='minus'){cart[i].qty--;if(cart[i].qty<=0)cart.splice(i,1)}
  else if(b.dataset.act==='plus')cart[i].qty++;
  else cart.splice(i,1);
  renderCart();
});
$('#cartToggle').addEventListener('click',()=>{
  $('#cartDrawer').classList.add('open');$('#cartDrawer').setAttribute('aria-hidden','false');$('#drawerBackdrop').hidden=false;
});
function closeCart(){ $('#cartDrawer').classList.remove('open');$('#cartDrawer').setAttribute('aria-hidden','true');if(!$('#drawer').classList.contains('open'))$('#drawerBackdrop').hidden=true }
$('#cartClose').addEventListener('click',closeCart);
$('#drawerBackdrop').addEventListener('click',closeCart);
$('#checkoutBtn').addEventListener('click',()=>{
  if(!cart.length){toast('先挑几件商品再结算吧');return}
  toast('演示店铺不产生真实订单，感谢体验 ✦');
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeDetail();closeCart()}
});

/* 搜索 */
$('#searchToggle').addEventListener('click',()=>{
  const panel=$('#searchPanel');panel.hidden=!panel.hidden;
  if(!panel.hidden)$('#searchInput').focus();
});
function doSearch(){
  const q=$('#searchInput').value.trim().toLowerCase();
  if(!q){toast('请输入关键词');return}
  const found=PRODUCTS.find(p=>p.name.toLowerCase().includes(q)||p.desc.toLowerCase().includes(q)||p.cat.includes(q));
  if(found){openDetail(found.id);$('#searchPanel').hidden=true}
  else toast(`没有找到与「${q}」相关的商品`);
}
$('#searchBtn').addEventListener('click',doSearch);
$('#searchInput').addEventListener('keydown',e=>{if(e.key==='Enter')doSearch()});

const hamburger=$('#hamburger');
hamburger.addEventListener('click',()=>{
  const open=hamburger.classList.toggle('open');
  $('#navLinks').classList.toggle('open',open);hamburger.setAttribute('aria-expanded',String(open));
});
document.querySelectorAll('#navLinks a').forEach(a=>a.addEventListener('click',()=>{
  hamburger.classList.remove('open');$('#navLinks').classList.remove('open');hamburger.setAttribute('aria-expanded','false');
}));
window.addEventListener('scroll',()=>$('#nav').classList.toggle('scrolled',window.scrollY>8),{passive:true});
const sections=[...document.querySelectorAll('.section')];
sections.forEach(s=>s.classList.add('reveal'));
if('IntersectionObserver' in window&&!reduceMotion){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.06});
  sections.forEach(s=>io.observe(s));
}else sections.forEach(s=>s.classList.add('in'));
const navAnchors=[...document.querySelectorAll('.nav-links a')];
if('IntersectionObserver' in window){
  const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)navAnchors.forEach(a=>a.classList.toggle('active',a.getAttribute('href')===`#${e.target.id}`))}),{rootMargin:'-40% 0px -52% 0px'});
  ['new','categories','products','why'].forEach(id=>{const el=document.getElementById(id);if(el)spy.observe(el)});
}
renderProducts();
renderCart();
