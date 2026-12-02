/* ============ 纸上履历 · 交互与双语渲染 ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 联系方式小图标（内联 SVG） ---------- */
const ICONS = {
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.25a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  github: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
};

/* ---------- 双语数据 ---------- */
const I18N = {
  zh: {
    docTitle: '林小舟 · 前端工程师',
    name: '林小舟',
    role: '前端工程师 · Front-End Engineer',
    years: '5 年经验',
    summary: '专注电商与工具类产品的前端开发，擅长组件化架构与性能优化。相信好代码和好排版一样：克制、清晰、经得起打印。',
    contact: [
      { icon: 'mail', label: '邮箱', value: 'hi@linxiaozhou.dev' },
      { icon: 'phone', label: '电话', value: '138-0000-0000' },
      { icon: 'pin', label: '城市', value: '杭州 · 可远程' },
      { icon: 'github', label: 'GitHub', value: 'github.com/linxz' },
    ],
    secWork: ['工作经历', 'Experience'],
    secProj: ['项目经历', 'Projects'],
    secSkill: ['技能', 'Skills'],
    secEdu: ['教育经历', 'Education'],
    secCert: ['证书', 'Certificates'],
    secLang: ['语言', 'Languages'],
    jobs: [
      {
        co: '云帆科技', role: '高级前端工程师', time: '2023.03 — 至今',
        bullets: [
          '负责公司核心 SaaS 电商后台（Vue 3 + TypeScript），主导微前端架构改造，构建时间缩短 40%',
          '设计并落地组件库 formity，覆盖 6 条业务线、200+ 页面，接入后需求平均交付周期从 5 天降至 2 天',
          '推动首屏性能专项：资源分包 + 预加载 + 图片懒加载，LCP 从 3.8s 优化至 1.6s',
        ],
      },
      {
        co: '拾光网络', role: '前端工程师', time: '2021.06 — 2023.02',
        bullets: [
          '从零搭建微信小程序商城（Taro 多端方案），上线一年 DAU 12 万，支付转化率提升 18%',
          '封装公司级 UI 组件库与请求层，编写单元测试 200+ 例，核心页面覆盖率 85%',
          '与后端制定接口规范与 mock 流程，并行开发联调时间减少 30%',
        ],
      },
      {
        co: '自由职业', role: '前端开发（独立接单）', time: '2020.07 — 2021.05',
        bullets: [
          '独立交付高校选课系统、读书会官网等 4 个项目，负责从设计还原到部署上线的完整链路',
          '为读书会社区实现 PWA 离线阅读，弱网环境下留存率显著提升',
        ],
      },
    ],
    projects: [
      {
        name: 'formity', tag: '开源 · 拖拽表单设计器',
        desc: '面向中后台的可视化表单搭建工具：JSON Schema 驱动，30+ 字段组件，插件化校验体系，Vue 3 适配层。GitHub 1.2k stars。',
        chips: ['Vue 3', 'TypeScript', 'Vite'],
      },
      {
        name: 'mizu-cart', tag: '开源 · 小程序购物车插件',
        desc: '轻量购物车逻辑层：加购、凑单、优惠计算、本地缓存，3KB gzip，无 UI 依赖，可接入任意小程序框架。',
        chips: ['Taro', '微信小程序', 'Rollup'],
      },
      {
        name: 'dev-pulse', tag: '个人项目 · 开发者效率看板',
        desc: '聚合 GitHub 提交、CI 状态与番茄钟的个人工作台，支持明暗主题与数据本地持久化，日活使用者 300+。',
        chips: ['Vue 3', 'ECharts', 'Node.js'],
      },
    ],
    skillGroups: [
      {
        label: '前端',
        skills: [['Vue 3 / Vue 生态', 92], ['React / Next.js', 80], ['TypeScript', 88], ['CSS / 动效 / 可视化', 85], ['性能优化与工程化', 82]],
      },
      {
        label: '后端',
        skills: [['Node.js / NestJS', 72], ['RESTful API 设计', 78], ['MySQL / Redis', 60]],
      },
      {
        label: '工具',
        skills: [['Vite / webpack', 86], ['Git / CI/CD', 84], ['Docker / Nginx', 65], ['Vitest / 单元测试', 80]],
      },
    ],
    edu: [
      { school: '江南理工大学', major: '计算机科学与技术 · 本科', time: '2016 — 2020' },
    ],
    certs: ['阿里云 Apsara Clouder 前端专项认证', 'freeCodeCamp 前端开发认证', 'AWS Certified Cloud Practitioner'],
    langs: [['中文（普通话）', '母语'], ['英语', 'CET-6 · 可阅读技术文档、日常沟通']],
    ossLine: '开源贡献：formity 与 mizu-cart 累计收获 4,200+ stars · 常态化参与 Vue / Vite 中文文档翻译与 issue 答疑',
    buildNote: '本页面由纯 HTML / CSS / JS 构建，无框架、无外部图片',
    printLabel: '打印 / 导出 PDF',
    hint: '打印友好 · 点击右下角按钮可直接导出 PDF 简历 · 中英双语',
  },
  en: {
    docTitle: 'Lin Xiaozhou · Front-End Engineer',
    name: 'Lin Xiaozhou',
    role: 'Front-End Engineer',
    years: '5 yrs experience',
    summary: 'Front-end developer focused on e-commerce and tooling products, strong at component architecture and performance. I believe good code, like good typography, should be restrained, clear, and print-worthy.',
    contact: [
      { icon: 'mail', label: 'Email', value: 'hi@linxiaozhou.dev' },
      { icon: 'phone', label: 'Phone', value: '+86 138-0000-0000' },
      { icon: 'pin', label: 'City', value: 'Hangzhou · Remote OK' },
      { icon: 'github', label: 'GitHub', value: 'github.com/linxz' },
    ],
    secWork: ['Work Experience', 'Experience'],
    secProj: ['Projects', 'Projects'],
    secSkill: ['Skills', 'Skills'],
    secEdu: ['Education', 'Education'],
    secCert: ['Certificates', 'Certificates'],
    secLang: ['Languages', 'Languages'],
    jobs: [
      {
        co: 'Yunfan Tech', role: 'Senior Front-End Engineer', time: 'Mar 2023 — Present',
        bullets: [
          'Own the core SaaS e-commerce admin (Vue 3 + TypeScript); led the micro-frontend re-architecture, cutting build time by 40%',
          'Designed and shipped the formity component library, now serving 6 business lines and 200+ pages, halving average delivery time from 5 days to 2',
          'Drove a first-screen performance initiative — code splitting, preloading, lazy images — improving LCP from 3.8s to 1.6s',
        ],
      },
      {
        co: 'Shiguang Network', role: 'Front-End Engineer', time: 'Jun 2021 — Feb 2023',
        bullets: [
          'Built a WeChat mini-program mall from scratch (Taro multi-platform), reaching 120k DAU in year one with an 18% lift in payment conversion',
          'Authored the company UI library and request layer with 200+ unit tests; 85% coverage on core pages',
          'Co-defined API conventions and a mock workflow with the backend team, cutting joint-debugging time by 30%',
        ],
      },
      {
        co: 'Freelance', role: 'Front-End Developer', time: 'Jul 2020 — May 2021',
        bullets: [
          'Independently delivered 4 projects including a university course-selection system and a reading-club site, end to end from design to deployment',
          'Shipped PWA offline reading for the reading community, noticeably improving retention on weak networks',
        ],
      },
    ],
    projects: [
      {
        name: 'formity', tag: 'Open source · Drag-and-drop form builder',
        desc: 'A visual form builder for admin systems: JSON-Schema driven, 30+ field widgets, pluggable validation, Vue 3 adapter. 1.2k stars on GitHub.',
        chips: ['Vue 3', 'TypeScript', 'Vite'],
      },
      {
        name: 'mizu-cart', tag: 'Open source · Mini-program cart engine',
        desc: 'A lightweight cart logic layer — add-to-cart, bundling, discount math, local cache — 3KB gzipped, UI-agnostic, works with any mini-program framework.',
        chips: ['Taro', 'WeChat Mini-Program', 'Rollup'],
      },
      {
        name: 'dev-pulse', tag: 'Side project · Developer dashboard',
        desc: 'A personal workbench aggregating GitHub activity, CI status and a pomodoro timer, with dark mode and local persistence. 300+ daily users.',
        chips: ['Vue 3', 'ECharts', 'Node.js'],
      },
    ],
    skillGroups: [
      {
        label: 'Front-end',
        skills: [['Vue 3 / Ecosystem', 92], ['React / Next.js', 80], ['TypeScript', 88], ['CSS / Motion / Dataviz', 85], ['Performance & Tooling', 82]],
      },
      {
        label: 'Back-end',
        skills: [['Node.js / NestJS', 72], ['RESTful API Design', 78], ['MySQL / Redis', 60]],
      },
      {
        label: 'Tooling',
        skills: [['Vite / webpack', 86], ['Git / CI/CD', 84], ['Docker / Nginx', 65], ['Vitest / Unit Testing', 80]],
      },
    ],
    edu: [
      { school: 'Jiangnan University of Technology', major: 'B.Sc. Computer Science', time: '2016 — 2020' },
    ],
    certs: ['Alibaba Cloud Apsara Clouder (Front-End)', 'freeCodeCamp Front-End Certification', 'AWS Certified Cloud Practitioner'],
    langs: [['Mandarin Chinese', 'Native'], ['English', 'CET-6 · fluent reader of technical docs']],
    ossLine: 'Open source: formity & mizu-cart hold 4,200+ stars in total · regular contributor to Vue / Vite Chinese docs and issue triage',
    buildNote: 'Built with vanilla HTML / CSS / JS — no frameworks, no external images',
    printLabel: 'Print / Save as PDF',
    hint: 'Print-friendly · use the button below to export a PDF resume · 中文 / EN',
  },
};

