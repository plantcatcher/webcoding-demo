/* From Zero · 课程落地页 demo */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const modules = [
  { title: '提示词工程与 AI 协作基础', desc: '搞懂模型能力边界，掌握结构化提示词与多轮对话的设计方法。', tag: 'WEEK 1' },
  { title: '搭好第一个 AI 应用骨架', desc: '环境配置、API 调用、请求与错误处理，做出能跑起来的最小应用。', tag: 'WEEK 2' },
  { title: 'RAG 知识库：让 AI 读懂你的资料', desc: '文档切分、向量检索与重排，做一个能回答私有问题的助手。', tag: 'WEEK 3' },
  { title: 'Tool Use 与 Agent 工作流', desc: '让模型调用搜索、代码执行等工具，串联成可复用的自动化流程。', tag: 'WEEK 4' },
  { title: '前端界面：把 demo 变成产品', desc: '对话式 UI、流式输出、状态管理，让应用真正好用。', tag: 'WEEK 5' },
  { title: '多模态：图像与语音的玩法', desc: '图像理解、语音转写与合成，拓展应用的输入与输出边界。', tag: 'WEEK 6' },
  { title: '测试、成本与安全防护', desc: '评测集设计、提示词注入防御、调用成本优化。', tag: 'WEEK 7' },
  { title: '部署上线与作品集包装', desc: '部署到免费云平台，录制演示、写项目说明，做一次结业展示。', tag: 'WEEK 8' },
];
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove('show'), 2000); }
function init() {
  $('#modules').innerHTML = modules.map((m, i) => `<article class="module"><span class="module-no">${String(i + 1).padStart(2, '0')}</span><div><h3>${m.title}</h3><p>${m.desc}</p></div><span class="module-tag">${m.tag}</span></article>`).join('');
  // 名额进度条入场
  requestAnimationFrame(() => { $('#enrollBar').style.width = '63%'; });
  // 名额缓动数字
  const el = $('#seatLeft'); const target = 137; let n = 200;
  const t = setInterval(() => { n -= 3; el.textContent = Math.max(target, n); if (n <= target) clearInterval(t); }, 45);
  $('#enrollForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#enrollEmail').value;
    $('#enrollNote').textContent = `已为 ${email} 锁定早鸟名额（演示页面，不会发送邮件）`;
    $('#enrollEmail').value = ''; toast('报名成功，欢迎加入 🎉');
  });
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href').slice(1);
    if (id && document.getElementById(id)) { e.preventDefault(); document.getElementById(id).scrollIntoView({ behavior: 'smooth' }); }
  }));
}
init();
