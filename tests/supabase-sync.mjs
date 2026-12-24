/**
 * SE-INTELLECT — Supabase Storage persistence verification.
 *
 * Spins up a local mock of the Supabase Storage REST API, boots the real server
 * against it, registers a student + uploads a resource, then simulates a Render
 * free-tier redeploy by DELETING the local database and uploaded files and
 * restarting the server against the same mock Storage. Verifies that the account,
 * password hash, active session, and uploaded file all survive the restart.
 *
 *   npm run test:sync
 */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = path.join(os.tmpdir(), `sei-sync-test-${Date.now()}`);
const DB = path.join(TMP, 'se-intellect.db');
const STORE_DIR = path.join(TMP, 'supabase-store');
const BUCKET = 'educational-resources';
fs.mkdirSync(STORE_DIR, { recursive: true });
fs.mkdirSync(TMP, { recursive: true });

const objects = new Map(); // objectPath -> Buffer

function bucketFile(objectPath) {
  return path.join(STORE_DIR, objectPath.replace(/\//g, '__'));
}

const mock = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const prefix = `/storage/v1/object/${BUCKET}/`;
  let body = Buffer.alloc(0);
  for await (const chunk of req) body = Buffer.concat([body, chunk]);

  const send = (status, data, type = 'application/json') => {
    res.writeHead(status, { 'Content-Type': type });
    res.end(typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data));
  };

  if (url.pathname === `/storage/v1/object/list/${BUCKET}` && req.method === 'POST') {
    const { prefix: p = '' } = JSON.parse(body.toString() || '{}');
    const items = [...objects.keys()]
      .filter((k) => k.startsWith(p))
      .map((k) => ({ name: k.slice(p.length), metadata: { eTag: 'mock' } }));
    return send(200, items);
  }
  if (url.pathname === `/storage/v1/object/${BUCKET}` && req.method === 'DELETE') {
    const { prefixes = [] } = JSON.parse(body.toString() || '{}');
    for (const p of prefixes) objects.delete(p);
    return send(200, { message: 'deleted' });
  }
  if (!url.pathname.startsWith(prefix)) return send(404, { error: 'not found' });
  const objectPath = decodeURIComponent(url.pathname.slice(prefix.length));
  if (req.method === 'GET') {
    const data = objects.get(objectPath);
    if (!data) return send(404, { error: 'not found' });
    return send(200, data, 'application/octet-stream');
  }
  if (req.method === 'POST' || req.method === 'PUT') {
    if (req.headers.apikey !== 'sb_secret_mockkey1234567890' || req.headers.authorization) {
      return send(401, { error: 'Invalid API key format: new sb_secret_ keys must be sent on apikey only' });
    }
    objects.set(objectPath, body);
    fs.writeFileSync(bucketFile(objectPath), body);
    return send(200, { Key: `${BUCKET}/${objectPath}` });
  }
  return send(405, { error: 'method not allowed' });
});

await new Promise((resolve) => mock.listen(0, '127.0.0.1', resolve));
const MOCK_URL = `http://127.0.0.1:${mock.address().port}`;
console.log(`Mock Supabase Storage: ${MOCK_URL}`);

const results = [];
function assert(name, cond, detail = '') {
  results.push({ name, pass: !!cond });
  console.log(`  ${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? `  ->  ${detail}` : ''}`);
}

const PORT = 4198;
const BASE = `http://127.0.0.1:${PORT}`;
const env = {
  ...process.env,
  SEINTELLECT_DB: DB,
  PORT: String(PORT),
  HOST: '127.0.0.1',
  SUPABASE_URL: MOCK_URL,
  SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_mockkey1234567890',
  SUPABASE_STORAGE_BUCKET: BUCKET,
};

let serverProc = null;
async function startServer() {
  serverProc = spawn(process.execPath, ['server/index.js'], { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] });
  let logs = '';
  serverProc.stdout.on('data', (d) => { logs += d.toString(); });
  serverProc.stderr.on('data', (d) => { logs += d.toString(); });
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${BASE}/api/health`);
      if (r.ok) return await r.json();
    } catch { /* not ready */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Server did not start:\n${logs}`);
}
async function stopServer() {
  if (!serverProc) return;
  const p = serverProc;
  await new Promise((resolve) => {
    p.once('exit', resolve);
    p.kill('SIGTERM');
    setTimeout(() => { try { p.kill('SIGKILL'); } catch { /* ignore */ } resolve(); }, 9000);
  });
  serverProc = null;
}

