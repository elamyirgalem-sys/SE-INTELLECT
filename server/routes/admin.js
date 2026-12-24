import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { db, nowIso, parseJson, audit, getSetting, setSetting, SERVER_ROOT, UPLOAD_ROOT, RESOURCE_UPLOAD_DIR, VIDEO_UPLOAD_DIR } from '../db.js';
import { scheduleFileUpload, scheduleFileDelete } from '../supabase-sync.js';
import { asyncHandler, paginate, safeInt, clientIp, deviceLabel, startOfDay, endOfDay, addDays, startOfWeek, parseDateOnly } from '../helpers.js';
import { requireAdmin } from '../middleware.js';
import { activeSessionCount, getUserFull, revokeAllSessions } from '../user-service.js';
import { hashSecret, isValidEmail, passwordIssues, slugify, verifySecret } from '../security.js';
import { RESOURCE_SELECT } from './public.js';
import { VIDEO_SELECT, serializeVideo } from './videos.js';
import { resourceCategories } from '../content/curricula.js';

const router = express.Router();
router.use(requireAdmin);

const TMP_DIR = path.join(UPLOAD_ROOT, 'tmp');
fs.mkdirSync(TMP_DIR, { recursive: true });

const ALLOWED_EXT = new Set(['pdf', 'docx', 'doc', 'pptx', 'ppt', 'jpg', 'jpeg', 'png']);
const MIME_BY_EXT = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  doc: 'application/msword',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ppt: 'application/vnd.ms-powerpoint',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
};
const MAX_FILE_SIZE = 60 * 1024 * 1024;

class HttpError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

const toBool = (v) => v === true || v === 1 || v === '1' || v === 'true' || v === 'on' || v === 'yes';
const trim = (v, max = 5000) => String(v ?? '').trim().slice(0, max);

// ---------- Multer upload ----------
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, TMP_DIR),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase().replace(/[^a-z0-9.]/g, '');
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: MAX_FILE_SIZE, files: 25 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').slice(1).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      const err = new HttpError(400, `Unsupported file type "${ext ? '.' + ext : 'unknown'}". Allowed formats: PDF, DOCX, DOC, PPTX, PPT, JPG, PNG.`);
      return cb(err);
    }
    cb(null, true);
  },
});

function runUpload(middleware) {
  return (req, res, next) => {
    middleware(req, res, (err) => {
      if (!err) return next();
      if (err instanceof multer.MulterError) {
        const msg = err.code === 'LIMIT_FILE_SIZE'
          ? `File is too large. The maximum size is ${Math.round(MAX_FILE_SIZE / (1024 * 1024))} MB.`
          : err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE'
            ? 'Too many files were uploaded at once.'
            : `Upload error: ${err.message}`;
        return res.status(400).json({ error: msg, code: err.code });
      }
      return res.status(err.status || 400).json({ error: err.message || 'Upload failed.' });
    });
  };
}

function decodeOriginalName(name) {
  const raw = String(name || 'file');
  try {
    if (/[^\x00-\x7F]/.test(raw) && !/[\u0100-\uFFFF]/.test(raw)) {
      const decoded = Buffer.from(raw, 'latin1').toString('utf8');
      if (!decoded.includes('\uFFFD')) return decoded;
    }
  } catch { /* ignore */ }
  return raw;
}

function safeUnlink(filePath) {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      const rel = path.relative(SERVER_ROOT, filePath).replace(/\\/g, '/');
      if (rel.startsWith('uploads/resources/') || rel.startsWith('uploads/videos/')) scheduleFileDelete(rel);
    }
  } catch { /* ignore */ }
}

function storeUploadedFile(file) {
  const originalFilename = decodeOriginalName(file.originalname);
  const ext = path.extname(originalFilename).slice(1).toLowerCase();
  if (!ALLOWED_EXT.has(ext)) throw new HttpError(400, 'Unsupported file type.');
  const stored = `${crypto.randomUUID()}.${ext}`;
  const dest = path.join(RESOURCE_UPLOAD_DIR, stored);
  try {
    fs.renameSync(file.path, dest);
  } catch {
    fs.copyFileSync(file.path, dest);
    safeUnlink(file.path);
  }
  const size = fs.statSync(dest).size;
  const checksum = crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex');
  scheduleFileUpload(dest, `uploads/resources/${stored}`, MIME_BY_EXT[ext] || 'application/octet-stream');
  return {
    stored,
    dest,
    relPath: `uploads/resources/${stored}`,
    ext,
    size,
    checksum,
    mime: MIME_BY_EXT[ext] || 'application/octet-stream',
    originalFilename,
  };
}

// ---------- Auto categorisation ----------
const SUBJECT_ALIASES = {
  'additional-mathematics': ['additional mathematics', 'additional maths', 'add maths', 'addmaths', 'additional math'],
  mathematics: ['mathematics', 'maths', 'math'],
  biology: ['biology', 'bio'],
  chemistry: ['chemistry', 'chem'],
  physics: ['physics', 'phy'],
  english: ['english', 'eng'],
  'business-studies': ['business studies', 'business'],
  economics: ['economics', 'econ'],
  'computer-science': ['computer science', 'compsci', 'computer studies'],
  ict: ['ict', 'information technology', 'information communication technology'],
  geography: ['geography', 'geo'],
  history: ['history', 'hist'],
};

export function guessFromFilename(filename) {
  const base = String(filename || '').replace(/\.[a-z0-9]+$/i, '');
  const s = base.toLowerCase().replace(/[_]+/g, ' ');
  const out = {};
  if (/mark[\s-]*scheme|\bms\b|m\.s\./.test(s)) out.categoryCode = 'mark-scheme';
  else if (/formula/.test(s)) out.categoryCode = 'formula-sheet';
  else if (/worksheet|\bws\b/.test(s)) out.categoryCode = 'worksheet';
  else if (/study[\s-]*guide|revision[\s-]*guide|\bguide\b/.test(s)) out.categoryCode = 'study-guide';
  else if (/revision[\s-]*notes|\bnotes?\b|summary/.test(s)) out.categoryCode = 'revision-notes';
  else if (/practice[\s-]*questions|question[\s-]*bank|topical|\bmcq\b/.test(s)) out.categoryCode = 'practice-questions';
  else if (/past[\s-]*paper|question[\s-]*paper|\bqp\b|\bpaper\b|\bp[1-6]\b/.test(s)) out.categoryCode = 'past-paper';

  if (/\bigcse\b/.test(s)) out.qualificationCode = 'igcse';
  else if (/\bo[\s-]*level\b/.test(s)) out.qualificationCode = 'o-level';
  else if (/\bas[\s-]*level\b/.test(s)) out.qualificationCode = 'as-level';
  else if (/\ba[\s-]*level\b/.test(s)) out.qualificationCode = 'a-level';
  else if (/\buace\b/.test(s)) out.qualificationCode = 'uace';
  else if (/\buce\b/.test(s)) out.qualificationCode = 'uce';

  const yearMatch = s.match(/\b(19[89]\d|20[0-4]\d)\b/);
  if (yearMatch) out.year = Number(yearMatch[1]);

  const paperMatch = s.match(/\bpaper[\s-]*(\d{1,2})\b/) || s.match(/\bp(\d{1,2})\b/);
  if (paperMatch) out.paperNumber = `Paper ${Number(paperMatch[1])}`;

  if (/may[\s/-]*june|\bmj\b/.test(s)) out.session = 'May/June';
  else if (/oct[\s/-]*nov|\bon\b/.test(s)) out.session = 'October/November';
  else if (/feb[\s/-]*march|\bfm\b/.test(s)) out.session = 'February/March';

  if (/\buneb\b/.test(s)) out.board = 'UNEB';
  else if (/cambridge|\bcam\b|\bcie\b/.test(s)) out.board = 'Cambridge International';

  for (const [slug, aliases] of Object.entries(SUBJECT_ALIASES)) {
    if (aliases.some((alias) => new RegExp(`(^|[^a-z])${alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`).test(s))) {
      out.subjectSlug = slug;
      break;
    }
  }
  return out;
}

function cleanTitleFromFilename(filename) {
  return String(filename || '')
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 150) || 'Untitled resource';
}

function resolveGuess(guess) {
  const out = { ...guess };
  if (guess.categoryCode) {
    const cat = db.prepare('SELECT id, name FROM resource_categories WHERE code = ?').get(guess.categoryCode);
    if (cat) { out.categoryId = cat.id; out.categoryName = cat.name; } else delete out.categoryCode;
  }
  if (guess.qualificationCode) {
    const q = db.prepare('SELECT id, curriculum_id, code, name FROM qualifications WHERE code = ?').get(guess.qualificationCode);
    if (q) { out.qualificationId = q.id; out.qualificationName = q.name; out.curriculumId = q.curriculum_id; } else delete out.qualificationCode;
  }
  if (guess.subjectSlug) {
    const s = db.prepare('SELECT id, slug, name FROM subjects WHERE slug = ?').get(guess.subjectSlug);
    if (s) { out.subjectId = s.id; out.subjectName = s.name; } else delete out.subjectSlug;
  }
  return out;
}

router.post('/resources/inspect', asyncHandler(async (req, res) => {
  const filename = decodeOriginalName(req.body?.filename || '');
  const guess = resolveGuess(guessFromFilename(filename));
  res.json({ filename, title: cleanTitleFromFilename(filename), ...guess });
}));

// ---------- Overview ----------
function dayKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getTimeoutMinutes() {
  const n = Number(getSetting('inactivity_timeout_minutes', '15'));
  return Number.isFinite(n) && n >= 1 ? Math.min(240, Math.round(n)) : 15;
}

router.get('/overview', asyncHandler(async (req, res) => {
  const now = new Date();
  const nowIsoStr = nowIso();
  const timeout = getTimeoutMinutes();
  const activeCutoff = new Date(Date.now() - timeout * 60 * 1000).toISOString();

  const count = (sql, ...params) => db.prepare(sql).get(...params).c;
  const studentsWhere = "FROM users u JOIN user_roles ur ON ur.user_id = u.id AND ur.role = 'student'";

  const registeredStudents = count(`SELECT COUNT(*) AS c ${studentsWhere}`);
  const suspendedStudents = count(`SELECT COUNT(*) AS c ${studentsWhere} WHERE u.status = 'suspended'`);
  const todayStart = startOfDay(now).toISOString();
  const weekStart = startOfWeek(now).toISOString();
  const sevenDaysAgo = addDays(startOfDay(now), -6).toISOString();

  const todayRegistrations = count(`SELECT COUNT(*) AS c ${studentsWhere} WHERE u.created_at >= ?`, todayStart);
  const weekRegistrations = count(`SELECT COUNT(*) AS c ${studentsWhere} WHERE u.created_at >= ?`, weekStart);
  const newRegistrations = count(`SELECT COUNT(*) AS c ${studentsWhere} WHERE u.created_at >= ?`, sevenDaysAgo);
  const totalLoginSessions = count("SELECT COUNT(*) AS c FROM login_activity WHERE portal = 'student' AND status = 'success'");
  const loginsToday = count("SELECT COUNT(*) AS c FROM login_activity WHERE portal = 'student' AND status = 'success' AND created_at >= ?", todayStart);
  const failedToday = count("SELECT COUNT(*) AS c FROM login_activity WHERE status = 'failed' AND created_at >= ?", todayStart);
  const activeUsers = count(
    `SELECT COUNT(DISTINCT s.user_id) AS c FROM user_sessions s JOIN users u ON u.id = s.user_id
     WHERE s.portal = 'student' AND s.revoked_at IS NULL AND s.expires_at > ? AND s.last_activity_at >= ? AND u.status = 'active'`,
    nowIsoStr, activeCutoff
  );
  const activeAdmins = count(
    "SELECT COUNT(DISTINCT user_id) AS c FROM user_sessions WHERE portal = 'admin' AND revoked_at IS NULL AND expires_at > ? AND last_activity_at >= ?",
    nowIsoStr, activeCutoff
  );
  const resourcesTotal = count('SELECT COUNT(*) AS c FROM resources');
  const resourcesPublished = count("SELECT COUNT(*) AS c FROM resources WHERE status = 'published'");
  const resourcesDraft = count("SELECT COUNT(*) AS c FROM resources WHERE status = 'draft'");
  const storageBytes = db.prepare('SELECT COALESCE(SUM(file_size), 0) AS s FROM resources').get().s;
  const attemptsTotal = count('SELECT COUNT(*) AS c FROM attempts');
  const avgScoreRow = db.prepare('SELECT ROUND(AVG(percentage), 1) AS avg FROM attempts').get();
  const donationsNew = count("SELECT COUNT(*) AS c FROM donations WHERE status = 'pledged'");
  const donationsConfirmed = count("SELECT COUNT(*) AS c FROM donations WHERE status = 'confirmed'");
  const donationsTotal = db.prepare("SELECT COALESCE(SUM(amount), 0) AS s FROM donations WHERE status = 'confirmed'").get().s;

  // 14-day trends
  const days = [];
  for (let i = 13; i >= 0; i -= 1) {
    const d = addDays(startOfDay(now), -i);
    days.push({ key: dayKey(d), label: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) });
  }
  const since = addDays(startOfDay(now), -13).toISOString();

  const regRows = db.prepare(`SELECT u.created_at ${studentsWhere} WHERE u.created_at >= ?`).all(since);
  const regCounts = {};
  for (const r of regRows) { const k = dayKey(new Date(r.created_at)); regCounts[k] = (regCounts[k] || 0) + 1; }
  const registrationTrend = days.map((d) => ({ label: d.label, date: d.key, count: regCounts[d.key] || 0 }));

  const loginRows = db.prepare('SELECT status, created_at FROM login_activity WHERE created_at >= ?').all(since);
  const loginCounts = {};
  for (const r of loginRows) {
    const k = dayKey(new Date(r.created_at));
    if (!loginCounts[k]) loginCounts[k] = { success: 0, failed: 0 };
    if (r.status === 'success') loginCounts[k].success += 1; else loginCounts[k].failed += 1;
  }
  const loginTrend = days.map((d) => ({ label: d.label, date: d.key, success: loginCounts[d.key]?.success || 0, failed: loginCounts[d.key]?.failed || 0 }));

  const curriculumDistribution = db.prepare(`
    SELECT COALESCE(c.name, 'Not selected') AS name, COUNT(*) AS count
    ${studentsWhere} LEFT JOIN curricula c ON c.id = u.curriculum_id
    GROUP BY c.id ORDER BY count DESC
  `).all();

  const subjectCounts = new Map();
  for (const row of db.prepare('SELECT u.subjects FROM users u JOIN user_roles ur ON ur.user_id = u.id AND ur.role = \'student\'').all()) {
    for (const slug of parseJson(row.subjects, [])) subjectCounts.set(slug, (subjectCounts.get(slug) || 0) + 1);
  }
  const subjectRows = db.prepare('SELECT slug, name, icon, color FROM subjects').all();
  const subjectPopularity = subjectRows
    .map((s) => ({ slug: s.slug, name: s.name, icon: s.icon, color: s.color, count: subjectCounts.get(s.slug) || 0 }))
    .sort((a, b) => b.count - a.count);

  const recentRegistrations = db.prepare(`
    SELECT u.id, u.student_code, u.full_name, u.email, u.created_at, c.short_name AS curriculum_short
    ${studentsWhere} LEFT JOIN curricula c ON c.id = u.curriculum_id
    ORDER BY u.created_at DESC, u.id DESC LIMIT 6
  `).all().map((r) => ({ id: r.id, studentCode: r.student_code, fullName: r.full_name, email: r.email, createdAt: r.created_at, curriculum: r.curriculum_short }));

  const recentLogins = db.prepare(`
    SELECT id, full_name, email, portal, status, failure_reason, ip, user_agent, created_at
    FROM login_activity ORDER BY created_at DESC, id DESC LIMIT 8
  `).all().map((r) => ({
    id: r.id, fullName: r.full_name, email: r.email, portal: r.portal, status: r.status, failureReason: r.failure_reason,
    ip: r.ip, device: deviceLabel(r.user_agent), createdAt: r.created_at,
  }));

  const recentAudit = db.prepare(`
    SELECT a.id, a.action, a.entity_type, a.entity_id, a.admin_email, a.created_at, u.full_name AS admin_name
    FROM admin_audit_logs a LEFT JOIN users u ON u.id = a.admin_id
    ORDER BY a.created_at DESC, a.id DESC LIMIT 6
  `).all();

  res.json({
    stats: {
      registeredStudents, suspendedStudents, activeUsers, activeAdmins, totalLoginSessions,
      newRegistrations, todayRegistrations, weekRegistrations, loginsToday, failedToday,
      resourcesTotal, resourcesPublished, resourcesDraft, storageBytes, attemptsTotal,
      avgScore: avgScoreRow?.avg ?? null, donationsNew, donationsConfirmed, donationsTotal, timeoutMinutes: timeout,
    },
    charts: { registrationTrend, loginTrend, curriculumDistribution, subjectPopularity },
    recent: { registrations: recentRegistrations, logins: recentLogins, audit: recentAudit },
  });
}));

