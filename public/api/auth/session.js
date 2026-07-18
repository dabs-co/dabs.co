const { isAuthenticated } = require('../_lib/auth');
const { methodNotAllowed } = require('../_lib/helpers');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  res.status(200).json({ authenticated: isAuthenticated(req) });
};
