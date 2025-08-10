(() => {
  const intro = document.querySelector('.intro');
  if (!intro) return;

  const titleSel = '[data-typewrite]';
  const title = intro.querySelector(titleSel);
  if (!title) return;

  const full = title.textContent.trim();
  title.textContent = '';
  title.classList.add('tw-active');

  let i = 0;
  const base = 34;

  function delayFor(ch) {
    if (ch === ' ') return base * 0.6;
    if (/[.,!?…]/.test(ch)) return base * 9;
    if (ch === '-' || ch === '—') return base * 3;
    return base;
  }

  function tick() {
    if (i >= full.length) {
      title.classList.remove('tw-active');
      title.classList.add('tw-done');
      return;
    }
    const ch = full[i++];
    title.textContent += ch;
    setTimeout(tick, delayFor(ch));
  }

  // Запуск после того, как блок виден (чтобы не “вне экрана”)
  const io = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      tick();
      io.disconnect();
    }
  }, { threshold: 0.2 });
  io.observe(intro);
})();
