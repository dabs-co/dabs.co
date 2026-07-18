// ============================================================
// DABS CO. — /api/catalog/:id
// GET    (public)      -> read a single catalog item
// PUT    (admin only)  -> edit a catalog item
// DELETE (admin only)  -> remove a catalog item
// ============================================================

const { readBody, sendJSON, paramFromRequest } = require('../../lib/http');
const { getList, setList } = require('../../lib/store');
const { isAdminRequest } = require('../../lib/auth');

const KEY = 'catalog';
const EDITABLE_FIELDS = ['title', 'category', 'label', 'blurb', 'specs', 'tone', 'startingPrice'];

module.exports = async (req, res) => {
  const id = paramFromRequest(req, 'id');
  const list = await getList(KEY);
  const idx = list.findIndex((c) => c.id === id);

  if (req.method === 'GET') {
    if (idx === -1) return sendJSON(res, 404, { error: 'Catalog item not found.' });
    return sendJSON(res, 200, list[idx]);
  }

  if (!isAdminRequest(req)) return sendJSON(res, 401, { error: 'Unauthorized.' });
  if (idx === -1) return sendJSON(res, 404, { error: 'Catalog item not found.' });

  if (req.method === 'PUT') {
    let body;
    try {
      body = await readBody(req);
    } catch (err) {
      return sendJSON(res, 400, { error: 'Invalid JSON body.' });
    }
    EDITABLE_FIELDS.forEach((field) => {
      if (body[field] !== undefined) list[idx][field] = body[field];
    });
    list[idx].updatedAt = new Date().toISOString();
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