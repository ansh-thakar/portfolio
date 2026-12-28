// Layered 3D portrait and recruiter quick menu
(function () {
  const low = () => document.body.classList.contains('low');
  const card = document.querySelector('#hero .tilt-card'), img = card.querySelector('img');
  const layer = new Image(); layer.alt = ''; layer.className = 'portrait-person';
  layer.onload = () => { img.src = 'portrait-bg.jpg'; img.after(layer); img.parentElement.classList.add('layered'); };
  layer.src = 'portrait-person.png';
  const move = (x, y) => { img.style.translate = `${-x}px ${-y}px`; layer.style.translate = `${x}px ${y}px`; };
  card.addEventListener('pointermove', e => { if (low()) return; const r = card.getBoundingClientRect(); move((e.clientX - r.left - r.width / 2) / 24, (e.clientY - r.top - r.height / 2) / 40); });
  card.addEventListener('pointerleave', () => move(0, 0));

  const open = document.createElement('button'), box = document.createElement('dialog');
  open.id = 'quick-open'; open.textContent = 'Quick menu (Ctrl K)';
  box.id = 'quick'; box.innerHTML = '<input type="search" placeholder="Search projects, resume, contact" aria-label="Search the portfolio"><ul></ul>';
  document.body.append(open, box);
  const input = box.querySelector('input'), list = box.querySelector('ul'), seen = new Set(), items = [];
  document.querySelectorAll('header nav a, #projects article a, #contact a, header a[href$=".docx"]').forEach(a => {
    const project = a.closest('article')?.querySelector('h3').textContent.trim();
    const text = (project ? project + ': ' : '') + (a.textContent.trim() || 'GitHub');
    if (seen.has(text)) return; seen.add(text); items.push({ text, a });
  });
  const draw = () => { list.replaceChildren(...items.filter(i => i.text.toLowerCase().includes(input.value.toLowerCase())).map(i => {
    const li = document.createElement('li'), b = document.createElement('button'); b.textContent = i.text; b.onclick = () => { box.close(); i.a.click(); }; li.append(b); return li; })); };
  const show = () => { if (box.open) return box.close(); input.value = ''; draw(); box.showModal(); };
  open.onclick = show; input.oninput = draw;
  input.onkeydown = e => { if (e.key === 'Enter') list.querySelector('button')?.click(); };
  box.onclick = e => { if (e.target === box) box.close(); };
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); show(); } });
})();
