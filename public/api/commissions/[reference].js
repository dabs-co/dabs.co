const { requireAdmin } = require('../_lib/auth');
const { updateRecord, deleteRecord } = require('../_lib/store');
const { methodNotAllowed } = require('../_lib/helpers');

const ALLOWED_STATUSES = ['new', 'quoted', 'in progress', 'completed', 'declined'];

module.exports = async (req, res) => {
  if (!requireAdmin(req, res)) return;
  const { reference } = req.query;

  if (req.method === 'PATCH') {
    const patch = {};
    if (req.body && ALLOWED_STATUSES.includes(req.body.status)) {
      patch.status = req.body.status;
    }
    try {
      const updated = await updateRecord('commissions', (c) => c.reference === reference, patch);
      if (!updated) return res.status(404).json({ error: 'Commission not found.' });
      return res.status(200).json(updated);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const removed = await deleteRecord('commissions', (c) => c.reference === reference);
      if (!removed) return res.status(404).json({ error: 'Commission not found.' });
      return res.status(200).json({ ok: true });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return methodNotAllowed(res, ['PATCH', 'DELETE']);
};
