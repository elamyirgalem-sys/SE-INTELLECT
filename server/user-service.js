import { db, nowIso, parseJson } from './db.js';
import { randomToken, sha256 } from './security.js';
import { clientIp } from './helpers.js';

export function getUserFull(userId) {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!row) return null;
  const roles = db.prepare('SELECT role FROM user_roles WHERE user_id = ?').all(userId).map((r) => r.role);
  const curriculum = row.curriculum_id ? db.prepare('SELECT id, code, name, short_name FROM curricula WHERE id = ?').get(row.curriculum_id) : null;
  const qualification = row.qualification_id ? db.prepare('SELECT id, code, name, curriculum_id FROM qualifications WHERE id = ?').get(row.qualification_id) : null;
  const subjectSlugs = parseJson(row.subjects, []);
  const subjects = subjectSlugs.length
    ? db.prepare(`SELECT id, slug, name, icon, color FROM subjects WHERE slug IN (${subjectSlugs.map(() => '?').join(',')}) ORDER BY sort_order`).all(...subjectSlugs)
    : [];
  return {
    id: row.id,
    studentCode: row.student_code,
    fullName: row.full_name,
    email: row.email,
    roles,
    role: roles.includes('admin') ? 'admin' : 'student',
    curriculumId: row.curriculum_id,
    curriculum: curriculum ? { id: curriculum.id, code: curriculum.code, name: curriculum.name, shortName: curriculum.short_name } : null,
    qualificationId: row.qualification_id,
    qualification: qualification ? { id: qualification.id, code: qualification.code, name: qualification.name } : null,
    subjects: subjects.map((s) => ({ id: s.id, slug: s.slug, name: s.name, icon: s.icon, color: s.color })),
    subjectSlugs,
    plan: row.plan,
    status: row.status,
    hasSecurity: !!(row.security_question && row.security_answer_hash),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    lastLoginAt: row.last_login_at,
  };
}

export function logLoginActivity({ userId = null, email = '', fullName = '', portal = 'student', status = 'failed', failureReason = null, ip = null, userAgent = null, sessionId = null }) {
  db.prepare(
    'INSERT INTO login_activity (user_id, email, full_name, portal, status, failure_reason, ip, user_agent, session_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(userId, email || null, fullName || null, portal, status, failureReason, ip, userAgent ? String(userAgent).slice(0, 500) : null, sessionId, nowIso());
}

/** Persistent ("remember me") sessions last 30 days of inactivity and renew on use. */
export const PERSISTENT_SESSION_MS = 30 * 24 * 60 * 60 * 1000;

/** Short, browser-session-only lifetime used only when a user opts out of "remember me". */
export function sessionDurationMs(portal, remember = false) {
  return remember ? PERSISTENT_SESSION_MS : (portal === 'admin' ? 8 : 12) * 60 * 60 * 1000;
}

export function createSession({ userId, portal, remember = false, req }) {
  const token = randomToken(32);
  const now = nowIso();
  const durationMs = sessionDurationMs(portal, remember);
  const expiresAt = new Date(Date.now() + durationMs).toISOString();
  const info = db.prepare(
    'INSERT INTO user_sessions (token_hash, user_id, portal, remember, ip, user_agent, created_at, last_activity_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(sha256(token), userId, portal, remember ? 1 : 0, clientIp(req), String(req.headers['user-agent'] || '').slice(0, 500), now, now, expiresAt);
  return { token, sessionId: Number(info.lastInsertRowid), expiresAt };
}

export function revokeSessionToken(token, portal) {
  if (!token) return;
  db.prepare('UPDATE user_sessions SET revoked_at = ? WHERE token_hash = ? AND portal = ? AND revoked_at IS NULL').run(nowIso(), sha256(token), portal);
}

export function revokeAllSessions(userId, portal, exceptSessionId = null) {
  const now = nowIso();
  if (exceptSessionId) {
    db.prepare('UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND portal = ? AND revoked_at IS NULL AND id != ?').run(now, userId, portal, exceptSessionId);
  } else {
    db.prepare('UPDATE user_sessions SET revoked_at = ? WHERE user_id = ? AND portal = ? AND revoked_at IS NULL').run(now, userId, portal);
  }
}

export function activeSessionCount(portal = 'student', timeoutMinutes = 15) {
  const cutoff = new Date(Date.now() - timeoutMinutes * 60 * 1000).toISOString();
  const now = nowIso();
  return db.prepare(
    'SELECT COUNT(*) AS c FROM user_sessions WHERE portal = ? AND revoked_at IS NULL AND expires_at > ? AND last_activity_at >= ?'
  ).get(portal, now, cutoff).c;
}
