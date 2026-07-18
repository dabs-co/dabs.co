const { requireAdmin } = require('../../_lib/auth');
const { updateRecord, deleteRecord } = require('../../_lib/store');
const { methodNotAllowed } = require('../../_lib/helpers');

module.exports = async (req, res) => {
  if (!requireAdmin(req, res)) return;
  const { id } = req.query;

  if (req.method === 'PUT') {
    const body = req.body || {};
    const patch = {};
    ['category', 'label', 'title', 'blurb', 'specs', 'tone', 'image'].forEach((k) => {
      if (body[k] !== undefined) patch[k] = body[k];
    });
    try {
      const updated = await updateRecord('gallery', (g) => g.id === id, patch);
      if (!updated) return res.status(404).json({ error: 'Gallery item not found.' });
      return res.status(200).json(updated);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const removed = await deleteRecord('gallery', (g) => g.id === id);
      if (!removed) return res.status(404).json({ error: 'Gallery item not found.' });
      return res.status(200).json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return methodNotAllowed(res, ['PUT', 'DELETE']);
};
