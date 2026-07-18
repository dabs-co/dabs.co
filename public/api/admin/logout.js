// ============================================================
// DABS CO. — /api/admin/logout
// POST -> clears the admin session cookie
// ============================================================

const { sendJSON, clearCookie } = require('../../lib/http');
const { COOKIE_NAME } = require('../../lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return sendJSON(res, 405, { error: 'Method not allowed.' });
  clearCookie(res, COOKIE_NAME);
  sendJSON(res, 200, { ok: true });
};