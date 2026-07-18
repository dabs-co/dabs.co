const { readCollection, addRecord } = require('./_lib/store');
const { isNonEmptyString, isValidEmail, generateReference, methodNotAllowed } = require('./_lib/helpers');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);

  const body = req.body || {};

  if (!isNonEmptyString(body.clientType)) {
    return res.status(400).json({ error: 'clientType is required.' });
  }
  if (!isNonEmptyString(body.craft)) {
    return res.status(400).json({ error: 'craft is required.' });
  }
  if (!isNonEmptyString(body.name)) {
    return res.status(400).json({ error: 'name is required.' });
  }
  if (!isValidEmail(body.email)) {
    return res.status(400).json({ error: 'A valid email is required.' });
  }
  if (!isNonEmptyString(body.notes)) {
    return res.status(400).json({ error: 'A short project description is required.' });
  }

  try {
    const commissions = await readCollection('commissions');
    const reference = generateReference(commissions.length);

    const record = {
      reference,
      status: 'new',
      receivedAt: new Date().toISOString(),
      ...body,
    };

    await addRecord('commissions', record);

    res.status(201).json({ ok: true, reference, message: 'Commission request received.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