// ---------- Registered students ----------
router.get('/students', asyncHandler(async (req, res) => {
  const search = trim(req.query.search, 120).toLowerCase();
  const curriculum = req.query.curriculum ? String(req.query.curriculum) : '';
  const status = req.query.status ? String(req.query.status) : '';
  const qualification = req.query.qualification ? String(req.query.qualification) : '';
  const sort = String(req.query.sort || 'registered_desc');
  const timeout = getTimeoutMinutes();
  const activeCutoff = new Date(Date.now() - timeout * 60 * 1000).toISOString();
  const now = nowIso();

  const rows = db.prepare(`
    SELECT u.id, u.student_code, u.full_name, u.email, u.plan, u.status, u.created_at, u.updated_at, u.last_login_at, u.subjects,
           c.code AS curriculum_code, c.name AS curriculum_name, c.short_name AS curriculum_short,
           q.code AS qualification_code, q.name AS qualification_name,
           (SELECT COUNT(*) FROM attempts a WHERE a.user_id = u.id) AS attempts_count,
           (SELECT COUNT(*) FROM topic_progress tp WHERE tp.user_id = u.id) AS completed_topics,
           (SELECT MAX(s.last_activity_at) FROM user_sessions s WHERE s.user_id = u.id AND s.portal = 'student' AND s.revoked_at IS NULL AND s.expires_at > ?) AS last_activity_at
    FROM users u
    JOIN user_roles ur ON ur.user_id = u.id AND ur.role = 'student'
    LEFT JOIN curricula c ON c.id = u.curriculum_id
    LEFT JOIN qualifications q ON q.id = u.qualification_id
  `).all(now);

  let items = rows.map((r) => ({
    id: r.id,
    studentCode: r.student_code,
    fullName: r.full_name,
    email: r.email,
    plan: r.plan,
    status: r.status,
    curriculum: r.curriculum_code ? { code: r.curriculum_code, name: r.curriculum_name, shortName: r.curriculum_short } : null,
    qualification: r.qualification_code ? { code: r.qualification_code, name: r.qualification_name } : null,
    subjectCount: parseJson(r.subjects, []).length,
    registrationDate: r.created_at,
    lastLoginAt: r.last_login_at,
    lastActivityAt: r.last_activity_at,
    online: !!(r.last_activity_at && r.last_activity_at >= activeCutoff),
    attempts: r.attempts_count,
    completedTopics: r.completed_topics,
  }));

  if (search) {
    items = items.filter((s) => `${s.fullName} ${s.email} ${s.studentCode || ''}`.toLowerCase().includes(search));
  }
  if (curriculum) items = items.filter((s) => s.curriculum?.code === curriculum);
  if (qualification) items = items.filter((s) => s.qualification?.code === qualification);
  if (status) items = items.filter((s) => s.status === status);

  const sorters = {
    registered_desc: (a, b) => b.registrationDate.localeCompare(a.registrationDate) || b.id - a.id,
    registered_asc: (a, b) => a.registrationDate.localeCompare(b.registrationDate) || a.id - b.id,
    name_asc: (a, b) => a.fullName.localeCompare(b.fullName),
    name_desc: (a, b) => b.fullName.localeCompare(a.fullName),
    last_login_desc: (a, b) => String(b.lastLoginAt || '').localeCompare(String(a.lastLoginAt || '')),
    last_login_asc: (a, b) => String(a.lastLoginAt || '').localeCompare(String(b.lastLoginAt || '')),
  };
  items.sort(sorters[sort] || sorters.registered_desc);

  const { items: pageItems, pagination } = paginate(items, req.query.page || 1, req.query.pageSize || 10);
  const allCount = rows.length;
  res.json({
    items: pageItems,
    pagination,
    summary: {
      total: allCount,
      active: rows.filter((r) => r.status === 'active').length,
      suspended: rows.filter((r) => r.status === 'suspended').length,
      online: items.filter((s) => s.online).length,
    },
  });
}));

router.get('/students/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const user = getUserFull(id);
  if (!user || !user.roles.includes('student')) return res.status(404).json({ error: 'Student not found.' });

  const timeout = getTimeoutMinutes();
  const activeCutoff = new Date(Date.now() - timeout * 60 * 1000).toISOString();
  const now = nowIso();

  const attemptStats = db.prepare('SELECT COUNT(*) AS total, ROUND(AVG(percentage), 1) AS avg, MAX(percentage) AS best, SUM(duration_seconds) AS time FROM attempts WHERE user_id = ?').get(id);
  const recentAttempts = db.prepare(`
    SELECT a.id, a.title, a.mode, a.total_marks, a.awarded_marks, a.percentage, a.duration_seconds, a.created_at, s.name AS subject_name, s.slug AS subject_slug
    FROM attempts a LEFT JOIN subjects s ON s.id = a.subject_id WHERE a.user_id = ? ORDER BY a.created_at DESC, a.id DESC LIMIT 10
  `).all(id).map((a) => ({
    id: a.id, title: a.title, mode: a.mode, totalMarks: a.total_marks, awardedMarks: a.awarded_marks, percentage: a.percentage,
    durationSeconds: a.duration_seconds, createdAt: a.created_at, subjectName: a.subject_name, subjectSlug: a.subject_slug,
  }));

  const progress = user.subjects.map((s) => {
    const totalTopics = db.prepare('SELECT COUNT(*) AS c FROM topics WHERE subject_id = ?').get(s.id).c;
    const completedTopics = db.prepare('SELECT COUNT(*) AS c FROM topic_progress tp JOIN topics t ON t.id = tp.topic_id WHERE tp.user_id = ? AND t.subject_id = ?').get(id, s.id).c;
    const stats = db.prepare('SELECT COUNT(*) AS attempts, ROUND(AVG(percentage), 1) AS avg, MAX(percentage) AS best FROM attempts WHERE user_id = ? AND subject_id = ?').get(id, s.id);
    return {
      subject: s, totalTopics, completedTopics,
      percent: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0,
      attempts: stats.attempts || 0, avgScore: stats.avg ?? null, bestScore: stats.best ?? null,
    };
  });

  const savedNotes = db.prepare(`
    SELECT b.created_at, t.id AS topic_id, t.title, t.slug AS topic_slug, s.name AS subject_name, s.slug AS subject_slug
    FROM bookmarks b JOIN topics t ON t.id = b.item_id JOIN subjects s ON s.id = t.subject_id
    WHERE b.user_id = ? AND b.item_type = 'note' ORDER BY b.created_at DESC LIMIT 20
  `).all(id).map((b) => ({ ...b, url: `/subjects/${b.subject_slug}/topics/${b.topic_slug}` }));

  const savedResources = db.prepare(`
    SELECT b.created_at, r.id, r.title, r.year, cat.name AS category_name, s.name AS subject_name
    FROM bookmarks b JOIN resources r ON r.id = b.item_id LEFT JOIN resource_categories cat ON cat.id = r.category_id LEFT JOIN subjects s ON s.id = r.subject_id
    WHERE b.user_id = ? AND b.item_type = 'resource' AND r.status = 'published' ORDER BY b.created_at DESC LIMIT 20
  `).all(id).map((r) => ({ id: r.id, title: r.title, year: r.year, categoryName: r.category_name, subjectName: r.subject_name, savedAt: r.created_at }));

  const bookmarkedQuestionCount = db.prepare("SELECT COUNT(*) AS c FROM bookmarks WHERE user_id = ? AND item_type = 'question'").get(id).c;

  const activity = db.prepare('SELECT type, ref_id, meta, created_at FROM activity_log WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 15').all(id).map((a) => ({
    type: a.type, refId: a.ref_id, meta: parseJson(a.meta, {}), createdAt: a.created_at,
  }));

  const sessions = db.prepare(`
    SELECT id, ip, user_agent, remember, created_at, last_activity_at, expires_at, revoked_at
    FROM user_sessions WHERE user_id = ? AND portal = 'student' ORDER BY created_at DESC LIMIT 10
  `).all(id).map((s) => ({
    id: s.id, ip: s.ip, device: deviceLabel(s.user_agent), remember: !!s.remember, createdAt: s.created_at,
    lastActivityAt: s.last_activity_at, expiresAt: s.expires_at, revokedAt: s.revoked_at,
    active: !s.revoked_at && s.expires_at > now && s.last_activity_at >= activeCutoff,
  }));

  const loginHistory = db.prepare(`
    SELECT id, status, failure_reason, ip, user_agent, created_at FROM login_activity
    WHERE user_id = ? AND portal = 'student' ORDER BY created_at DESC, id DESC LIMIT 12
  `).all(id).map((l) => ({
    id: l.id, status: l.status, failureReason: l.failure_reason, ip: l.ip, device: deviceLabel(l.user_agent), createdAt: l.created_at,
  }));

  const loginCounts = db.prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) AS success FROM login_activity WHERE user_id = ? AND portal = 'student'").get(id);

  res.json({
    student: {
      ...user,
      registrationDate: user.createdAt,
      stats: {
        attempts: attemptStats.total || 0,
        avgScore: attemptStats.avg ?? null,
        bestScore: attemptStats.best ?? null,
        timeSpentSeconds: attemptStats.time || 0,
        completedTopics: progress.reduce((sum, p) => sum + p.completedTopics, 0),
        totalTopics: progress.reduce((sum, p) => sum + p.totalTopics, 0),
        savedNotes: savedNotes.length,
        savedResources: savedResources.length,
        bookmarkedQuestions: bookmarkedQuestionCount,
        logins: loginCounts.total || 0,
        successfulLogins: loginCounts.success || 0,
      },
    },
    progress,
    attempts: recentAttempts,
    savedNotes,
    savedResources,
    activity,
    sessions,
    loginHistory,
  });
}));

