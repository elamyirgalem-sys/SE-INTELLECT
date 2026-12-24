/**
 * Optional, free Supabase Storage persistence for the SE-INTELLECT backend.
 *
 * The app keeps its existing synchronous SQLite database and email/password auth
 * (so no accounts, password hashes, sessions or features change). When configured,
 * this module mirrors the SQLite database file and uploaded files to a Supabase
 * Storage bucket so they survive Render free-tier deploys/restarts:
 *
 *   - On boot: restore the latest DB snapshot + uploaded files from Supabase Storage.
 *   - On writes: upload a consistent DB snapshot (debounced) and any new uploaded files.
 *   - On shutdown: flush any pending uploads before the process exits.
 *
 * Required environment variables (server-side only, never sent to the browser):
 *   SUPABASE_URL                  e.g. https://abcdefgh.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY     project service_role key (Storage REST)
 *   SUPABASE_STORAGE_BUCKET       optional, defaults to "educational-resources"
 *
 * If SUPABASE_URL / key are absent, persistence is a no-op and the app behaves
 * exactly as before.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const URL_BASE = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '';
const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'educational-resources';

// Only the main web server process may restore or upload the DB snapshot.
// Helper CLIs (seed.js, create-admin.js) also import db.js; if they ran restore
// they would replace the DB file (new inode) under the running server's open
// connection and cause an empty stale snapshot to be uploaded over good data.
const IS_MAIN_PROCESS = path.basename(process.argv[1] || '') === 'index.js';

export const DB_OBJECT = 'state/se-intellect.db';
const UPLOADS_PREFIX = 'uploads/';

export function syncEnabled() {
  if (!IS_MAIN_PROCESS) return false;
  if (!URL_BASE || !KEY) return false;
  // Supabase projects are HTTPS; allow loopback HTTP only for local mock testing.
  return /^https:\/\//i.test(URL_BASE) || /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(URL_BASE);
}

export function syncConfig() {
  let host = null;
  try { host = URL_BASE ? new URL(URL_BASE).host : null; } catch { /* ignore */ }
  return { enabled: syncEnabled(), bucket: BUCKET, host };
}

function authHeaders(extra = {}) {
  const headers = { apikey: KEY, ...extra };
  // New sb_secret_ keys are short non-JWT strings: Supabase requires them on the
  // `apikey` header (Storage parses Bearer tokens as JWTs and rejects non-JWTs).
  // Legacy service_role keys are JWTs (eyJ...) and also accept Authorization: Bearer.
  if (KEY.startsWith('eyJ')) headers.Authorization = `Bearer ${KEY}`;
  return headers;
}

async function storageFetch(subpath, options = {}) {
  if (!syncEnabled()) return null;
  const res = await fetch(`${URL_BASE}/storage/v1/${subpath}`, {
    ...options,
    headers: authHeaders(options.headers || {}),
  });
  return res;
}

function atomicWrite(destPath, buf) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const tmp = `${destPath}.sync-${process.pid}-${Date.now()}`;
  try {
    fs.writeFileSync(tmp, buf);
    fs.renameSync(tmp, destPath);
  } finally {
    try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch { /* ignore */ }
  }
}

export async function downloadObject(objectPath, destPath) {
  const res = await storageFetch(`object/${BUCKET}/${encodeURI(objectPath)}`, { method: 'GET' });
  if (!res || !res.ok) return { ok: false, status: res?.status || 0 };
  const buf = Buffer.from(await res.arrayBuffer());
  atomicWrite(destPath, buf);
  return { ok: true, bytes: buf.length };
}

export async function uploadObject(objectPath, srcPath, contentType = 'application/octet-stream') {
  const buf = fs.readFileSync(srcPath);
  const res = await storageFetch(`object/${BUCKET}/${encodeURI(objectPath)}`, {
    method: 'POST',
    headers: { 'Content-Type': contentType, 'x-upsert': 'true' },
    body: buf,
  });
  if (!res || !res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Supabase Storage upload failed (${res?.status || 0}): ${text.slice(0, 220)}`);
  }
  return { ok: true, bytes: buf.length };
}

export async function deleteObject(objectPath) {
  const res = await storageFetch(`object/${BUCKET}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefixes: [objectPath] }),
  });
  return !!(res && (res.ok || res.status === 404));
}

