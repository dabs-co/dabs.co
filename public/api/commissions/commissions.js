// ============================================================
// DABS CO. — /api/commissions
// GET  (admin only)  -> list all commission requests
// POST (public)      -> create a new commission request
// ============================================================

const { readBody, sendJSON } = require('../lib/http');
const { getList, setList } = require('../lib/store');
const { isAdminRequest } = require('../lib/auth');

const KEY = 'commissions';

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}
function isValidEmail(v) {
  return typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}
function generateReference(count) {
  const year = new Date().getFullYear();
  return `DABS-${year}-${String(count + 1).padStart(4, '0')}`;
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

    if (!isNonEmptyString(body.clientType)) return sendJSON(res, 400, { error: 'clientType is required.' });
    if (!isNonEmptyString(body.craft)) return sendJSON(res, 400, { error: 'craft is required.' });
    if (!isNonEmptyString(body.name)) return sendJSON(res, 400, { error: 'name is required.' });
    if (!isValidEmail(body.email)) return sendJSON(res, 400, { error: 'A valid email is required.' });
    if (!isNonEmptyString(body.notes)) return sendJSON(res, 400, { error: 'A short project description is required.' });

    const list = await getList(KEY);
    const reference = generateReference(list.length);
    const record = { reference, status: 'new', receivedAt: new Date().toISOString(), ...body };

    list.push(record);
    await setList(KEY, list);

    return sendJSON(res, 201, { ok: true, reference, message: 'Commission request received.' });
  }

  sendJSON(res, 405, { error: 'Method not allowed.' });
};