router.patch('/students/:id/status', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status || '');
  if (!['active', 'suspended'].includes(status)) return res.status(400).json({ error: 'Status must be active or suspended.' });
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Student not found.' });
  const isStudent = db.prepare("SELECT 1 AS ok FROM user_roles WHERE user_id = ? AND role = 'student'").get(id);
  if (!isStudent) return res.status(400).json({ error: 'Only student accounts can be suspended from this screen.' });
  if (id === req.admin.id) return res.status(400).json({ error: 'You cannot change your own account status.' });

  const reason = trim(req.body?.reason, 300);
  db.prepare('UPDATE users SET status = ?, updated_at = ? WHERE id = ?').run(status, nowIso(), id);
  if (status === 'suspended') revokeAllSessions(id, 'student');
  audit(req, status === 'suspended' ? 'student.suspend' : 'student.reactivate', 'user', id, { email: row.email, fullName: row.full_name, reason: reason || null });
  res.json({ student: { id, status } });
}));

// ---------- Login activity ----------
function resolveRange(range, from, to) {
  const now = new Date();
  let start;
  let end;
  const label = String(range || '7d');
  if (label === 'today') { start = startOfDay(now); end = endOfDay(now); }
  else if (label === 'yesterday') { start = startOfDay(addDays(now, -1)); end = endOfDay(addDays(now, -1)); }
  else if (label === '30d') { start = startOfDay(addDays(now, -29)); end = endOfDay(now); }
  else if (label === 'custom') {
    const f = parseDateOnly(from);
    const t = parseDateOnly(to);
    start = f ? startOfDay(f) : startOfDay(addDays(now, -6));
    end = t ? endOfDay(t) : endOfDay(now);
    if (start > end) { const tmp = start; start = startOfDay(end); end = endOfDay(tmp); }
  } else { start = startOfDay(addDays(now, -6)); end = endOfDay(now); }
  return { start: start.toISOString(), end: end.toISOString(), range: label };
}

router.get('/login-activity', asyncHandler(async (req, res) => {
  const { start, end, range } = resolveRange(req.query.range, req.query.from, req.query.to);
  const status = req.query.status ? String(req.query.status) : '';
  const portal = req.query.portal ? String(req.query.portal) : '';
  const search = trim(req.query.search, 120).toLowerCase();

  const where = ['l.created_at >= ?', 'l.created_at <= ?'];
  const params = [start, end];
  if (status === 'success' || status === 'failed') { where.push('l.status = ?'); params.push(status); }
  if (portal === 'student' || portal === 'admin') { where.push('l.portal = ?'); params.push(portal); }

  const rows = db.prepare(`
    SELECT l.id, l.user_id, l.email, l.full_name, l.portal, l.status, l.failure_reason, l.ip, l.user_agent, l.session_id, l.created_at,
           u.full_name AS current_name, u.student_code,
           s.created_at AS session_started_at, s.last_activity_at, s.expires_at, s.revoked_at, s.remember
    FROM login_activity l
    LEFT JOIN users u ON u.id = l.user_id
    LEFT JOIN user_sessions s ON s.id = l.session_id
    WHERE ${where.join(' AND ')}
    ORDER BY l.created_at DESC, l.id DESC
  `).all(...params);

  const timeout = getTimeoutMinutes();
  const activeCutoff = new Date(Date.now() - timeout * 60 * 1000).toISOString();
  const now = nowIso();

  let items = rows.map((r) => ({
    id: r.id,
    userId: r.user_id,
    fullName: r.current_name || r.full_name || '',
    email: r.email || '',
    studentCode: r.student_code || null,
    portal: r.portal,
    status: r.status,
    failureReason: r.failure_reason || null,
    ip: r.ip || '',
    device: deviceLabel(r.user_agent),
    createdAt: r.created_at,
    session: r.session_id ? {
      id: r.session_id,
      startedAt: r.session_started_at,
      lastActivityAt: r.last_activity_at,
      expiresAt: r.expires_at,
      remember: !!r.remember,
      active: !r.revoked_at && r.expires_at > now && r.last_activity_at >= activeCutoff,
      ended: !!r.revoked_at,
    } : null,
  }));

  if (search) items = items.filter((i) => `${i.fullName} ${i.email} ${i.ip}`.toLowerCase().includes(search));

  const summary = {
    total: items.length,
    success: items.filter((i) => i.status === 'success').length,
    failed: items.filter((i) => i.status === 'failed').length,
    uniqueUsers: new Set(items.filter((i) => i.status === 'success').map((i) => i.email.toLowerCase())).size,
    range, from: start, to: end,
  };

  const { items: pageItems, pagination } = paginate(items, req.query.page || 1, req.query.pageSize || 12);
  res.json({ items: pageItems, pagination, summary });
}));

// ---------- Live activity ----------
router.get('/live-activity', asyncHandler(async (req, res) => {
  const timeout = getTimeoutMinutes();
  const cutoff = new Date(Date.now() - timeout * 60 * 1000).toISOString();
  const now = nowIso();
  const rows = db.prepare(`
    SELECT s.id, s.user_id, s.portal, s.ip, s.user_agent, s.remember, s.created_at, s.last_activity_at, s.expires_at,
           u.full_name, u.email, u.student_code, u.plan, u.status AS user_status
    FROM user_sessions s JOIN users u ON u.id = s.user_id
    WHERE s.revoked_at IS NULL AND s.expires_at > ? AND s.last_activity_at >= ? AND u.status = 'active'
    ORDER BY s.last_activity_at DESC
  `).all(now, cutoff);
  const nowMs = Date.now();
  const items = rows.map((r) => {
    const idleSeconds = Math.max(0, Math.round((nowMs - new Date(r.last_activity_at).getTime()) / 1000));
    return {
      sessionId: r.id, userId: r.user_id, fullName: r.full_name, email: r.email, studentCode: r.student_code,
      portal: r.portal, plan: r.plan, ip: r.ip || '', device: deviceLabel(r.user_agent), remember: !!r.remember,
      sessionStart: r.created_at, lastActivity: r.last_activity_at, expiresAt: r.expires_at,
      idleSeconds, status: idleSeconds <= 120 ? 'active' : 'idle',
    };
  });
  res.json({
    items,
    timeoutMinutes: timeout,
    generatedAt: now,
    summary: {
      activeSessions: items.length,
      activeStudents: items.filter((i) => i.portal === 'student').length,
      activeAdmins: items.filter((i) => i.portal === 'admin').length,
      activeNow: items.filter((i) => i.status === 'active').length,
    },
  });
}));

router.post('/live-activity/:sessionId/revoke', asyncHandler(async (req, res) => {
  const sessionId = Number(req.params.sessionId);
  const row = db.prepare('SELECT s.*, u.email, u.full_name FROM user_sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?').get(sessionId);
  if (!row) return res.status(404).json({ error: 'Session not found.' });
  if (row.revoked_at) return res.json({ ok: true, alreadyRevoked: true });
  if (row.user_id === req.admin.id && row.portal === 'admin') return res.status(400).json({ error: 'Use the Sign out button to end your own administrator session.' });
  db.prepare('UPDATE user_sessions SET revoked_at = ? WHERE id = ?').run(nowIso(), sessionId);
  audit(req, 'session.revoke', 'session', sessionId, { email: row.email, fullName: row.full_name, portal: row.portal });
  res.json({ ok: true });
}));

// ---------- Student progress ----------
router.get('/progress', asyncHandler(async (req, res) => {
  const search = trim(req.query.search, 120).toLowerCase();
  const curriculum = req.query.curriculum ? String(req.query.curriculum) : '';
  const now = new Date();
  const weekAgo = addDays(startOfDay(now), -6).toISOString();

  const rows = db.prepare(`
    SELECT u.id, u.student_code, u.full_name, u.email, u.status, u.created_at, u.subjects,
           c.code AS curriculum_code, c.short_name AS curriculum_short,
           (SELECT COUNT(*) FROM topic_progress tp WHERE tp.user_id = u.id) AS completed_topics,
           (SELECT COUNT(*) FROM attempts a WHERE a.user_id = u.id) AS attempts_count,
           (SELECT ROUND(AVG(a.percentage), 1) FROM attempts a WHERE a.user_id = u.id) AS avg_score,
           (SELECT MAX(a.created_at) FROM attempts a WHERE a.user_id = u.id) AS last_attempt_at,
           (SELECT MAX(al.created_at) FROM activity_log al WHERE al.user_id = u.id) AS last_active_at
    FROM users u JOIN user_roles ur ON ur.user_id = u.id AND ur.role = 'student'
    LEFT JOIN curricula c ON c.id = u.curriculum_id
  `).all();

  const totalTopicsBySubject = new Map(db.prepare('SELECT subject_id, COUNT(*) AS c FROM topics GROUP BY subject_id').all().map((r) => [r.subject_id, r.c]));
  const subjectIdBySlug = new Map(db.prepare('SELECT id, slug FROM subjects').all().map((r) => [r.slug, r.id]));

  let items = rows.map((r) => {
    const slugs = parseJson(r.subjects, []);
    const totalTopics = slugs.reduce((sum, slug) => sum + (totalTopicsBySubject.get(subjectIdBySlug.get(slug)) || 0), 0);
    return {
      id: r.id, studentCode: r.student_code, fullName: r.full_name, email: r.email, status: r.status,
      curriculum: r.curriculum_code ? { code: r.curriculum_code, shortName: r.curriculum_short } : null,
      subjectCount: slugs.length,
      completedTopics: r.completed_topics,
      totalTopics,
      progressPercent: totalTopics ? Math.round((r.completed_topics / totalTopics) * 100) : 0,
      attempts: r.attempts_count,
      avgScore: r.avg_score ?? null,
      lastAttemptAt: r.last_attempt_at,
      lastActiveAt: r.last_active_at,
      activeThisWeek: !!(r.last_active_at && r.last_active_at >= weekAgo),
      registeredAt: r.created_at,
    };
  });
  if (search) items = items.filter((s) => `${s.fullName} ${s.email} ${s.studentCode || ''}`.toLowerCase().includes(search));
  if (curriculum) items = items.filter((s) => s.curriculum?.code === curriculum);
  items.sort((a, b) => b.progressPercent - a.progressPercent || b.attempts - a.attempts);

  const allAttempts = db.prepare('SELECT percentage FROM attempts').all();
  const summary = {
    learners: rows.length,
    activeThisWeek: items.filter((s) => s.activeThisWeek).length,
    averageProgress: items.length ? Math.round(items.reduce((sum, s) => sum + s.progressPercent, 0) / items.length) : 0,
    averageScore: allAttempts.length ? Math.round((allAttempts.reduce((sum, a) => sum + a.percentage, 0) / allAttempts.length) * 10) / 10 : null,
    totalAttempts: allAttempts.length,
    topicsCompleted: rows.reduce((sum, r) => sum + r.completed_topics, 0),
  };

  const { items: pageItems, pagination } = paginate(items, req.query.page || 1, req.query.pageSize || 12);
  res.json({ items: pageItems, pagination, summary });
}));

// ============================================================
// CONTENT MANAGEMENT — resources CMS
// ============================================================

function serializeAdminResource(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    curriculum: row.curriculum_id ? { id: row.curriculum_id, code: row.curriculum_code, name: row.curriculum_name, shortName: row.curriculum_short } : null,
    qualification: row.qualification_id ? { id: row.qualification_id, code: row.qualification_code, name: row.qualification_name } : null,
    subject: row.subject_id ? { id: row.subject_id, slug: row.subject_slug, name: row.subject_name, icon: row.subject_icon, color: row.subject_color } : null,
    topic: row.topic_id ? { id: row.topic_id, slug: row.topic_slug, title: row.topic_title } : null,
    category: { id: row.category_id, code: row.category_code, name: row.category_name, icon: row.category_icon },
    year: row.year,
    session: row.session,
    paperNumber: row.paper_number,
    board: row.board,
    visibility: row.visibility,
    status: row.status,
    fileExt: row.file_ext,
    mimeType: row.mime_type,
    fileSize: row.file_size,
    isOfficial: !!row.is_official,
    sourceType: row.source_type,
    checksum: row.checksum,
    uploadDate: row.upload_date,
    updatedAt: row.updated_at,
    downloads: row.downloads,
    version: row.version,
    originalFilename: row.original_filename,
    storedFilename: row.stored_filename,
    uploaderId: row.uploaded_by,
    uploaderName: row.uploader_name || null,
    relatedResourceId: row.related_resource_id,
    fileUrl: `/api/resources/${row.id}/file`,
    downloadUrl: `/api/resources/${row.id}/download`,
  };
}

function getResourceRow(id) {
  return db.prepare(`${RESOURCE_SELECT} WHERE r.id = ?`).get(id);
}

