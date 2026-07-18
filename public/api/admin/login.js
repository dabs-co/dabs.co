// ============================================================
// DABS CO. — /api/admin/login
// POST { password } -> sets a signed, httpOnly session cookie
// ============================================================

const { readBody, sendJSON, setCookie } = require('../../lib/http');
const { checkPassword, createSessionToken, COOKIE_NAME, SESSION_TTL_MS } = require('../../lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return sendJSON(res, 405, { error: 'Method not allowed.' });

  let body;
  try {
    body = await readBody(req);
  } catch (err) {
    return sendJSON(res, 400, { error: 'Invalid JSON body.' });
  }

  if (!checkPassword(body.password)) {
    return sendJSON(res, 401, { error: 'Incorrect password.' });
  }

  const token = createSessionToken();
  setCookie(res, COOKIE_NAME, token, { maxAge: Math.floor(SESSION_TTL_MS / 1000) });
  sendJSON(res, 200, { ok: true });
};