const { readCollection, addRecord } = require('./_lib/store');
const { isNonEmptyString, isValidEmail, methodNotAllowed } = require('./_lib/helpers');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  const body = req.body || {};

  if (!isNonEmptyString(body.name)) {
    return res.status(400).json({ error: 'name is required.' });
  }
  if (!isValidEmail(body.email)) {
    return res.status(400).json({ error: 'A valid email is required.' });
  }
  if (!isNonEmptyString(body.message)) {
    return res.status(400).json({ error: 'message is required.' });
  }

  try {
    const messages = await readCollection('messages');
    const record = { id: messages.length + 1, receivedAt: new Date().toISOString(), ...body };
    await addRecord('messages', record);

    res.status(201).json({ ok: true, message: 'Message received.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