function resourceStats() {
  const rows = db.prepare(`
    SELECT r.id, r.title, r.file_size, r.status, r.visibility, r.upload_date, r.downloads, r.year, r.file_ext,
           cat.code AS category_code, cat.name AS category_name, s.name AS subject_name, s.slug AS subject_slug, s.icon AS subject_icon, s.color AS subject_color
    FROM resources r JOIN resource_categories cat ON cat.id = r.category_id LEFT JOIN subjects s ON s.id = r.subject_id
  `).all();
  const byCategory = resourceCategories.map((c) => {
    const list = rows.filter((r) => r.category_code === c.code);
    return {
      code: c.code, name: c.name, icon: c.icon, count: list.length,
      published: list.filter((r) => r.status === 'published').length,
      drafts: list.filter((r) => r.status === 'draft').length,
      bytes: list.reduce((sum, r) => sum + (r.file_size || 0), 0),
    };
  });
  return {
    totalResources: rows.length,
    published: rows.filter((r) => r.status === 'published').length,
    drafts: rows.filter((r) => r.status === 'draft').length,
    pastPapers: rows.filter((r) => r.category_code === 'past-paper').length,
    markSchemes: rows.filter((r) => r.category_code === 'mark-scheme').length,
    revisionNotes: rows.filter((r) => r.category_code === 'revision-notes').length,
    worksheets: rows.filter((r) => r.category_code === 'worksheet').length,
    studyGuides: rows.filter((r) => r.category_code === 'study-guide').length,
    practiceQuestions: rows.filter((r) => r.category_code === 'practice-questions').length,
    formulaSheets: rows.filter((r) => r.category_code === 'formula-sheet').length,
    storageBytes: rows.reduce((sum, r) => sum + (r.file_size || 0), 0),
    storageByCategory: byCategory.map((c) => ({ code: c.code, name: c.name, bytes: c.bytes, count: c.count })),
    byCategory,
    visibility: {
      public: rows.filter((r) => r.visibility === 'public').length,
      registered: rows.filter((r) => r.visibility === 'registered' || r.visibility === 'premium').length,
    },
    totalDownloads: rows.reduce((sum, r) => sum + (r.downloads || 0), 0),
    recentlyUploaded: [...rows].sort((a, b) => String(b.upload_date).localeCompare(String(a.upload_date)) || b.id - a.id).slice(0, 6).map((r) => ({
      id: r.id, title: r.title, categoryCode: r.category_code, categoryName: r.category_name, subjectName: r.subject_name,
      fileExt: r.file_ext, fileSize: r.file_size, uploadDate: r.upload_date, status: r.status,
    })),
    topDownloaded: [...rows].sort((a, b) => (b.downloads || 0) - (a.downloads || 0)).slice(0, 5).map((r) => ({
      id: r.id, title: r.title, categoryName: r.category_name, subjectName: r.subject_name, downloads: r.downloads,
    })),
  };
}

router.get('/resources/stats', asyncHandler(async (req, res) => {
  res.json(resourceStats());
}));

router.get('/resources/tree', asyncHandler(async (req, res) => {
  const curricula = db.prepare('SELECT id, code, name, short_name, system FROM curricula WHERE active = 1 ORDER BY sort_order').all();
  const quals = db.prepare('SELECT id, curriculum_id, code, name FROM qualifications ORDER BY sort_order').all();
  const subjectLinks = db.prepare('SELECT sc.curriculum_id, s.id, s.slug, s.name, s.icon, s.color FROM subject_curricula sc JOIN subjects s ON s.id = sc.subject_id ORDER BY s.sort_order, s.name').all();
  const counts = db.prepare(`
    SELECT r.curriculum_id, r.subject_id, cat.code AS category_code, r.status, COUNT(*) AS c
    FROM resources r JOIN resource_categories cat ON cat.id = r.category_id
    GROUP BY r.curriculum_id, r.subject_id, cat.code, r.status
  `).all();

  const countMap = new Map();
  for (const c of counts) {
    const key = `${c.curriculum_id}:${c.subject_id || 0}:${c.category_code}`;
    const cur = countMap.get(key) || { total: 0, published: 0, drafts: 0 };
    cur.total += c.c; if (c.status === 'published') cur.published += c.c; else cur.drafts += c.c;
    countMap.set(key, cur);
  }

  const tree = curricula.map((c) => {
    const subjects = subjectLinks.filter((s) => s.curriculum_id === c.id).map((s) => {
      const categories = resourceCategories.map((cat) => {
        const cm = countMap.get(`${c.id}:${s.id}:${cat.code}`) || { total: 0, published: 0, drafts: 0 };
        return { code: cat.code, name: cat.name, icon: cat.icon, ...cm };
      });
      return { id: s.id, slug: s.slug, name: s.name, icon: s.icon, color: s.color, categories, total: categories.reduce((sum, x) => sum + x.total, 0) };
    });
    const unassigned = resourceCategories.map((cat) => {
      const cm = countMap.get(`${c.id}:0:${cat.code}`) || { total: 0, published: 0, drafts: 0 };
      return { code: cat.code, name: cat.name, ...cm };
    });
    return {
      id: c.id, code: c.code, name: c.name, shortName: c.short_name, system: c.system,
      qualifications: quals.filter((q) => q.curriculum_id === c.id).map((q) => ({ id: q.id, code: q.code, name: q.name })),
      subjects,
      unassignedTotal: unassigned.reduce((sum, x) => sum + x.total, 0),
      total: subjects.reduce((sum, s) => sum + s.total, 0) + unassigned.reduce((sum, x) => sum + x.total, 0),
    };
  });
  res.json({ tree, categories: resourceCategories.map((c) => ({ code: c.code, name: c.name, icon: c.icon })) });
}));

router.get('/resources', asyncHandler(async (req, res) => {
  const where = ['1 = 1'];
  const params = [];
  const q = req.query;
  if (q.search) {
    where.push('(r.title LIKE ? OR r.description LIKE ? OR r.original_filename LIKE ?)');
    const term = `%${trim(q.search, 100)}%`;
    params.push(term, term, term);
  }
  if (q.subject) { where.push('s.slug = ?'); params.push(String(q.subject)); }
  if (q.curriculum) { where.push('c.code = ?'); params.push(String(q.curriculum)); }
  if (q.qualification) { where.push('q.code = ?'); params.push(String(q.qualification)); }
  if (q.category) { where.push('cat.code = ?'); params.push(String(q.category)); }
  if (q.status) { where.push('r.status = ?'); params.push(String(q.status)); }
  if (q.visibility) { where.push('r.visibility = ?'); params.push(String(q.visibility)); }
  if (q.year) { where.push('r.year = ?'); params.push(Number(q.year)); }

  const rows = db.prepare(`${RESOURCE_SELECT} WHERE ${where.join(' AND ')} ORDER BY r.upload_date DESC, r.id DESC`).all(...params);
  let items = rows.map(serializeAdminResource);

  const sort = String(q.sort || '');
  if (sort === 'oldest') items = [...items].reverse();
  else if (sort === 'title') items.sort((a, b) => a.title.localeCompare(b.title));
  else if (sort === 'size_desc') items.sort((a, b) => b.fileSize - a.fileSize);
  else if (sort === 'downloads') items.sort((a, b) => b.downloads - a.downloads);

  const { items: pageItems, pagination } = paginate(items, q.page || 1, q.pageSize || 10);
  res.json({ items: pageItems, pagination, total: items.length });
}));

function parseResourceBody(body, { existing = null, auto = false, filename = '' } = {}) {
  const guess = auto ? resolveGuess(guessFromFilename(filename)) : {};
  const pick = (key, fallback = undefined) => (body[key] !== undefined && body[key] !== '' ? body[key] : fallback);

  const title = trim(pick('title', existing?.title ?? (auto ? cleanTitleFromFilename(filename) : '')), 160);
  const description = trim(pick('description', existing?.description ?? ''), 2000);
  const curriculumId = safeInt(pick('curriculumId', guess.curriculumId ?? existing?.curriculum_id), null);
  const qualificationId = safeInt(pick('qualificationId', guess.qualificationId ?? existing?.qualification_id), null);
  const subjectId = safeInt(pick('subjectId', guess.subjectId ?? existing?.subject_id), null);
  const topicIdRaw = pick('topicId', existing?.topic_id ?? null);
  const topicId = topicIdRaw ? safeInt(topicIdRaw, null) : null;
  let categoryId = safeInt(pick('categoryId', guess.categoryId ?? existing?.category_id), null);
  if (!categoryId && guess.categoryCode) {
    const cat = db.prepare('SELECT id FROM resource_categories WHERE code = ?').get(guess.categoryCode);
    if (cat) categoryId = cat.id;
  }
  const yearRaw = pick('year', guess.year ?? existing?.year ?? null);
  const year = yearRaw === null || yearRaw === '' ? null : Number(yearRaw);
  const session = trim(pick('session', guess.session ?? existing?.session ?? ''), 40) || null;
  const paperNumber = trim(pick('paperNumber', guess.paperNumber ?? existing?.paper_number ?? ''), 20) || null;
  const board = trim(pick('board', guess.board ?? existing?.board ?? 'SE-INTELLECT'), 60) || 'SE-INTELLECT';
  // Resources are free for registered students; anything saved earlier as "premium" is treated as registered-only.
  const visibility = ['public', 'registered'].includes(String(pick('visibility', existing?.visibility ?? 'registered')))
    ? String(pick('visibility', existing?.visibility ?? 'registered'))
    : 'registered';
  const status = String(pick('status', existing?.status ?? 'draft'));
  const isOfficial = toBool(pick('isOfficial', existing?.is_official ?? false));
  const sourceType = trim(pick('sourceType', existing?.source_type ?? (isOfficial ? 'official-upload' : 'original')), 40) || 'original';
  const relatedRaw = pick('relatedResourceId', existing?.related_resource_id ?? null);
  const relatedResourceId = relatedRaw ? safeInt(relatedRaw, null) : null;

  const errors = [];
  if (title.length < 2) errors.push('Title is required (at least 2 characters).');
  const curriculum = curriculumId ? db.prepare('SELECT * FROM curricula WHERE id = ?').get(curriculumId) : null;
  if (!curriculum) errors.push('Please choose a valid curriculum.');
  const qualification = qualificationId ? db.prepare('SELECT * FROM qualifications WHERE id = ?').get(qualificationId) : null;
  if (!qualification) errors.push('Please choose a valid qualification.');
  else if (curriculum && qualification.curriculum_id !== curriculum.id) errors.push('The qualification must belong to the selected curriculum.');
  const subject = subjectId ? db.prepare('SELECT * FROM subjects WHERE id = ?').get(subjectId) : null;
  if (!subject) errors.push('Please choose a valid subject.');
  if (topicId) {
    const topic = db.prepare('SELECT * FROM topics WHERE id = ?').get(topicId);
    if (!topic || (subject && topic.subject_id !== subject.id)) errors.push('The selected topic does not belong to the selected subject.');
  }
  const category = categoryId ? db.prepare('SELECT * FROM resource_categories WHERE id = ?').get(categoryId) : null;
  if (!category) errors.push('Please choose a valid resource category.');
  if (year !== null && (!Number.isInteger(year) || year < 1980 || year > new Date().getFullYear() + 1)) errors.push('Please enter a valid exam year.');
  if (!['public', 'registered'].includes(visibility)) errors.push('Invalid visibility option.');
  if (!['draft', 'published'].includes(status)) errors.push('Invalid publication status.');
  if (relatedResourceId) {
    const rel = db.prepare('SELECT id FROM resources WHERE id = ?').get(relatedResourceId);
    if (!rel) errors.push('The linked paper or resource could not be found.');
    if (existing && relatedResourceId === existing.id) errors.push('A resource cannot be linked to itself.');
  }
  if (errors.length) throw new HttpError(400, errors[0], { errors });

  return {
    title, description, curriculumId, qualificationId, subjectId, topicId, categoryId, year, session, paperNumber, board,
    visibility, status, isOfficial, sourceType, relatedResourceId,
    autoCategorised: auto && !!guess.categoryCode,
    categoryGuessed: auto && !body.categoryId && !!guess.categoryCode,
  };
}

function assertNotDuplicate(checksum, excludeId = null) {
  const dup = db.prepare('SELECT id, title FROM resources WHERE checksum = ?' + (excludeId ? ' AND id != ?' : '') + ' LIMIT 1').get(...(excludeId ? [checksum, excludeId] : [checksum]));
  if (dup) {
    throw new HttpError(409, `This file is identical to an existing resource: “${dup.title}”. Upload it anyway only if you are sure it is not a duplicate.`, {
      code: 'DUPLICATE_FILE', duplicate: dup,
    });
  }
}

function insertResource(data, stored, req) {
  const now = nowIso();
  const info = db.prepare(`
    INSERT INTO resources (title, description, curriculum_id, qualification_id, subject_id, topic_id, category_id, year, session, paper_number, board,
      visibility, status, file_path, original_filename, stored_filename, file_ext, mime_type, file_size, is_official, source_type, checksum,
      related_resource_id, uploaded_by, upload_date, updated_at, downloads, version)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 1)
  `).run(
    data.title, data.description || null, data.curriculumId, data.qualificationId, data.subjectId, data.topicId, data.categoryId,
    data.year, data.session, data.paperNumber, data.board, data.visibility, data.status, stored.relPath, stored.originalFilename,
    stored.stored, stored.ext, stored.mime, stored.size, data.isOfficial ? 1 : 0, data.sourceType, stored.checksum,
    data.relatedResourceId, req.admin.id, now, now
  );
  return Number(info.lastInsertRowid);
}

function createResourceFromUpload({ file, body, req, auto = false }) {
  if (!file) throw new HttpError(400, 'Please choose a file to upload.');
  const filename = decodeOriginalName(file.originalname);
  let data;
  try {
    data = parseResourceBody(body || {}, { auto, filename });
  } catch (err) {
    safeUnlink(file.path);
    throw err;
  }
  let stored;
  try {
    stored = storeUploadedFile(file);
    if (!toBool(body?.allowDuplicate)) assertNotDuplicate(stored.checksum);
    const id = insertResource(data, stored, req);
    audit(req, 'resource.create', 'resource', id, {
      title: data.title, categoryId: data.categoryId, subjectId: data.subjectId, curriculumId: data.curriculumId,
      visibility: data.visibility, status: data.status, file: stored.originalFilename, autoCategorised: data.autoCategorised,
    });
    return { resource: serializeAdminResource(getResourceRow(id)), autoCategorised: data.autoCategorised };
  } catch (err) {
    if (stored) safeUnlink(stored.dest);
    if (err instanceof HttpError) throw err;
    throw err;
  }
}

