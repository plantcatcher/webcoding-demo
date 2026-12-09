/* 谷衡 MetroVal · 房产投资情报台 —— 纯 JS，零依赖 */
(function(){
'use strict';
var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 工具 ---------- */
function fmt(n,dec){ return n.toLocaleString('zh-CN',{minimumFractionDigits:dec||0,maximumFractionDigits:dec||0}); }
function mulberry32(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; var t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
var SVGNS='http://www.w3.org/2000/svg';
function el(tag,attrs){ var n=document.createElementNS(SVGNS,tag); for(var k in attrs) n.setAttribute(k,attrs[k]); return n; }

/* ---------- 数据：7 城 60 个月房价序列（种子伪随机，走势拟真） ---------- */
var CITIES=[
  {key:'lj', name:'临江市', sub:'一线 · 南湾区', color:'#e8b64c', base:58300, drift:0.0035, wave:1.6, seed:11, yoy:4.8,  rental:1.62, stock:11.2},
  {key:'yh', name:'云杭市', sub:'一线 · 西湖走廊', color:'#3fd3c5', base:42800, drift:0.0042, wave:1.2, seed:23, yoy:6.1,  rental:1.88, stock:9.6},
  {key:'bs', name:'北川市', sub:'一线 · 北岸新区', color:'#5b9dff', base:51400, drift:0.0018, wave:1.9, seed:37, yoy:2.3,  rental:1.71, stock:13.8},
  {key:'sz', name:'深浦市', sub:'一线 · 前海片区', color:'#f2707f', base:63900, drift:0.0011, wave:2.4, seed:41, yoy:1.4,  rental:1.45, stock:15.4},
  {key:'cd', name:'锦官市', sub:'二线 · 天府轴心', color:'#a78bfa', base:21600, drift:0.0038, wave:1.1, seed:53, yoy:5.2,  rental:2.86, stock:14.2},
  {key:'wh', name:'江夏市', sub:'二线 · 光谷走廊', color:'#fb923c', base:18900, drift:0.0022, wave:1.5, seed:67, yoy:3.0,  rental:3.12, stock:17.9},
  {key:'hj', name:'寒江市', sub:'三线 · 江北老区', color:'#94a3b8', base:9800,  drift:-0.0028,wave:0.8, seed:79, yoy:-2.6, rental:3.85, stock:26.3}
];
var MONTHS=60;
function genSeries(c){
  var rnd=mulberry32(c.seed), arr=[], v=c.base*(1-c.drift*MONTHS*0.55);
  for(var i=0;i<MONTHS;i++){
    var seasonal=Math.sin(i/12*Math.PI*2)*0.008*c.wave;
    var shock=(rnd()-0.48)*0.022*c.wave;
    v=v*(1+c.drift+seasonal+shock);
    arr.push(Math.round(v));
  }
  return arr;
}
CITIES.forEach(function(c){ c.series=genSeries(c); c.price=c.series[MONTHS-1]; });
// 修正同比：用序列真实算
CITIES.forEach(function(c){
  var now=c.series[MONTHS-1], yrAgo=c.series[MONTHS-13];
  c.yoy=(now/yrAgo-1)*100;
});
// 月份标签：以 2021-12 为起点
function monthLabel(idx){
  var y=2021+Math.floor((11+idx)/12), m=(11+idx)%12+1;
  return y+'-'+(m<10?'0':'')+m;
}

/* ---------- KPI 滚动数字 ---------- */
function countUp(node,target,dec,dur){
  if(reduced){ node.textContent=fmt(target,dec); return; }
  var t0=null;
  function step(ts){
    if(!t0)t0=ts;
    var p=Math.min((ts-t0)/dur,1), e=1-Math.pow(1-p,3);
    node.textContent=fmt(target*e,dec);
    if(p<1)requestAnimationFrame(step); else node.textContent=fmt(target,dec);
  }
  requestAnimationFrame(step);
}
var avgPrice=CITIES.reduce(function(s,c){return s+c.price;},0)/CITIES.length;
var rentalMed=[1.45,1.62,1.71,1.88,2.86,3.12,3.85].sort(function(a,b){return a-b;})[3];
countUp(document.getElementById('kpiAvg'),Math.round(avgPrice),0,1300);
countUp(document.getElementById('kpiYield'),rentalMed,2,1300);
countUp(document.getElementById('kpiStock'),16.1,1,1300);
countUp(document.getElementById('kpiDeals'),8.42,2,1300);

/* ---------- 顶栏日期 / 页脚时钟 ---------- */
var now=new Date();
document.getElementById('todayChip').textContent=now.getFullYear()+'-'+(now.getMonth()+1<10?'0':'')+(now.getMonth()+1)+'-'+(now.getDate()<10?'0':'')+now.getDate();
function tickClock(){
  var d=new Date();
  var p=function(n){return n<10?'0'+n:''+n;};
  document.getElementById('footClock').textContent=p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());
}
tickClock(); setInterval(tickClock,1000);

/* ---------- 顶部导航高亮 ---------- */
document.querySelectorAll('.top-nav a').forEach(function(a){
  a.addEventListener('click',function(){
    document.querySelectorAll('.top-nav a').forEach(function(x){x.classList.remove('active');});
    a.classList.add('active');
  });
});

/* =========================================================
   走势图：多城 SVG 折线 + 十字线联动 + 图例开关 + 范围切换
========================================================= */
var chart=document.getElementById('chart');
var chartWrap=document.getElementById('chartWrap');
var tip=document.getElementById('chartTip');
var readout=document.getElementById('chartReadout');
var VW=960,VH=380,PADL=64,PADR=20,PADT=18,PADB=34;
var state={range:60,visible:{}};
CITIES.forEach(function(c){ state.visible[c.key]=true; });
var seriesEls={},areaEls={},dotEls={},crossLine=null,crossDots=[];
var animating=false;

function xOf(i,n){ return PADL+(i/(n-1))*(VW-PADL-PADR); }
function yOf(v,min,max){ return PADT+(1-(v-min)/(max-min||1))*(VH-PADT-PADB); }

function visibleCities(){ return CITIES.filter(function(c){return state.visible[c.key];}); }

function buildChart(animate){
  var n=state.range;
  var cities=visibleCities();
  // 清空
  while(chart.firstChild)chart.removeChild(chart.firstChild);
  seriesEls={};areaEls={};dotEls={};crossDots=[];

  // 网格与坐标
  var all=[];
  cities.forEach(function(c){ for(var i=MONTHS-n;i<MONTHS;i++)all.push(c.series[i]); });
  if(!all.length){
    var msg=el('text',{x:VW/2,y:VH/2,'text-anchor':'middle',fill:'#5f708f','font-size':13});
    msg.textContent='所有城市已隐藏 · 点击上方图例重新开启';
    chart.appendChild(msg);
    return;
  }
  var min=Math.min.apply(null,all), max=Math.max.apply(null,all);
  var pad=(max-min)*0.08; min-=pad; max+=pad;

  // 横向网格线 5 条 + y 轴标签
  for(var g=0;g<=4;g++){
    var gv=min+(max-min)*g/4, gy=yOf(gv,min,max);
    chart.appendChild(el('line',{x1:PADL,y1:gy,x2:VW-PADR,y2:gy,'class':'grid-line'}));
    var gt=el('text',{x:PADL-9,y:gy+3,'text-anchor':'end','class':'grid-text'});
    gt.textContent=(gv/10000>=1)?(gv/10000).toFixed(1)+'万':Math.round(gv/1000)+'k';
    chart.appendChild(gt);
  }
  // x 轴月份标签（最多 7 个）
  var step=Math.ceil(n/6);
  for(var xi=MONTHS-n;xi<MONTHS;xi+=step){
    var xx=xOf(xi-(MONTHS-n),n);
    var xt=el('text',{x:xx,y:VH-PADB+16,'text-anchor':'middle','class':'grid-text'});
    xt.textContent=monthLabel(xi).slice(2);
    chart.appendChild(xt);
  }

  // 城市序列
  cities.forEach(function(c){
    var pts=[];
    for(var i=0;i<n;i++){
      var idx=MONTHS-n+i;
      pts.push(xOf(i,n)+','+yOf(c.series[idx],min,max));
    }
    var lineStr=pts.join(' ');
    // 渐变面积
    var area=el('polygon',{points:pts.concat([(xOf(n-1,n))+','+(VH-PADB),(xOf(0,n))+','+(VH-PADB)]).join(' '),fill:c.color,'class':'series-area'});
    chart.appendChild(area);
    var line=el('polyline',{points:lineStr,stroke:c.color,'class':'series-line'});
    chart.appendChild(line);
    seriesEls[c.key]=line; areaEls[c.key]=area;
    // 绘制动画
    if(animate&&!reduced){
      var len=line.getTotalLength?line.getTotalLength():2000;
      line.style.strokeDasharray=len; line.style.strokeDashoffset=len;
      line.getBoundingClientRect();
      line.style.transition='stroke-dashoffset 1.1s cubic-bezier(.3,.7,.3,1)';
      line.style.strokeDashoffset='0';
    }
  });

  // 十字线
  crossLine=el('line',{x1:0,y1:PADT,x2:0,y2:VH-PADB,'class':'cross-line',opacity:0});
  chart.appendChild(crossLine);
  cities.forEach(function(c){
    var d=el('circle',{r:4.5,fill:c.color,'class':'series-dot',opacity:0});
    chart.appendChild(d);
    crossDots.push({key:c.key,node:d});
  });

  // 存储当前比例尺供 hover 使用
  chart._scale={n:n,min:min,max:max};
}

function onMove(evt){
  var sc=chart._scale; if(!sc)return;
  var rect=chart.getBoundingClientRect();
  var cx=(evt.touches?evt.touches[0].clientX:evt.clientX)-rect.left;
  var px=cx/rect.width*VW;
  var n=sc.n;
  var t=(px-PADL)/(VW-PADL-PADR);
  var i=Math.round(t*(n-1));
  if(i<0||i>n-1){ hideCross(); return; }
  var idx=MONTHS-n+i;
  var x=xOf(i,n);
  crossLine.setAttribute('x1',x); crossLine.setAttribute('x2',x);
  crossLine.setAttribute('opacity',1);
  var cities=visibleCities();
  // 圆点 + tooltip
  var rows=[];
  cities.forEach(function(c){
    var y=yOf(c.series[idx],sc.min,sc.max);
    var cd=crossDots.filter(function(d){return d.key===c.key;})[0];
    if(cd){ cd.node.setAttribute('cx',x); cd.node.setAttribute('cy',y); cd.node.setAttribute('opacity',1); }
    rows.push({c:c,v:c.series[idx]});
  });
  rows.sort(function(a,b){return b.v-a.v;});
  var html='<div class="tip-date">'+monthLabel(idx)+'</div>';
  rows.forEach(function(r){
    html+='<div class="tip-row"><i style="--c:'+r.c.color+'"></i>'+r.c.name+'<b>'+fmt(r.v)+' 元/㎡</b></div>';
  });
  tip.innerHTML=html;
  tip.hidden=false;
  // 定位 tooltip（避免超出右缘）
  var tipW=tip.offsetWidth||180;
  var left=cx+16;
  if(left+tipW>rect.width-8)left=cx-tipW-16;
  tip.style.left=left+'px';
  var mouseY=(evt.touches?evt.touches[0].clientY:evt.clientY)-rect.top;
  tip.style.top=Math.max(6,Math.min(mouseY-20,rect.height-tip.offsetHeight-10))+'px';
  readout.textContent=monthLabel(idx)+' · '+rows.length+' 城读数 · 最高 '+rows[0].c.name+' '+fmt(rows[0].v)+' 元/㎡';
}
function hideCross(){
  if(crossLine)crossLine.setAttribute('opacity',0);
  crossDots.forEach(function(d){d.node.setAttribute('opacity',0);});
  tip.hidden=true;
  readout.textContent='将光标移入图表查看读数';
}
chartWrap.addEventListener('mousemove',onMove);
chartWrap.addEventListener('touchmove',onMove,{passive:true});
chartWrap.addEventListener('mouseleave',hideCross);
chartWrap.addEventListener('touchend',hideCross);

/* 图例 */
var legendRow=document.getElementById('legendRow');
CITIES.forEach(function(c){
  var btn=document.createElement('button');
  btn.className='legend-chip';
  btn.innerHTML='<i style="--c:'+c.color+'"></i>'+c.name+'<em>'+fmt(c.price)+'</em>';
  btn.setAttribute('aria-pressed','true');
  btn.addEventListener('click',function(){
    state.visible[c.key]=!state.visible[c.key];
    btn.classList.toggle('off',!state.visible[c.key]);
    btn.setAttribute('aria-pressed',state.visible[c.key]?'true':'false');
    buildChart(true);
    hideCross();
  });
  legendRow.appendChild(btn);
});

/* 范围切换 */
document.querySelectorAll('#rangeTabs button').forEach(function(b){
  b.addEventListener('click',function(){
    if(b.classList.contains('active'))return;
    document.querySelectorAll('#rangeTabs button').forEach(function(x){
      x.classList.remove('active'); x.removeAttribute('aria-selected');
    });
    b.classList.add('active'); b.setAttribute('aria-selected','true');
    state.range=parseInt(b.dataset.range,10);
    buildChart(true);
    hideCross();
  });
});
buildChart(false);
if(!reduced){
  // 首屏入场动画一次
  setTimeout(function(){ buildChart(true); },80);
}

/* =========================================================
   城市对比表：排序 + hover
========================================================= */
var tbody=document.getElementById('cityRows');
var sortState={key:'price',dir:-1}; // desc
function sparkSvg(c){
  var s=c.series.slice(-24), min=Math.min.apply(null,s), max=Math.max.apply(null,s);
  var pts=s.map(function(v,i){
    return (i/(s.length-1)*76).toFixed(1)+','+(20-((v-min)/(max-min||1))*18+1).toFixed(1);
  }).join(' ');
  var up=s[s.length-1]>=s[0];
  return '<svg width="78" height="24" viewBox="0 0 78 24"><polyline points="'+pts+'" fill="none" stroke="'+(up?'#4ade80':'#f2707f')+'" stroke-width="1.6"/></svg>';
}
function renderTable(){
  var rows=CITIES.slice().sort(function(a,b){
    var k=sortState.key;
    if(k==='name')return sortState.dir*(a.name.localeCompare(b.name,'zh'));
    return sortState.dir*(a[k]-b[k]); // dir=-1 → 降序（大值在前）
  });
  tbody.innerHTML='';
  rows.forEach(function(c,i){
    var tr=document.createElement('tr');
    if(i===0)tr.className='r1'; if(i===1)tr.className='r2'; if(i===2)tr.className='r3';
    var yoyCls=c.yoy>=0?'yoy-up':'yoy-down';
    var yoyTxt=(c.yoy>=0?'+':'')+c.yoy.toFixed(1)+'%';
    var stockCls=c.stock>18?'stock-danger':'stock-ok';
    tr.innerHTML=
      '<td><div class="city-cell"><i class="city-dot" style="--c:'+c.color+'"></i><div><b>'+c.name+'</b><small>'+c.sub+'</small></div></div></td>'+
      '<td class="num"><span class="rank-medal">'+(i+1)+'</span>'+fmt(c.price)+'</td>'+
      '<td class="num '+yoyCls+'">'+yoyTxt+'</td>'+
      '<td class="num">'+c.rental.toFixed(2)+'%</td>'+
      '<td class="num '+stockCls+'">'+c.stock.toFixed(1)+'</td>'+
      '<td class="spark-td">'+sparkSvg(c)+'</td>';
    tbody.appendChild(tr);
  });
}
document.querySelectorAll('#cityTable th.sortable').forEach(function(th){
  th.addEventListener('click',function(){
    var key=th.dataset.key;
    if(sortState.key===key){
      sortState.dir=-sortState.dir;
    }else{
      sortState.key=key;
      sortState.dir=(key==='name')?1:-1;
    }
    document.querySelectorAll('#cityTable th').forEach(function(x){x.classList.remove('active-sort','asc','desc');});
    if(sortState.key===key){
      th.classList.add('active-sort',sortState.dir===1?'desc':'asc');
      // dir=1 → 降序(大在前) → 用 desc 视觉？保持直观：active desc = 从高到低
    }
    renderTable();
  });
});
renderTable();

/* =========================================================
   片区热度榜：进入视口生长动画
========================================================= */
var DISTRICTS=[
  {name:'滨河金融城', tag:'一线江景 · 总部经济带', score:94, look:'带看 2,841 次/月', conv:'转化 3.8%', nego:'议价 −1.2%'},
  {name:'云栖科技城', tag:'高校集群 · 人才公寓热', score:89, look:'带看 2,430 次/月', conv:'转化 3.2%', nego:'议价 −2.0%'},
  {name:'老城根历史街', tag:'学区稀缺 · 低密洋房', score:85, look:'带看 1,977 次/月', conv:'转化 4.1%', nego:'议价 −0.8%'},
  {name:'南湾滨水新区', tag:'规划利好 · 地铁在建', score:78, look:'带看 1,654 次/月', conv:'转化 2.6%', nego:'议价 −3.5%'},
  {name:'东湖生态城', tag:'改善优选 · 公园环伺', score:72, look:'带看 1,389 次/月', conv:'转化 2.4%', nego:'议价 −3.1%'},
  {name:'高铁枢纽片区', tag:'通勤红利 · 商办混杂', score:66, look:'带看 1,102 次/月', conv:'转化 2.0%', nego:'议价 −4.2%'},
  {name:'西岭康养谷', tag:'低密度 · 养老概念', score:58, look:'带看 764 次/月',   conv:'转化 1.6%', nego:'议价 −5.0%'},
  {name:'北港物流园旁', tag:'价格洼地 · 噪音折价', score:43, look:'带看 421 次/月',   conv:'转化 1.1%', nego:'议价 −6.8%'}
];
var heatList=document.getElementById('heatList');
DISTRICTS.forEach(function(d,i){
  var li=document.createElement('li');
  li.innerHTML=
    '<div class="heat-head"><span class="heat-rank">'+String(i+1).padStart(2,'0')+'</span><b>'+d.name+'</b><small>'+d.tag+'</small><span class="heat-score">'+d.score+'</span></div>'+
    '<div class="heat-bar"><i data-score="'+d.score+'"></i></div>'+
    '<div class="heat-sub"><em>'+d.look+'</em><span>'+d.conv+'</span><span>'+d.nego+'</span></div>';
  heatList.appendChild(li);
});
function growHeatBars(){
  document.querySelectorAll('#heatList .heat-bar i').forEach(function(bar,idx){
    var w=bar.dataset.score+'%';
    if(reduced){ bar.style.width=w; return; }
    setTimeout(function(){ bar.style.width=w; },120+idx*90);
  });
}
if('IntersectionObserver' in window && !reduced){
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if(e.isIntersecting){ growHeatBars(); io.disconnect(); }
    });
  },{threshold:.25});
  io.observe(heatList);
}else{
  growHeatBars();
}

