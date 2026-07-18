// ============================================================
// DABS CO. — general contact form
// ============================================================

(function () {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const submitBtn = document.getElementById('contact-submit');

  function setError(el, hasError) {
    el.closest('.form-group').classList.toggle('has-error', hasError);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = form.querySelector('[name="name"]');
    const email = form.querySelector('[name="email"]');
    const message = form.querySelector('[name="message"]');

    let valid = true;
    const nameOk = name.value.trim().length > 1;
    setError(name, !nameOk);
    if (!nameOk) valid = false;

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    setError(email, !emailOk);
    if (!emailOk) valid = false;

    const msgOk = message.value.trim().length > 3;
    setError(message, !msgOk);
    if (!msgOk) valid = false;

    if (!valid) return;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    try {
      const data = Object.fromEntries(new FormData(form).entries());
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Request failed');
      window.DABS.toast("Message sent — we'll reply within 3–5 working days.");
      form.reset();
    } catch (err) {
      window.DABS.toast('Something went wrong. Please try again or email us directly.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Message';
    }
  });
})();
