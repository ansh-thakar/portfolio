// Interface effects. All respect 2D mode.
(function () {
  const low = () => document.body.classList.contains('low'), $$ = s => [...document.querySelectorAll(s)];
  const boot = document.getElementById('boot'), pct = boot.querySelector('b'); let n = 0, ready = document.readyState === 'complete';
  addEventListener('load', () => ready = true); setTimeout(() => ready = true, 3000);
  const load = setInterval(() => { n = Math.min(ready ? 100 : 90, n + 5); pct.textContent = n + '%'; if (n === 100) { clearInterval(load); boot.classList.add('done'); } }, 40);
  const bar = document.getElementById('progress');
  addEventListener('scroll', () => bar.style.scale = `${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)} 1`, { passive: true });
  const cur = document.getElementById('cursor');
  addEventListener('pointermove', e => { cur.style.translate = `${e.clientX}px ${e.clientY}px`; cur.classList.toggle('big', !!e.target.closest('a,button,.pill-tag')); });
  $$('.btn-gold,.btn-navy').forEach(b => {
    b.addEventListener('pointermove', e => { if (low()) return; const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`; });
    b.addEventListener('pointerleave', () => b.style.transform = '');
  });
  function run(ms, step, end) { const t0 = performance.now(); (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / ms)); if (k < 1) { step(k); requestAnimationFrame(f); } else end(); })(t0); }
  const once = (els, fn) => { const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.unobserve(e.target); if (!low()) fn(e.target); } }), { threshold: 0.6 }); els.forEach(el => o.observe(el)); };
  once($$('h2'), el => { const text = el.textContent.trim(), set = '01<>/_#'; el.setAttribute('aria-label', text);
    run(900, k => el.textContent = [...text].map((c, i) => c === ' ' || i < k * text.length ? c : set[Math.random() * set.length | 0]).join(''), () => el.textContent = text); });
  once($$('#projects .grid-cols-3 > div > div:first-child, #projects .grid-cols-4 > div > div:first-child'), el => {
    const text = el.textContent, m = text.match(/^(\D*)([\d.]+)(.*)$/); if (!m) return; const d = (m[2].split('.')[1] || '').length;
    run(1400, k => el.textContent = m[1] + (m[2] * (1 - (1 - k) ** 3)).toFixed(d) + m[3], () => el.textContent = text); });
  const links = $$('header nav a'), spy = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && links.forEach(a => a.classList.toggle('now', a.hash === '#' + e.target.id))), { rootMargin: '-45% 0px -50% 0px' });
  $$('section[id]').forEach(s => spy.observe(s));
  document.querySelector('#hero .tilt-card').classList.add('holo');
})();
