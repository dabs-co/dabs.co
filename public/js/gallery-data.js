// ============================================================
// DABS CO. — shared gallery dataset
// Tries the live content API first (so items added/edited/removed
// in the admin dashboard show up here); falls back to this bundled
// sample set if the API is unreachable (e.g. static preview, KV
// not yet connected).
// NOTE: thumbnails are generated placeholder motifs (SVG) unless
// an item has an `image` URL set from the admin dashboard.
// ============================================================

window.DABS_GALLERY = [
  {
    id: 'np-01',
    category: 'needlepoint',
    label: 'Needlepoint',
    title: 'Alpine Pine Study, 18ct',
    blurb: 'Commissioned pattern for a needlepoint studio in Vermont, USA.',
    specs: { Canvas: 'Zweigart Mono Deluxe, 18ct', Size: '10" × 12"', Client: 'Overseas studio (bulk run)', Turnaround: '5 weeks' },
    tone: 'pine',
  },
  {
    id: 'ct-01',
    category: 'tokens',
    label: 'Crochet Token',
    title: 'Sampaguita Favor Set',
    blurb: 'Crocheted sampaguita bloom tokens for a Baguio wedding giveaway.',
    specs: { Occasion: 'Wedding', Quantity: '150 pieces', Material: 'Cotton crochet thread', Turnaround: '3 weeks' },
    tone: 'gold',
  },
  {
    id: 'pt-01',
    category: 'portraiture',
    label: 'Portraiture',
    title: 'Charcoal Family Study',
    blurb: 'Three-subject charcoal portrait commissioned for a debut gift.',
    specs: { Medium: 'Charcoal on archival paper', Size: '16" × 20"', Occasion: 'Debut gift', Turnaround: '2 weeks' },
    tone: 'ink',
  },
  {
    id: 'np-02',
    category: 'needlepoint',
    label: 'Needlepoint',
    title: 'Cordillera Terraces, 13ct',
    blurb: 'Bulk-produced canvas run for a UK needlepoint kit company.',
    specs: { Canvas: 'Zweigart Interlock, 13ct', Size: '14" × 14"', Client: 'Overseas studio (bulk run)', Turnaround: '6 weeks' },
    tone: 'rust',
  },
  {
    id: 'ct-02',
    category: 'tokens',
    label: 'Crochet Token',
    title: 'Mini Birthday Cake Charms',
    blurb: 'Whimsical crochet cake charms for a first-birthday celebration.',
    specs: { Occasion: 'Birthday (1st year)', Quantity: '80 pieces', Material: 'Acrylic yarn, keychain rings', Turnaround: '2 weeks' },
    tone: 'gold',
  },
  {
    id: 'pt-02',
    category: 'portraiture',
    label: 'Portraiture',
    title: 'Watercolor Bridal Portrait',
    blurb: 'Loose watercolor portrait gifted at a Baguio wedding reception.',
    specs: { Medium: 'Watercolor on cotton paper', Size: '11" × 14"', Occasion: 'Wedding gift', Turnaround: '10 days' },
    tone: 'pine',
  },
  {
    id: 'np-03',
    category: 'needlepoint',
    label: 'Needlepoint',
    title: 'Songbird Botanical, 14ct',
    blurb: 'Hand-painted stitch guide sample for a wholesale canvas order.',
    specs: { Canvas: 'Zweigart Mono, 14ct', Size: '8" × 10"', Client: 'Overseas studio (sample)', Turnaround: '3 weeks' },
    tone: 'rust',
  },
  {
    id: 'ct-03',
    category: 'tokens',
    label: 'Crochet Token',
    title: 'Debut Rose Bouquet Set',
    blurb: 'Miniature crochet rose bundles for an 18-roses debut tradition.',
    specs: { Occasion: 'Debut', Quantity: '18 pieces', Material: 'Cotton crochet thread', Turnaround: '2 weeks' },
    tone: 'gold',
  },
  {
    id: 'pt-03',
    category: 'portraiture',
    label: 'Portraiture',
    title: 'Acrylic Pet Portrait',
    blurb: 'Painted commission of a family dog, a popular local gift request.',
    specs: { Medium: 'Acrylic on canvas board', Size: '12" × 12"', Occasion: 'Personal gift', Turnaround: '2 weeks' },
    tone: 'ink',
  },
];

