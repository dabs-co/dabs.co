(function () {
  const state = {
    commissions: [],
    messages: [],
    products: [],
    gallery: [],
    services: [],
  };

  const STATUS_LABELS = {
    new: 'New',
    quoted: 'Quoted',
    'in progress': 'In Progress',
    completed: 'Completed',
    declined: 'Declined',
  };
  const STATUS_TAG_CLASS = {
    new: 'tag-new',
    quoted: 'tag-quoted',
    'in progress': 'tag-progress',
    completed: 'tag-completed',
    declined: 'tag-declined',
  };

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function toast(msg, isError) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.style.background = isError ? 'var(--bad)' : 'var(--pine-deep)';
    el.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  async function api(path, opts) {
    const res = await fetch(path, {
      headers: { 'Content-Type': 'application/json' },
      ...opts,
    });
    if (res.status === 401) {
      window.location.href = 'login.html';
      throw new Error('Session expired.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Request failed.');
    return data;
  }

  // ---------------- tabs ----------------
  function initTabs() {
    const buttons = document.querySelectorAll('.sidebar nav button[data-tab]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.add('hidden'));
        document.getElementById(`tab-${btn.dataset.tab}`).classList.remove('hidden');
      });
    });
  }

  // ---------------- overview ----------------
  function renderOverview() {
    document.getElementById('stat-total-commissions').textContent = state.commissions.length;
    document.getElementById('stat-new-commissions').textContent =
      state.commissions.filter((c) => c.status === 'new').length;
    document.getElementById('stat-messages').textContent = state.messages.length;
    document.getElementById('stat-products').textContent =
      state.products.filter((p) => p.active !== false).length;
    document.getElementById('count-commissions').textContent = state.commissions.length;
    document.getElementById('count-messages').textContent = state.messages.length;
  }

  // ---------------- commissions ----------------
  function renderCommissions() {
    const tbody = document.getElementById('commissions-tbody');
    if (!state.commissions.length) {
      tbody.innerHTML = '<tr class="empty-row"><td colspan="6">No commission requests yet.</td></tr>';
      return;
    }
    tbody.innerHTML = state.commissions.map((c) => `
      <tr>
        <td><strong>${esc(c.reference)}</strong></td>
        <td>${esc(c.name)}<br><span style="color:var(--ink-soft);font-size:12px;">${esc(c.email)}</span></td>
        <td>${esc(c.craft)}</td>
        <td>${new Date(c.receivedAt).toLocaleDateString()}</td>
        <td>
          <select class="status-select" data-ref="${esc(c.reference)}">
            ${Object.keys(STATUS_LABELS).map((s) => `<option value="${s}" ${s === c.status ? 'selected' : ''}>${STATUS_LABELS[s]}</option>`).join('')}
          </select>
        </td>
        <td class="row-actions">
          <button class="btn btn-outline btn-sm" data-view-commission="${esc(c.reference)}">View</button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('select.status-select').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await api(`/api/commissions/${encodeURIComponent(sel.dataset.ref)}`, {
            method: 'PATCH',
            body: JSON.stringify({ status: sel.value }),
          });
          const c = state.commissions.find((x) => x.reference === sel.dataset.ref);
          if (c) c.status = sel.value;
          renderOverview();
          toast('Status updated.');
        } catch (err) {
          toast(err.message, true);
        }
      });
    });

    tbody.querySelectorAll('[data-view-commission]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = state.commissions.find((x) => x.reference === btn.dataset.viewCommission);
        if (!c) return;
        const details = Object.entries(c)
          .filter(([k]) => !['reference', 'status', 'receivedAt'].includes(k))
          .map(([k, v]) => `<div class="spec-row" style="display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px solid var(--line);font-size:13.5px;"><span style="color:var(--ink-soft);text-transform:capitalize;">${esc(k)}</span><span style="text-align:right;max-width:60%;">${esc(v)}</span></div>`)
          .join('');
        openModal(`Commission ${c.reference}`, `<div>${details}</div>`, null);
        document.getElementById('modal-save').classList.add('hidden');
      });
    });
  }

  // ---------------- messages ----------------
  function renderMessages() {
    const tbody = document.getElementById('messages-tbody');
    if (!state.messages.length) {
      tbody.innerHTML = '<tr class="empty-row"><td colspan="5">No messages yet.</td></tr>';
      return;
    }
    tbody.innerHTML = state.messages.map((m) => `
      <tr>
        <td>${esc(m.name)}<br><span style="color:var(--ink-soft);font-size:12px;">${esc(m.email)}</span></td>
        <td>${esc(m.subject || '—')}</td>
        <td style="max-width:280px;">${esc(m.message).slice(0, 140)}${m.message && m.message.length > 140 ? '…' : ''}</td>
        <td>${new Date(m.receivedAt).toLocaleDateString()}</td>
        <td class="row-actions"><button class="btn btn-danger btn-sm" data-del-message="${m.id}">Delete</button></td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-del-message]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this message?')) return;
        try {
          await api(`/api/messages/${btn.dataset.delMessage}`, { method: 'DELETE' });
          state.messages = state.messages.filter((m) => String(m.id) !== btn.dataset.delMessage);
          renderMessages();
          renderOverview();
          toast('Message deleted.');
        } catch (err) {
          toast(err.message, true);
        }
      });
    });
  }

  // ---------------- generic modal ----------------
  let currentSave = null;
  function openModal(title, bodyHtml, onSave) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    document.getElementById('modal-save').classList.remove('hidden');
    document.getElementById('modal-overlay').classList.remove('hidden');
    currentSave = onSave;
  }
  function closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
    currentSave = null;
  }

  function fieldRow(label, inputHtml, full) {
    return `<div class="field ${full ? 'full' : ''}"><label>${esc(label)}</label>${inputHtml}</div>`;
  }

  // ---------------- products (commission packages) ----------------
  function renderProducts() {
    const grid = document.getElementById('products-grid');
    if (!state.products.length) {
      grid.innerHTML = '<p style="color:var(--ink-soft);">No packages yet — add one.</p>';
      return;
    }
    grid.innerHTML = state.products.map((p) => `
      <div class="content-card">
        <h4>${esc(p.name)}</h4>
        <div class="meta-line">${esc(p.craft)} · from ${esc(p.currency || 'PHP')} ${esc(p.priceFrom)} · ${esc(p.turnaround || '—')}</div>
        <p style="font-size:13px;color:var(--ink-soft);">${esc(p.summary)}</p>
        ${p.active === false ? '<div class="badge-off">HIDDEN FROM SITE</div>' : ''}
        <div class="card-actions">
          <button class="btn btn-outline btn-sm" data-edit-product="${p.id}">Edit</button>
          <button class="btn btn-danger btn-sm" data-del-product="${p.id}">Delete</button>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('[data-edit-product]').forEach((btn) => {
      btn.addEventListener('click', () => openProductModal(state.products.find((p) => p.id === btn.dataset.editProduct)));
    });
    grid.querySelectorAll('[data-del-product]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this package?')) return;
        try {
          await api(`/api/content/products/${btn.dataset.delProduct}`, { method: 'DELETE' });
          state.products = state.products.filter((p) => p.id !== btn.dataset.delProduct);
          renderProducts();
          renderOverview();
          toast('Package deleted.');
        } catch (err) {
          toast(err.message, true);
        }
      });
    });
  }

  function openProductModal(existing) {
    const p = existing || { craft: 'needlepoint', name: '', summary: '', priceFrom: '', currency: 'PHP', turnaround: '', active: true };
    const body = `
      <div class="form-grid">
        ${fieldRow('Name', `<input id="f-name" value="${esc(p.name)}" />`)}
        ${fieldRow('Craft', `
          <select id="f-craft">
            <option value="needlepoint" ${p.craft === 'needlepoint' ? 'selected' : ''}>Needlepoint</option>
            <option value="tokens" ${p.craft === 'tokens' ? 'selected' : ''}>Crochet Tokens</option>
            <option value="portraiture" ${p.craft === 'portraiture' ? 'selected' : ''}>Portraiture</option>
          </select>`)}
        ${fieldRow('Starting Price', `<input id="f-price" type="number" min="0" value="${esc(p.priceFrom)}" />`)}
        ${fieldRow('Currency', `<input id="f-currency" value="${esc(p.currency || 'PHP')}" />`)}
        ${fieldRow('Turnaround', `<input id="f-turnaround" value="${esc(p.turnaround)}" />`)}
        ${fieldRow('Visible on site', `<select id="f-active"><option value="true" ${p.active !== false ? 'selected' : ''}>Yes</option><option value="false" ${p.active === false ? 'selected' : ''}>No</option></select>`)}
        ${fieldRow('Summary', `<textarea id="f-summary" rows="3">${esc(p.summary)}</textarea>`, true)}
      </div>
    `;
    openModal(existing ? 'Edit Package' : 'Add Package', body, async () => {
      const payload = {
        name: document.getElementById('f-name').value.trim(),
        craft: document.getElementById('f-craft').value,
        priceFrom: Number(document.getElementById('f-price').value) || 0,
        currency: document.getElementById('f-currency').value.trim() || 'PHP',
        turnaround: document.getElementById('f-turnaround').value.trim(),
        active: document.getElementById('f-active').value === 'true',
        summary: document.getElementById('f-summary').value.trim(),
      };
      if (!payload.name) { toast('Name is required.', true); return false; }
      try {
        if (existing) {
          const updated = await api(`/api/content/products/${existing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
          Object.assign(existing, updated);
        } else {
          const created = await api('/api/content/products', { method: 'POST', body: JSON.stringify(payload) });
          state.products.push(created);
        }
        renderProducts();
        renderOverview();
        toast('Package saved.');
        return true;
      } catch (err) {
        toast(err.message, true);
        return false;
      }
    });
  }

  // ---------------- gallery ----------------
  function renderGallery() {
    const grid = document.getElementById('gallery-grid');
    if (!state.gallery.length) {
      grid.innerHTML = '<p style="color:var(--ink-soft);">No gallery items yet — add one.</p>';
      return;
    }
    grid.innerHTML = state.gallery.map((g) => `
      <div class="content-card">
        <h4>${esc(g.title)}</h4>
        <div class="meta-line">${esc(g.label || g.category)}</div>
        <p style="font-size:13px;color:var(--ink-soft);">${esc(g.blurb)}</p>
        <div class="card-actions">
          <button class="btn btn-outline btn-sm" data-edit-gallery="${g.id}">Edit</button>
          <button class="btn btn-danger btn-sm" data-del-gallery="${g.id}">Delete</button>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('[data-edit-gallery]').forEach((btn) => {
      btn.addEventListener('click', () => openGalleryModal(state.gallery.find((g) => g.id === btn.dataset.editGallery)));
    });
    grid.querySelectorAll('[data-del-gallery]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this gallery item?')) return;
        try {
          await api(`/api/content/gallery/${btn.dataset.delGallery}`, { method: 'DELETE' });
          state.gallery = state.gallery.filter((g) => g.id !== btn.dataset.delGallery);
          renderGallery();
          toast('Gallery item deleted.');
        } catch (err) {
          toast(err.message, true);
        }
      });
    });
  }

  function openGalleryModal(existing) {
    const g = existing || { category: 'needlepoint', label: '', title: '', blurb: '', tone: 'pine', image: '' };
    const body = `
      <div class="form-grid">
        ${fieldRow('Title', `<input id="f-title" value="${esc(g.title)}" />`)}
        ${fieldRow('Category', `
          <select id="f-category">
            <option value="needlepoint" ${g.category === 'needlepoint' ? 'selected' : ''}>Needlepoint</option>
            <option value="tokens" ${g.category === 'tokens' ? 'selected' : ''}>Crochet Tokens</option>
            <option value="portraiture" ${g.category === 'portraiture' ? 'selected' : ''}>Portraiture</option>
          </select>`)}
        ${fieldRow('Label (shown on card)', `<input id="f-label" value="${esc(g.label)}" />`)}
        ${fieldRow('Image URL (optional)', `<input id="f-image" value="${esc(g.image)}" placeholder="Leave blank to use the placeholder motif" />`)}
        ${fieldRow('Blurb', `<textarea id="f-blurb" rows="3">${esc(g.blurb)}</textarea>`, true)}
      </div>
    `;
    openModal(existing ? 'Edit Gallery Item' : 'Add Gallery Item', body, async () => {
      const payload = {
        title: document.getElementById('f-title').value.trim(),
        category: document.getElementById('f-category').value,
        label: document.getElementById('f-label').value.trim(),
        image: document.getElementById('f-image').value.trim(),
        blurb: document.getElementById('f-blurb').value.trim(),
      };
      if (!payload.title) { toast('Title is required.', true); return false; }
      try {
        if (existing) {
          const updated = await api(`/api/content/gallery/${existing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
          Object.assign(existing, updated);
        } else {
          const created = await api('/api/content/gallery', { method: 'POST', body: JSON.stringify(payload) });
          state.gallery.push(created);
        }
        renderGallery();
        toast('Gallery item saved.');
        return true;
      } catch (err) {
        toast(err.message, true);
        return false;
      }
    });
  }

  // ---------------- services copy ----------------
  function renderServices() {
    const grid = document.getElementById('services-grid');
    if (!state.services.length) {
      grid.innerHTML = '<p style="color:var(--ink-soft);">No services entries yet.</p>';
      return;
    }
    grid.innerHTML = state.services.map((s) => `
      <div class="content-card">
        <h4>${esc(s.title)}</h4>
        <div class="meta-line">${esc(s.craft)} · ${esc(s.turnaround || '—')}</div>
        <p style="font-size:13px;color:var(--ink-soft);">${esc(s.description).slice(0, 140)}…</p>
        <div class="card-actions">
          <button class="btn btn-outline btn-sm" data-edit-service="${s.id}">Edit</button>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('[data-edit-service]').forEach((btn) => {
      btn.addEventListener('click', () => openServiceModal(state.services.find((s) => s.id === btn.dataset.editService)));
    });
  }

  function openServiceModal(existing) {
    const s = existing;
    const body = `
      <div class="form-grid">
        ${fieldRow('Title', `<input id="f-title" value="${esc(s.title)}" />`)}
        ${fieldRow('Turnaround', `<input id="f-turnaround" value="${esc(s.turnaround)}" />`)}
        ${fieldRow('Highlights (comma-separated)', `<input id="f-highlights" value="${esc((s.highlights || []).join(', '))}" />`, true)}
        ${fieldRow('Description', `<textarea id="f-description" rows="6">${esc(s.description)}</textarea>`, true)}
      </div>
    `;
    openModal(`Edit ${s.title}`, body, async () => {
      const payload = {
        title: document.getElementById('f-title').value.trim(),
        turnaround: document.getElementById('f-turnaround').value.trim(),
        highlights: document.getElementById('f-highlights').value.split(',').map((h) => h.trim()).filter(Boolean),
        description: document.getElementById('f-description').value.trim(),
      };
      try {
        const updated = await api(`/api/content/services/${s.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        Object.assign(s, updated);
        renderServices();
        toast('Service copy saved.');
        return true;
      } catch (err) {
        toast(err.message, true);
        return false;
      }
    });
  }

  // ---------------- load & init ----------------
  async function loadAll() {
    try {
      const [commissions, messages, products, gallery, services] = await Promise.all([
        api('/api/commissions'),
        api('/api/messages'),
        api('/api/content/products?all=true'),
        api('/api/content/gallery'),
        api('/api/content/services'),
      ]);
      state.commissions = commissions;
      state.messages = messages;
      state.products = products;
      state.gallery = gallery;
      state.services = services;

      renderOverview();
      renderCommissions();
      renderMessages();
      renderProducts();
      renderGallery();
      renderServices();

      document.getElementById('storage-status').textContent =
        'Connected. New submissions and edits will appear here in real time.';
    } catch (err) {
      document.getElementById('storage-status').textContent = `Could not load data: ${err.message}`;
      toast(err.message, true);
    }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const authed = await DabsAuth.guard();
    if (!authed) return;

    initTabs();
    loadAll();

    document.getElementById('logout-btn').addEventListener('click', () => DabsAuth.logout());
    document.getElementById('add-product-btn').addEventListener('click', () => openProductModal(null));
    document.getElementById('add-gallery-btn').addEventListener('click', () => openGalleryModal(null));
    document.getElementById('modal-cancel').addEventListener('click', closeModal);
    document.getElementById('modal-save').addEventListener('click', async () => {
      if (!currentSave) { closeModal(); return; }
      const ok = await currentSave();
      if (ok !== false) closeModal();
    });
    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'modal-overlay') closeModal();
    });
  });
})();
