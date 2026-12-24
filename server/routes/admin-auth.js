import express from 'express';
import { db, nowIso, audit } from '../db.js';
import { verifySecret } from '../security.js';
import { asyncHandler, clientIp } from '../helpers.js';
import { ADMIN_COOKIE, clearSessionCookie, setSessionCookie } from '../middleware.js';
import { createSession, getUserFull, logLoginActivity, revokeSessionToken } from '../user-service.js';

const router = express.Router();
const failedAttempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;

function keyFor(req, email) {
  return `${clientIp(req)}|${String(email || '').toLowerCase()}`;
}
function throttled(key) {
  const now = Date.now();
  const recent = (failedAttempts.get(key) || []).filter((t) => now - t < WINDOW_MS);
  failedAttempts.set(key, recent);
  return recent.length >= MAX_FAILURES;
}
function recordFailure(key) {
  const now = Date.now();
  const recent = (failedAttempts.get(key) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  failedAttempts.set(key, recent);
}

router.post('/login', asyncHandler(async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const remember = !!req.body?.remember;
  const ip = clientIp(req);
  const userAgent = req.headers['user-agent'];

  if (!email || !password) return res.status(400).json({ error: 'Please enter your administrator email and password.' });
  const key = keyFor(req, email);
  if (throttled(key)) {
    logLoginActivity({ email, portal: 'admin', status: 'failed', failureReason: 'rate_limited', ip, userAgent });
    return res.status(429).json({ error: 'Too many failed attempts. Please wait 15 minutes before trying again.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  const isAdmin = user && db.prepare("SELECT 1 AS ok FROM user_roles WHERE user_id = ? AND role = 'admin'").get(user.id);
  const valid = user && isAdmin && verifySecret(password, user.password_hash);

  if (!valid) {
    recordFailure(key);
    logLoginActivity({
      userId: user?.id || null, email, fullName: user?.full_name || '', portal: 'admin', status: 'failed',
      failureReason: user && !isAdmin ? 'not_administrator' : 'invalid_credentials', ip, userAgent,
    });
    return res.status(401).json({ error: 'Invalid administrator credentials. Only authorised administrators may access this portal.' });
  }
  if (user.status !== 'active') {
    logLoginActivity({ userId: user.id, email, fullName: user.full_name, portal: 'admin', status: 'failed', failureReason: 'account_suspended', ip, userAgent });
    return res.status(403).json({ error: 'This administrator account is not active. Contact a system administrator.' });
  }

  failedAttempts.delete(key);
  const session = createSession({ userId: user.id, portal: 'admin', remember, req });
  setSessionCookie(res, ADMIN_COOKIE, session.token, remember, req);
  db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(nowIso(), user.id);
  logLoginActivity({ userId: user.id, email: user.email, fullName: user.full_name, portal: 'admin', status: 'success', ip, userAgent, sessionId: session.sessionId });
  req.admin = { id: user.id, email: user.email };
  audit(req, 'admin.login', 'user', user.id, { remember: !!remember, sessionId: session.sessionId });
  res.json({ admin: getUserFull(user.id) });
}));

router.post('/logout', asyncHandler(async (req, res) => {
  const token = req.cookies?.[ADMIN_COOKIE];
  if (req.admin) audit(req, 'admin.logout', 'user', req.admin.id, null);
  if (token) revokeSessionToken(token, 'admin');
  clearSessionCookie(res, ADMIN_COOKIE, req);
  res.json({ ok: true });
}));

router.get('/me', asyncHandler(async (req, res) => {
  if (!req.admin) return res.json({ admin: null });
  res.json({ admin: getUserFull(req.admin.id) });
}));

export default router;
