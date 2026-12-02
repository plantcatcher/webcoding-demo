(function () {
  const slides = [...document.querySelectorAll('.slide')];
  const curEl = document.getElementById('cur');
  const totalEl = document.getElementById('total');
  const progress = document.getElementById('progress');
  const overview = document.getElementById('overview');
  const ovGrid = document.getElementById('ov-grid');
  let index = 0;

  totalEl.textContent = slides.length;
  progress.style.width = 100 / slides.length + '%';

  slides.forEach((slide, i) => {
    const card = document.createElement('button');
    card.className = 'ov-card';
    card.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b><span>${slide.dataset.title || ''}</span>`;
    card.addEventListener('click', () => { go(i); overview.classList.remove('open'); });
    ovGrid.appendChild(card);
  });

  function go(n) {
    index = Math.max(0, Math.min(slides.length - 1, n));
    slides.forEach((s, i) => s.classList.toggle('active', i === index));
    curEl.textContent = index + 1;
    progress.style.width = ((index + 1) / slides.length) * 100 + '%';
  }

  document.getElementById('prev').addEventListener('click', () => go(index - 1));
  document.getElementById('next').addEventListener('click', () => go(index + 1));
  document.getElementById('grid-toggle').addEventListener('click', () => overview.classList.toggle('open'));
  overview.addEventListener('click', (e) => { if (e.target === overview) overview.classList.remove('open'); });

  document.addEventListener('keydown', (e) => {
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(index + 1); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(index - 1); }
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(slides.length - 1);
    else if (e.key === 'Escape') overview.classList.remove('open');
    else if (e.key.toLowerCase() === 'g') overview.classList.toggle('open');
  });

  // 画布内点击左右半区翻页（按钮与总览卡除外）
  document.querySelector('.deck').addEventListener('click', (e) => {
    if (overview.classList.contains('open')) return;
    const r = e.currentTarget.getBoundingClientRect();
    go(e.clientX - r.left < r.width / 2 ? index - 1 : index + 1);
  });

  go(0);
})();