const DABS_TONE_COLORS = {
  pine: ['#1F3B2C', '#3C5B47'],
  rust: ['#A8442C', '#C77B5E'],
  gold: ['#B8863B', '#D9B979'],
  ink: ['#26221D', '#5B564C'],
};

function dabsThumbSVG(category, tone) {
  const [c1, c2] = DABS_TONE_COLORS[tone] || DABS_TONE_COLORS.pine;
  let inner = '';
  if (category === 'needlepoint') {
    inner = `
      <g stroke="${c2}" stroke-width="1" opacity="0.55">
        ${Array.from({ length: 7 }).map((_, i) => `<line x1="${20 + i * 25}" y1="10" x2="${20 + i * 25}" y2="190"/>`).join('')}
        ${Array.from({ length: 7 }).map((_, i) => `<line x1="10" y1="${20 + i * 25}" x2="190" y2="${20 + i * 25}"/>`).join('')}
      </g>
      <path d="M40 150 L80 70 L100 100 L130 40 L170 150 Z" fill="${c1}"/>
      <circle cx="132" cy="30" r="10" fill="${c2}"/>`;
  } else if (category === 'tokens') {
    inner = `
      <circle cx="70" cy="90" r="30" fill="none" stroke="${c1}" stroke-width="3"/>
      <circle cx="120" cy="110" r="22" fill="none" stroke="${c2}" stroke-width="3"/>
      <circle cx="140" cy="60" r="14" fill="${c1}" opacity="0.8"/>
      <path d="M70 60 Q90 40 110 60" stroke="${c2}" stroke-width="2.4" fill="none"/>
      <path d="M50 100 Q70 130 100 130" stroke="${c1}" stroke-width="2.4" fill="none"/>`;
  } else {
    inner = `
      <circle cx="100" cy="80" r="46" fill="none" stroke="${c1}" stroke-width="2.5"/>
      <path d="M60 150 Q100 110 140 150" fill="none" stroke="${c2}" stroke-width="2.5"/>
      <path d="M78 75 q8 -10 16 0 M106 75 q8 -10 16 0" stroke="${c1}" stroke-width="2.2" fill="none"/>
    `;
  }
  return `<svg viewBox="0 0 200 200" width="72%" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="6" width="188" height="188" fill="none" stroke="${c1}" stroke-width="1" opacity="0.25"/>
      ${inner}
    </svg>`;
}

window.DABS = window.DABS || {};
window.DABS.renderGalleryCard = function (item) {
  const thumbInner = item.image
    ? `<img src="${item.image}" alt="${item.title}" style="width:100%;height:100%;object-fit:cover;">`
    : dabsThumbSVG(item.category, item.tone);
  return `
    <article class="gallery-item reveal" data-category="${item.category}" data-id="${item.id}">
      <div class="thumb" style="background: linear-gradient(160deg, var(--canvas-2), var(--mist-2));">
        ${thumbInner}
      </div>
      <div class="meta">
        <span class="cat">${item.label}</span>
        <h3>${item.title}</h3>
        <p>${item.blurb}</p>
      </div>
    </article>`;
};

// ---------------- live content fetch ----------------
(function () {
  fetch('/api/content/gallery')
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error('bad response'))))
    .then((items) => {
      if (Array.isArray(items) && items.length) {
        window.DABS_GALLERY = items;
      }
    })
    .catch(() => {
      // Fall back silently to the bundled sample set above.
    })
    .finally(() => {
      document.dispatchEvent(new CustomEvent('dabs:gallery-ready'));
    });
})();
