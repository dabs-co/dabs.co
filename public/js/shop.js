// ============================================================
// DABS CO. — commission package catalog (e-commerce style browsing)
// Fetches active packages from the content API and renders them
// as cards. Picking one scrolls to the intake form, pre-selects
// the matching craft, and fills a hidden "package" field so it's
// included in the submission and the review step.
// ============================================================

(function () {
  const grid = document.getElementById('package-catalog');
  if (!grid) return;

  const CRAFT_LABELS = {
    needlepoint: 'Needlepoint',
    tokens: 'Crochet Tokens',
    portraiture: 'Portraiture',
  };

  function renderCard(p) {
    return `
      <article class="product-card">
        <span class="tag">${CRAFT_LABELS[p.craft] || p.craft}</span>
        <h3>${p.name}</h3>
        <p>${p.summary || ''}</p>
        <div class="product-meta">
          <span class="price">From ${p.currency || 'PHP'} ${Number(p.priceFrom || 0).toLocaleString()}</span>
          <span class="turnaround">${p.turnaround || ''}</span>
        </div>
        <button type="button" class="btn btn-outline btn-block" data-select-package="${encodeURIComponent(p.name)}" data-craft="${p.craft}">
          Request This Package
        </button>
      </article>
    `;
  }

  function wireButtons() {
    grid.querySelectorAll('[data-select-package]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectPackage(decodeURIComponent(btn.dataset.selectPackage), btn.dataset.craft);
      });
    });
  }

  function selectPackage(name, craft) {
    const craftInput = document.querySelector(`input[name="craft"][value="${craft}"]`);
    if (craftInput) {
      craftInput.checked = true;
      craftInput.dispatchEvent(new Event('change'));
    }
    const pkgField = document.getElementById('selected-package');
    if (pkgField) pkgField.value = name;

    const banner = document.getElementById('package-banner');
    const bannerName = document.getElementById('package-banner-name');
    if (banner && bannerName) {
      bannerName.textContent = name;
      banner.hidden = false;
    }

    const form = document.getElementById('commission-form');
    if (form) window.scrollTo({ top: form.offsetTop - 110, behavior: 'smooth' });
  }

  document.getElementById('package-banner-clear')?.addEventListener('click', () => {
    const pkgField = document.getElementById('selected-package');
    if (pkgField) pkgField.value = '';
    const banner = document.getElementById('package-banner');
    if (banner) banner.hidden = true;
  });

  fetch('/api/content/products')
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error('bad response'))))
    .then((products) => {
      if (!Array.isArray(products) || !products.length) {
        grid.innerHTML = '<p style="color:var(--ink-soft);">No packages listed yet — use the form below for a custom request.</p>';
        return;
      }
      grid.innerHTML = products.map(renderCard).join('');
      wireButtons();

      // Honor a ?package= deep link (e.g. shared from the admin dashboard) once loaded.
      const params = new URLSearchParams(location.search);
      const pkgParam = params.get('package');
      if (pkgParam) {
        const match = products.find((p) => p.name === decodeURIComponent(pkgParam));
        if (match) selectPackage(match.name, match.craft);
      }
    })
    .catch(() => {
      grid.innerHTML = '<p style="color:var(--ink-soft);">Packages are temporarily unavailable — use the form below for a custom request.</p>';
    });
})();
