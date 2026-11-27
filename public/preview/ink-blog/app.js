/* ===== 纸上 · 博客交互 ===== */

// ---------- 数据 ----------
const POSTS = [
  {
    id: 'slow-writing',
    title: '写得慢,才能写得久',
    date: '2026-11-24',
    tag: '写作方法',
    minutes: 12,
    featured: true,
    excerpt: '这个博客写了六年,前三年我几乎每周都想放弃。直到我把目标从「日更」改成「写下去」,一切才变得轻松起来。',
    body: [
      '这个博客写了六年。前三年我几乎每周都想放弃——不是因为没东西可写,而是因为我给自己定了一个不可能的频率:日更。',
      '日更是个好听的承诺,但它把写作变成了一场必输的赌局。你不可能每天都有值得记录的事,于是你开始编,开始凑,开始写那些连自己都不想再看一遍的字。',
      '后来我把规则改成一句话:不写坏的。可以慢,可以断更一个月,但每一篇发出去之前,我都要问自己:三个月后我还愿意点开它吗?',
      '这个标准筛掉了九成想写的题目,却让剩下的一成活得格外久。我的博客流量降了,但每一篇的长尾阅读都在涨。',
      '慢不是懒的借口。慢是对读者的诚实——你没有拿他的时间开玩笑;也是对自己的诚实——你没有拿写作这件事开玩笑。'
    ]
  },
  {
    id: 'paper-notebook',
    title: '为什么我仍然用纸质笔记本',
    date: '2026-11-18',
    tag: '慢生活',
    minutes: 8,
    excerpt: '屏幕上的笔记去得太快,纸上的字去得慢。慢的那部分,最后都成了我的。',
    body: [
      '我的书桌上有两台电脑、一块平板、一只录音笔,和一本用了三年的 A6 笔记本。如果只能留一样,我留本子。',
      '屏幕上的笔记去得太快——搜索、归档、同步、删除,一切都发生在指尖和云端之间。纸上的字去得慢,慢到你必须真的想清楚才动笔。',
      '这个「想清楚」的过程,就是思考本身。我常在本子上写一个半句就停住,隔两天才补上另一半。补上的那半句,往往才是我真正想说的。',
      '有一年我试着把所有手写笔记数字化,整理了两周就放弃了。后来想通了:有些笔记的价值不在于能被检索,而在于被写下那一刻,它已经完成了一半的使命。'
    ]
  },
  {
    id: 'reread',
    title: '重读比新书更接近阅读的本质',
    date: '2026-11-11',
    tag: '旧书重读',
    minutes: 10,
    excerpt: '一年读八十本新书,不如重读十本旧书。第三次翻开《枕草子》时,我才第一次读懂它。',
    body: [
      '去年我做了一个实验:一整年不买新书,只读架上读过的旧书。',
      '第三次翻开《枕草子》,才发现清少纳言写「四时不同时」,写的根本不是季节,而是人对时间的感受会随着年龄变形。二十岁读到的闲情,三十岁读来全是怅惘。',
      '新书给你的是信息,旧书给你的是刻度——它量出你这两年变了多少。同一段文字,去年划线的地方和今年划线的地方常常不在一处。',
      '所以书架别急着清空。那些「读过了」的书,大多只是被你读过一次的陌生人。'
    ]
  },
  {
    id: 'morning-pages',
    title: '晨间三页:写给垃圾桶的字',
    date: '2026-11-04',
    tag: '写作方法',
    minutes: 7,
    excerpt: '每天起床先写三页废话,不读、不改、不发表。这个习惯治好了我十年的写作焦虑。',
    body: [
      'Julia Cameron 在《创作,是心灵疗愈的旅程》里提出晨间笔记:起床后立刻手写三页,内容不限,写完不许回看。',
      '我坚持了四百多天。百分之九十的内容确实是废话——抱怨、梦话、待办事项的碎屑。但正是这些废话,把堵在笔尖前的淤泥冲干净了。',
      '写作最难的不是写好,而是开始写。晨间三页把「开始」这个门槛拆了:反正没人看,写坏了不心疼,写着写着,真正想写的句子自己会浮出来。',
      '如果你也害怕空白的页面,试试先把它弄脏。'
    ]
  },
  {
    id: 'offline-day',
    title: '每周断网一天之后',
    date: '2026-10-28',
    tag: '慢生活',
    minutes: 9,
    excerpt: '周六不碰任何屏幕。头两个月像戒断,第三个月开始,那是我一周里最清醒的一天。',
    body: [
      '今年六月起,每周六我不碰任何屏幕。手机锁进抽屉,电脑合上,电视插头拔掉。',
      '头两个月非常难受,像戒断反应:每隔二十分钟手就往口袋摸,吃饭时总觉得缺了点什么背景音,晚上九点以后时间忽然变得很长。',
      '第三个月开始,周六成了一天里最清醒的日子。读完一整本书、擦干净所有的窗、走一条没走过的路线去买菜——这些事不需要意志力,它们只是终于有了时间。',
      '断网教我的最重要的事不是「离线有多好」,而是让我看见:我原来以为的「无聊」,其实是注意力在戒断期的抽搐。熬过去,世界并没有变慢,是我重新变得能看得清了。'
    ]
  },
  {
    id: 'delete-adj',
    title: '删掉形容词之后,句子才开始说真话',
    date: '2026-10-21',
    tag: '写作方法',
    minutes: 6,
    excerpt: '把一段文字里所有形容词删掉再读一遍。如果意思没变,那些词本来就在偷懒。',
    body: [
      '编辑朋友教我一个检查文稿的办法:把所有形容词删掉,再读一遍。如果意思没怎么变,说明那些词本来就没在干活。',
      '「美丽的晚霞」「难忘的一天」「深刻地触动」——这些词不是描述,是偷懒的路标。它们告诉读者「这里应该感动」,却不给读者任何可以抓住的东西。',
      '好文字用动词和名词搭骨架,形容词只负责偶尔调味。「晚霞把整面墙烧红了」和「美丽的晚霞」说的是同一个天色,但前者给了你一堵墙。',
      '当然,删不是目的,逼自己把画面写实才是。形容词删掉之后空出来的地方,要拿具体的细节去填。'
    ]
  },
  {
    id: 'letter-friend',
    title: '给老朋友写信,一年写了十二封',
    date: '2026-10-14',
    tag: '慢生活',
    minutes: 8,
    excerpt: '没有即时的回复,没有已读不回的尴尬。信比聊天更接近「我想和你说话」这件事本身。',
    body: [
      '去年元旦,我和一位十年没见面的老朋友约好:每月给对方手写一封信,不发微信报备,收到不必秒回。',
      '十二封信写完了。最大的发现是:信比聊天更接近「我想和你说话」这件事本身。微信的对话是即时的,也因此是稀释的——一句拆成八句发,每句都等回应。',
      '信要求你把这一个月的生活在纸上摊开、掂量、取舍。哪些值得写给对方?写着写着,你其实是在重新过一遍这个月。',
      '上个月他在信末写:「你的信我都留着,用夹子夹成一沓。这比我们的聊天记录值钱。」我想了想,觉得他说得对。'
    ]
  },
  {
    id: 'old-book-smell',
    title: '旧书店的气味经济学',
    date: '2026-10-07',
    tag: '旧书重读',
    minutes: 7,
    excerpt: '所有旧书店闻起来都一样:纸、灰尘和一点点木头。这种气味是旧书行业的护城河。',
    body: [
      '所有旧书店闻起来都一样:旧纸、灰尘,加一点点木头和樟脑。有研究说那是纸张纤维素降解产生的醛类化合物——书在缓慢地挥发它自己。',
      '电子阅读可以复制文字,复制排版,甚至复制翻页的动画,但它复制不了这种气味。这大概是旧书店至今没有被消灭的原因之一。',
      '我在这种气味里淘到过一本 1987 年印的《人间词话》,扉页上有个钢笔题字:「购于合肥三孝口,彼时尚不知王国维。」不知道写下这句话的人后来知道了没有。',
      '每本旧书都是一次匿名的漂流。你付的十块钱里,有一半买的是上一个读者的幽灵。'
    ]
  },
  {
    id: 'short-essay',
    title: '五百字的好,胜过五千字的对',
    date: '2026-09-30',
    tag: '写作方法',
    minutes: 6,
    excerpt: '短文不是长文的缩水版,它是另一种文体:只用一刀,但要砍在正中间。',
    body: [
      '这两年我越来越爱写五百字的短文,也越来越怕写五千字的长文。',
      '长文有一种危险:字数多了,错也会被稀释。论点不够,例子来凑;例子不够,感慨来凑。写到第三千字,你自己都忘了开头想说什么。',
      '短文没有这种退路。五百字只允许你讲一件事,而且必须砍在正中间——多一刀嫌碎,少一刀不透。汪曾祺写《葡萄月令》,通篇不过千把字,却把一年写成了活的。',
      '所以短文不是长文的缩水版,它是另一种文体。练短文,练的是取舍的眼力。'
    ]
  },
  {
    id: 'night-walk',
    title: '夜走四十分钟',
    date: '2026-09-23',
    tag: '慢生活',
    minutes: 5,
    excerpt: '晚饭后出门走四十分钟,不带手机。一天里真正属于我的时间,都在这条路上。',
    body: [
      '晚饭后我出门走四十分钟,不带手机。这个习惯是楼下收废品的大爷启发的——他说每天晚上收工后绕着小区走三圈,「走完才算把这一天过完」。',
      '走路的时候脑子会空出来。白天写不顺的句子,常常在第二个路口忽然自己排好了顺序;想不明白的事,走着走着也就想明白了。',
      '我试过带手机听播客,结果一路都在快进和切换里度过,到家比出门时还累。空着手走,世界才会往耳朵里灌:广场舞的音乐、下棋的争吵、谁家厨房爆出的葱花香。',
      '四十分钟不长,但它是一天里唯一一段完全不需要回复任何东西的时间。走完回家,这天才算过完。'
    ]
  },
  {
    id: 'tool-less',
    title: '工具越少,写作越多',
    date: '2026-09-16',
    tag: '写作方法',
    minutes: 6,
    excerpt: '我把写作软件从六个减到一个,产量反而翻倍。管理工具的时间,本来可以用来写字。',
    body: [
      '去年我的写作流程里有六个工具:收集用 flomo,大纲用幕布,初稿在 Typora,修改进 Notion,发布靠另一套脚本,备份再同步一遍。',
      '每个工具都很顺手,合起来却是个灾难——我的文章一半活在 flomo 里烂尾,一半在 Notion 里继续烂尾。光是把素材从 A 搬到 B,每月就要花掉大半天。',
      '现在只剩一个纯文本编辑器和一个文件夹。没有标签系统,没有双向链接,文件名就是日期加标题。奇怪的是,产量反而翻了一倍。',
      '想明白之后发现逻辑很简单:管理工具的时间,本来是可以用来写字的。工具解决的每一个「效率问题」,都在别处制造新的摩擦。'
    ]
  },
  {
    id: 'closing',
    title: '博客六年,写给下一个六年',
    date: '2026-09-09',
    tag: '旧书重读',
    minutes: 11,
    excerpt: '没有爆款,没有广告,没有涨粉秘籍。只有一个还在写的人,和一堆留下来的字。',
    body: [
      '博客开到今天整六年。统计很平庸:一百三十篇,没有十万加,没有广告收入,订阅数停在四位数很久了。',
      '但如果重来一次,我还是会做这个博客。因为它是我唯一一处不用对算法低头的写作现场——标题不用带数字,开头不用埋钩子,写到哪算哪。',
      '社交平台上的写作本质是表演,谢幕即过时;博客上的写作更接近种树,没人看也照长。这棵树下个月、明年、十年后还在不在,我说不准,但今天它还在长。',
      '写给下一个六年的自己:别管流量,别怕慢,别停。'
    ]
  }
];

