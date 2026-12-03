// Visionneuse d'images et lecteurs YouTube chargés au clic
{
  const dlg = document.createElement('dialog');
  dlg.className = 'lb';
  dlg.innerHTML = '<img alt=""><p></p>';
  document.body.appendChild(dlg);
  const big = dlg.querySelector('img'), cap = dlg.querySelector('p');
  document.addEventListener('click', e => {
    const img = e.target.closest('figure img'); if (img && img.closest('a')) return;
    if (img) {
      big.src = img.dataset.full || img.src;
      big.alt = img.alt;
      cap.textContent = img.closest('figure').querySelector('figcaption')?.textContent || '';
      dlg.showModal();
      return;
    }
    if (e.target.closest('dialog.lb')) { dlg.close(); return; }
    const b = e.target.closest('button.yt');
    if (b) {
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(b.dataset.id) + '?autoplay=1' + (b.dataset.t ? '&start=' + parseInt(b.dataset.t, 10) : '');
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.title = b.getAttribute('aria-label') || 'Vidéo';
      b.replaceWith(f);
    }
  });
  // vignettes YouTube générées à partir de data-id
  document.querySelectorAll('button.yt').forEach(b => {
    const i = document.createElement('img');
    i.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(b.dataset.id) + '/hqdefault.jpg';
    i.alt = ''; i.loading = 'lazy';
    b.prepend(i);
  });
}

// Maquettes 3D : chargement au clic, une seule à la fois (évite la perte du contexte WebGL sur mobile)
document.querySelectorAll('.lazy3d').forEach(box => { box.dataset.btn = box.innerHTML; });
document.addEventListener('click', e => {
  const btn = e.target.closest('.lazy3d .load3d'); if (!btn) return;
  const box = btn.closest('.lazy3d');
  document.querySelectorAll('.lazy3d.on').forEach(o => { o.classList.remove('on'); o.innerHTML = o.dataset.btn; });
  const f = document.createElement('iframe');
  f.src = box.dataset.src; f.title = box.dataset.title;
  box.innerHTML = ''; box.appendChild(f); box.classList.add('on');
});

// Diaporama : chaque groupe de photos d'une page de tuto devient une fenêtre qui défile
if (!document.body.classList.contains('no-slider')) document.querySelectorAll('main .figs').forEach(g => {
  const figs = [...g.querySelectorAll(':scope > figure')]; if (figs.length < 2) return;
  const s = document.createElement('div'); s.className = 'slider';
  const t = document.createElement('div'); t.className = 'track'; t.tabIndex = 0; t.setAttribute('aria-label', 'Diaporama, ' + figs.length + ' images');
  figs.forEach(f => t.appendChild(f));
  const prev = Object.assign(document.createElement('button'), {className: 'nav prev', type: 'button', innerHTML: '‹', ariaLabel: 'Image précédente'});
  const next = Object.assign(document.createElement('button'), {className: 'nav next', type: 'button', innerHTML: '›', ariaLabel: 'Image suivante'});
  const count = document.createElement('div'); count.className = 'count';
  const dots = document.createElement('div'); dots.className = 'dots';
  figs.forEach((f, i) => { const d = document.createElement('button'); d.type = 'button'; d.ariaLabel = 'Image ' + (i + 1); d.onclick = () => go(i); dots.appendChild(d); });
  s.append(t, prev, next, count, dots); g.replaceWith(s);
  let cur = 0;
  const go = i => { cur = (i + figs.length) % figs.length; t.scrollTo({left: cur * t.clientWidth}); };
  const upd = () => { cur = Math.round(t.scrollLeft / Math.max(1, t.clientWidth)); count.textContent = (cur + 1) + ' / ' + figs.length; [...dots.children].forEach((d, i) => d.classList.toggle('on', i === cur)); };
  prev.onclick = () => go(cur - 1); next.onclick = () => go(cur + 1);
  t.addEventListener('scroll', () => requestAnimationFrame(upd)); t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); });
  upd();
  // défilement automatique toutes les 4 s, en pause au survol, au toucher ou après une action manuelle
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false, hold = 0;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, {threshold: .5}).observe(s);
  const pause = ms => { hold = Date.now() + ms; };
  [prev, next, ...dots.children].forEach(b => b.addEventListener('click', () => pause(12000)));
  s.addEventListener('pointerenter', () => pause(1e9)); s.addEventListener('pointerleave', () => pause(1500));
  t.addEventListener('touchstart', () => pause(12000), {passive: true});
  if (!RM) setInterval(() => { if (visible && Date.now() > hold && !document.querySelector('dialog.lb[open]')) go(cur + 1); }, 4000);
});
