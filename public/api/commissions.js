const { requireAdmin } = require('../_lib/auth');
const { readCollection } = require('../_lib/store');
const { methodNotAllowed } = require('../_lib/helpers');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  if (!requireAdmin(req, res)) return;

  try {
    const commissions = (await readCollection('commissions')).sort(
      (a, b) => new Date(b.receivedAt) - new Date(a.receivedAt)
    );
    res.status(200).json(commissions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
