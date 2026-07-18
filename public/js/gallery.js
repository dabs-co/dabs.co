// ============================================================
// DABS CO. — gallery filter + lightbox
// ============================================================

(function () {
  const grid = document.getElementById('full-gallery');
  if (!grid || !window.DABS_GALLERY) return;

  function paint(list) {
    grid.innerHTML = list.map(window.DABS.renderGalleryCard).join('');
    // re-run reveal animation for freshly injected cards
    grid.querySelectorAll('.reveal').forEach((el) => el.classList.add('in-view'));
    grid.querySelectorAll('.gallery-item').forEach((el) => {
      el.addEventListener('click', () => openLightbox(el.dataset.id));
    });
  }

  paint(window.DABS_GALLERY);

  document.addEventListener('dabs:gallery-ready', () => {
    const activeBtn = document.querySelector('.filter-btn.active');
    const f = activeBtn ? activeBtn.dataset.filter : 'all';
    const list = !f || f === 'all' ? window.DABS_GALLERY : window.DABS_GALLERY.filter((i) => i.category === f);
    paint(list);
  });

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      const list = f === 'all' ? window.DABS_GALLERY : window.DABS_GALLERY.filter((i) => i.category === f);
      paint(list);
    });
  });

  // Lightbox
  const lightbox = document.getElementById('lightbox');
  const closeBtn = document.getElementById('lightbox-close');

  function openLightbox(id) {
    const item = window.DABS_GALLERY.find((i) => i.id === id);
    if (!item) return;
    document.getElementById('lightbox-cat').textContent = item.label;
    document.getElementById('lightbox-title').textContent = item.title;
    document.getElementById('lightbox-blurb').textContent = item.blurb;
    const specsHTML = Object.entries(item.specs)
      .map(([k, v]) => `<div class="spec-row"><span>${k}</span><span>${v}</span></div>`)
      .join('');
    document.getElementById('lightbox-specs').innerHTML = specsHTML;

    // reuse the same SVG motif generator by re-rendering the card and lifting its thumb
    const tmp = document.createElement('div');
    tmp.innerHTML = window.DABS.renderGalleryCard(item);
    const thumbHTML = tmp.querySelector('.thumb').innerHTML;
    document.getElementById('lightbox-thumb').innerHTML = thumbHTML;

    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  closeBtn.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });
})();
