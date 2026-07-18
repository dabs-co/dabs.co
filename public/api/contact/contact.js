// ============================================================
// DABS CO. — /api/contact
// GET  (admin only)  -> list all general inquiries
// POST (public)      -> create a new inquiry
// ============================================================

const { readBody, sendJSON } = require('../lib/http');
const { getList, setList } = require('../lib/store');
const { isAdminRequest } = require('../lib/auth');

const KEY = 'messages';

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}
function isValidEmail(v) {
  return typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    if (!isAdminRequest(req)) return sendJSON(res, 401, { error: 'Unauthorized.' });
    const list = await getList(KEY);
    list.sort((a, b) => new Date(b.receivedAt) - new Date(a.receivedAt));
    return sendJSON(res, 200, list);
  }

  if (req.method === 'POST') {
    let body;
    try {
      body = await readBody(req);
    } catch (err) {
      return sendJSON(res, 400, { error: 'Invalid JSON body.' });
    }

    if (!isNonEmptyString(body.name)) return sendJSON(res, 400, { error: 'name is required.' });
    if (!isValidEmail(body.email)) return sendJSON(res, 400, { error: 'A valid email is required.' });
    if (!isNonEmptyString(body.message)) return sendJSON(res, 400, { error: 'message is required.' });

    const list = await getList(KEY);
    const record = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      receivedAt: new Date().toISOString(),
      read: false,
      ...body,
    };
    list.push(record);
    await setList(KEY, list);

    return sendJSON(res, 201, { ok: true, message: 'Message received.' });
  }

  sendJSON(res, 405, { error: 'Method not allowed.' });
};