/* ---------- 渲染 ---------- */
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function secTitle([zh, en]) {
  return `<h2 class="sec-title">${esc(zh)}<span class="en">${esc(en)}</span></h2>`;
}

function render(lang) {
  const d = I18N[lang];
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.title = d.docTitle;
  $('#printLabel').textContent = d.printLabel;
  $('#deskHint').textContent = d.hint;

  const contactHtml = d.contact.map(c =>
    `<span>${ICONS[c.icon]}${esc(c.label)} <b>${esc(c.value)}</b></span>`).join('');

  const jobsHtml = d.jobs.map(j => `
    <div class="job reveal">
      <div class="job-head">
        <h3 class="job-title">${esc(j.role)}<span class="job-co">${esc(j.co)}</span></h3>
        <span class="job-time">${esc(j.time)}</span>
      </div>
      <ul>${j.bullets.map(b => `<li>${b}</li>`).join('')}</ul>
    </div>`).join('');

  const projHtml = d.projects.map(p => `
    <div class="proj reveal">
      <div class="proj-head"><h3 class="proj-name">${esc(p.name)}</h3><span class="proj-tag">${esc(p.tag)}</span></div>
      <p class="proj-desc">${esc(p.desc)}</p>
      <div class="chips">${p.chips.map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div>
    </div>`).join('');

  const skillsHtml = d.skillGroups.map(g => `
    <div class="skill-group">
      <p class="sg-label">${esc(g.label)}</p>
      ${g.skills.map(([name, pct]) => `
        <div class="skill">
          <div class="sk-row"><b>${esc(name)}</b><span>${pct}%</span></div>
          <div class="sk-bar"><i class="sk-fill" data-w="${pct}" style="--w:${pct}%"></i></div>
        </div>`).join('')}
    </div>`).join('');

  const eduHtml = d.edu.map(e => `
    <div class="edu-line">
      <b>${esc(e.school)}</b>
      <span>${esc(e.major)}</span>
      <i>${esc(e.time)}</i>
    </div>`).join('');

  $('#doc').innerHTML = `
    <header class="head reveal">
      <div>
        <h1 class="name">${esc(d.name)}</h1>
        <p class="role">${esc(d.role)}</p>
      </div>
      <span class="years">${esc(d.years)}</span>
    </header>
    <div class="contact reveal">${contactHtml}</div>
    <p class="summary reveal">${esc(d.summary)}</p>

    <div class="body">
      <div class="main">
        <section class="sec reveal">
          ${secTitle(d.secWork)}
          <div class="jobs">${jobsHtml}</div>
        </section>
        <section class="sec reveal">
          ${secTitle(d.secProj)}
          ${projHtml}
        </section>
      </div>
      <aside class="side">
        <section class="sec reveal">
          ${secTitle(d.secSkill)}
          ${skillsHtml}
        </section>
        <section class="sec reveal">
          ${secTitle(d.secEdu)}
          ${eduHtml}
        </section>
        <section class="sec reveal">
          ${secTitle(d.secCert)}
          <ul class="cert">${d.certs.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
        </section>
        <section class="sec reveal">
          ${secTitle(d.secLang)}
          <div class="lang-list">
            ${d.langs.map(([l, lv]) => `<div class="lang-item"><span>${esc(l)}</span><em>${esc(lv)}</em></div>`).join('')}
          </div>
        </section>
      </aside>
    </div>

    <footer class="foot reveal">
      <span><b>${esc(d.ossLine.split('：')[0])}${lang === 'zh' ? '：' : ':'}</b>${esc(d.ossLine.split(/：|:/).slice(1).join(':').trim())}</span>
      <span>${esc(d.buildNote)}</span>
    </footer>`;

  bindObservers();
}