const TAGS = ['全部', ...new Set(POSTS.map(p => p.tag))];
const PAGE_SIZE = 5;

// ---------- 状态 ----------
let activeTag = '全部';
let query = '';
let shown = PAGE_SIZE;

const $ = (s) => document.querySelector(s);

// ---------- 工具 ----------
const fmtDate = (d) => {
  const [y, m, day] = d.split('-');
  return { day, ym: `${y}.${m}` };
};
const filtered = () => POSTS.filter(p =>
  (activeTag === '全部' || p.tag === activeTag) &&
  (!query || (p.title + p.excerpt).includes(query))
);

// ---------- 渲染:头版 ----------
function renderHeadline() {
  const p = POSTS.find(x => x.featured) || POSTS[0];
  const { day, ym } = fmtDate(p.date);
  $('#headlineArticle').innerHTML = `
    <span class="kicker">本期头条 · ${p.tag}</span>
    <h1>${p.title}</h1>
    <p class="dek">${p.excerpt}</p>
    <div class="byline">
      <span class="avatar">纸</span>
      <div><b>纸间</b> · ${ym}.${day} · 约 ${p.minutes} 分钟读完</div>
    </div>`;
  $('#headlineArticle').onclick = () => openReader(p.id);
}

function renderPicks() {
  const picks = POSTS.filter(p => !p.featured).slice(0, 4);
  $('#editorsPicks').innerHTML = picks.map((p, i) => `
    <div class="pick" data-id="${p.id}">
      <span class="n">${String(i + 1).padStart(2, '0')}</span>
      <div><h4>${p.title}</h4><p>${p.tag} · ${p.minutes} 分钟</p></div>
    </div>`).join('');
  $('#editorsPicks').querySelectorAll('.pick').forEach(el =>
    el.onclick = () => openReader(el.dataset.id));
}

