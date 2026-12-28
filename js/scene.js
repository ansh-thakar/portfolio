
  // 3D pipeline: Raw data -> SQL/features -> Models -> Deployment
  (function () {
    const body = document.body, canvas = document.getElementById('bg-canvas'), btn = document.getElementById('mode-btn'), hud = document.getElementById('hud');
    const small = innerWidth < 1024;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !small }); }
    catch (e) { body.classList.add('low'); btn.textContent = '2D only'; btn.disabled = true; return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 1.6));
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 0.1, 300);
    const V = (x, y, z) => new THREE.Vector3(x, y, z), R = () => Math.random() - 0.5;
    const CYAN = new THREE.Color('#00f0ff'), EM = new THREE.Color('#10b981'), ALERT = new THREE.Color('#ff5d73'), DIM = new THREE.Color('#47617a');

    function label(text, pos, scale) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 96;
      const g = c.getContext('2d'); g.font = '600 46px "Space Grotesk", sans-serif'; g.textAlign = 'center'; g.fillStyle = '#dffcff'; g.fillText(text, 256, 62);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.75, depthWrite: false }));
      s.scale.set(scale, scale * 0.1875, 1); s.position.copy(pos); scene.add(s); return s;
    }
    function cloud(n, radius, color) {
      const a = []; for (let i = 0; i < n; i++) { const v = V(R(), R(), R()).normalize().multiplyScalar(radius * (0.4 + Math.random() * 0.6)); a.push(v); }
      return new THREE.Points(new THREE.BufferGeometry().setFromPoints(a), new THREE.PointsMaterial({ color, size: 0.18, transparent: true, opacity: 0.35 }));
    }
    const spots = { 'Python': [-24, 0, 0], 'MySQL': [-8, 4, -6], 'Power BI': [-11, -4, -3], 'XGBoost': [8, -2, -2], 'Gemini API': [6, 6, -6], 'FastAPI': [23, 3, -8], 'Docker': [27, -3, -6] };
    const nodes = {};
    Object.entries(spots).forEach(([name, p], i) => {
      const group = new THREE.Group(); group.position.set(...p);
      const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 0), new THREE.MeshBasicMaterial({ color: i % 2 ? EM : CYAN, wireframe: true, transparent: true }));
      const dots = cloud(60, 3.2, i % 2 ? EM : CYAN);
      group.add(mesh, dots); scene.add(group);
      nodes[name] = { group, mesh, dots, label: label(name, V(p[0], p[1] + 2.6, p[2]), 8) };
    });
    ['Raw data', 'SQL + features', 'Models', 'Deployment'].forEach((t, i) => label(t, V(-24 + i * 16, -9, -3), 11));
    [['Power BI', 'MySQL'], ['Gemini API', 'XGBoost'], ['Docker', 'FastAPI']].forEach(([a, b]) => scene.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([V(...spots[a]), V(...spots[b])]), new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.3 }))));
    const chain = ['Python', 'MySQL', 'XGBoost', 'FastAPI'].map(k => V(...spots[k]));
    const curves = [0, 1, 2].map(i => new THREE.QuadraticBezierCurve3(chain[i], chain[i].clone().add(chain[i + 1]).multiplyScalar(0.5).add(V(0, i % 2 ? -7 : 7, 2)), chain[i + 1]));

    // One particle system: flows along the pipeline, or morphs into a project shape
    const N = small ? 700 : 1800, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), C = V(0, -26, 0);
    const seed = Array.from({ length: N }, (_, i) => ({ u: Math.random(), s: 0.08 + Math.random() * 0.1, j: V(R(), R(), R()), d: V(R(), R(), R()).normalize(), f: i / N }));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const points = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.24, vertexColors: true, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    points.frustumCulled = false; scene.add(points);
    const fx = window.buildObjects(THREE, scene, camera, renderer);
    // Shuffle so every class survives if the draw count is halved
    seed.sort(() => Math.random() - 0.5);

    const shapes = {
      flow(p, i, t, o) {
        const u = (p.u + t * p.s) % 1; curves[i % 3].getPoint(u, o).addScaledVector(p.j, 1.3);
        const w = Math.sin(Math.PI * u); o.y -= my * 3 * w; o.z += mx * 3 * w; return i % 4 ? CYAN : EM;
      },
      churn(p, i, t, o) {
        if (p.f < 0.08) { o.set(1.4, p.j.y * 12, p.j.z * 8); return DIM; }
        const out = p.f < 0.28; o.copy(p.d).multiplyScalar(out ? 2.4 : 4).add(V(out ? 5 : -3.5, out ? -1 : 0.5, 0)); return out ? EM : CYAN;
      },
      fraud(p, i, t, o) {
        const bad = p.f < 0.05; o.copy(p.d).multiplyScalar(bad ? 1.1 + 0.2 * Math.sin(t * 4) : 4.6).add(V(bad ? 6 : -2.5, bad ? 3 : 0, 0)); return bad ? ALERT : CYAN;
      },
      core(p, i, t, o) {
        const d = p.d, m = (Math.sin(t * 0.7) + 1) / 2, oct = 1.6 / (Math.abs(d.x) + Math.abs(d.y) + Math.abs(d.z));
        const wave = 1 + 0.25 * Math.sin(4 * d.x + t * 2) * Math.sin(4 * d.y + t);
        o.copy(d).multiplyScalar(5 * (wave * (1 - m) + oct * m)); return p.f < 0.3 ? EM : CYAN;
      },
      terrain(p, i) {
        const o = arguments[3], k = i % 54, x = k % 9, z = Math.floor(k / 9), h = 2 + x * 0.6 + ((k * 7) % 5);
        o.set((x - 4) * 1.4 + p.j.x * 0.7, -5 + p.u * h, (z - 2.5) * 1.6 + p.j.z * 0.7); return p.u * h > 4 ? EM : CYAN;
      }
    };
    const notes = { churn: 'Churn: retained and at-risk customers split by a decision boundary.', fraud: 'Fraud: a rare anomaly cluster isolated from legitimate transactions.', core: 'DataPilot AI: a core that reshapes around each dataset.', terrain: 'Retail sales: a 3D bar terrain.' };
    let shape = 'flow', mix = 1, mx = 0, my = 0, hot = null, frame = 0, last = 0, time = 0, slow = 0, count = 0;
    function setShape(s) { if (s === shape) return; shape = s; mix = 0; hud.textContent = notes[s] ? notes[s] + ' Illustrative visual.' : ''; }

    const cam = {}, tmp = V(0, 0, 0);
    let ctx;
    function choreograph() {
      if (ctx) ctx.revert();
      const off = innerWidth >= 1024 ? 28 * Math.tan(Math.PI * 27.5 / 180) * (innerWidth / innerHeight) * 0.52 : 0;
      const P = (x, y, z, tx, ty, tz) => ({ x, y, z, tx, ty, tz });
      const hero = P(0, 3, small ? 70 : 46, 0, 0, 0);
      const path = [['#about', P(-32, 6, 20, -14, 0, -3)], ['#skills', P(0, 6, small ? 68 : 44, 0, 8, -3)], ['#projects', P(-off, -19, small ? 36 : 28, -off, -26, 0)],
        ['#credentials', P(36, 8, 18, 18, 0, -7)], ['#contact', P(0, 16, 62, 0, -2, -4)]];
      Object.assign(cam, hero);
      if (!window.gsap || !window.ScrollTrigger) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        let from = hero;
        path.forEach(([id, to]) => {
          gsap.fromTo(cam, { ...from }, { ...to, ease: 'power1.inOut', immediateRender: false, scrollTrigger: { trigger: id, start: 'top bottom', end: 'top 15%', scrub: 1 } });
          from = to;
        });
        document.querySelectorAll('#projects article').forEach((el, i) => ScrollTrigger.create({ trigger: el, start: 'top 65%', end: 'bottom 65%', onToggle: s => s.isActive && setShape(['churn', 'fraud', 'core', 'terrain'][i]) }));
        ScrollTrigger.create({ trigger: '#projects', start: 'top 50%', end: 'bottom 50%', onLeave: () => setShape('flow'), onLeaveBack: () => setShape('flow') });
      });
    }

    // Skill badges light up their cluster
    const alias = { 'Python': 'Python', 'SQL': 'MySQL', 'MySQL': 'MySQL', 'XGBoost': 'XGBoost', 'FastAPI': 'FastAPI', 'Docker': 'Docker', 'Power BI': 'Power BI', 'DAX': 'Power BI', 'Google Gemini API': 'Gemini API' };
    document.querySelectorAll('.pill-tag').forEach(el => {
      const key = alias[el.textContent.trim()]; if (!key) return;
      el.classList.add('linked'); el.tabIndex = 0;
      ['mouseenter', 'focus', 'click'].forEach(e => el.addEventListener(e, () => hot = key));
      ['mouseleave', 'blur'].forEach(e => el.addEventListener(e, () => hot = null));
    });

    function render(now) {
      frame = requestAnimationFrame(render);
      const dt = Math.min((now - last) / 1000 || 0.016, 0.05); last = now; time += dt; mix = Math.min(1, mix + dt * 0.5);
      const k = shape === 'flow' ? Math.min(1, 0.06 + mix ** 3) : 0.07, turn = Math.sin(time * 0.3) * 0.35;
      for (let i = 0; i < N; i++) {
        const c = shapes[shape](seed[i], i, time, tmp);
        if (shape !== 'flow') tmp.applyAxisAngle(camera.up, turn + mx * 0.2).add(C);
        const a = i * 3;
        pos[a] += (tmp.x - pos[a]) * k; pos[a + 1] += (tmp.y - pos[a + 1]) * k; pos[a + 2] += (tmp.z - pos[a + 2]) * k;
        col[a] += (c.r - col[a]) * 0.08; col[a + 1] += (c.g - col[a + 1]) * 0.08; col[a + 2] += (c.b - col[a + 2]) * 0.08;
      }
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
      for (const [name, n] of Object.entries(nodes)) {
        const on = hot === name, s = n.group.scale.x + ((on ? 2 : 1) - n.group.scale.x) * 0.1;
        n.group.scale.setScalar(s); n.mesh.rotation.y += dt * (on ? 2 : 0.4);
        n.mesh.material.opacity = on ? 1 : hot ? 0.2 : 0.7; n.dots.material.opacity = on ? 1 : hot ? 0.1 : 0.4; n.label.material.opacity = on ? 1 : hot ? 0.25 : 0.75;
      }
      camera.position.set(cam.x + mx * 1.5, cam.y - my, cam.z); camera.lookAt(cam.tx, cam.ty, cam.tz);
      fx.frame(dt, time);
      // Frame-rate guard: lower the load on slow GPUs
      slow += dt; if (++count === 120) { if (slow / count > 0.026) { renderer.setPixelRatio(1); geo.setDrawRange(0, N / 2); fx.lite(); } slow = count = 0; }
    }

    function setMode(low) {
      body.classList.toggle('low', low); btn.textContent = low ? '3D mode' : '2D mode'; btn.setAttribute('aria-pressed', low);
      cancelAnimationFrame(frame); if (!low) { last = performance.now(); frame = requestAnimationFrame(render); }
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    }
    function resize() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); fx.resize(); }
    let saved, wait, width = innerWidth; try { saved = localStorage.getItem('view-mode'); } catch (e) {}
    btn.addEventListener('click', () => { const low = !body.classList.contains('low'); setMode(low); try { localStorage.setItem('view-mode', low ? '2d' : '3d'); } catch (e) {} });
    addEventListener('mousemove', e => { mx = (e.clientX / innerWidth - 0.5) * 2; my = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
    addEventListener('resize', () => { resize(); clearTimeout(wait); wait = setTimeout(() => { if (innerWidth !== width) { width = innerWidth; choreograph(); } }, 200); });
    resize(); choreograph();
    setMode(saved ? saved === '2d' : matchMedia('(prefers-reduced-motion: reduce)').matches);
  })();
  