router.post('/resources', runUpload(upload.single('file')), asyncHandler(async (req, res) => {
  const { resource, autoCategorised } = createResourceFromUpload({ file: req.file, body: req.body, req, auto: false });
  res.status(201).json({ resource, autoCategorised });
}));

router.post('/resources/bulk', runUpload(upload.array('files', 25)), asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (!files.length) return res.status(400).json({ error: 'Please choose at least one file to upload.' });
  const defaults = parseJson(req.body?.defaults, {}) || {};
  const items = parseJson(req.body?.items, []) || [];
  const autoDetect = toBool(defaults.autoDetect);

  const results = [];
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const filename = decodeOriginalName(file.originalname);
    const item = (Array.isArray(items) && items[i]) || {};
    try {
      // Batch defaults first, then per-file values. When auto-detect is enabled, matches from the
      // file name (category, qualification, subject, year, session, paper) override the batch defaults.
      const body = {
        title: item.title || '',
        description: item.description || defaults.description || '',
        curriculumId: item.curriculumId || defaults.curriculumId,
        qualificationId: item.qualificationId || defaults.qualificationId,
        subjectId: item.subjectId || defaults.subjectId,
        topicId: item.topicId || '',
        categoryId: item.categoryId || defaults.categoryId,
        year: item.year || '',
        session: item.session || '',
        paperNumber: item.paperNumber || '',
        board: item.board || defaults.board || '',
        visibility: item.visibility || defaults.visibility || 'registered',
        status: item.status || defaults.status || 'draft',
        isOfficial: item.isOfficial ?? defaults.isOfficial ?? false,
        relatedResourceId: item.relatedResourceId || '',
      };
      if (autoDetect) {
        const g = resolveGuess(guessFromFilename(filename));
        if (g.categoryId) body.categoryId = g.categoryId;
        if (g.qualificationId) { body.qualificationId = g.qualificationId; body.curriculumId = g.curriculumId; }
        if (g.subjectId) body.subjectId = g.subjectId;
        if (g.year) body.year = g.year;
        if (g.session) body.session = g.session;
        if (g.paperNumber) body.paperNumber = g.paperNumber;
        if (g.board) body.board = g.board;
      }
      if (toBool(defaults.allowDuplicate)) body.allowDuplicate = '1';
      const out = createResourceFromUpload({ file, body, req, auto: true });
      results.push({ filename, ok: true, resource: out.resource, autoCategorised: out.autoCategorised });
    } catch (err) {
      safeUnlink(file.path);
      results.push({
        filename, ok: false, error: err.message || 'Upload failed.',
        code: err.extra?.code || null, duplicate: err.extra?.duplicate || null,
      });
    }
  }
  const uploaded = results.filter((r) => r.ok).length;
  const failed = results.length - uploaded;
  audit(req, 'resource.bulk_upload', 'resource', null, { uploaded, failed, total: results.length, autoDetect });
  res.status(200).json({ results, uploaded, failed });
}));

router.patch('/resources/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM resources WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Resource not found.' });
  const data = parseResourceBody(req.body || {}, { existing });
  const now = nowIso();
  db.prepare(`
    UPDATE resources SET title = ?, description = ?, curriculum_id = ?, qualification_id = ?, subject_id = ?, topic_id = ?, category_id = ?,
      year = ?, session = ?, paper_number = ?, board = ?, visibility = ?, status = ?, is_official = ?, source_type = ?,
      related_resource_id = ?, updated_at = ? WHERE id = ?
  `).run(
    data.title, data.description || null, data.curriculumId, data.qualificationId, data.subjectId, data.topicId, data.categoryId,
    data.year, data.session, data.paperNumber, data.board, data.visibility, data.status, data.isOfficial ? 1 : 0, data.sourceType,
    data.relatedResourceId, now, id
  );
  const changes = {};
  for (const key of ['title', 'visibility', 'status', 'categoryId', 'subjectId', 'curriculumId', 'qualificationId', 'year']) {
    const before = key === 'categoryId' ? existing.category_id : key === 'subjectId' ? existing.subject_id : key === 'curriculumId' ? existing.curriculum_id : key === 'qualificationId' ? existing.qualification_id : existing[key];
    if (String(before ?? '') !== String(data[key] ?? '')) changes[key] = { from: before ?? null, to: data[key] ?? null };
  }
  const action = existing.status !== data.status ? (data.status === 'published' ? 'resource.publish' : 'resource.unpublish') : 'resource.update';
  audit(req, action, 'resource', id, { title: data.title, changes });
  res.json({ resource: serializeAdminResource(getResourceRow(id)) });
}));

router.post('/resources/:id/publish', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM resources WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Resource not found.' });
  db.prepare("UPDATE resources SET status = 'published', updated_at = ? WHERE id = ?").run(nowIso(), id);
  audit(req, 'resource.publish', 'resource', id, { title: existing.title });
  res.json({ resource: serializeAdminResource(getResourceRow(id)) });
}));

router.post('/resources/:id/unpublish', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM resources WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Resource not found.' });
  db.prepare("UPDATE resources SET status = 'draft', updated_at = ? WHERE id = ?").run(nowIso(), id);
  audit(req, 'resource.unpublish', 'resource', id, { title: existing.title });
  res.json({ resource: serializeAdminResource(getResourceRow(id)) });
}));

router.post('/resources/:id/replace-file', runUpload(upload.single('file')), asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM resources WHERE id = ?').get(id);
  if (!existing) { if (req.file) safeUnlink(req.file.path); return res.status(404).json({ error: 'Resource not found.' }); }
  if (!req.file) return res.status(400).json({ error: 'Please choose a replacement file.' });
  let stored;
  try {
    stored = storeUploadedFile(req.file);
    if (!toBool(req.body?.allowDuplicate)) assertNotDuplicate(stored.checksum, id);
  } catch (err) {
    if (stored) safeUnlink(stored.dest);
    if (req.file) safeUnlink(req.file.path);
    throw err;
  }
  const now = nowIso();
  db.prepare(`
    UPDATE resources SET file_path = ?, original_filename = ?, stored_filename = ?, file_ext = ?, mime_type = ?, file_size = ?, checksum = ?,
      version = version + 1, updated_at = ? WHERE id = ?
  `).run(stored.relPath, stored.originalFilename, stored.stored, stored.ext, stored.mime, stored.size, stored.checksum, now, id);
  if (existing.file_path && existing.file_path.startsWith('uploads/resources/')) {
    safeUnlink(path.join(SERVER_ROOT, existing.file_path));
  }
  audit(req, 'resource.replace_file', 'resource', id, { title: existing.title, previous: existing.original_filename, replacement: stored.originalFilename, version: existing.version + 1 });
  res.json({ resource: serializeAdminResource(getResourceRow(id)) });
}));

router.delete('/resources/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM resources WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Resource not found.' });
  db.prepare('DELETE FROM resources WHERE id = ?').run(id);
  if (existing.file_path && existing.file_path.startsWith('uploads/resources/')) {
    safeUnlink(path.join(SERVER_ROOT, existing.file_path));
  }
  audit(req, 'resource.delete', 'resource', id, { title: existing.title, filename: existing.original_filename, categoryId: existing.category_id });
  res.json({ ok: true });
}));

// ============================================================
// CONTENT MANAGEMENT — subjects, topics (revision notes)
// ============================================================

function sanitizeTopicContent(raw) {
  let c = raw;
  if (typeof c === 'string') { try { c = JSON.parse(c); } catch { c = {}; } }
  if (!c || typeof c !== 'object') c = {};
  const arr = (v) => (Array.isArray(v) ? v : []);
  const str = (v, max = 2000) => String(v ?? '').trim().slice(0, max);
  return {
    overview: arr(c.overview).map((s) => str(s, 3000)).filter(Boolean).slice(0, 12),
    keyPoints: arr(c.keyPoints).map((s) => str(s, 600)).filter(Boolean).slice(0, 24),
    definitions: arr(c.definitions).map((d) => ({ term: str(d?.term, 140), meaning: str(d?.meaning, 900) })).filter((d) => d.term && d.meaning).slice(0, 40),
    formulas: arr(c.formulas).map((f) => ({ name: str(f?.name, 140), latex: str(f?.latex, 500), note: str(f?.note, 400) })).filter((f) => f.name && f.latex).slice(0, 40),
    workedExamples: arr(c.workedExamples).map((w) => ({
      title: str(w?.title, 180), problem: str(w?.problem, 1500),
      steps: arr(w?.steps).map((s) => str(s, 700)).filter(Boolean).slice(0, 24), answer: str(w?.answer, 500),
    })).filter((w) => w.title && w.problem).slice(0, 15),
    commonMistakes: arr(c.commonMistakes).map((s) => str(s, 600)).filter(Boolean).slice(0, 20),
    examTips: arr(c.examTips).map((s) => str(s, 600)).filter(Boolean).slice(0, 20),
  };
}

router.get('/subjects', asyncHandler(async (req, res) => {
  const rows = db.prepare(`
    SELECT s.*,
      (SELECT COUNT(*) FROM topics t WHERE t.subject_id = s.id) AS topic_count,
      (SELECT COUNT(*) FROM questions q WHERE q.subject_id = s.id) AS question_count,
      (SELECT COUNT(*) FROM resources r WHERE r.subject_id = s.id) AS resource_count
    FROM subjects s ORDER BY s.sort_order, s.name
  `).all();
  const links = db.prepare('SELECT sc.subject_id, c.code FROM subject_curricula sc JOIN curricula c ON c.id = sc.curriculum_id').all();
  res.json({
    subjects: rows.map((s) => ({
      id: s.id, slug: s.slug, name: s.name, icon: s.icon, color: s.color, tagline: s.tagline, description: s.description,
      sortOrder: s.sort_order, topicCount: s.topic_count, questionCount: s.question_count, resourceCount: s.resource_count,
      curricula: links.filter((l) => l.subject_id === s.id).map((l) => l.code),
    })),
  });
}));

function saveSubjectCurricula(subjectId, curriculaInput) {
  if (!Array.isArray(curriculaInput)) return;
  const codes = curriculaInput.map(String);
  const valid = db.prepare(`SELECT id, code FROM curricula WHERE code IN (${codes.map(() => '?').join(',') || "''"})`).all(...codes);
  db.prepare('DELETE FROM subject_curricula WHERE subject_id = ?').run(subjectId);
  const ins = db.prepare('INSERT OR IGNORE INTO subject_curricula (subject_id, curriculum_id) VALUES (?, ?)');
  for (const c of valid) ins.run(subjectId, c.id);
}

router.post('/subjects', asyncHandler(async (req, res) => {
  const name = trim(req.body?.name, 80);
  if (name.length < 2) return res.status(400).json({ error: 'Subject name is required.' });
  const slug = slugify(req.body?.slug || name);
  if (!slug) return res.status(400).json({ error: 'Please provide a valid subject slug.' });
  if (db.prepare('SELECT 1 AS ok FROM subjects WHERE slug = ?').get(slug)) return res.status(409).json({ error: 'A subject with this slug already exists.' });
  const now = nowIso();
  const info = db.prepare('INSERT INTO subjects (slug, name, icon, color, tagline, description, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(
    slug, name, trim(req.body?.icon, 40) || 'BookOpen', trim(req.body?.color, 20) || '#286B4B', trim(req.body?.tagline, 200) || null,
    trim(req.body?.description, 1200) || null, safeInt(req.body?.sortOrder, 99), now, now
  );
  const id = Number(info.lastInsertRowid);
  saveSubjectCurricula(id, req.body?.curricula || []);
  audit(req, 'subject.create', 'subject', id, { name, slug });
  res.status(201).json({ subject: db.prepare('SELECT * FROM subjects WHERE id = ?').get(id) });
}));

router.patch('/subjects/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM subjects WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Subject not found.' });
  const name = req.body?.name !== undefined ? trim(req.body.name, 80) : existing.name;
  if (name.length < 2) return res.status(400).json({ error: 'Subject name is required.' });
  let slug = existing.slug;
  if (req.body?.slug !== undefined && slugify(req.body.slug) && slugify(req.body.slug) !== existing.slug) {
    slug = slugify(req.body.slug);
    if (db.prepare('SELECT 1 AS ok FROM subjects WHERE slug = ? AND id != ?').get(slug, id)) return res.status(409).json({ error: 'Another subject already uses this slug.' });
  }
  db.prepare('UPDATE subjects SET slug = ?, name = ?, icon = ?, color = ?, tagline = ?, description = ?, sort_order = ?, updated_at = ? WHERE id = ?').run(
    slug, name,
    req.body?.icon !== undefined ? (trim(req.body.icon, 40) || 'BookOpen') : existing.icon,
    req.body?.color !== undefined ? (trim(req.body.color, 20) || '#286B4B') : existing.color,
    req.body?.tagline !== undefined ? (trim(req.body.tagline, 200) || null) : existing.tagline,
    req.body?.description !== undefined ? (trim(req.body.description, 1200) || null) : existing.description,
    req.body?.sortOrder !== undefined ? safeInt(req.body.sortOrder, existing.sort_order) : existing.sort_order,
    nowIso(), id
  );
  if (req.body?.curricula !== undefined) saveSubjectCurricula(id, req.body.curricula);
  audit(req, 'subject.update', 'subject', id, { name, slug });
  res.json({ subject: db.prepare('SELECT * FROM subjects WHERE id = ?').get(id) });
}));

