import express from 'express';
import cookieParser from 'cookie-parser';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { attachSessions } from './middleware.js';
import { db, UPLOAD_ROOT, getSetting } from './db.js';
import { flushAll, flushDatabaseSync, syncStatus } from './supabase-sync.js';
import authRoutes from './routes/auth.js';
import adminAuthRoutes from './routes/admin-auth.js';
import adminRoutes from './routes/admin.js';
import publicRoutes from './routes/public.js';
import aiRoutes from './routes/ai.js';
import videoRoutes from './routes/videos.js';
import studentRoutes from './routes/student.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT) || 4173;
const HOST = process.env.HOST || '0.0.0.0';

// Clean up any temporary uploads left behind by an interrupted request.
function cleanTmpUploads() {
  const tmpDir = path.join(UPLOAD_ROOT, 'tmp');
  if (!fs.existsSync(tmpDir)) return;
  const cutoff = Date.now() - 60 * 60 * 1000;
  for (const name of fs.readdirSync(tmpDir)) {
    const file = path.join(tmpDir, name);
    try {
      if (fs.statSync(file).mtimeMs < cutoff) fs.unlinkSync(file);
    } catch { /* ignore */ }
  }
}
cleanTmpUploads();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: false, limit: '2mb' }));
app.use(cookieParser());
app.use(attachSessions);

// Basic security headers for the app (no inline scripts are used by the SPA build).
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'se-intellect',
    time: new Date().toISOString(),
    database: 'sqlite',
    persistentStorage: syncStatus().enabled ? 'supabase-storage' : 'ephemeral',
    platformName: getSetting('platform_name', 'SE-INTELLECT'),
  });
});

// Public site settings (announcement, registration availability, donation line)
app.get('/api/site-settings', (req, res) => {
  res.json({
    platformName: getSetting('platform_name', 'SE-INTELLECT'),
    supportEmail: getSetting('support_email', 'support@se-intellect.example'),
    announcement: getSetting('announcement', ''),
    allowRegistrations: getSetting('allow_registrations', '1') !== '0',
    donationNumber: getSetting('donation_number', '0701160820'),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api', videoRoutes);
app.use('/api', publicRoutes);
app.use('/api', studentRoutes);

// Unknown API routes always return JSON.
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.', path: req.originalUrl });
});

// Static frontend build
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST, {
    index: false,
    setHeaders: (res, filePath) => {
      if (filePath.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    },
  }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(DIST, 'index.html'));
  });
} else {
  app.get('*', (req, res) => {
    res.status(503).type('text/plain').send('The SE-INTELLECT frontend has not been built yet. Run "npm run build" and restart the server.');
  });
}

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = Number(err.status || err.statusCode) || 500;
  if (status >= 500) console.error('[server error]', err);
  if (res.headersSent) return;
  const payload = { error: status >= 500 ? 'Something went wrong on our side. Please try again.' : (err.message || 'Request failed.') };
  if (err.extra && typeof err.extra === 'object') Object.assign(payload, err.extra);
  if (err.code === 'LIMIT_FILE_SIZE') payload.error = 'The file is too large.';
  res.status(status).json(payload);
});

// Touch the database once so schema problems surface immediately at boot.
db.prepare('SELECT 1 AS ok').get();

// First-run bootstrap: if the database has no subjects yet (fresh deployment or a new DB file),
// populate it with the original SE-INTELLECT library before accepting requests.
if (!db.prepare('SELECT 1 AS ok FROM subjects LIMIT 1').get()) {
  console.log('Empty library detected — seeding subjects, topics, questions and resources...');
  execFileSync(process.execPath, [path.join(ROOT, 'server', 'seed.js')], { cwd: ROOT, stdio: 'inherit' });
  // Immediately mirror the freshly seeded DB so a later boot never restores an empty one.
  await flushDatabaseSync();
}

// Optional first-run administrator for hosted deployments: set ADMIN_EMAIL and ADMIN_PASSWORD
// (and optionally ADMIN_NAME) in the host's environment variables. It only runs when no
// administrator exists yet, so changing the variables later has no effect on an existing admin.
const hasAdmin = db.prepare("SELECT 1 AS ok FROM user_roles WHERE role = 'admin' LIMIT 1").get();
if (!hasAdmin && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
  console.log('No administrator found — creating one from ADMIN_EMAIL / ADMIN_PASSWORD...');
  try {
    execFileSync(process.execPath, [path.join(ROOT, 'server', 'create-admin.js')], { cwd: ROOT, stdio: 'inherit', env: process.env });
  } catch {
    console.error('Administrator bootstrap failed. Check that ADMIN_PASSWORD has at least 10 characters and includes a letter and a number.');
  }
}

const server = app.listen(PORT, HOST, () => {
  console.log(`SE-INTELLECT server running at http://localhost:${PORT} (listening on ${HOST})`);
  console.log(`  Student site:   http://localhost:${PORT}/`);
  console.log(`  Admin portal:   http://localhost:${PORT}/admin/login`);
});

// Flush any pending Supabase Storage uploads before Render stops the instance.
let shuttingDown = false;
async function gracefulShutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  try { await flushAll(); } catch (err) { console.warn('[supabase-sync] Shutdown flush failed:', err.message); }
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 8000).unref();
}
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\nPort ${PORT} is already in use by another process (often a previous SE-INTELLECT server still running).`);
    console.error('Fix it with one of these:');
    console.error(`  1. Stop the other process using port ${PORT}, then run this command again.`);
    console.error(`     Windows:  netstat -ano | findstr :${PORT}   then   taskkill /PID <pid> /F`);
    console.error('     macOS/Linux:  lsof -ti :' + PORT + ' | xargs kill');
    console.error(`  2. Or start on a different port:  PORT=${PORT + 1} node server/index.js   (Windows cmd: set PORT=${PORT + 1} && node server/index.js)`);
    process.exit(1);
  }
  console.error('Server failed to start:', err.message);
  process.exit(1);
});