export async function listObjects(prefix) {
  const res = await storageFetch(`object/list/${BUCKET}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix, limit: 1000, sortBy: { column: 'name', order: 'asc' } }),
  });
  if (!res || !res.ok) return [];
  const data = await res.json().catch(() => []);
  return Array.isArray(data) ? data : [];
}

/** Restore the SQLite DB snapshot from Supabase Storage before opening the DB. */
export async function restoreDatabase(dbPath) {
  if (!syncEnabled()) return { restored: false, reason: 'disabled' };
  try {
    const result = await downloadObject(DB_OBJECT, dbPath);
    // Remove stale WAL/SHM sidecars from any previous local instance so SQLite
    // cannot apply an out-of-sync journal onto the freshly restored snapshot.
    for (const suffix of ['-wal', '-shm']) {
      try { if (fs.existsSync(dbPath + suffix)) fs.unlinkSync(dbPath + suffix); } catch { /* ignore */ }
    }
    if (result.ok) {
      console.log(`[supabase-sync] Restored database from Supabase Storage (${(result.bytes / 1024).toFixed(0)} KB).`);
      return { restored: true, bytes: result.bytes };
    }
    console.log(`[supabase-sync] No database snapshot in Supabase Storage yet (HTTP ${result.status}); will seed and upload one.`);
    return { restored: false, reason: `http_${result.status}` };
  } catch (err) {
    console.warn(`[supabase-sync] Could not restore database: ${err.message}. Continuing with local DB.`);
    return { restored: false, reason: err.message };
  }
}

/** Restore uploaded resources/videos stored under uploads/ in the bucket. */
export async function restoreUploads(uploadRoot) {
  if (!syncEnabled()) return 0;
  let count = 0;
  try {
    const items = await listObjects(UPLOADS_PREFIX);
    for (const item of items) {
      if (!item?.name || item.metadata?.eTag === null) continue;
      const objectPath = `${UPLOADS_PREFIX}${item.name}`;
      const dest = path.join(uploadRoot, item.name);
      // path traversal guard
      const resolved = path.resolve(dest);
      if (!resolved.startsWith(path.resolve(uploadRoot) + path.sep)) continue;
      try {
        await downloadObject(objectPath, resolved);
        count += 1;
      } catch (err) {
        console.warn(`[supabase-sync] Failed to restore ${objectPath}: ${err.message}`);
      }
    }
    if (count) console.log(`[supabase-sync] Restored ${count} uploaded file(s) from Supabase Storage.`);
  } catch (err) {
    console.warn(`[supabase-sync] Could not list uploaded files: ${err.message}`);
  }
  return count;
}

const pending = new Set();
let dbTimer = null;
let dbRaw = null;
let dbPathRef = null;
let dbSyncRunning = null;
let lastError = null;

function track(promise) {
  const p = promise.catch((err) => {
    lastError = err;
    console.warn(`[supabase-sync] ${err.message}`);
  }).finally(() => {
    pending.delete(p);
  });
  pending.add(p);
  return p;
}

/** Wire the raw DatabaseSync handle so writes schedule a consistent snapshot upload. */
export function attachDatabaseSync(rawDb, dbPath) {
  dbRaw = rawDb;
  dbPathRef = dbPath;
  if (!syncEnabled()) return;
  console.log(`[supabase-sync] Enabled — bucket "${BUCKET}" on ${new URL(URL_BASE).host}.`);
}

export function scheduleDatabaseSync() {
  if (!syncEnabled() || !dbRaw || !dbPathRef) return;
  if (dbTimer) clearTimeout(dbTimer);
  dbTimer = setTimeout(() => {
    dbTimer = null;
    dbSyncRunning = flushDatabaseSync();
    track(dbSyncRunning);
  }, 900);
  dbTimer.unref?.();
}

export async function flushDatabaseSync() {
  if (!syncEnabled() || !dbRaw || !dbPathRef) return;
  // Never overwrite a good remote snapshot with an unseeded/empty local database.
  // This can happen on first boot if a debounced timer fires before seeding finishes.
  try {
    const seeded = dbRaw.prepare('SELECT COUNT(*) AS c FROM subjects').get().c;
    if (!seeded) {
      console.log('[supabase-sync] Skipping snapshot upload: database has no subjects yet (not seeded).');
      return;
    }
  } catch {
    return;
  }
  const snapshot = path.join(os.tmpdir(), `sei-sync-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.db`);
  try {
    const escaped = snapshot.replace(/'/g, "''");
    dbRaw.exec(`VACUUM INTO '${escaped}'`);
    await uploadObject(DB_OBJECT, snapshot, 'application/vnd.sqlite3');
  } catch (err) {
    lastError = err;
    console.warn(`[supabase-sync] Database snapshot upload failed: ${err.message}`);
  } finally {
    try { if (fs.existsSync(snapshot)) fs.unlinkSync(snapshot); } catch { /* ignore */ }
  }
}

/** Mirror a newly written uploaded resource or video to Supabase Storage. */
export function scheduleFileUpload(absPath, objectPath, contentType = 'application/octet-stream') {
  if (!syncEnabled()) return;
  if (!fs.existsSync(absPath)) return;
  track(uploadObject(objectPath, absPath, contentType));
}

export function scheduleFileDelete(objectPath) {
  if (!syncEnabled()) return;
  track(deleteObject(objectPath));
}

/** Await all in-flight uploads (used on graceful shutdown / SIGTERM). */
export async function flushAll() {
  if (dbTimer) {
    clearTimeout(dbTimer);
    dbTimer = null;
    await flushDatabaseSync();
  }
  if (dbSyncRunning) await dbSyncRunning.catch(() => {});
  while (pending.size) {
    await Promise.allSettled([...pending]);
  }
}

export function syncStatus() {
  return { ...syncConfig(), pending: pending.size, lastError: lastError?.message || null };
}
