// Solid 3D stage objects, hover/click picking and bloom
window.buildObjects = function (THREE, scene, camera, renderer) {
  const CYAN = 0x00f0ff, EM = 0x10b981, small = innerWidth < 1024;
  scene.background = new THREE.Color(0x05070d);
  const holo = color => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(color) }, t: { value: 0 }, h: { value: 0 } },
    vertexShader: 'varying vec3 n,v,w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: 'uniform vec3 c;uniform float t,h;varying vec3 n,v,w;void main(){float f=pow(1.-abs(dot(normalize(n),v)),2.);float s=.5+.5*sin(w.y*8.-t*4.);gl_FragColor=vec4(c*(.4+f+h*.5),f*.7+s*.08+h*.15+.04);}' });
  function part(group, geo, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.userData.home = m.position.clone();
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: mat.uniforms.c.value, transparent: true, opacity: 0.45 })));
    group.add(m); return m;
  }
  const items = [
    ['Raw data', 'CSV files and transaction logs', '#about', [-24, 9, -2], CYAN, (g, m) => { const geo = new THREE.BoxGeometry(0.65, 0.65, 0.65); for (let i = 0; i < 27; i++) part(g, geo, m, (i % 3 - 1) * 1.3, (Math.floor(i / 3) % 3 - 1) * 1.3, (Math.floor(i / 9) - 1) * 1.3); }],
    ['SQL + features', 'MySQL queries and feature engineering', '#skills', [-8, 12, -6], EM, (g, m) => { const geo = new THREE.CylinderGeometry(2.4, 2.4, 1.1, 40); [-1.5, 0, 1.5].forEach(y => part(g, geo, m, 0, y)); }],
    ['Models', 'XGBoost and Scikit-Learn pipelines', '#projects', [8, 8, -2], CYAN, (g, m) => { part(g, new THREE.TorusKnotGeometry(2.1, 0.55, 140, 20), m); part(g, new THREE.IcosahedronGeometry(0.9, 0), m); }],
    ['Deployment', 'FastAPI services in Docker containers', '#projects', [24, 11, -8], EM, (g, m) => { const geo = new THREE.BoxGeometry(1.7, 1.2, 1.2); for (let i = 0; i < 6; i++) part(g, geo, m, (i % 3 - 1) * 1.9, Math.floor(i / 3) * 1.4 - 0.7); }]
  ].map(([name, text, link, p, color, make]) => {
    const g = new THREE.Group(), mat = holo(color); g.position.set(...p); make(g, mat);
    const rings = [4, 4.7].map(r => { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 8, 100), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4 })); g.add(t); return t; });
    const hit = new THREE.Mesh(new THREE.SphereGeometry(4, 8, 8), new THREE.MeshBasicMaterial({ visible: false })); g.add(hit);
    scene.add(g); return { name, text, link, g, mat, rings, hit, y: p[1], h: 0 };
  });
  // Starfield and perspective floor
  const stars = new Float32Array((small ? 1200 : 3500) * 3).map(() => (Math.random() - 0.5) * 220);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(stars, 3));
  const sky = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0x8fdfff, size: 0.22, transparent: true, opacity: 0.55 })); scene.add(sky);
  const floor = new THREE.GridHelper(240, 80, CYAN, 0x0c3b46); floor.position.y = -36; floor.material.transparent = true; floor.material.opacity = 0.3; scene.add(floor);
  const wave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 8, 90), new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0 })); scene.add(wave);

  let composer, bloom = !small && !!THREE.UnrealBloomPass;
  if (bloom) { composer = new THREE.EffectComposer(renderer); composer.addPass(new THREE.RenderPass(scene, camera)); composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.85, 0.5, 0.2)); }

  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(9, 9), tip = document.getElementById('tip');
  let over = null, blocked = false;
  const ui = 'a,button,header,p,h1,h2,h3,.glass-3d,#video-modal,#pdf-modal';
  addEventListener('pointermove', e => { mouse.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); blocked = !!e.target.closest(ui); tip.style.translate = `${Math.min(e.clientX + 18, innerWidth - 250)}px ${e.clientY + 18}px`; });
  addEventListener('click', e => { if (!over || e.target.closest(ui) || document.body.classList.contains('low')) return; wave.position.copy(over.g.position); wave.scale.setScalar(1); wave.material.opacity = 1; document.querySelector(over.link).scrollIntoView({ behavior: 'smooth' }); });

  return {
    frame(dt, t) {
      ray.setFromCamera(mouse, camera);
      const found = blocked ? null : ray.intersectObjects(items.map(i => i.hit))[0];
      over = found ? items.find(i => i.hit === found.object) : null;
      tip.classList.toggle('on', !!over); document.body.classList.toggle('pick', !!over);
      if (over) tip.innerHTML = `<b>${over.name}</b>${over.text}<small>Click to explore</small>`;
      items.forEach((it, i) => {
        it.h += ((over === it ? 1 : 0) - it.h) * 0.08;
        it.mat.uniforms.t.value = t; it.mat.uniforms.h.value = it.h;
        it.g.position.y = it.y + Math.sin(t + i * 1.7) * 0.6; it.g.scale.setScalar(1 + it.h * 0.25);
        it.g.children.forEach(c => { if (c.userData.home) { c.position.copy(c.userData.home).multiplyScalar(1 + it.h * 0.45); c.rotation.y += dt * (0.25 + it.h * 1.5); } });
        it.rings.forEach((r, k) => { r.rotation.x += dt * (0.3 + k * 0.2 + it.h); r.rotation.y += dt * (k ? -0.4 : 0.25); });
      });
      sky.rotation.y = t * 0.008; floor.position.z = (t * 2) % 3;
      if (wave.material.opacity > 0.01) { wave.scale.multiplyScalar(1.06); wave.material.opacity *= 0.94; wave.quaternion.copy(camera.quaternion); }
      bloom ? composer.render() : renderer.render(scene, camera);
    },
    resize() { if (composer) composer.setSize(innerWidth, innerHeight); },
    lite() { bloom = false; }
  };
};
