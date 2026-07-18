const { createToken, setSessionCookie } = require('../_lib/auth');
const { methodNotAllowed } = require('../_lib/helpers');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  const { password } = req.body || {};
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) {
    return res
      .status(500)
      .json({ error: 'ADMIN_PASSWORD is not configured on the server. See .env.example.' });
  }
  if (typeof password !== 'string' || password !== expected) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }

  try {
    const token = createToken();
    setSessionCookie(res, token);
    res.status(200).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