/* =========================================================
   投资回报测算器
========================================================= */
var inputs={
  price:document.getElementById('inPrice'),
  down:document.getElementById('inDown'),
  rate:document.getElementById('inRate'),
  rent:document.getElementById('inRent'),
  apprec:document.getElementById('inApprec')
};
var outs={
  price:document.getElementById('outPrice'),
  down:document.getElementById('outDown'),
  rate:document.getElementById('outRate'),
  rent:document.getElementById('outRent'),
  apprec:document.getElementById('outApprec')
};
var C=2*Math.PI*78; // 环形周长
var segLoan=document.getElementById('segLoan'), segDown=document.getElementById('segDown');

function paintRangeFill(input){
  var pct=(input.value-input.min)/(input.max-input.min)*100;
  input.style.setProperty('--fill',pct+'%');
}
function calc(){
  var priceWan=+inputs.price.value;              // 万
  var downPct=+inputs.down.value/100;
  var annualRate=+inputs.rate.value/10000;       // 315 → 0.0315
  var rent=+inputs.rent.value;
  var apprec=+inputs.apprec.value/1000;          // 25 → 0.025

  var price=priceWan*10000;
  var downPay=price*downPct;
  var loan=price-downPay;
  var r=annualRate/12, n=360;
  var payment=r>0?loan*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1):loan/n;
  var holdCost=rent*0.08;
  var cashflow=rent-payment-holdCost;
  var rentYield=rent*12/price*100;

  // 五年综合年化：投入=首付+五年净现金流为负时的追加（简化为首付本金）
  // 五年后资产净值 = 房价*(1+g)^5 - 剩余贷款；收益 = 净值-首付 + 五年净现金流累计
  var g=apprec;
  var future=price*Math.pow(1+g,5);
  // 剩余本金（等额本息 60 期后）
  var bal=r>0?loan*Math.pow(1+r,60)-payment*(Math.pow(1+r,60)-1)/r:loan-payment*60;
  var equity=future-bal;
  var totalGain=equity-downPay+cashflow*60;
  var roi=Math.pow(Math.max(equity+cashflow*60,1)/downPay,1/5)-1;
  var roiPct=(isFinite(roi)?roi*100:0);

  // 输出文案
  outs.price.textContent=fmt(priceWan)+' 万';
  outs.down.textContent=inputs.down.value+'%';
  outs.rate.textContent=(annualRate*100).toFixed(2)+'%';
  outs.rent.textContent=fmt(rent)+' 元';
  outs.apprec.textContent=(apprec*100).toFixed(1).replace('-','−').replace(/^/ ,apprec<0?'':'+')+'%';
  outs.apprec.textContent=(apprec>=0?'+':'−')+Math.abs(apprec*100).toFixed(1)+'%';

  document.getElementById('lgDown').textContent=fmt(Math.round(downPay/10000))+' 万';
  document.getElementById('lgLoan').textContent=fmt(Math.round(loan/10000))+' 万';

  var elPay=document.getElementById('resPayment');
  elPay.textContent=fmt(Math.round(payment));
  var elCf=document.getElementById('resCashflow');
  elCf.textContent=(cashflow>=0?'+':'−')+fmt(Math.abs(Math.round(cashflow)));
  elCf.className='mono '+(cashflow>=0?'pos':'neg');
  document.getElementById('resCashflowNote').textContent=cashflow>=0?'租金覆盖月供，正现金流':'月供倒挂，每月需补贴';
  var elY=document.getElementById('resYield');
  elY.textContent=rentYield.toFixed(2)+'%';
  var elRoi=document.getElementById('resRoi');
  elRoi.textContent=(roiPct>=0?'+':'−')+Math.abs(roiPct).toFixed(1)+'%';
  elRoi.className='mono '+(roiPct>=8?'pos':roiPct<0?'neg':'');

  // 环形图：首付 vs 贷款
  var downLen=C*downPct, loanLen=C*(1-downPct);
  segDown.setAttribute('stroke-dasharray',downLen+' '+C);
  segDown.setAttribute('stroke-dashoffset','0');
  segLoan.setAttribute('stroke-dasharray',loanLen+' '+C);
  segLoan.setAttribute('stroke-dashoffset',-downLen);
  document.getElementById('donutNum').textContent=Math.round(downPct*100)+'%';

  // 现金流条：以 max(租金,月供) 归一
  var cost=payment+holdCost;
  var base=Math.max(rent,cost);
  var rentW=rent/base*100, costW=cost/base*100;
  var netW=Math.abs(cashflow)/base*100;
  document.getElementById('cfRent').style.width=rentW+'%';
  document.getElementById('cfCost').style.width='0%'; // 成本条用对比行第二段？简化：叠加为收入条旁对比
  // 双条结构：rent 与 cost 并排展示比例，net 单独
  // 这里采用堆叠对比：rent 宽 vs cost 宽（绝对位置重叠）
  var cfBar=document.getElementById('cfBar');
  cfBar.style.position='relative';
  var cfCost=document.getElementById('cfCost');
  cfCost.style.position='absolute'; cfCost.style.left='0'; cfCost.style.top='0';
  cfCost.style.width=costW+'%'; cfCost.style.opacity='.45';
  var cfNet=document.getElementById('cfNet');
  cfNet.style.position='absolute'; cfNet.style.top='0';
  cfNet.classList.toggle('neg',cashflow<0);
  if(cashflow>=0){
    cfNet.style.left=costW+'%';
    cfNet.style.width=Math.min(netW,100-costW)+'%';
  }else{
    cfNet.style.left=rentW+'%';
    cfNet.style.width=Math.min(netW,100-rentW)+'%';
  }
  document.getElementById('cfCaption').textContent='租金 '+fmt(rent)+' / 成本 '+fmt(Math.round(cost))+' / 净额 '+(cashflow>=0?'+':'−')+fmt(Math.abs(Math.round(cashflow)));
}
Object.keys(inputs).forEach(function(k){
  paintRangeFill(inputs[k]);
  inputs[k].addEventListener('input',function(){
    paintRangeFill(inputs[k]);
    calc();
  });
});
calc();
})();
