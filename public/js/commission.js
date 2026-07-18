// ============================================================
// DABS CO. — commission request form
// ============================================================

(function () {
  const form = document.getElementById('commission-form');
  if (!form) return;

  const steps = Array.from(form.querySelectorAll('.form-step'));
  const dots = Array.from(document.querySelectorAll('#stepper .dot'));
  const btnNext = document.getElementById('btn-next');
  const btnBack = document.getElementById('btn-back');
  const stepActions = document.getElementById('step-actions');
  let current = 1;
  const TOTAL_STEPS = 4; // step 5 is the confirmation, reached only after submit

  // Pre-select craft from ?type= query param (linked from services.html)
  const params = new URLSearchParams(location.search);
  const preselect = params.get('type');
  if (preselect) {
    const input = form.querySelector(`input[name="craft"][value="${preselect}"]`);
    if (input) input.checked = true;
  }
  // Pre-fill the chosen package name if arriving from the catalog on this page
  const pkgName = params.get('package');
  const pkgField = document.getElementById('selected-package');
  if (pkgName && pkgField) pkgField.value = decodeURIComponent(pkgName);

  function showStep(n) {
    steps.forEach((s) => s.classList.toggle('active', Number(s.dataset.step) === n));
    dots.forEach((d) => d.classList.toggle('filled', Number(d.dataset.step) <= n));
    btnBack.disabled = n === 1;
    btnNext.textContent = n === TOTAL_STEPS ? 'Submit Request' : 'Continue';
    if (n === 4) renderReview();
    window.scrollTo({ top: form.offsetTop - 110, behavior: 'smooth' });
  }

  function toggleCraftFields() {
    const craft = form.querySelector('input[name="craft"]:checked');
    document.querySelectorAll('.craft-fields').forEach((el) => (el.hidden = true));
    if (!craft) return;
    const map = { needlepoint: 'fields-needlepoint', tokens: 'fields-tokens', portraiture: 'fields-portraiture', 'not sure': 'fields-unsure' };
    const el = document.getElementById(map[craft.value]);
    if (el) el.hidden = false;
  }
  form.querySelectorAll('input[name="craft"]').forEach((r) => r.addEventListener('change', toggleCraftFields));
  toggleCraftFields();

  function setError(group, hasError) {
    group.classList.toggle('has-error', hasError);
  }

  function validateStep(n) {
    let valid = true;

    if (n === 1) {
      const clientType = form.querySelector('input[name="clientType"]:checked');
      const clientGroup = document.getElementById('client-type').closest('.form-group');
      setError(clientGroup, !clientType);
      if (!clientType) valid = false;

      const craft = form.querySelector('input[name="craft"]:checked');
      const craftGroup = document.getElementById('craft-type').closest('.form-group');
      setError(craftGroup, !craft);
      if (!craft) valid = false;
    }

    if (n === 2) {
      const notes = form.querySelector('textarea[name="notes"]');
      const group = notes.closest('.form-group');
      const ok = notes.value.trim().length >= 10;
      setError(group, !ok);
      if (!ok) valid = false;
    }

    if (n === 3) {
      const name = form.querySelector('input[name="name"]');
      const nameOk = name.value.trim().length > 1;
      setError(name.closest('.form-group'), !nameOk);
      if (!nameOk) valid = false;

      const email = form.querySelector('input[name="email"]');
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      setError(email.closest('.form-group'), !emailOk);
      if (!emailOk) valid = false;
    }

    return valid;
  }

  function fieldLabel(name) {
    if (name === 'package') return 'Selected Package';
    const el = form.querySelector(`[name="${name}"]`);
    if (!el) return name;
    const group = el.closest('.form-group') || el.closest('.pill-select')?.closest('.form-group');
    const label = group ? group.querySelector('label') : null;
    return label ? label.textContent.replace('*', '').trim() : name;
  }

  function renderReview() {
    const data = new FormData(form);
    const rows = [];
    const order = [
      'package', 'clientType', 'craft', 'canvasCount', 'canvasSize', 'npQuantity', 'destination', 'designSource',
      'occasion', 'eventDate', 'tokenQuantity', 'fulfillment', 'motif',
      'medium', 'portraitSize', 'subjectCount', 'portraitOccasion',
      'deadline', 'budget', 'notes', 'name', 'company', 'email', 'phone', 'location', 'source',
    ];
    order.forEach((key) => {
      const val = data.get(key);
      if (val && String(val).trim()) {
        rows.push(`<div class="spec-row"><span>${fieldLabel(key)}</span><span>${String(val)}</span></div>`);
      }
    });
    document.getElementById('review-summary').innerHTML = rows.join('') || '<p>No details provided.</p>';
  }

  btnNext.addEventListener('click', async () => {
    if (current < TOTAL_STEPS) {
      if (!validateStep(current)) return;
      current += 1;
      showStep(current);
    } else {
      // final submit
      if (!validateStep(3)) {
        current = 3;
        showStep(current);
        return;
      }
      await submitCommission();
    }
  });

  btnBack.addEventListener('click', () => {
    if (current > 1) {
      current -= 1;
      showStep(current);
    }
  });

  async function submitCommission() {
    btnNext.disabled = true;
    btnNext.textContent = 'Submitting…';
    const data = Object.fromEntries(new FormData(form).entries());

    try {
      const res = await fetch('/api/commission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Request failed');
      const result = await res.json();

      document.getElementById('confirmation-ref').textContent = result.reference || 'DABS-000000';
      steps.forEach((s) => s.classList.toggle('active', Number(s.dataset.step) === 5));
      dots.forEach((d) => d.classList.add('filled'));
      stepActions.style.display = 'none';
      window.scrollTo({ top: form.offsetTop - 110, behavior: 'smooth' });
      window.DABS.toast('Commission request sent successfully.');
    } catch (err) {
      window.DABS.toast('Something went wrong sending your request. Please try again or email us directly.', 'error');
      btnNext.disabled = false;
      btnNext.textContent = 'Submit Request';
    }
  }

  showStep(current);
})();