router.delete('/subjects/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM subjects WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Subject not found.' });
  db.prepare('DELETE FROM subjects WHERE id = ?').run(id);
  audit(req, 'subject.delete', 'subject', id, { name: existing.name, slug: existing.slug });
  res.json({ ok: true });
}));

router.get('/topics', asyncHandler(async (req, res) => {
  const subjectId = safeInt(req.query.subjectId, null);
  const rows = subjectId
    ? db.prepare('SELECT * FROM topics WHERE subject_id = ? ORDER BY order_index, id').all(subjectId)
    : db.prepare('SELECT t.*, s.name AS subject_name, s.slug AS subject_slug FROM topics t JOIN subjects s ON s.id = t.subject_id ORDER BY s.sort_order, t.order_index').all();
  res.json({
    topics: rows.map((t) => ({
      id: t.id, subjectId: t.subject_id, subjectName: t.subject_name || null, subjectSlug: t.subject_slug || null,
      slug: t.slug, title: t.title, summary: t.summary, orderIndex: t.order_index, estMinutes: t.est_minutes,
      difficulty: t.difficulty, diagram: t.diagram, content: parseJson(t.content, {}),
      questionCount: db.prepare('SELECT COUNT(*) AS c FROM questions WHERE topic_id = ?').get(t.id).c,
    })),
  });
}));

function validateTopicBody(body, existing = null) {
  const subjectId = safeInt(body.subjectId ?? existing?.subject_id, null);
  const subject = subjectId ? db.prepare('SELECT * FROM subjects WHERE id = ?').get(subjectId) : null;
  if (!subject) throw new HttpError(400, 'Please choose a valid subject.');
  const title = trim(body.title ?? existing?.title, 140);
  if (title.length < 2) throw new HttpError(400, 'Topic title is required.');
  const slug = slugify(body.slug ?? existing?.slug ?? title) || slugify(title);
  const clash = db.prepare('SELECT id FROM topics WHERE subject_id = ? AND slug = ? AND id != ?').get(subjectId, slug, existing?.id || 0);
  if (clash) throw new HttpError(409, 'Another topic in this subject already uses this slug.');
  const estMinutes = safeInt(body.estMinutes ?? existing?.est_minutes, 35) || 35;
  const difficulty = trim(body.difficulty ?? existing?.difficulty, 30) || 'Core';
  const diagram = trim(body.diagram ?? existing?.diagram, 40) || 'conceptMap';
  const content = body.content !== undefined ? sanitizeTopicContent(body.content) : parseJson(existing?.content, {});
  return {
    subjectId, title, slug, summary: trim(body.summary ?? existing?.summary, 600) || null, estMinutes, difficulty, diagram, content,
    orderIndex: body.orderIndex !== undefined ? Number(body.orderIndex) || 0 : (existing ? existing.order_index : (db.prepare('SELECT COALESCE(MAX(order_index), 0) + 1 AS n FROM topics WHERE subject_id = ?').get(subjectId).n)),
  };
}

router.post('/topics', asyncHandler(async (req, res) => {
  const t = validateTopicBody(req.body || {});
  const now = nowIso();
  const info = db.prepare(`
    INSERT INTO topics (subject_id, slug, title, summary, order_index, est_minutes, difficulty, diagram, content, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(t.subjectId, t.slug, t.title, t.summary, t.orderIndex, t.estMinutes, t.difficulty, t.diagram, JSON.stringify(t.content), now, now);
  const id = Number(info.lastInsertRowid);
  audit(req, 'topic.create', 'topic', id, { title: t.title, subjectId: t.subjectId });
  res.status(201).json({ topic: { id, ...t } });
}));

router.patch('/topics/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM topics WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Topic not found.' });
  const t = validateTopicBody(req.body || {}, existing);
  db.prepare(`
    UPDATE topics SET subject_id = ?, slug = ?, title = ?, summary = ?, order_index = ?, est_minutes = ?, difficulty = ?, diagram = ?, content = ?, updated_at = ? WHERE id = ?
  `).run(t.subjectId, t.slug, t.title, t.summary, t.orderIndex, t.estMinutes, t.difficulty, t.diagram, JSON.stringify(t.content), nowIso(), id);
  audit(req, 'topic.update', 'topic', id, { title: t.title, subjectId: t.subjectId });
  res.json({ topic: { id, ...t } });
}));

router.delete('/topics/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM topics WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Topic not found.' });
  db.prepare('DELETE FROM topics WHERE id = ?').run(id);
  audit(req, 'topic.delete', 'topic', id, { title: existing.title });
  res.json({ ok: true });
}));

// ============================================================
// EXAMINATION MANAGEMENT — question bank
// ============================================================

function normalizeOptions(input) {
  let arr = input;
  if (typeof arr === 'string') {
    try { const parsed = JSON.parse(arr); arr = Array.isArray(parsed) ? parsed : arr.split('\n'); } catch { arr = arr.split('\n'); }
  }
  if (!Array.isArray(arr)) return [];
  return arr.map((o) => trim(o, 500)).filter(Boolean);
}

function normalizeMarkScheme(input) {
  let arr = input;
  if (typeof arr === 'string') {
    try { const parsed = JSON.parse(arr); arr = Array.isArray(parsed) ? parsed : arr.split('\n'); } catch { arr = arr.split('\n'); }
  }
  if (!Array.isArray(arr)) return [];
  return arr.map((p) => {
    if (typeof p === 'string') { const text = p.trim(); return { text, keywords: text ? [text] : [] }; }
    const text = trim(p?.text ?? p?.point, 600);
    let keywords = p?.keywords;
    if (typeof keywords === 'string') keywords = keywords.split(',').map((k) => k.trim()).filter(Boolean);
    if (!Array.isArray(keywords)) keywords = [];
    keywords = keywords.map((k) => trim(k, 120)).filter(Boolean);
    return { text, keywords: keywords.length ? keywords : (text ? [text] : []) };
  }).filter((p) => p.text).slice(0, 30);
}

function validateQuestion(body, existing = null) {
  const subjectId = safeInt(body.subjectId ?? existing?.subject_id, null);
  const topicId = safeInt(body.topicId ?? existing?.topic_id, null);
  const subject = subjectId ? db.prepare('SELECT * FROM subjects WHERE id = ?').get(subjectId) : null;
  if (!subject) throw new HttpError(400, 'Please choose a valid subject.');
  const topic = topicId ? db.prepare('SELECT * FROM topics WHERE id = ?').get(topicId) : null;
  if (!topic || topic.subject_id !== subjectId) throw new HttpError(400, 'Please choose a topic that belongs to the selected subject.');
  const type = String(body.type ?? existing?.type ?? 'short');
  if (!['mcq', 'short', 'structured'].includes(type)) throw new HttpError(400, 'Question type must be multiple choice, short answer or structured.');
  const difficulty = String(body.difficulty ?? existing?.difficulty ?? 'medium');
  if (!['easy', 'medium', 'hard'].includes(difficulty)) throw new HttpError(400, 'Difficulty must be easy, medium or hard.');
  const prompt = trim(body.prompt ?? existing?.prompt, 5000);
  if (prompt.length < 5) throw new HttpError(400, 'Question prompt is required.');
  const explanation = trim(body.explanation ?? existing?.explanation ?? '', 3000);
  const modelAnswer = trim(body.modelAnswer ?? existing?.model_answer ?? '', 5000);
  let options = [];
  let correctIndex = null;
  let markScheme = [];
  let marks = 1;
  if (type === 'mcq') {
    options = normalizeOptions(body.options !== undefined ? body.options : parseJson(existing?.options, []));
    if (options.length < 2) throw new HttpError(400, 'Multiple choice questions need at least two options.');
    if (options.length > 6) throw new HttpError(400, 'Multiple choice questions can have at most six options.');
    const ci = body.correctIndex !== undefined ? Number(body.correctIndex) : existing?.correct_index;
    if (!Number.isInteger(ci) || ci < 0 || ci >= options.length) throw new HttpError(400, 'Please select which option is correct.');
    correctIndex = ci;
    marks = 1;
  } else {
    markScheme = normalizeMarkScheme(body.markScheme !== undefined ? body.markScheme : parseJson(existing?.mark_scheme, []));
    if (!markScheme.length) throw new HttpError(400, 'Written questions need at least one marking point.');
    marks = markScheme.length;
  }
  return { subjectId, topicId, type, difficulty, marks, prompt, options, correctIndex, modelAnswer, markScheme, explanation };
}

function serializeQuestionRow(row) {
  return {
    id: row.id, subjectId: row.subject_id, subjectName: row.subject_name, subjectSlug: row.subject_slug,
    topicId: row.topic_id, topicTitle: row.topic_title, topicSlug: row.topic_slug,
    type: row.type, difficulty: row.difficulty, marks: row.marks, prompt: row.prompt,
    options: parseJson(row.options, []), correctIndex: row.correct_index, modelAnswer: row.model_answer || '',
    markScheme: parseJson(row.mark_scheme, []), explanation: row.explanation || '', createdAt: row.created_at, updatedAt: row.updated_at,
  };
}

router.get('/questions', asyncHandler(async (req, res) => {
  const where = ['1 = 1'];
  const params = [];
  if (req.query.subjectId) { where.push('q.subject_id = ?'); params.push(Number(req.query.subjectId)); }
  if (req.query.topicId) { where.push('q.topic_id = ?'); params.push(Number(req.query.topicId)); }
  if (req.query.type) { where.push('q.type = ?'); params.push(String(req.query.type)); }
  if (req.query.difficulty) { where.push('q.difficulty = ?'); params.push(String(req.query.difficulty)); }
  if (req.query.search) { where.push('(q.prompt LIKE ? OR q.explanation LIKE ?)'); const t = `%${trim(req.query.search, 100)}%`; params.push(t, t); }
  const rows = db.prepare(`
    SELECT q.*, s.name AS subject_name, s.slug AS subject_slug, t.title AS topic_title, t.slug AS topic_slug
    FROM questions q JOIN subjects s ON s.id = q.subject_id JOIN topics t ON t.id = q.topic_id
    WHERE ${where.join(' AND ')} ORDER BY q.id DESC
  `).all(...params);
  const items = rows.map(serializeQuestionRow);
  const { items: pageItems, pagination } = paginate(items, req.query.page || 1, req.query.pageSize || 10);
  const counts = { total: items.length, mcq: items.filter((q) => q.type === 'mcq').length, short: items.filter((q) => q.type === 'short').length, structured: items.filter((q) => q.type === 'structured').length };
  res.json({ items: pageItems, pagination, counts });
}));

router.post('/questions', asyncHandler(async (req, res) => {
  const q = validateQuestion(req.body || {});
  const now = nowIso();
  const info = db.prepare(`
    INSERT INTO questions (subject_id, topic_id, type, difficulty, marks, prompt, options, correct_index, model_answer, mark_scheme, explanation, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(q.subjectId, q.topicId, q.type, q.difficulty, q.marks, q.prompt, q.type === 'mcq' ? JSON.stringify(q.options) : null, q.correctIndex,
    q.modelAnswer || null, q.type === 'mcq' ? null : JSON.stringify(q.markScheme), q.explanation || null, now, now);
  const id = Number(info.lastInsertRowid);
  audit(req, 'question.create', 'question', id, { subjectId: q.subjectId, topicId: q.topicId, type: q.type, marks: q.marks });
  res.status(201).json({ question: serializeQuestionRow(db.prepare('SELECT q.*, s.name AS subject_name, s.slug AS subject_slug, t.title AS topic_title, t.slug AS topic_slug FROM questions q JOIN subjects s ON s.id = q.subject_id JOIN topics t ON t.id = q.topic_id WHERE q.id = ?').get(id)) });
}));

router.patch('/questions/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM questions WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Question not found.' });
  const q = validateQuestion(req.body || {}, existing);
  db.prepare(`
    UPDATE questions SET subject_id = ?, topic_id = ?, type = ?, difficulty = ?, marks = ?, prompt = ?, options = ?, correct_index = ?,
      model_answer = ?, mark_scheme = ?, explanation = ?, updated_at = ? WHERE id = ?
  `).run(q.subjectId, q.topicId, q.type, q.difficulty, q.marks, q.prompt, q.type === 'mcq' ? JSON.stringify(q.options) : null, q.correctIndex,
    q.modelAnswer || null, q.type === 'mcq' ? null : JSON.stringify(q.markScheme), q.explanation || null, nowIso(), id);
  audit(req, 'question.update', 'question', id, { subjectId: q.subjectId, topicId: q.topicId, type: q.type, marks: q.marks });
  res.json({ question: serializeQuestionRow(db.prepare('SELECT q.*, s.name AS subject_name, s.slug AS subject_slug, t.title AS topic_title, t.slug AS topic_slug FROM questions q JOIN subjects s ON s.id = q.subject_id JOIN topics t ON t.id = q.topic_id WHERE q.id = ?').get(id)) });
}));

router.delete('/questions/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id, subject_id, topic_id, type FROM questions WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Question not found.' });
  db.prepare('DELETE FROM questions WHERE id = ?').run(id);
  audit(req, 'question.delete', 'question', id, existing);
  res.json({ ok: true });
}));

// ============================================================
// TAXONOMY (curricula, qualifications, categories) & admins
// ============================================================

