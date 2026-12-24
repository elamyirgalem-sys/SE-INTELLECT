import express from 'express';
import { db, nowIso, parseJson, getSetting } from '../db.js';
import { securityQuestions } from '../content/curricula.js';
import { hashAnswer, hashSecret, isValidEmail, passwordIssues, verifyAnswer, verifySecret } from '../security.js';
import { asyncHandler, clientIp } from '../helpers.js';
import { ADMIN_COOKIE, STUDENT_COOKIE, clearSessionCookie, setSessionCookie } from '../middleware.js';
import { createSession, getUserFull, logLoginActivity, revokeAllSessions, revokeSessionToken } from '../user-service.js';

const router = express.Router();
const failedAttempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 6;

function attemptKey(req, email) {
  return `${clientIp(req)}|${String(email || '').toLowerCase()}`;
}

function isThrottled(key) {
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

function validateRegistration(body) {
  const errors = [];
  const fullName = String(body.fullName || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const curriculumId = Number(body.curriculumId);
  const qualificationId = Number(body.qualificationId);
  const subjects = Array.isArray(body.subjects) ? [...new Set(body.subjects.map(String))] : [];
  const securityQuestion = String(body.securityQuestion || '').trim();
  const securityAnswer = String(body.securityAnswer || '').trim();

  if (fullName.length < 2 || fullName.length > 100) errors.push('Please enter your full name (2–100 characters).');
  if (!isValidEmail(email)) errors.push('Please enter a valid email address.');
  const pIssues = passwordIssues(password);
  if (pIssues.length) errors.push(`Password must contain ${pIssues.join(', ')}.`);

  const curriculum = db.prepare('SELECT * FROM curricula WHERE id = ? AND active = 1').get(curriculumId);
  if (!curriculum) errors.push('Please choose a valid curriculum.');
  const qualification = db.prepare('SELECT * FROM qualifications WHERE id = ?').get(qualificationId);
  if (!qualification || (curriculum && qualification.curriculum_id !== curriculum.id)) errors.push('Please choose a qualification that belongs to your curriculum.');
  if (!subjects.length) errors.push('Please select at least one subject.');
  const validSubjects = subjects.length
    ? db.prepare(`SELECT slug FROM subjects WHERE slug IN (${subjects.map(() => '?').join(',')})`).all(...subjects).map((r) => r.slug)
    : [];
  if (subjects.length && validSubjects.length !== subjects.length) errors.push('One or more selected subjects are invalid.');
  if (!securityQuestions.includes(securityQuestion)) errors.push('Please choose a security question.');
  if (securityAnswer.length < 2) errors.push('Please provide a security answer for password recovery.');

  return { errors, data: { fullName, email, password, curriculumId, qualificationId, subjects: validSubjects, securityQuestion, securityAnswer } };
}

router.post('/register', asyncHandler(async (req, res) => {
  if (getSetting('allow_registrations', '1') === '0') {
    return res.status(403).json({ error: 'New registrations are temporarily closed. Please check back soon.' });
  }
  const { errors, data } = validateRegistration(req.body || {});
  if (errors.length) return res.status(400).json({ error: errors[0], errors });

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(data.email);
  if (existing) return res.status(409).json({ error: 'An account with this email already exists. Try signing in instead.' });

  const now = nowIso();
  let userId;
  try {
    const info = db.prepare(
      'INSERT INTO users (full_name, email, password_hash, security_question, security_answer_hash, curriculum_id, qualification_id, subjects, plan, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(
      data.fullName, data.email, hashSecret(data.password), data.securityQuestion, hashAnswer(data.securityAnswer),
      data.curriculumId, data.qualificationId, JSON.stringify(data.subjects), 'free', 'active', now, now
    );
    userId = Number(info.lastInsertRowid);
    const code = `SEI-${new Date().getFullYear()}-${String(userId).padStart(4, '0')}`;
    db.prepare('UPDATE users SET student_code = ? WHERE id = ?').run(code, userId);
    db.prepare("INSERT INTO user_roles (user_id, role, assigned_at) VALUES (?, 'student', ?)").run(userId, now);
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) return res.status(409).json({ error: 'An account with this email already exists.' });
    throw err;
  }

  // Newly registered students get a persistent session by default so returning to
  // the site does not immediately ask them to sign in again.
  const session = createSession({ userId, portal: 'student', remember: true, req });
  setSessionCookie(res, STUDENT_COOKIE, session.token, true, req);
  db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(now, userId);
  logLoginActivity({
    userId, email: data.email, fullName: data.fullName, portal: 'student', status: 'success',
    ip: clientIp(req), userAgent: req.headers['user-agent'], sessionId: session.sessionId,
  });
  res.status(201).json({ user: getUserFull(userId) });
}));

router.post('/login', asyncHandler(async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const remember = !!req.body?.remember;
  const key = attemptKey(req, email);

  if (!email || !password) return res.status(400).json({ error: 'Please enter your email and password.' });
  if (isThrottled(key)) {
    logLoginActivity({ email, portal: 'student', status: 'failed', failureReason: 'rate_limited', ip: clientIp(req), userAgent: req.headers['user-agent'] });
    return res.status(429).json({ error: 'Too many failed attempts. Please wait 15 minutes and try again.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  const isStudent = user && db.prepare("SELECT 1 AS ok FROM user_roles WHERE user_id = ? AND role = 'student'").get(user.id);
  const valid = user && isStudent && verifySecret(password, user.password_hash);

  if (!valid) {
    recordFailure(key);
    logLoginActivity({
      userId: user?.id || null, email, fullName: user?.full_name || '', portal: 'student', status: 'failed',
      failureReason: user && !isStudent ? 'not_student_account' : 'invalid_credentials',
      ip: clientIp(req), userAgent: req.headers['user-agent'],
    });
    return res.status(401).json({ error: 'Incorrect email or password. Please check your details and try again.' });
  }
  if (user.status !== 'active') {
    logLoginActivity({
      userId: user.id, email, fullName: user.full_name, portal: 'student', status: 'failed', failureReason: 'account_suspended',
      ip: clientIp(req), userAgent: req.headers['user-agent'],
    });
    return res.status(403).json({ error: 'This account has been suspended. Please contact your administrator.' });
  }

  failedAttempts.delete(key);
  const session = createSession({ userId: user.id, portal: 'student', remember, req });
  setSessionCookie(res, STUDENT_COOKIE, session.token, remember, req);
  db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(nowIso(), user.id);
  logLoginActivity({
    userId: user.id, email: user.email, fullName: user.full_name, portal: 'student', status: 'success',
    ip: clientIp(req), userAgent: req.headers['user-agent'], sessionId: session.sessionId,
  });
  res.json({ user: getUserFull(user.id) });
}));

router.post('/logout', asyncHandler(async (req, res) => {
  const token = req.cookies?.[STUDENT_COOKIE];
  if (token) revokeSessionToken(token, 'student');
  clearSessionCookie(res, STUDENT_COOKIE, req);
  res.json({ ok: true });
}));

router.get('/me', asyncHandler(async (req, res) => {
  if (!req.user) return res.json({ user: null });
  res.json({ user: getUserFull(req.user.id) });
}));

router.post('/forgot/question', asyncHandler(async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  const isStudent = user && db.prepare("SELECT 1 AS ok FROM user_roles WHERE user_id = ? AND role = 'student'").get(user.id);
  if (!user || !isStudent || !user.security_question) return res.status(404).json({ error: 'No student account with a recovery question was found for this email.' });
  res.json({ securityQuestion: user.security_question });
}));

router.post('/forgot/reset', asyncHandler(async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const securityAnswer = String(req.body?.securityAnswer || '');
  const newPassword = String(req.body?.newPassword || '');
  const pIssues = passwordIssues(newPassword);
  if (pIssues.length) return res.status(400).json({ error: `New password must contain ${pIssues.join(', ')}.` });
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  const isStudent = user && db.prepare("SELECT 1 AS ok FROM user_roles WHERE user_id = ? AND role = 'student'").get(user.id);
  if (!user || !isStudent || !verifyAnswer(securityAnswer, user.security_answer_hash)) {
    return res.status(400).json({ error: 'That recovery answer does not match our records. Please check and try again.' });
  }
  db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(hashSecret(newPassword), nowIso(), user.id);
  revokeAllSessions(user.id, 'student');
  clearSessionCookie(res, STUDENT_COOKIE, req);
  res.json({ ok: true, message: 'Your password has been reset. You can now sign in with your new password.' });
}));

export default router;
