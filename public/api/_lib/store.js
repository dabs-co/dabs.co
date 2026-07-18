// ============================================================
// DABS CO. — storage abstraction
//
// On Vercel, serverless functions have a read-only filesystem
// (aside from /tmp, which is wiped between invocations), so
// writing to local JSON files is only reliable for local
// development. In production this module uses Vercel KV
// (Upstash Redis under the hood) so commissions, messages, and
// editable site content actually persist between requests.
//
// Local dev (no KV env vars set): falls back to reading/writing
// JSON files in /data so `vercel dev` and `node` still work
// without any cloud setup.
//
// Set these two environment variables (Vercel dashboard ->
// Storage -> create a KV database -> it fills these in for you,
// or your Vercel project has them auto-injected once a KV store
// is connected) to switch on persistent cloud storage:
//   KV_REST_API_URL
//   KV_REST_API_TOKEN
// ============================================================

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(process.cwd(), 'data');
const USE_KV = !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

let kvClient = null;
function getKV() {
  if (!USE_KV) return null;
  if (!kvClient) {
    // Lazy-required so local dev without the package/env still works.
    const { kv } = require('@vercel/kv');
    kvClient = kv;
  }
  return kvClient;
}

function localFile(collection) {
  return path.join(DATA_DIR, `${collection}.json`);
}

function readLocal(collection) {
  try {
    const file = localFile(collection);
    if (!fs.existsSync(file)) return [];
    return JSON.parse(fs.readFileSync(file, 'utf8') || '[]');
  } catch (err) {
    return [];
  }
}

function writeLocal(collection, arr) {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(localFile(collection), JSON.stringify(arr, null, 2));
  } catch (err) {
    // On Vercel's read-only filesystem this will throw if KV isn't
    // configured — surfaced to the caller as a 500 with a clear message.
    throw new Error(
      'No writable storage available. Connect Vercel KV (see README) or run locally.'
    );
  }
}

// ---------- public API ----------

/** Read an entire collection (array of records). */
async function readCollection(collection) {
  const kv = getKV();
  if (kv) {
    const data = await kv.get(`dabs:${collection}`);
    return Array.isArray(data) ? data : [];
  }
  return readLocal(collection);
}

/** Overwrite an entire collection. */
async function writeCollection(collection, arr) {
  const kv = getKV();
  if (kv) {
    await kv.set(`dabs:${collection}`, arr);
    return;
  }
  writeLocal(collection, arr);
}

/** Append one record to a collection and persist. Returns the record. */
async function addRecord(collection, record) {
  const arr = await readCollection(collection);
  arr.push(record);
  await writeCollection(collection, arr);
  return record;
}

/** Update the first record matching a predicate. Returns the updated record or null. */
async function updateRecord(collection, matchFn, patch) {
  const arr = await readCollection(collection);
  const idx = arr.findIndex(matchFn);
  if (idx === -1) return null;
  arr[idx] = { ...arr[idx], ...patch };
  await writeCollection(collection, arr);
  return arr[idx];
}

/** Remove the first record matching a predicate. Returns true if removed. */
async function deleteRecord(collection, matchFn) {
  const arr = await readCollection(collection);
  const idx = arr.findIndex(matchFn);
  if (idx === -1) return false;
  arr.splice(idx, 1);
  await writeCollection(collection, arr);
  return true;
}

module.exports = {
  USE_KV,
  readCollection,
  writeCollection,
  addRecord,
  updateRecord,
  deleteRecord,
};