/* ---------- 滚动显现 + 技能条填充 ---------- */
let revealIO, skillIO;
function bindObservers() {
  revealIO?.disconnect();
  skillIO?.disconnect();

  if (reduced) {
    $$('.reveal').forEach(el => el.classList.add('on'));
    $$('.sk-fill').forEach(f => { f.style.width = f.dataset.w + '%'; });
    return;
  }
  revealIO = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('on'); revealIO.unobserve(e.target); }
    });
  }, { threshold: .08 });
  $$('.reveal').forEach(el => revealIO.observe(el));

  skillIO = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const fills = $$('.sk-fill', e.target);
      fills.forEach((f, i) => setTimeout(() => { f.style.width = f.dataset.w + '%'; }, i * 70));
      skillIO.unobserve(e.target);
    });
  }, { threshold: .3 });
  $$('.skill-group').forEach(el => skillIO.observe(el));
}

/* ---------- 主题 ---------- */
if (localStorage.getItem('resume-theme') === 'dark')
  document.documentElement.dataset.theme = 'dark';
$('#themeToggle').addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme === 'dark';
  document.documentElement.dataset.theme = dark ? '' : 'dark';
  localStorage.setItem('resume-theme', dark ? '' : 'dark');
});

/* ---------- 双语切换 ---------- */
let lang = localStorage.getItem('resume-lang') === 'en' ? 'en' : 'zh';
function setLang(l) {
  lang = l;
  localStorage.setItem('resume-lang', l);
  $('#langZh').classList.toggle('on', l === 'zh');
  $('#langEn').classList.toggle('on', l === 'en');
  render(l);
}
$('#langZh').addEventListener('click', () => setLang('zh'));
$('#langEn').addEventListener('click', () => setLang('en'));

/* ---------- 打印 ---------- */
$('#printBtn').addEventListener('click', () => window.print());
/* 打印前确保所有内容已显现、技能条填满 */
addEventListener('beforeprint', () => {
  $$('.reveal').forEach(el => el.classList.add('on'));
  $$('.sk-fill').forEach(f => { f.style.width = f.dataset.w + '%'; });
});

setLang(lang);
