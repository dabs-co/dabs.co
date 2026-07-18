// ============================================================
// DABS CO. — studio admin dashboard
// ============================================================

(function () {
  const gate = document.getElementById('gate');
  const dashboard = document.getElementById('dashboard');
  const keyInput = document.getElementById('admin-key-input');
  const unlockBtn = document.getElementById('unlock-btn');
  const tbody = document.getElementById('commission-tbody');
  const emptyState = document.getElementById('empty-state');
  const refreshBtn = document.getElementById('refresh-btn');

  let adminKey = '';
  let allRows = [];

  function statusOptions(current) {
    const options = ['new', 'quoted', 'in progress', 'completed', 'declined'];
    return options
      .map((o) => `<option value="${o}" ${o === current ? 'selected' : ''}>${o}</option>`)
      .join('');
  }

  function paintRows(rows) {
    if (!rows.length) {
      tbody.innerHTML = '';
      emptyState.hidden = false;
      return;
    }
    emptyState.hidden = true;
    tbody.innerHTML = rows
      .map(
        (r) => `
      <tr>
        <td><strong>${r.reference}</strong></td>
        <td>${new Date(r.receivedAt).toLocaleDateString()}</td>
        <td>${r.clientType || '—'}</td>
        <td>${r.craft || '—'}</td>
        <td>${r.name || ''}<br><span style="color:var(--ink-soft)">${r.email || ''}</span></td>
        <td style="max-width:260px;">${(r.notes || '').slice(0, 140)}${(r.notes || '').length > 140 ? '…' : ''}</td>
        <td>
          <select class="status-select" data-ref="${r.reference}">
            ${statusOptions(r.status)}
          </select>
        </td>
      </tr>`
      )
      .join('');

    tbody.querySelectorAll('.status-select').forEach((sel) => {
      sel.addEventListener('change', async () => {
        await fetch(`/api/commissions/${encodeURIComponent(sel.dataset.ref)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
          body: JSON.stringify({ status: sel.value }),
        });
        window.DABS.toast(`${sel.dataset.ref} marked as ${sel.value}.`);
      });
    });
  }

  async function loadCommissions() {
    try {
      const res = await fetch('/api/commissions', { headers: { 'x-admin-key': adminKey } });
      if (!res.ok) throw new Error('Unauthorized');
      allRows = await res.json();
      paintRows(allRows);
      gate.hidden = true;
      dashboard.hidden = false;
    } catch (err) {
      window.DABS.toast('Invalid admin key.', 'error');
    }
  }

  unlockBtn.addEventListener('click', () => {
    adminKey = keyInput.value.trim() || 'baguio-studio';
    loadCommissions();
  });
  keyInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') unlockBtn.click();
  });

  refreshBtn.addEventListener('click', loadCommissions);

  document.querySelectorAll('.filter-bar .filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-bar .filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      paintRows(f === 'all' ? allRows : allRows.filter((r) => r.craft === f));
    });
  });
})();
