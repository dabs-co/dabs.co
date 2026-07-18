const { requireAdmin } = require('../_lib/auth');
const { deleteRecord } = require('../_lib/store');
const { methodNotAllowed } = require('../_lib/helpers');

module.exports = async (req, res) => {
  if (req.method !== 'DELETE') return methodNotAllowed(res, ['DELETE']);
  if (!requireAdmin(req, res)) return;

  const id = Number(req.query.id);
  try {
    const removed = await deleteRecord('messages', (m) => m.id === id);
    if (!removed) return res.status(404).json({ error: 'Message not found.' });
    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
