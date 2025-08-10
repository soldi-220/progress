(() => {
  const canvas = document.getElementById('space');
  const ctx = canvas.getContext('2d', { alpha: true });

  // DPR for crisp rendering
  const DPR = Math.min(2.5, window.devicePixelRatio || 1);

  let W = 0, H = 0, CX = 0, CY = 0;
  function resize() {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    CX = W / 2;
    CY = H / 2 + H * 0.08; // a bit lower for composition
  }
  resize();
  window.addEventListener('resize', resize);

  // Mouse parallax
  let mx = 0, my = 0;
  window.addEventListener('pointermove', (e) => {
    const x = e.clientX / W - 0.5;
    const y = e.clientY / H - 0.5;
    mx += (x - mx) * 0.06;
    my += (y - my) * 0.06;
  });

  // Starfield background
  const stars = (() => {
    const count = Math.round(200 + Math.min(W, H) * 0.2);
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 1.5 + 0.2,
        a: Math.random() * Math.PI * 2,
        tw: 0.002 + Math.random() * 0.004
      });
    }
    return arr;
  })();

  function drawStars() {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const s of stars) {
      s.a += s.tw;
      const alpha = 0.4 + Math.sin(s.a) * 0.25;
      ctx.fillStyle = `rgba(160,180,255,${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x + mx * 30, s.y + my * 30, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Planet data (stylized)
  const planets = [
    { name: 'Mercury', color: '#c9b199', size: 3, orbit: 40, speed: 4.15 },
    { name: 'Venus',   color: '#e6c27a', size: 5, orbit: 65, speed: 1.62 },
    { name: 'Earth',   color: '#5bb6ff', size: 5.5, orbit: 90, speed: 1.0 },
    { name: 'Mars',    color: '#ff6b4a', size: 4.5, orbit: 115, speed: 0.53 },
    { name: 'Jupiter', color: '#d9b48f', size: 9.5, orbit: 160, speed: 0.084 },
    { name: 'Saturn',  color: '#e7d3a6', size: 8.5, orbit: 205, speed: 0.034, rings: true },
    { name: 'Uranus',  color: '#8ad0e6', size: 7, orbit: 245, speed: 0.012 },
    { name: 'Neptune', color: '#5b77ff', size: 7, orbit: 285, speed: 0.006 }
  ];
  // scale orbits for larger screens
  function orbitScale() {
    const base = Math.min(W, H) * 0.32;
    const k = base / 285; // last orbit baseline
    for (const p of planets) p._orbit = p.orbit * k;
  }

  orbitScale();
  window.addEventListener('resize', orbitScale);

  // Orbits visuals
  function drawOrbits() {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (const p of planets) {
      ctx.beginPath();
      ctx.ellipse(CX + mx * p._orbit * 0.1, CY + my * p._orbit * 0.1, p._orbit, p._orbit * 0.985, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Sun glow
  function drawSun(t) {
    const r = Math.min(W, H) * 0.06;
    ctx.save();
    ctx.translate(CX + mx * 10, CY + my * 10);

    const grad = ctx.createRadialGradient(0,0,0, 0,0,r*3);
    grad.addColorStop(0, 'rgba(255,210,80,1)');
    grad.addColorStop(0.35, 'rgba(255,170,40,0.9)');
    grad.addColorStop(0.7, 'rgba(255,120,20,0.35)');
    grad.addColorStop(1, 'rgba(255,80,10,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0,0,r*3,0,Math.PI*2);
    ctx.fill();

    // Sun core
    const core = ctx.createRadialGradient(0,0,0, 0,0,r);
    core.addColorStop(0,'#fff4b0');
    core.addColorStop(1,'#ff9a1f');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0,0,r,0,Math.PI*2);
    ctx.fill();

    // subtle solar flicker
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(255,200,80,${0.05 + Math.sin(t*0.002)*0.03})`;
    ctx.beginPath();
    ctx.arc(0,0,r*1.5,0,Math.PI*2);
    ctx.fill();

    ctx.restore();
  }

  // Planet positions
  let start = performance.now();
  function angleAt(p, t) {
    // speed roughly proportional to orbital period inverse
    return (t * p.speed * 0.001) % (Math.PI * 2);
  }

  function drawPlanet(p, t) {
    const a = angleAt(p, t);
    const x = CX + Math.cos(a) * p._orbit + mx * p._orbit * 0.15;
    const y = CY + Math.sin(a) * p._orbit * 0.985 + my * p._orbit * 0.15;

    // shadowed sphere
    const grad = ctx.createRadialGradient(x - 3, y - 3, 1, x, y, p.size*3);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.15, p.color);
    grad.addColorStop(1, 'rgba(0,0,0,0.2)');

    // trail
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,255,255,0.08)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(CX, CY, p._orbit, 0, Math.PI*2);
    ctx.stroke();
    ctx.restore();

    // planet body
    ctx.save();
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, p.size, 0, Math.PI * 2);
    ctx.fill();

    // subtle glow
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = `rgba(255,255,255,0.06)`;
    ctx.beginPath();
    ctx.arc(x, y, p.size * 1.8, 0, Math.PI * 2);
    ctx.fill();

    // rings for Saturn
    if (p.rings) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(0.6);
      ctx.strokeStyle = 'rgba(230,210,180,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 2.2, p.size * 1.0, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // Main loop
  function tick(t) {
    ctx.clearRect(0, 0, W, H);

    drawStars();
    drawSun(t);
    drawOrbits();
    for (const p of planets) drawPlanet(p, t);

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