router.get('/taxonomy', asyncHandler(async (req, res) => {
  const curricula = db.prepare('SELECT * FROM curricula ORDER BY sort_order, id').all();
  const quals = db.prepare('SELECT * FROM qualifications ORDER BY curriculum_id, sort_order').all();
  res.json({
    curricula: curricula.map((c) => ({
      id: c.id, code: c.code, name: c.name, system: c.system, shortName: c.short_name, description: c.description, active: !!c.active, sortOrder: c.sort_order,
      qualifications: quals.filter((q) => q.curriculum_id === c.id).map((q) => ({ id: q.id, code: q.code, name: q.name, sortOrder: q.sort_order })),
    })),
    categories: db.prepare('SELECT * FROM resource_categories ORDER BY sort_order, id').all().map((c) => ({ id: c.id, code: c.code, name: c.name, description: c.description, icon: c.icon, sortOrder: c.sort_order })),
    subjects: db.prepare('SELECT id, slug, name, icon, color FROM subjects ORDER BY sort_order, name').all(),
    boards: ['SE-INTELLECT', 'Cambridge International', 'UNEB'],
  });
}));

router.post('/curricula', asyncHandler(async (req, res) => {
  const name = trim(req.body?.name, 100);
  const code = slugify(req.body?.code || name);
  if (name.length < 2 || !code) return res.status(400).json({ error: 'Curriculum name is required.' });
  if (db.prepare('SELECT 1 AS ok FROM curricula WHERE code = ?').get(code)) return res.status(409).json({ error: 'A curriculum with this code already exists.' });
  const info = db.prepare('INSERT INTO curricula (code, name, system, short_name, description, active, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
    code, name, trim(req.body?.system, 80) || name, trim(req.body?.shortName, 40) || name, trim(req.body?.description, 600) || null,
    req.body?.active === false ? 0 : 1, safeInt(req.body?.sortOrder, 9), nowIso()
  );
  const id = Number(info.lastInsertRowid);
  audit(req, 'curriculum.create', 'curriculum', id, { code, name });
  res.status(201).json({ curriculum: db.prepare('SELECT * FROM curricula WHERE id = ?').get(id) });
}));

router.patch('/curricula/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM curricula WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Curriculum not found.' });
  db.prepare('UPDATE curricula SET name = ?, system = ?, short_name = ?, description = ?, active = ?, sort_order = ? WHERE id = ?').run(
    trim(req.body?.name ?? existing.name, 100) || existing.name,
    trim(req.body?.system ?? existing.system, 80) || existing.system,
    trim(req.body?.shortName ?? existing.short_name, 40) || existing.short_name,
    req.body?.description !== undefined ? (trim(req.body.description, 600) || null) : existing.description,
    req.body?.active !== undefined ? (toBool(req.body.active) ? 1 : 0) : existing.active,
    req.body?.sortOrder !== undefined ? safeInt(req.body.sortOrder, existing.sort_order) : existing.sort_order,
    id
  );
  audit(req, 'curriculum.update', 'curriculum', id, { name: req.body?.name ?? existing.name });
  res.json({ curriculum: db.prepare('SELECT * FROM curricula WHERE id = ?').get(id) });
}));

router.post('/qualifications', asyncHandler(async (req, res) => {
  const curriculumId = safeInt(req.body?.curriculumId, null);
  const curriculum = curriculumId ? db.prepare('SELECT * FROM curricula WHERE id = ?').get(curriculumId) : null;
  if (!curriculum) return res.status(400).json({ error: 'Please choose a valid curriculum.' });
  const name = trim(req.body?.name, 80);
  const code = slugify(req.body?.code || name);
  if (!name || !code) return res.status(400).json({ error: 'Qualification name is required.' });
  if (db.prepare('SELECT 1 AS ok FROM qualifications WHERE curriculum_id = ? AND code = ?').get(curriculumId, code)) return res.status(409).json({ error: 'This curriculum already has a qualification with that code.' });
  const info = db.prepare('INSERT INTO qualifications (curriculum_id, code, name, sort_order) VALUES (?, ?, ?, ?)').run(curriculumId, code, name, safeInt(req.body?.sortOrder, 9));
  const id = Number(info.lastInsertRowid);
  audit(req, 'qualification.create', 'qualification', id, { code, name, curriculumId });
  res.status(201).json({ qualification: db.prepare('SELECT * FROM qualifications WHERE id = ?').get(id) });
}));

router.patch('/qualifications/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM qualifications WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Qualification not found.' });
  db.prepare('UPDATE qualifications SET name = ?, sort_order = ? WHERE id = ?').run(trim(req.body?.name ?? existing.name, 80) || existing.name, req.body?.sortOrder !== undefined ? safeInt(req.body.sortOrder, existing.sort_order) : existing.sort_order, id);
  audit(req, 'qualification.update', 'qualification', id, { name: req.body?.name ?? existing.name });
  res.json({ qualification: db.prepare('SELECT * FROM qualifications WHERE id = ?').get(id) });
}));

router.delete('/qualifications/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM qualifications WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Qualification not found.' });
  const usedByUsers = db.prepare('SELECT COUNT(*) AS c FROM users WHERE qualification_id = ?').get(id).c;
  const usedByResources = db.prepare('SELECT COUNT(*) AS c FROM resources WHERE qualification_id = ?').get(id).c;
  if (usedByUsers || usedByResources) return res.status(409).json({ error: `Cannot delete: ${usedByUsers} student(s) and ${usedByResources} resource(s) still use this qualification.` });
  db.prepare('DELETE FROM qualifications WHERE id = ?').run(id);
  audit(req, 'qualification.delete', 'qualification', id, { code: existing.code, name: existing.name });
  res.json({ ok: true });
}));

router.post('/categories', asyncHandler(async (req, res) => {
  const name = trim(req.body?.name, 80);
  const code = slugify(req.body?.code || name);
  if (!name || !code) return res.status(400).json({ error: 'Category name is required.' });
  if (db.prepare('SELECT 1 AS ok FROM resource_categories WHERE code = ?').get(code)) return res.status(409).json({ error: 'A category with this code already exists.' });
  const info = db.prepare('INSERT INTO resource_categories (code, name, description, icon, sort_order) VALUES (?, ?, ?, ?, ?)').run(code, name, trim(req.body?.description, 300) || null, trim(req.body?.icon, 40) || 'FolderOpen', safeInt(req.body?.sortOrder, 9));
  const id = Number(info.lastInsertRowid);
  audit(req, 'category.create', 'resource_category', id, { code, name });
  res.status(201).json({ category: db.prepare('SELECT * FROM resource_categories WHERE id = ?').get(id) });
}));

router.patch('/categories/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM resource_categories WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Category not found.' });
  db.prepare('UPDATE resource_categories SET name = ?, description = ?, icon = ?, sort_order = ? WHERE id = ?').run(
    trim(req.body?.name ?? existing.name, 80) || existing.name,
    req.body?.description !== undefined ? (trim(req.body.description, 300) || null) : existing.description,
    trim(req.body?.icon ?? existing.icon, 40) || existing.icon,
    req.body?.sortOrder !== undefined ? safeInt(req.body.sortOrder, existing.sort_order) : existing.sort_order, id
  );
  audit(req, 'category.update', 'resource_category', id, { name: req.body?.name ?? existing.name });
  res.json({ category: db.prepare('SELECT * FROM resource_categories WHERE id = ?').get(id) });
}));

router.get('/admins', asyncHandler(async (req, res) => {
  const rows = db.prepare(`
    SELECT u.id, u.full_name, u.email, u.status, u.student_code, u.created_at, u.last_login_at
    FROM users u JOIN user_roles ur ON ur.user_id = u.id AND ur.role = 'admin' ORDER BY u.created_at
  `).all();
  const timeout = getTimeoutMinutes();
  const cutoff = new Date(Date.now() - timeout * 60 * 1000).toISOString();
  const now = nowIso();
  res.json({
    admins: rows.map((a) => ({
      id: a.id, fullName: a.full_name, email: a.email, status: a.status, adminCode: a.student_code, createdAt: a.created_at,
      lastLoginAt: a.last_login_at, isSelf: a.id === req.admin.id,
      online: !!db.prepare("SELECT 1 AS ok FROM user_sessions WHERE user_id = ? AND portal = 'admin' AND revoked_at IS NULL AND expires_at > ? AND last_activity_at >= ?").get(a.id, now, cutoff),
    })),
  });
}));

router.post('/admins', asyncHandler(async (req, res) => {
  const fullName = trim(req.body?.fullName, 100);
  const email = trim(req.body?.email, 160).toLowerCase();
  const password = String(req.body?.password || '');
  const currentPassword = String(req.body?.currentPassword || '');
  const me = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.admin.id);
  if (!verifySecret(currentPassword, me.password_hash)) return res.status(400).json({ error: 'Your administrator password is incorrect.' });
  const errors = [];
  if (fullName.length < 2) errors.push('Please enter the administrator’s full name.');
  if (!isValidEmail(email)) errors.push('Please enter a valid email address.');
  const issues = passwordIssues(password);
  if (password.length < 10 || issues.length) errors.push('Administrator passwords must be at least 10 characters and include a letter and a number.');
  if (errors.length) return res.status(400).json({ error: errors[0], errors });
  if (db.prepare('SELECT 1 AS ok FROM users WHERE email = ?').get(email)) return res.status(409).json({ error: 'An account with this email already exists.' });
  const now = nowIso();
  const info = db.prepare('INSERT INTO users (full_name, email, password_hash, plan, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)').run(fullName, email, hashSecret(password), 'premium', 'active', now, now);
  const id = Number(info.lastInsertRowid);
  db.prepare('UPDATE users SET student_code = ? WHERE id = ?').run(`SEI-ADMIN-${String(id).padStart(4, '0')}`, id);
  db.prepare("INSERT INTO user_roles (user_id, role, assigned_at, assigned_by) VALUES (?, 'admin', ?, ?)").run(id, now, req.admin.id);
  audit(req, 'admin.create', 'user', id, { email, fullName });
  res.status(201).json({ admin: { id, fullName, email, status: 'active' } });
}));

router.patch('/admins/:id/status', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status || '');
  if (!['active', 'suspended'].includes(status)) return res.status(400).json({ error: 'Status must be active or suspended.' });
  if (id === req.admin.id) return res.status(400).json({ error: 'You cannot change the status of your own administrator account.' });
  const row = db.prepare("SELECT u.* FROM users u JOIN user_roles ur ON ur.user_id = u.id AND ur.role = 'admin' WHERE u.id = ?").get(id);
  if (!row) return res.status(404).json({ error: 'Administrator not found.' });
  db.prepare('UPDATE users SET status = ?, updated_at = ? WHERE id = ?').run(status, nowIso(), id);
  if (status === 'suspended') revokeAllSessions(id, 'admin');
  audit(req, status === 'suspended' ? 'admin.suspend' : 'admin.reactivate', 'user', id, { email: row.email });
  res.json({ ok: true, admin: { id, status } });
}));

// ============================================================
// AUDIT LOGS, SETTINGS, PLAN INTEREST
// ============================================================

router.get('/audit-logs', asyncHandler(async (req, res) => {
  const where = ['1 = 1'];
  const params = [];
  if (req.query.action) { where.push('a.action = ?'); params.push(String(req.query.action)); }
  if (req.query.search) {
    where.push('(a.action LIKE ? OR a.admin_email LIKE ? OR a.details LIKE ? OR u.full_name LIKE ?)');
    const t = `%${trim(req.query.search, 100)}%`; params.push(t, t, t, t);
  }
  const rows = db.prepare(`
    SELECT a.*, u.full_name AS admin_name FROM admin_audit_logs a LEFT JOIN users u ON u.id = a.admin_id
    WHERE ${where.join(' AND ')} ORDER BY a.created_at DESC, a.id DESC
  `).all(...params);
  const items = rows.map((a) => ({
    id: a.id, adminId: a.admin_id, adminName: a.admin_name || 'System', adminEmail: a.admin_email, action: a.action,
    entityType: a.entity_type, entityId: a.entity_id, details: parseJson(a.details, null), ip: a.ip, createdAt: a.created_at,
  }));
  const actions = db.prepare('SELECT DISTINCT action FROM admin_audit_logs ORDER BY action').all().map((a) => a.action);
  const { items: pageItems, pagination } = paginate(items, req.query.page || 1, req.query.pageSize || 15);
  res.json({ items: pageItems, pagination, actions, total: items.length });
}));

const SETTING_DEFAULTS = {
  platform_name: 'SE-INTELLECT',
  support_email: 'support@se-intellect.example',
  inactivity_timeout_minutes: '15',
  allow_registrations: '1',
  announcement: '',
  donation_number: '0701160820',
};

router.get('/settings', asyncHandler(async (req, res) => {
  const settings = {};
  for (const [key, fallback] of Object.entries(SETTING_DEFAULTS)) settings[key] = getSetting(key, fallback);
  res.json({
    settings: {
      platformName: settings.platform_name,
      supportEmail: settings.support_email,
      inactivityTimeoutMinutes: Number(settings.inactivity_timeout_minutes) || 15,
      allowRegistrations: settings.allow_registrations !== '0',
      announcement: settings.announcement || '',
      donationNumber: settings.donation_number || '0701160820',
    },
    defaults: SETTING_DEFAULTS,
  });
}));