function renderTicker() {
  const items = POSTS.slice(0, 6).map(p =>
    `<span data-id="${p.id}">${p.date.slice(5).replace('-', '.')} · ${p.title}</span>`).join('');
  $('#ticker').innerHTML = items + items; // 复制一份无缝循环
  $('#ticker').querySelectorAll('span').forEach(el =>
    el.onclick = () => openReader(el.dataset.id));
}

// ---------- 渲染:筛选与列表 ----------
function renderChips() {
  $('#tagChips').innerHTML = TAGS.map(t =>
    `<button class="chip${t === activeTag ? ' on' : ''}" data-tag="${t}">${t}</button>`).join('');
  $('#tagChips').querySelectorAll('.chip').forEach(el =>
    el.onclick = () => { activeTag = el.dataset.tag; shown = PAGE_SIZE; renderChips(); renderList(); });
}

function renderList() {
  const list = filtered();
  const slice = list.slice(0, shown);
  $('#postList').innerHTML = slice.map(p => {
    const { day, ym } = fmtDate(p.date);
    return `<li class="post" data-id="${p.id}">
      <div class="date"><b>${day}</b><span>${ym}</span></div>
      <div>
        <h3>${p.title}</h3>
        <p class="excerpt">${p.excerpt}</p>
        <p class="meta"><i>#${p.tag}</i> · 约 ${p.minutes} 分钟</p>
      </div>
      <span class="arrow">→</span>
    </li>`;
  }).join('');
  $('#emptyState').hidden = list.length > 0;
  $('#loadMore').hidden = shown >= list.length;
  $('#postList').querySelectorAll('.post').forEach(el =>
    el.onclick = () => openReader(el.dataset.id));
}

