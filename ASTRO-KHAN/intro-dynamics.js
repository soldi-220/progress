(() => {
  const intro = document.querySelector('.intro');
  if (!intro) return;

  const amplify = 2.5;
  let rect = intro.getBoundingClientRect();
  let cx = rect.left + rect.width / 2;
  let cy = rect.top + rect.height / 2;

  let rx = 0, ry = 0;
  let tx = 0, ty = 0;
  const easing = 0.08;
  let running = false;

  const updateCenter = () => {
    rect = intro.getBoundingClientRect();
    cx = rect.left + rect.width / 2;
    cy = rect.top + rect.height / 2;
  };

  const animate = () => {
    rx += (ty - rx) * easing;
    ry += (tx - ry) * easing;

    const tz = intro.dataset.translateZ ? Number(intro.dataset.translateZ) : 0;
    intro.style.transform = `translateZ(${tz}px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    requestAnimationFrame(animate);
  };

  intro.addEventListener('mouseenter', () => {
    updateCenter();
    intro.classList.add('has-tilt-shadow');
    if (!running) {
      running = true;
      animate();
    }
  });

  intro.addEventListener('mousemove', (e) => {
    const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / (rect.width / 2)));
    const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / (rect.height / 2)));

    const maxDeg = 8 * amplify;
    const maxZ = 20 * amplify;

    tx = nx * maxDeg;
    ty = -ny * maxDeg;

    intro.dataset.translateZ = (1 - (Math.abs(nx) + Math.abs(ny)) / 2) * maxZ;
  });

  intro.addEventListener('mouseleave', () => {
    tx = 0;
    ty = 0;
    intro.classList.remove('has-tilt-shadow');
  });

  window.addEventListener('resize', updateCenter);
})();
