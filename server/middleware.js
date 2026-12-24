import { db, nowIso } from './db.js';
import { sha256 } from './security.js';
import { PERSISTENT_SESSION_MS, sessionDurationMs } from './user-service.js';

export const STUDENT_COOKIE = 'sei_session';
export const ADMIN_COOKIE = 'sei_admin_session';

// httpOnly keeps the token out of JavaScript (XSS-safe); SameSite=Lax protects against CSRF
// on cross-site POSTs while still allowing normal navigation to the site from external links.
// `secure` is enabled automatically whenever the request arrives over HTTPS (Render / custom domain).
const cookieBase = { httpOnly: true, sameSite: 'lax', path: '/' };

function isSecureRequest(req) {
  if (!req) return false;
  if (req.secure) return true;
  const forwarded = String(req.headers?.['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return forwarded === 'https';
}

function cookieOptions(req, remember) {
  const options = { ...cookieBase, secure: isSecureRequest(req) };
  // A persistent cookie with Max-Age survives browser close and computer restart.
  // Only browser-session-only when the user explicitly unticks "Remember me".
  if (remember) options.maxAge = PERSISTENT_SESSION_MS;
  return options;
}

export function setSessionCookie(res, name, token, remember, req) {
  res.cookie(name, token, cookieOptions(req, remember));
}

export function clearSessionCookie(res, name, req) {
  res.clearCookie(name, cookieBase);
}

function getSessionUser(token, portal) {
  if (!token) return null;
  const tokenHash = sha256(token);
  const row = db.prepare(`
    SELECT s.id AS session_id, s.user_id, s.portal, s.remember, s.created_at AS session_created_at,
           s.last_activity_at, s.expires_at, s.revoked_at,
           u.full_name, u.email, u.status, u.plan, u.student_code, u.curriculum_id, u.qualification_id,
           u.subjects, u.created_at AS user_created_at
    FROM user_sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ? AND s.portal = ?
    LIMIT 1
  `).get(tokenHash, portal);
  if (!row) return null;
  if (row.revoked_at) return null;
  if (row.expires_at <= nowIso()) return null;
  if (row.status !== 'active') return null;
  const hasRole = db.prepare('SELECT 1 AS ok FROM user_roles WHERE user_id = ? AND role = ?').get(row.user_id, portal === 'admin' ? 'admin' : 'student');
  if (!hasRole) return null;

  // Sliding expiration: every authenticated request renews the server-side session so an
  // active student is never logged out mid-session, even after many days of returning.
  const now = nowIso();
  const renewedExpires = new Date(Date.now() + sessionDurationMs(portal, !!row.remember)).toISOString();
  db.prepare('UPDATE user_sessions SET last_activity_at = ?, expires_at = ? WHERE id = ?').run(now, renewedExpires, row.session_id);
  return {
    id: row.user_id,
    fullName: row.full_name,
    email: row.email,
    plan: row.plan,
    studentCode: row.student_code,
    curriculumId: row.curriculum_id,
    qualificationId: row.qualification_id,
    subjects: row.subjects,
    createdAt: row.user_created_at,
    sessionId: row.session_id,
    sessionStartedAt: row.session_created_at,
    lastActivityAt: now,
    remember: !!row.remember,
  };
}

/** Attaches req.user (student portal) and req.admin (admin portal) from separate cookies. */
export function attachSessions(req, res, next) {
  req.user = null;
  req.admin = null;
  try {
    const studentToken = req.cookies?.[STUDENT_COOKIE];
    if (studentToken) {
      const user = getSessionUser(studentToken, 'student');
      if (user) {
        req.user = user;
        // Keep the persistent cookie fresh on API calls (never on logout or static assets).
        if (user.remember && req.path.startsWith('/api/') && !req.path.endsWith('/auth/logout')) {
          setSessionCookie(res, STUDENT_COOKIE, studentToken, true, req);
        }
      } else {
        clearSessionCookie(res, STUDENT_COOKIE, req);
      }
    }
    const adminToken = req.cookies?.[ADMIN_COOKIE];
    if (adminToken) {
      const admin = getSessionUser(adminToken, 'admin');
      if (admin) {
        req.admin = admin;
        if (admin.remember && req.path.startsWith('/api/') && !req.path.endsWith('/auth/logout')) {
          setSessionCookie(res, ADMIN_COOKIE, adminToken, true, req);
        }
      } else {
        clearSessionCookie(res, ADMIN_COOKIE, req);
      }
    }
  } catch (err) {
    console.error('Session attach error:', err.message);
  }
  next();
}

export function requireStudent(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please sign in to continue.', code: 'AUTH_REQUIRED' });
  if (req.user.status === 'suspended') return res.status(403).json({ error: 'This account has been suspended.' });
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.admin) return res.status(401).json({ error: 'Administrator authentication required.', code: 'ADMIN_AUTH_REQUIRED' });
  next();
}
