const { requireAdmin } = require('../../_lib/auth');
const { readCollection, addRecord } = require('../../_lib/store');
const { isNonEmptyString, generateId, methodNotAllowed } = require('../../_lib/helpers');

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    try {
      const items = await readCollection('services');
      return res.status(200).json(items);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'POST') {
    if (!requireAdmin(req, res)) return;
    const body = req.body || {};
    if (!isNonEmptyString(body.title) || !isNonEmptyString(body.craft)) {
      return res.status(400).json({ error: 'title and craft are required.' });
    }
    try {
      const record = {
        id: generateId('svc'),
        craft: body.craft,
        title: body.title,
        description: body.description || '',
        highlights: Array.isArray(body.highlights) ? body.highlights : [],
        turnaround: body.turnaround || '',
        createdAt: new Date().toISOString(),
      };
      await addRecord('services', record);
      return res.status(201).json(record);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return methodNotAllowed(res, ['GET', 'POST']);
};
