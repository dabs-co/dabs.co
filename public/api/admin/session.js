// ============================================================
// DABS CO. — /api/admin/session
// GET -> { ok: true } if the request carries a valid admin
// session cookie, otherwise 401. Used by the dashboard's
// client-side auth guard to decide whether to redirect to login.
// ============================================================

const { sendJSON } = require('../../lib/http');
const { isAdminRequest } = require('../../lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return sendJSON(res, 405, { error: 'Method not allowed.' });
  if (!isAdminRequest(req)) return sendJSON(res, 401, { ok: false });
  sendJSON(res, 200, { ok: true });
};