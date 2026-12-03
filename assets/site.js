// Visionneuse d'images et lecteurs YouTube chargés au clic
{
  const dlg = document.createElement('dialog');
  dlg.className = 'lb';
  dlg.innerHTML = '<img alt=""><p></p>';
  document.body.appendChild(dlg);
  const big = dlg.querySelector('img'), cap = dlg.querySelector('p');
  document.addEventListener('click', e => {
    const img = e.target.closest('figure img');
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