try {
  console.log('\n== Boot 1: fresh DB + register + upload');
  const h1 = await startServer();
  assert('Health reports Supabase Storage persistence enabled', h1.persistentStorage === 'supabase-storage', h1.persistentStorage);

  const reg = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fullName: 'Sync Test Student',
      email: 'sync.student@se-intellect.test',
      password: 'StudentPass2026',
      curriculumId: 1,
      qualificationId: 1,
      subjects: ['mathematics'],
      securityQuestion: 'What was the name of your first school?',
      securityAnswer: 'Blue',
    }),
  });
  const regData = await reg.json();
  assert('Student registration succeeds on boot 1', reg.status === 201, JSON.stringify(regData).slice(0, 160));
  const setCookies = typeof reg.headers.getSetCookie === 'function' ? reg.headers.getSetCookie() : [];
  const cookieLine = setCookies.find((c) => c.startsWith('sei_session=')) || '';
  const cookie = cookieLine.split(';')[0];
  assert('Registration issues a persistent session cookie', /Max-Age=2592000/i.test(cookieLine));

  // Upload a tiny PDF through the admin API to test uploaded-file persistence.
  const adminCli = spawn(process.execPath, ['server/create-admin.js', '--email', 'sync.admin@se-intellect.test', '--password', 'SyncAdminPass2026', '--name', 'Sync Admin'], { cwd: ROOT, env, stdio: 'pipe' });
  await new Promise((resolve) => adminCli.once('exit', resolve));
  const adminLogin = await fetch(`${BASE}/api/admin/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'sync.admin@se-intellect.test', password: 'SyncAdminPass2026', remember: true }),
  });
  const adminCookie = (typeof adminLogin.headers.getSetCookie === 'function' ? adminLogin.headers.getSetCookie() : []).find((c) => c.startsWith('sei_admin_session='))?.split(';')[0] || '';
  const fd = new FormData();
  fd.append('file', new Blob([Buffer.from('%PDF-1.4\n%%EOF\n')], { type: 'application/pdf' }), 'Sync_Test_Notes.pdf');
  fd.append('title', 'Sync Test Notes');
  fd.append('curriculumId', '1');
  fd.append('qualificationId', '1');
  fd.append('subjectId', '1');
  fd.append('categoryId', '3');
  fd.append('status', 'published');
  fd.append('visibility', 'public');
  const up = await fetch(`${BASE}/api/admin/resources`, { method: 'POST', headers: { Cookie: adminCookie }, body: fd });
  const upData = await up.json();
  assert('Admin resource upload succeeds on boot 1', up.status === 201, `status ${up.status}`);
  const resourceId = upData.resource?.id;
  const filePath = upData.resource?.filePath || upData.resource?.file_path;

  // Wait for debounced snapshot + file uploads to reach mock Storage.
  await new Promise((r) => setTimeout(r, 2500));
  assert('DB snapshot uploaded to Supabase Storage', objects.has('state/se-intellect.db'));
  assert('Uploaded resource mirrored to Supabase Storage', [...objects.keys()].some((k) => k.startsWith('uploads/resources/')), [...objects.keys()].join(', '));

  await stopServer();

  console.log('\n== Simulate Render free-tier redeploy: wipe local disk');
  for (const suffix of ['', '-wal', '-shm']) {
    try { fs.rmSync(DB + suffix, { force: true }); } catch { /* ignore */ }
  }
  fs.rmSync(path.join(ROOT, 'server', 'uploads', 'resources'), { recursive: true, force: true });
  assert('Local DB and uploaded resources deleted', !fs.existsSync(DB));

  console.log('\n== Boot 2: restore from Supabase Storage');
  const h2 = await startServer();
  assert('Health still reports persistent storage on boot 2', h2.persistentStorage === 'supabase-storage');

  const me = await fetch(`${BASE}/api/auth/me`, { headers: { Cookie: cookie } });
  const meData = await me.json();
  assert('Existing student account restored', me.status === 200 && meData.user?.email === 'sync.student@se-intellect.test', JSON.stringify(meData).slice(0, 160));
  assert('Active login session survives the redeploy (no re-login needed)', meData.user?.email === 'sync.student@se-intellect.test');

  const login = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'sync.student@se-intellect.test', password: 'StudentPass2026' }),
  });
  assert('Existing email/password login still works after restore', login.status === 200, `status ${login.status}`);

  const dl = await fetch(`${BASE}/api/resources/${resourceId}/download`, { headers: { Cookie: cookie } });
  const dlBuf = Buffer.from(await dl.arrayBuffer());
  assert('Uploaded resource file restored and downloadable', dl.status === 200 && dlBuf.toString().startsWith('%PDF-1.4'), `status ${dl.status}`);

  await stopServer();

  console.log('\n== Regression: boot when Supabase holds an EMPTY (unseeded) snapshot');
  // Simulate the previously-uploaded empty snapshot by creating a real full-schema
  // but unseeded SQLite DB (what the buggy parent connection used to upload).
  const emptyDb = path.join(TMP, 'empty.db');
  const initProc = spawn(process.execPath, ['-e', `import('./server/db.js').then(({db}) => { db.prepare('SELECT 1').get(); })`], {
    cwd: ROOT, env: { ...env, SEINTELLECT_DB: emptyDb }, stdio: 'pipe',
  });
  await new Promise((resolve, reject) => {
    initProc.once('exit', (code) => (code === 0 ? resolve() : reject(new Error('empty DB init failed'))));
  });
  const { DatabaseSync } = await import('node:sqlite');
  const emptyCheck = new DatabaseSync(emptyDb, { readOnly: true });
  const emptyCount = emptyCheck.prepare('SELECT COUNT(*) AS c FROM subjects').get().c;
  emptyCheck.close();
  assert('Prepared a full-schema empty snapshot with 0 subjects', emptyCount === 0, `${emptyCount} subjects`);
  const emptyBytes = fs.readFileSync(emptyDb);
  objects.set('state/se-intellect.db', emptyBytes);

  const h3 = await startServer();
  assert('Server boots with Supabase persistence enabled', h3.persistentStorage === 'supabase-storage');
  const subjAfter = await fetch(`${BASE}/api/subjects`);
  const subjData = await subjAfter.json();
  assert('Empty remote snapshot does not leave the site with 0 subjects', subjData.subjects?.length === 12, `${subjData.subjects?.length} subjects`);
  const metaAfter = await fetch(`${BASE}/api/meta`);
  const metaData = await metaAfter.json();
  assert('Curricula restored/re-seeded after empty snapshot', metaData.curricula?.length === 2, `${metaData.curricula?.length} curricula`);
  await new Promise((r) => setTimeout(r, 1500));
  const remoteNow = objects.get('state/se-intellect.db');
  const verifyDb = path.join(TMP, 'verify.db');
  fs.writeFileSync(verifyDb, remoteNow);
  const check = new DatabaseSync(verifyDb, { readOnly: true });
  const remoteSubjects = check.prepare('SELECT COUNT(*) AS c FROM subjects').get().c;
  check.close();
  assert('Empty snapshot was replaced with a seeded snapshot in Supabase', remoteSubjects === 12, `${remoteSubjects} subjects in remote snapshot`);
  await stopServer();

  const failed = results.filter((r) => !r.pass);
  console.log(`\n========================================`);
  console.log(`Supabase sync: ${results.length - failed.length} passed, ${failed.length} failed, ${results.length} checks`);
  if (failed.length) process.exitCode = 1;
} finally {
  await stopServer();
  await new Promise((resolve) => mock.close(resolve));
  try { fs.rmSync(TMP, { recursive: true, force: true }); } catch { /* ignore */ }
  try { fs.rmSync(path.join(ROOT, 'server', 'uploads', 'resources'), { recursive: true, force: true }); } catch { /* ignore */ }
}