function renderTagCloud() {
  const counts = TAGS.slice(1).map(t => ({ t, n: POSTS.filter(p => p.tag === t).length }));
  $('#tagCloud').innerHTML = counts.map(c =>
    `<button data-tag="${c.t}" style="font-size:${15 + c.n * 4}px">${c.t}<i>${c.n}</i></button>`).join('');
  $('#tagCloud').querySelectorAll('button').forEach(el =>
    el.onclick = () => {
      activeTag = el.dataset.tag; shown = PAGE_SIZE;
      renderChips(); renderList();
      document.getElementById('latest').scrollIntoView({ behavior: 'smooth' });
    });
}

// ---------- 阅读弹层 ----------
const reader = $('#reader');
function openReader(id) {
  const p = POSTS.find(x => x.id === id);
  if (!p) return;
  const paras = p.body.map((t, i) =>
    i === Math.floor(p.body.length / 2) && p.body.length > 4
      ? `<blockquote>「${p.excerpt}」</blockquote><p class="para">${t}</p>` : `<p class="para">${t}</p>`
  ).join('');
  $('#readerBody').innerHTML = `
    <p class="r-meta">#${p.tag} · ${p.date} · 约 ${p.minutes} 分钟</p>
    <h2>${p.title}</h2>
    <p class="r-byline">文 / 纸间</p>
    ${paras}`;
  reader.hidden = false;
  document.body.style.overflow = 'hidden';
  $('.reader-panel').scrollTop = 0;
  updateProgress();
}
function closeReader() {
  reader.hidden = true;
  document.body.style.overflow = '';
}
function updateProgress() {
  const panel = $('.reader-panel');
  const pct = panel.scrollTop / (panel.scrollHeight - panel.clientHeight) * 100;
  $('#readerProgress').style.width = `${Math.min(100, pct || 0)}%`;
}
$('.reader-panel').addEventListener('scroll', updateProgress, { passive: true });
reader.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeReader(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !reader.hidden) closeReader(); });

// ---------- 搜索 ----------
let debounce;
$('#searchInput').addEventListener('input', e => {
  clearTimeout(debounce);
  debounce = setTimeout(() => {
    query = e.target.value.trim(); shown = PAGE_SIZE; renderList();
  }, 180);
});

// ---------- 更多 ----------
$('#loadMore').onclick = () => { shown += PAGE_SIZE; renderList(); };

// ---------- 订阅 ----------
$('#nlForm').addEventListener('submit', e => {
  e.preventDefault();
  $('#nlMsg').hidden = false;
  e.target.reset();
});

// ---------- 主题 ----------
$('#themeToggle').onclick = () => {
  const html = document.documentElement;
  html.dataset.theme = html.dataset.theme === 'dark' ? '' : 'dark';
};

// ---------- 数字滚动 ----------
function countUp(el, target) {
  const dur = 1000, t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- 滚动显现 ----------
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.08 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ---------- 启动 ----------
renderHeadline();
renderPicks();
renderTicker();
renderChips();
renderList();
renderTagCloud();
countUp($('#statPosts'), POSTS.length);
countUp($('#statReaders'), 1286);
