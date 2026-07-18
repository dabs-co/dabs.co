// ============================================================
// DABS CO. — /api/catalog
// GET  (public)      -> list all showcased work / catalog items
// POST (admin only)  -> add a new catalog item
//
// This is the content behind the gallery/homepage — the studio
// adds, edits, and removes what customers see here from the
// admin dashboard, without touching code.
// ============================================================

const { readBody, sendJSON } = require('../lib/http');
const { getList, setList } = require('../lib/store');
const { isAdminRequest } = require('../lib/auth');
const SEED = require('../lib/catalogSeed');

const KEY = 'catalog';

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    let list = await getList(KEY);
    if (!list.length) {
      // first run: seed with starter content so the site isn't empty
      list = SEED;
      await setList(KEY, list);
    }
    list = list.slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return sendJSON(res, 200, list);
  }

  if (req.method === 'POST') {
    if (!isAdminRequest(req)) return sendJSON(res, 401, { error: 'Unauthorized.' });

    let body;
    try {
      body = await readBody(req);
    } catch (err) {
      return sendJSON(res, 400, { error: 'Invalid JSON body.' });
    }

    if (!isNonEmptyString(body.title)) return sendJSON(res, 400, { error: 'title is required.' });
    if (!isNonEmptyString(body.category)) return sendJSON(res, 400, { error: 'category is required.' });

    const list = await getList(KEY);
    const id = `${body.category}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const record = {
      id,
      category: body.category,
      label: body.label || '',
      title: body.title,
      blurb: body.blurb || '',
      specs: body.specs && typeof body.specs === 'object' ? body.specs : {},
      tone: body.tone || 'violet',
      startingPrice: body.startingPrice || '',
      createdAt: new Date().toISOString(),
    };

    list.push(record);
    await setList(KEY, list);

    return sendJSON(res, 201, record);
  }

  sendJSON(res, 405, { error: 'Method not allowed.' });
};