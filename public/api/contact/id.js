// ============================================================
// DABS CO. — /api/contact/:id   (admin only)
// PATCH  -> mark read/unread
// DELETE -> remove a message
// ============================================================

const { readBody, sendJSON, paramFromRequest } = require('../../lib/http');
const { getList, setList } = require('../../lib/store');
const { isAdminRequest } = require('../../lib/auth');

const KEY = 'messages';

module.exports = async (req, res) => {
  if (!isAdminRequest(req)) return sendJSON(res, 401, { error: 'Unauthorized.' });

  const id = paramFromRequest(req, 'id');
  const list = await getList(KEY);
  const idx = list.findIndex((m) => m.id === id);
  if (idx === -1) return sendJSON(res, 404, { error: 'Message not found.' });

  if (req.method === 'PATCH') {
    let body;
    try {
      body = await readBody(req);
    } catch (err) {
      return sendJSON(res, 400, { error: 'Invalid JSON body.' });
    }
    if (typeof body.read === 'boolean') list[idx].read = body.read;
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