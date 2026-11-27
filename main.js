(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Nav border + floating WhatsApp button */
  const nav = document.getElementById('nav');
  const fab = document.querySelector('.fab-wa');
  const onScrollUI = () => {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 10);
    fab.classList.toggle('show', y > innerHeight * 0.8);
  };

  /* Reveal on scroll */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 0.08 + 's';
    io.observe(el);
  });

  /* Statement: split into characters, light up with scroll */
  const st = document.querySelector('[data-words]');
  const chars = [];
  if (st) {
    const lines = st.innerHTML.split('<br>');
    st.innerHTML = lines.map((l) => [...l].map((c) => `<span class="w">${c}</span>`).join('')).join('<br>');
    st.querySelectorAll('.w').forEach((s) => chars.push(s));
  }
  const updateStatement = () => {
    if (!st) return;
    const r = st.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    const n = Math.floor(p * chars.length * 1.05);
    chars.forEach((c, i) => c.classList.toggle('on', i < n));
  };

  /* Hero chair parallax */
  const chair = document.getElementById('heroChair');
  const updateHero = () => {
    const y = Math.min(scrollY, innerHeight);
    const t = y / innerHeight;
    chair.style.transform = `translateY(${t * -60}px) scale(${1 + t * 0.12}) rotate(${t * -3}deg)`;
  };

  /* Tech sticky steps */
  const tech = document.querySelector('.tech');
  const steps = [...document.querySelectorAll('.tstep')];
  const techChair = document.querySelector('.tech-chair');
  const updateTech = () => {
    if (innerWidth <= 900) { steps.forEach((s) => s.classList.add('active')); return; }
    const r = tech.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    const idx = Math.min(steps.length - 1, Math.floor(p * steps.length));
    steps.forEach((s, i) => s.classList.toggle('active', i <= idx && p > 0.02));
    tech.classList.toggle('p2', p > 0.66);
    techChair.style.transform = `rotate(${(p - 0.5) * 8}deg) scale(${0.95 + p * 0.1})`;
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollUI(); updateStatement(); if (!reduce) updateHero(); updateTech();
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* Hero canvas: magnetic field lines + rising particles */
  const cv = document.getElementById('field');
  const ctx = cv.getContext('2d');
  let W, H, dpr, parts = [];
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    parts = Array.from({ length: Math.round(Math.min(110, W / 10)) }, () => spawn(true));
  };
  const spawn = (rand) => ({
    x: W / 2 + (Math.random() - 0.5) * W * 0.7,
    y: rand ? Math.random() * H : H * (0.7 + Math.random() * 0.3),
    v: 0.2 + Math.random() * 0.6,
    r: Math.random() * 1.6 + 0.3,
    a: Math.random() * 0.6 + 0.2,
    gold: Math.random() < 0.35,
  });
  let t0 = performance.now();
  const draw = (now) => {
    const t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    const cx = W / 2, cy = H * 0.74;
    // field lines: concentric ellipses pulsing outward
    for (let i = 0; i < 7; i++) {
      const ph = ((t * 0.35 + i / 7) % 1);
      const rx = 60 + ph * W * 0.55, ry = rx * 0.28;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      const alpha = (1 - ph) * 0.35;
      ctx.strokeStyle = i % 2 ? `rgba(139,92,246,${alpha})` : `rgba(79,124,255,${alpha})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    // particles
    parts.forEach((p, i) => {
      p.y -= p.v; p.x += Math.sin((p.y + i * 30) / 60) * 0.25;
      if (p.y < -10) parts[i] = spawn(false);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.gold ? `rgba(230,190,100,${p.a})` : `rgba(140,170,255,${p.a})`;
      ctx.fill();
    });
    if (!reduce) requestAnimationFrame(draw);
  };
  resize();
  addEventListener('resize', resize);
  requestAnimationFrame(draw);
})();
