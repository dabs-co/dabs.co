const { requireAdmin } = require('../../_lib/auth');
const { updateRecord, deleteRecord } = require('../../_lib/store');
const { methodNotAllowed } = require('../../_lib/helpers');

module.exports = async (req, res) => {
  if (!requireAdmin(req, res)) return;
  const { id } = req.query;

  if (req.method === 'PUT') {
    const body = req.body || {};
    const patch = {};
    ['craft', 'name', 'summary', 'turnaround', 'image', 'active', 'sortOrder', 'currency'].forEach((k) => {
      if (body[k] !== undefined) patch[k] = body[k];
    });
    if (body.priceFrom !== undefined) patch.priceFrom = Number(body.priceFrom) || 0;
    try {
      const updated = await updateRecord('products', (p) => p.id === id, patch);
      if (!updated) return res.status(404).json({ error: 'Product not found.' });
      return res.status(200).json(updated);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const removed = await deleteRecord('products', (p) => p.id === id);
      if (!removed) return res.status(404).json({ error: 'Product not found.' });
      return res.status(200).json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return methodNotAllowed(res, ['PUT', 'DELETE']);
};
