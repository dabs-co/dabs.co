window.DabsAuth = (function () {
  async function checkSession() {
    try {
      const res = await fetch('/api/auth/session');
      if (!res.ok) return false;
      const data = await res.json();
      return !!data.authenticated;
    } catch (err) {
      return false;
    }
  }

  async function login(password) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Login failed.');
    return data;
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.href = 'login.html';
  }

  /** Call at the top of the dashboard page — redirects to login if not authed. */
  async function guard() {
    const authed = await checkSession();
    if (!authed) window.location.href = 'login.html';
    return authed;
  }

  return { checkSession, login, logout, guard };
})();
