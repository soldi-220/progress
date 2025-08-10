(function startTitleGlow(selector = '#astro-title') {
  const title = document.querySelector(selector);
  if (!title) return; // нет заголовка — нечего делать
  if (title.dataset.glowStarted) return; // уже запущено

  // Если внутри нет span'ов — разбиваем текст на буквы
  if (!title.querySelector('span')) {
    const text = title.textContent;
    title.textContent = '';
    for (const ch of text) {
      const span = document.createElement('span');
      span.textContent = ch;
      title.appendChild(span);
    }
  }

  title.dataset.glowStarted = '1';

  const spans = title.querySelectorAll('span');
  if (!spans.length) return;

  setInterval(() => {
    const i = Math.floor(Math.random() * spans.length);
    spans[i].classList.add('glow');
    setTimeout(() => spans[i].classList.remove('glow'), 300);
  }, 700);
})();
