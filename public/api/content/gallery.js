const { requireAdmin } = require('../../_lib/auth');
const { readCollection, addRecord } = require('../../_lib/store');
const { isNonEmptyString, generateId, methodNotAllowed } = require('../../_lib/helpers');

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    try {
      const items = await readCollection('gallery');
      return res.status(200).json(items);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'POST') {
    if (!requireAdmin(req, res)) return;
    const body = req.body || {};
    if (!isNonEmptyString(body.title) || !isNonEmptyString(body.category)) {
      return res.status(400).json({ error: 'title and category are required.' });
    }
    try {
      const record = {
        id: generateId('gal'),
        category: body.category,
        label: body.label || body.category,
        title: body.title,
        blurb: body.blurb || '',
        specs: body.specs && typeof body.specs === 'object' ? body.specs : {},
        tone: body.tone || 'pine',
        image: body.image || '',
        createdAt: new Date().toISOString(),
      };
      await addRecord('gallery', record);
      return res.status(201).json(record);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return methodNotAllowed(res, ['GET', 'POST']);
};