router.patch('/settings', asyncHandler(async (req, res) => {
  const body = req.body || {};
  const changes = {};
  if (body.platformName !== undefined) {
    const v = trim(body.platformName, 60);
    if (v.length < 2) return res.status(400).json({ error: 'Platform name must be at least 2 characters.' });
    setSetting('platform_name', v); changes.platformName = v;
  }
  if (body.supportEmail !== undefined) {
    const v = trim(body.supportEmail, 160).toLowerCase();
    if (v && !isValidEmail(v)) return res.status(400).json({ error: 'Please enter a valid support email address.' });
    setSetting('support_email', v); changes.supportEmail = v;
  }
  if (body.inactivityTimeoutMinutes !== undefined) {
    const n = Number(body.inactivityTimeoutMinutes);
    if (!Number.isInteger(n) || n < 5 || n > 240) return res.status(400).json({ error: 'Inactivity timeout must be between 5 and 240 minutes.' });
    setSetting('inactivity_timeout_minutes', String(n)); changes.inactivityTimeoutMinutes = n;
  }
  if (body.allowRegistrations !== undefined) {
    setSetting('allow_registrations', toBool(body.allowRegistrations) ? '1' : '0');
    changes.allowRegistrations = toBool(body.allowRegistrations);
  }
  if (body.announcement !== undefined) {
    const v = trim(body.announcement, 300);
    setSetting('announcement', v); changes.announcement = v;
  }
  if (body.donationNumber !== undefined) {
    const v = trim(body.donationNumber, 24).replace(/\s+/g, ' ');
    if (!/^[0-9+\-() ]{7,20}$/.test(v)) return res.status(400).json({ error: 'Enter a valid donation phone number (for example 0701160820).' });
    setSetting('donation_number', v); changes.donationNumber = v;
  }
  audit(req, 'settings.update', 'settings', null, changes);
  res.json({ ok: true, changes });
}));

const DONATION_STATUSES = ['pledged', 'confirmed', 'cancelled'];
const DONATION_METHOD_LABELS = { airtel: 'Airtel Mobile Money', mastercard: 'Debit / Credit Card (Mastercard)' };

function serializeDonation(d) {
  return {
    id: d.id, reference: d.reference, name: d.name, email: d.email, amount: d.amount,
    method: d.method, methodLabel: DONATION_METHOD_LABELS[d.method] || d.method,
    note: d.note || '', status: d.status, createdAt: d.created_at, updatedAt: d.updated_at,
  };
}

router.get('/donations', asyncHandler(async (req, res) => {
  const items = db.prepare('SELECT * FROM donations ORDER BY created_at DESC, id DESC').all().map(serializeDonation);
  const sum = (status) => items.filter((d) => d.status === status).reduce((t, d) => t + d.amount, 0);
  res.json({
    items,
    summary: {
      total: items.length,
      pledgedCount: items.filter((d) => d.status === 'pledged').length,
      confirmedCount: items.filter((d) => d.status === 'confirmed').length,
      confirmedTotal: sum('confirmed'),
      pledgedTotal: sum('pledged'),
      airtelCount: items.filter((d) => d.method === 'airtel').length,
      mastercardCount: items.filter((d) => d.method === 'mastercard').length,
      donationNumber: getSetting('donation_number', '0701160820'),
    },
  });
}));

router.patch('/donations/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status || '');
  if (!DONATION_STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid donation status.' });
  const row = db.prepare('SELECT * FROM donations WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Donation not found.' });
  db.prepare('UPDATE donations SET status = ?, updated_at = ? WHERE id = ?').run(status, nowIso(), id);
  audit(req, 'donation.update', 'donation', id, { reference: row.reference, email: row.email, amount: row.amount, method: row.method, status });
  res.json({ ok: true });
}));

router.delete('/donations/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM donations WHERE id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Donation not found.' });
  db.prepare('DELETE FROM donations WHERE id = ?').run(id);
  audit(req, 'donation.delete', 'donation', id, { reference: row.reference, email: row.email, amount: row.amount, method: row.method });
  res.json({ ok: true });
}));

// ============================================================
// VIDEO STUDIES — administrator upload & management
// ============================================================

const VIDEO_ALLOWED_EXT = new Set(['mp4', 'webm', 'mov', 'm4v', 'ogv', 'ogg']);
const VIDEO_MIME_BY_EXT = {
  mp4: 'video/mp4',
  m4v: 'video/x-m4v',
  webm: 'video/webm',
  ogv: 'video/ogg',
  ogg: 'video/ogg',
  mov: 'video/quicktime',
};
const MAX_VIDEO_SIZE = 250 * 1024 * 1024;

const videoUpload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, TMP_DIR),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase().replace(/[^a-z0-9.]/g, '');
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: MAX_VIDEO_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').slice(1).toLowerCase();
    if (!VIDEO_ALLOWED_EXT.has(ext)) {
      return cb(new HttpError(400, `Unsupported video format "${ext ? '.' + ext : 'unknown'}". Allowed formats: MP4, WebM, MOV, M4V, OGG.`));
    }
    cb(null, true);
  },
});

function storeVideoFile(file) {
  const originalFilename = decodeOriginalName(file.originalname);
  const ext = path.extname(originalFilename).slice(1).toLowerCase();
  if (!VIDEO_ALLOWED_EXT.has(ext)) throw new HttpError(400, 'Unsupported video format.');
  const stored = `${crypto.randomUUID()}.${ext}`;
  const dest = path.join(VIDEO_UPLOAD_DIR, stored);
  try { fs.renameSync(file.path, dest); }
  catch { fs.copyFileSync(file.path, dest); safeUnlink(file.path); }
  const size = fs.statSync(dest).size;
  if (size === 0) { safeUnlink(dest); throw new HttpError(400, 'The uploaded video is empty.'); }
  scheduleFileUpload(dest, `uploads/videos/${stored}`, VIDEO_MIME_BY_EXT[ext] || 'video/mp4');
  return {
    stored,
    dest,
    relPath: `uploads/videos/${stored}`,
    ext,
    size,
    mime: VIDEO_MIME_BY_EXT[ext] || 'video/mp4',
    originalFilename,
  };
}

function parseVideoBody(body, existing = null) {
  const title = trim(body?.title ?? existing?.title, 180);
  if (!title) throw new HttpError(400, 'Please enter a video title.');
  const description = trim(body?.description ?? existing?.description, 3000);
  const level = trim(body?.level ?? existing?.level, 80);
  const visibility = String(body?.visibility ?? existing?.visibility ?? 'public');
  if (!['public', 'registered'].includes(visibility)) throw new HttpError(400, 'Invalid visibility.');
  const status = String(body?.status ?? existing?.status ?? 'published');
  if (!['draft', 'published'].includes(status)) throw new HttpError(400, 'Invalid status.');
  const subjectIdRaw = String(body?.subjectId ?? (existing?.subject_id ?? ''));
  const curriculumIdRaw = String(body?.curriculumId ?? (existing?.curriculum_id ?? ''));
  const subjectId = /^\d+$/.test(subjectIdRaw) ? Number(subjectIdRaw) : null;
  const curriculumId = /^\d+$/.test(curriculumIdRaw) ? Number(curriculumIdRaw) : null;
  if (subjectId && !db.prepare('SELECT 1 AS ok FROM subjects WHERE id = ?').get(subjectId)) throw new HttpError(400, 'Selected subject does not exist.');
  if (curriculumId && !db.prepare('SELECT 1 AS ok FROM curricula WHERE id = ?').get(curriculumId)) throw new HttpError(400, 'Selected curriculum does not exist.');
  return { title, description: description || null, level: level || null, visibility, status, subjectId, curriculumId };
}

function getVideoRow(id) {
  return db.prepare(`${VIDEO_SELECT} WHERE v.id = ?`).get(id);
}

router.get('/videos', asyncHandler(async (req, res) => {
  const search = String(req.query.search || '').trim().slice(0, 120);
  const status = String(req.query.status || '').trim();
  const where = [];
  const params = [];
  if (search) { where.push('(v.title LIKE ? OR v.description LIKE ? OR s.name LIKE ?)'); const like = `%${search}%`; params.push(like, like, like); }
  if (status === 'published' || status === 'draft') { where.push('v.status = ?'); params.push(status); }
  const items = db.prepare(`${VIDEO_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY v.upload_date DESC, v.id DESC`).all(...params).map((r) => ({
    ...serializeVideo(r, req),
    originalFilename: r.original_filename,
    fileExt: String(r.stored_filename || '').split('.').pop().toLowerCase(),
    uploadedBy: r.uploaded_by,
  }));
  const totalSize = db.prepare('SELECT COALESCE(SUM(file_size), 0) AS s FROM videos').get().s;
  res.json({
    items,
    summary: {
      total: items.length,
      allTotal: db.prepare('SELECT COUNT(*) AS c FROM videos').get().c,
      published: db.prepare("SELECT COUNT(*) AS c FROM videos WHERE status = 'published'").get().c,
      drafts: db.prepare("SELECT COUNT(*) AS c FROM videos WHERE status = 'draft'").get().c,
      totalViews: db.prepare('SELECT COALESCE(SUM(views), 0) AS c FROM videos').get().c,
      storageBytes: totalSize,
    },
  });
}));

router.post('/videos', runUpload(videoUpload.single('file')), asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Please choose a video file to upload.' });
  let data;
  try { data = parseVideoBody(req.body || {}); }
  catch (err) { safeUnlink(req.file.path); throw err; }
  let stored;
  try { stored = storeVideoFile(req.file); }
  catch (err) { safeUnlink(req.file.path); throw err; }
  const now = nowIso();
  const info = db.prepare(`
    INSERT INTO videos (title, description, subject_id, curriculum_id, level, visibility, status, file_path, original_filename, stored_filename, mime_type, file_size, uploaded_by, upload_date, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    data.title, data.description, data.subjectId, data.curriculumId, data.level, data.visibility, data.status,
    stored.relPath, stored.originalFilename, stored.stored, stored.mime, stored.size, req.admin.id, now, now
  );
  const id = Number(info.lastInsertRowid);
  audit(req, 'video.create', 'video', id, { title: data.title, status: data.status, visibility: data.visibility, file: stored.originalFilename, size: stored.size });
  res.status(201).json({ video: { ...serializeVideo(getVideoRow(id), req), originalFilename: stored.originalFilename, fileExt: stored.ext } });
}));

router.patch('/videos/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Video lesson not found.' });
  const data = parseVideoBody(req.body || {}, existing);
  const oldStatus = existing.status;
  db.prepare(`
    UPDATE videos SET title = ?, description = ?, subject_id = ?, curriculum_id = ?, level = ?, visibility = ?, status = ?, updated_at = ?
    WHERE id = ?
  `).run(data.title, data.description, data.subjectId, data.curriculumId, data.level, data.visibility, data.status, nowIso(), id);
  const action = oldStatus !== data.status ? (data.status === 'published' ? 'video.publish' : 'video.unpublish') : 'video.update';
  audit(req, action, 'video', id, { title: data.title, status: data.status, visibility: data.visibility });
  res.json({ video: { ...serializeVideo(getVideoRow(id), req), originalFilename: existing.original_filename, fileExt: String(existing.stored_filename || '').split('.').pop().toLowerCase() } });
}));

router.post('/videos/:id/publish', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Video lesson not found.' });
  db.prepare("UPDATE videos SET status = 'published', updated_at = ? WHERE id = ?").run(nowIso(), id);
  audit(req, 'video.publish', 'video', id, { title: existing.title });
  res.json({ video: { ...serializeVideo(getVideoRow(id), req), originalFilename: existing.original_filename } });
}));

router.post('/videos/:id/unpublish', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Video lesson not found.' });
  db.prepare("UPDATE videos SET status = 'draft', updated_at = ? WHERE id = ?").run(nowIso(), id);
  audit(req, 'video.unpublish', 'video', id, { title: existing.title });
  res.json({ video: { ...serializeVideo(getVideoRow(id), req), originalFilename: existing.original_filename } });
}));

router.post('/videos/:id/replace-file', runUpload(videoUpload.single('file')), asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
  if (!existing) { if (req.file) safeUnlink(req.file.path); return res.status(404).json({ error: 'Video lesson not found.' }); }
  if (!req.file) return res.status(400).json({ error: 'Please choose a replacement video file.' });
  let stored;
  try { stored = storeVideoFile(req.file); }
  catch (err) { safeUnlink(req.file.path); throw err; }
  db.prepare('UPDATE videos SET file_path = ?, original_filename = ?, stored_filename = ?, mime_type = ?, file_size = ?, updated_at = ? WHERE id = ?')
    .run(stored.relPath, stored.originalFilename, stored.stored, stored.mime, stored.size, nowIso(), id);
  if (existing.file_path && existing.file_path.startsWith('uploads/videos/')) safeUnlink(path.join(SERVER_ROOT, existing.file_path));
  audit(req, 'video.replace_file', 'video', id, { title: existing.title, previous: existing.original_filename, replacement: stored.originalFilename });
  res.json({ video: { ...serializeVideo(getVideoRow(id), req), originalFilename: stored.originalFilename, fileExt: stored.ext } });
}));

router.delete('/videos/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM videos WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Video lesson not found.' });
  db.prepare('DELETE FROM videos WHERE id = ?').run(id);
  if (existing.file_path && existing.file_path.startsWith('uploads/videos/')) safeUnlink(path.join(SERVER_ROOT, existing.file_path));
  audit(req, 'video.delete', 'video', id, { title: existing.title, filename: existing.original_filename });
  res.json({ ok: true });
}));

export default router;
