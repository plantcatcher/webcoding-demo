/* ============ 灵犀 Lingxi · 落地页交互 ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Toast ---------- */
const toastEl = $('#toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1900);
}

/* ---------- 导航 ---------- */
const nav = $('#topnav');
const mnav = $('#mnav');
const burger = $('#navBurger');
addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', scrollY > 8);
  $('#backTop').classList.toggle('show', scrollY > 620);
}, { passive: true });
$('#backTop').addEventListener('click', () =>
  scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

burger.addEventListener('click', () => {
  const open = mnav.classList.toggle('open');
  burger.textContent = open ? '✕' : '☰';
});
$$('a', mnav).forEach(a => a.addEventListener('click', () => {
  mnav.classList.remove('open');
  burger.textContent = '☰';
}));

/* scrollspy */
const spy = new IntersectionObserver(es => {
  es.forEach(e => {
    if (!e.isIntersecting) return;
    $$('.nav-links a').forEach(a =>
      a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-38% 0px -55% 0px' });
$$('section[id]').forEach(s => spy.observe(s));

/* ---------- 滚动显现 ---------- */
const reveal = new IntersectionObserver(es => {
  es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('on'); reveal.unobserve(e.target); }
  });
}, { threshold: .12 });
$$('.reveal').forEach(el => reveal.observe(el));

/* ---------- AI 对话演示：打字机轮换 ---------- */
const QA_SETS = [
  {
    q: '帮我把这段会议记录整理成纪要，列出待办和负责人',
    a: '好的，已为你整理完毕：\n\n📋 会议纪要 · Q3 内容规划\n\n▸ 待办 1：小雨负责公众号选题表，周三前提交\n▸ 待办 2：老周与设计确认封面风格，周四评审\n▸ 待办 3：你来定直播排期，周五同步全员\n\n核心结论：Q3 重心转向短视频，图文更新频率降至每周 2 篇。需要我把它存进知识库吗？',
  },
  {
    q: '写一封婉拒合作邀约的邮件，语气要礼貌但坚定',
    a: '没问题，这版供你参考：\n\n您好，感谢贵司的信任与邀约。经团队慎重评估，现阶段我们的业务重心与此次合作方向暂不匹配，恐怕无法投入足够的精力做好这件事，因此决定暂缓参与。\n\n期待未来在更合适的时机携手。祝项目顺利！\n\n——需要更委婉或更直接的版本，我可以再改。',
  },
  {
    q: '用一句话向老板解释什么是 RAG',
    a: '可以这样讲：\n\n「RAG 就是让 AI 回答前先去翻我们公司的资料库，再照着资料作答 — 相当于给 AI 配了一个随时可查的企业百科全书，回答有出处、不乱编。」\n\n需要再补一个生活化的类比版本吗？',
  },
  {
    q: '把这篇英文报道翻译成中文，保留小标题格式',
    a: '翻译完成，已保留原文的 5 个小标题与加粗结构。节选：\n\n【生成式 AI 的下一个十年】\n业内普遍认为，模型能力的竞争正在让位于「工作流整合」的竞争 — 谁能嵌入用户的日常，谁就赢得市场……\n\n全文 2,340 字已放入编辑区，术语表中的 12 个专有名词均已按你的设定统一。',
  },
];

const qEl = $('#chatQuestion');
const aEl = $('#chatAnswer');
const thinkingEl = $('#chatThinking');
const caretEl = $('#chatCaret');

function typeText(el, text, speed) {
  const chars = [...text]; // 按完整字符切分，避免截断 emoji 代理对
  return new Promise(resolve => {
    let i = 0;
    (function tick() {
      el.textContent = chars.slice(0, ++i).join('');
      if (i >= chars.length) return resolve();
      // 换行处稍停顿，模拟「组织语言」
      const pause = chars[i - 1] === '\n' ? speed * 8 : speed;
      setTimeout(tick, pause + Math.random() * speed * .6);
    })();
  });
}
function clearText(el, text, done) {
  const chars = [...text];
  let i = chars.length;
  (function tick() {
    i -= 6;
    if (i <= 0) { el.textContent = ''; return done(); }
    el.textContent = chars.slice(0, i).join('');
    setTimeout(tick, 18);
  })();
}

let qaIdx = 0;
async function chatLoop() {
  const demo = $('#aiDemo');
  while (true) {
    if (reduced) {
      // 减少动画偏好：直接静态展示第一组
      const { q, a } = QA_SETS[0];
      qEl.textContent = q;
      thinkingEl.classList.add('hide');
      caretEl.classList.add('hide');
      aEl.textContent = a;
      return;
    }
    const { q, a } = QA_SETS[qaIdx % QA_SETS.length];
    qaIdx++;
    // 提问逐字出现
    qEl.textContent = '';
    thinkingEl.classList.add('hide');
    aEl.textContent = '';
    await typeText(qEl, q, 55);
    await new Promise(r => setTimeout(r, 350));
    // 思考动画
    thinkingEl.classList.remove('hide');
    caretEl.classList.add('hide');
    await new Promise(r => setTimeout(r, 1100));
    thinkingEl.classList.add('hide');
    caretEl.classList.remove('hide');
    // AI 逐字回答
    await typeText(aEl, a, 26);
    caretEl.classList.add('hide');
    // 停留阅读
    await new Promise(r => setTimeout(r, 3400));
    if (!demo.isConnected) return;
    // 清空进入下一组
    await new Promise(r => clearText(aEl, a, r));
    qEl.textContent = '';
  }
}
/* 文本中的换行用 CSS white-space 呈现 */
$('#chatAnswer').parentElement.style.whiteSpace = 'pre-line';
chatLoop();

/* ---------- 数字滚动 ---------- */
function countUp(el) {
  const target = parseFloat(el.dataset.count);
  const dec = +(el.dataset.decimals || 0);
  const suf = el.dataset.suffix || '';
  const fmt = v => v.toLocaleString('zh-CN', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  if (reduced) { el.textContent = fmt(target) + suf; return; }
  const t0 = performance.now(), dur = 1600;
  (function tick(t) {
    const p = Math.min((t - t0) / dur, 1);
    const v = target * (1 - Math.pow(1 - p, 3));
    el.textContent = fmt(v) + suf;
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
const numIO = new IntersectionObserver(es => {
  es.forEach(e => { if (e.isIntersecting) { countUp(e.target); numIO.unobserve(e.target); } });
}, { threshold: .4 });
$$('[data-count]').forEach(el => numIO.observe(el));

/* ---------- Bento spotlight 发光跟随 ---------- */
$$('.bcell').forEach(cell => {
  cell.addEventListener('pointermove', e => {
    const r = cell.getBoundingClientRect();
    cell.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    cell.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
});

/* ---------- 定价 ---------- */
const PLANS = [
  {
    name: '免费版', kicker: 'Free', month: 0, year: 0, desc: '个人轻度使用，先感受灵犀',
    feats: ['每天 20 次生成', '智能写作全部基础模板', '3 个知识库文档', '社区支持'],
    cta: '免费开始', pro: false,
  },
  {
    name: 'Pro', kicker: '最受欢迎', month: 58, year: 48, desc: '高频创作者的效率主力',
    feats: ['不限次数生成', '万字长文引擎 + 120+ 模板', '会议纪要不限时长', '知识库不限容量', '32 语种互译 + 术语表', '优先客服响应'],
    cta: '升级 Pro', pro: true,
  },
  {
    name: '团队版', kicker: 'Team', month: 128, year: 108, desc: '5 人起，按席位计费',
    feats: ['Pro 全部功能', '团队共享知识库与模板', '管理后台 + 使用分析', 'SAML SSO 与审计日志', '可选私有化部署'],
    cta: '联系商务', pro: false,
  },
];
let yearly = false;
const billToggle = $('#billToggle');
const monthLabel = $('#billMonthLabel');
const yearLabel = $('#billYearLabel');

function renderPlans() {
  $('#planGrid').innerHTML = PLANS.map(p => {
    const price = yearly ? p.year : p.month;
    const priceHtml = price === 0
      ? '<span class="price">¥0</span><span class="price-unit">永久免费</span>'
      : `<span class="price">¥${price}</span><span class="price-unit">/ 人 / 月</span>`;
    const total = price === 0
      ? '无需绑定任何支付方式'
      : yearly
        ? `年付合计 <b>¥${price * 12}</b> / 人 / 年 · 已含 17% 优惠`
        : `切换年付可省 <b>17%</b>`;
    return `
    <div class="plan ${p.pro ? 'pro' : ''}">
      ${p.pro ? '<span class="pro-badge">最受欢迎</span>' : ''}
      <span class="plan-kicker">${p.kicker}</span>
      <h3 class="plan-name">${p.name}</h3>
      <p class="plan-desc">${p.desc}</p>
      <div class="plan-price">${priceHtml}</div>
      <p class="plan-total">${total}</p>
      <ul class="plan-feats">${p.feats.map(f => `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 12.5 9.5 18 20 6.5"/></svg>${f}</li>`).join('')}</ul>
      <button class="btn ${p.pro ? 'btn-primary' : 'btn-invert'} btn-block plan-cta">${p.cta}</button>
    </div>`;
  }).join('');
}
function syncBillingUI() {
  billToggle.setAttribute('aria-checked', String(yearly));
  monthLabel.classList.toggle('on', !yearly);
  yearLabel.classList.toggle('on', yearly);
  renderPlans();
}
billToggle.addEventListener('click', () => { yearly = !yearly; syncBillingUI(); });
monthLabel.addEventListener('click', () => { if (yearly) { yearly = false; syncBillingUI(); } });
yearLabel.addEventListener('click', () => { if (!yearly) { yearly = true; syncBillingUI(); } });
$('#planGrid').addEventListener('click', e => {
  if (e.target.closest('.plan-cta')) toast('演示页面：即将跳转到注册流程');
});
syncBillingUI();

/* ---------- FAQ ---------- */
const FAQS = [
  { q: '免费版真的够用吗？有什么限制？', a: '每天 20 次生成额度，覆盖智能写作的全部基础模板，知识库可放 3 篇文档。对轻度用户（写写周报、改改邮件）完全够用；如果你每天都要大量写作或需要会议纪要，Pro 的不限量会更合适。' },
  { q: '我的数据会被用来训练模型吗？', a: '不会。灵犀默认不使用任何用户数据进行模型训练，这一点写进了服务条款。传输与存储全程加密，企业客户还可以选择私有化部署，数据不出你自己的服务器。' },
  { q: '和其他 AI 写作工具相比，灵犀强在哪？', a: '中文。灵犀的长文引擎是专为中文写作训练的，不是英文模型套翻译 — 成语、公文腔、网感文案的分寸都拿捏得住。其次是工作流：纪要、知识库、翻译在同一个产品里闭环，不用来回倒腾。' },
  { q: '可以随时取消订阅吗？', a: '可以，随时取消，立即生效，按剩余天数比例退款到原支付渠道。账号数据保留 90 天，期间可以随时导出或恢复订阅。' },
  { q: '团队版的私有化部署怎么做？', a: '我们提供 Docker 镜像与 K8s 部署方案，支持主流云厂商和本地机房，模型可跑在你们自己的 GPU 上。部署周期通常 1-2 周，有专属解决方案工程师全程跟进。' },
  { q: 'API 如何计费？有免费额度吗？', a: '按 token 计费，输入输出分开计价，新注册用户赠送 100 万 token 体验额度。控制台可以设置每月消费上限，超支前会邮件提醒，不会产生意外账单。' },
];
$('#faqList').innerHTML = FAQS.map((f, i) => `
  <div class="faq-item ${i === 0 ? 'open' : ''}">
    <button class="faq-q" aria-expanded="${i === 0}"><span>${f.q}</span><span class="fi">+</span></button>
    <div class="faq-a">${f.a}</div>
  </div>`).join('');
$('#faqList').addEventListener('click', e => {
  const btn = e.target.closest('.faq-q');
  if (!btn) return;
  const item = btn.parentElement;
  const willOpen = !item.classList.contains('open');
  $$('.faq-item', $('#faqList')).forEach(i => {
    i.classList.remove('open');
    $('.faq-q', i).setAttribute('aria-expanded', 'false');
  });
  if (willOpen) {
    item.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
  }
});

/* ---------- CTA 表单 ---------- */
const emailOK = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
$('#ctaForm').addEventListener('submit', e => {
  e.preventDefault();
  const email = $('#ctaEmail').value.trim();
  const msg = $('#ctaMsg');
  if (!emailOK(email)) {
    msg.textContent = '邮箱格式看起来不太对，再检查一下？';
    msg.className = 'cta-msg err';
    return;
  }
  msg.textContent = '收到！注册链接已发往 ' + email + '（演示）';
  msg.className = 'cta-msg ok';
  toast('免费额度已到账（演示）');
  e.target.reset();
});

/* ---------- 导航 / Hero 按钮 ---------- */
['#navTrial', '#mnavTrial', '#heroTrial'].forEach(id => $(id).addEventListener('click', () => {
  if (id === '#mnavTrial') { mnav.classList.remove('open'); burger.textContent = '☰'; }
  $('#ctaEmail').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  setTimeout(() => $('#ctaEmail').focus({ preventScroll: true }), reduced ? 0 : 700);
}));
