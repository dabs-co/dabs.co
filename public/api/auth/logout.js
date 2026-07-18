const { clearSessionCookie } = require('../_lib/auth');
const { methodNotAllowed } = require('../_lib/helpers');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  clearSessionCookie(res);
  res.status(200).json({ ok: true });
};
