const { requireAdmin } = require('../../_lib/auth');
const { readCollection, addRecord } = require('../../_lib/store');
const { isNonEmptyString, generateId, methodNotAllowed } = require('../../_lib/helpers');

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    try {
      const items = await readCollection('products');
      const activeOnly = req.query.all !== 'true';
      const filtered = activeOnly ? items.filter((p) => p.active !== false) : items;
      filtered.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
      return res.status(200).json(filtered);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'POST') {
    if (!requireAdmin(req, res)) return;
    const body = req.body || {};
    if (!isNonEmptyString(body.name) || !isNonEmptyString(body.craft)) {
      return res.status(400).json({ error: 'name and craft are required.' });
    }
    try {
      const existing = await readCollection('products');
      const record = {
        id: generateId('prod'),
        craft: body.craft,
        name: body.name,
        summary: body.summary || '',
        priceFrom: Number(body.priceFrom) || 0,
        currency: body.currency || 'PHP',
        turnaround: body.turnaround || '',
        image: body.image || '',
        active: body.active !== false,
        sortOrder: Number.isFinite(Number(body.sortOrder)) ? Number(body.sortOrder) : existing.length,
        createdAt: new Date().toISOString(),
      };
      await addRecord('products', record);
      return res.status(201).json(record);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return methodNotAllowed(res, ['GET', 'POST']);
};
