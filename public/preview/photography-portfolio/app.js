// ── 滚动显现 ────────────────────────────────
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 },
);

document
  .querySelectorAll('.hero, .sec-title, .card, .masonry figure, .quote, .bio, .contact')
  .forEach((el) => {
    el.classList.add('reveal');
    io.observe(el);
  });

// ── 数字滚动 ────────────────────────────────
const counters = document.querySelectorAll('[data-count]');
const ioCount = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.count);
      const start = performance.now();
      const dur = 1200;
      const tick = (now) => {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      ioCount.unobserve(el);
    });
  },
  { threshold: 0.6 },
);
counters.forEach((el) => ioCount.observe(el));

// ── 灯箱 ────────────────────────────────────
// 按 DOM 顺序收集所有可点开图片：系列卡 + 瀑布流
const items = [...document.querySelectorAll('.card, .masonry figure')].map((el) => {
  const img = el.querySelector('img');
  const cap =
    el.querySelector('.card-meta h3')?.textContent ??
    el.querySelector('figcaption')?.textContent ??
    '';
  return { src: img.src, alt: img.alt, cap };
});

const lb = document.querySelector('.lightbox');
const lbImg = lb.querySelector('.lb-img');
const lbCap = lb.querySelector('.lb-cap');
let current = 0;

function show(i) {
  current = (i + items.length) % items.length;
  const { src, alt, cap } = items[current];
  lbImg.src = src;
  lbImg.alt = alt;
  lbCap.textContent = cap;
}
function openLb(i) {
  show(i);
  lb.classList.add('open');
  lb.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeLb() {
  lb.classList.remove('open');
  lb.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document
  .querySelectorAll('.card, .masonry figure')
  .forEach((el, i) => el.addEventListener('click', () => openLb(i)));

lb.querySelector('.lb-close').addEventListener('click', closeLb);
lb.querySelector('.lb-prev').addEventListener('click', () => show(current - 1));
lb.querySelector('.lb-next').addEventListener('click', () => show(current + 1));
lb.addEventListener('click', (e) => {
  if (e.target === lb) closeLb();
});
document.addEventListener('keydown', (e) => {
  if (!lb.classList.contains('open')) return;
  if (e.key === 'Escape') closeLb();
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
});

// ── 图片加载失败兜底：替换为暗色渐变 ──────────
document.querySelectorAll('img').forEach((img) => {
  img.addEventListener('error', () => {
    img.style.background =
      'linear-gradient(135deg, #1c1c22 0%, #2e2c33 55%, #1a1a1f 100%)';
    img.style.minHeight = '220px';
    img.src =
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="100%" height="100%" fill="#17171c"/><text x="50%" y="50%" fill="#4a4852" font-family="sans-serif" font-size="20" text-anchor="middle">${img.alt || 'PHOTO'}</text></svg>`,
      );
  }, { once: true });
});
