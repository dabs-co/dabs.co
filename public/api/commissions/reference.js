// ============================================================
// DABS CO. — /api/commissions/:reference   (admin only)
// PATCH  -> update status
// DELETE -> remove a request
// ============================================================

const { readBody, sendJSON, paramFromRequest } = require('../../lib/http');
const { getList, setList } = require('../../lib/store');
const { isAdminRequest } = require('../../lib/auth');

const KEY = 'commissions';
const ALLOWED_STATUSES = ['new', 'quoted', 'in progress', 'completed', 'declined'];

module.exports = async (req, res) => {
  if (!isAdminRequest(req)) return sendJSON(res, 401, { error: 'Unauthorized.' });

  const reference = paramFromRequest(req, 'reference');
  const list = await getList(KEY);
  const idx = list.findIndex((c) => c.reference === reference);
  if (idx === -1) return sendJSON(res, 404, { error: 'Commission not found.' });

  if (req.method === 'PATCH') {
    let body;
    try {
      body = await readBody(req);
    } catch (err) {
      return sendJSON(res, 400, { error: 'Invalid JSON body.' });
    }
    if (body.status && ALLOWED_STATUSES.includes(body.status)) {
      list[idx].status = body.status;
      list[idx].updatedAt = new Date().toISOString();
    }
    await setList(KEY, list);
    return sendJSON(res, 200, list[idx]);
  }

  if (req.method === 'DELETE') {
    const [removed] = list.splice(idx, 1);
    await setList(KEY, list);
    return sendJSON(res, 200, { ok: true, removed });
  }

  sendJSON(res, 405, { error: 'Method not allowed.' });
};