import express from 'express';
import { db, nowIso, parseJson } from '../db.js';
import { asyncHandler, paginate, safeInt, startOfDay, addDays } from '../helpers.js';
import { requireStudent } from '../middleware.js';
import { gradeAttempt, gradeQuestion, parseQuestionRow } from '../grading.js';
import { getUserFull, revokeAllSessions } from '../user-service.js';
import { hashSecret, passwordIssues, verifySecret } from '../security.js';
import { securityQuestions } from '../content/curricula.js';

const router = express.Router();

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Practice questions (answers withheld) ----------
router.get('/practice/questions', requireStudent, asyncHandler(async (req, res) => {
  const subjectSlug = String(req.query.subject || '');
  const topicSlug = req.query.topic ? String(req.query.topic) : null;
  const difficulty = req.query.difficulty && req.query.difficulty !== 'all' ? String(req.query.difficulty) : null;
  const count = Math.min(40, Math.max(1, Number(req.query.count) || 10));
  const subject = db.prepare('SELECT * FROM subjects WHERE slug = ?').get(subjectSlug);
  if (!subject) return res.status(404).json({ error: 'Subject not found.' });

  let topic = null;
  if (topicSlug && topicSlug !== 'all') {
    topic = db.prepare('SELECT * FROM topics WHERE subject_id = ? AND slug = ?').get(subject.id, topicSlug);
    if (!topic) return res.status(404).json({ error: 'Topic not found.' });
  }
  const params = [subject.id];
  let where = 'q.subject_id = ?';
  if (topic) { where += ' AND q.topic_id = ?'; params.push(topic.id); }
  if (difficulty) { where += ' AND q.difficulty = ?'; params.push(difficulty); }
  const rows = db.prepare(`
    SELECT q.*, t.title AS topic_title, t.slug AS topic_slug
    FROM questions q JOIN topics t ON t.id = q.topic_id
    WHERE ${where}
  `).all(...params);
  if (!rows.length) return res.status(404).json({ error: 'No questions match your selection. Try a different topic or difficulty.' });
  const picked = shuffle(rows).slice(0, count);
  const questions = picked.map((q) => ({
    id: q.id, subjectId: q.subject_id, topicId: q.topic_id, topicTitle: q.topic_title, topicSlug: q.topic_slug,
    type: q.type, difficulty: q.difficulty, marks: q.marks, prompt: q.prompt, options: parseJson(q.options, []),
  }));
  res.json({
    subject: { id: subject.id, slug: subject.slug, name: subject.name, icon: subject.icon, color: subject.color },
    topic: topic ? { id: topic.id, slug: topic.slug, title: topic.title } : null,
    questions,
    available: rows.length,
    totalMarks: questions.reduce((sum, q) => sum + (q.type === 'mcq' ? 1 : q.marks), 0),
  });
}));

// ---------- Instant check for practice mode ----------
router.post('/questions/:id/check', requireStudent, asyncHandler(async (req, res) => {
  const row = db.prepare('SELECT * FROM questions WHERE id = ?').get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: 'Question not found.' });
  const question = parseQuestionRow(row);
  const grade = gradeQuestion(question, req.body?.answer);
  res.json({
    questionId: question.id,
    ...grade,
    prompt: question.prompt,
    options: question.options,
  });
}));

// ---------- Attempts ----------
router.post('/attempts', requireStudent, asyncHandler(async (req, res) => {
  const { subjectSlug, title, mode, durationSeconds, responses } = req.body || {};
  if (!Array.isArray(responses) || responses.length === 0) return res.status(400).json({ error: 'No answers were submitted.' });
  const subject = db.prepare('SELECT * FROM subjects WHERE slug = ?').get(String(subjectSlug || ''));
  if (!subject) return res.status(400).json({ error: 'Invalid subject.' });

  const uniqueIds = [...new Set(responses.map((r) => Number(r.questionId)).filter((n) => Number.isInteger(n) && n > 0))];
  if (!uniqueIds.length) return res.status(400).json({ error: 'Invalid questions in submission.' });
  const rows = db.prepare(`
    SELECT q.*, t.title AS topic_title, t.slug AS topic_slug
    FROM questions q JOIN topics t ON t.id = q.topic_id
    WHERE q.id IN (${uniqueIds.map(() => '?').join(',')})
  `).all(...uniqueIds);
  const byId = new Map(rows.map((r) => [r.id, r]));
  const ordered = [];
  for (const r of responses) {
    const row = byId.get(Number(r.questionId));
    if (!row) return res.status(400).json({ error: 'One or more questions no longer exist. Please start a new session.' });
    ordered.push({ question: row, answer: r.answer ?? '' });
  }
  const graded = gradeAttempt(ordered);
  const duration = Math.min(86400, Math.max(0, Number(durationSeconds) || 0));
  const attemptMode = mode === 'exam' ? 'exam' : 'practice';
  const attemptTitle = String(title || `${subject.name} ${attemptMode === 'exam' ? 'exam' : 'practice'}`).slice(0, 140);
  const now = nowIso();
  const info = db.prepare(
    'INSERT INTO attempts (user_id, subject_id, subject_name, title, mode, total_marks, awarded_marks, percentage, duration_seconds, details, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(req.user.id, subject.id, subject.name, attemptTitle, attemptMode, graded.totalMarks, graded.awardedMarks, graded.percentage, duration, JSON.stringify(graded.details), now);
  const attemptId = Number(info.lastInsertRowid);
  db.prepare("INSERT INTO activity_log (user_id, type, ref_id, meta, created_at) VALUES (?, 'complete_test', ?, ?, ?)").run(
    req.user.id, attemptId, JSON.stringify({ title: attemptTitle, subjectSlug: subject.slug, subjectName: subject.name, percentage: graded.percentage, mode: attemptMode }), now
  );
  res.status(201).json({
    attemptId, title: attemptTitle, mode: attemptMode, subject: { slug: subject.slug, name: subject.name },
    totalMarks: graded.totalMarks, awardedMarks: graded.awardedMarks, percentage: graded.percentage, durationSeconds: duration,
  });
}));

router.get('/attempts', requireStudent, asyncHandler(async (req, res) => {
  const rows = db.prepare(`
    SELECT a.id, a.subject_name, a.title, a.mode, a.total_marks, a.awarded_marks, a.percentage, a.duration_seconds, a.created_at, s.slug AS subject_slug
    FROM attempts a LEFT JOIN subjects s ON s.id = a.subject_id
    WHERE a.user_id = ? ORDER BY a.created_at DESC, a.id DESC
  `).all(req.user.id);
  const items = rows.map((r) => ({
    id: r.id, subjectName: r.subject_name, subjectSlug: r.subject_slug, title: r.title, mode: r.mode,
    totalMarks: r.total_marks, awardedMarks: r.awarded_marks, percentage: r.percentage, durationSeconds: r.duration_seconds, createdAt: r.created_at,
  }));
  if (req.query.page) {
    const { items: pageItems, pagination } = paginate(items, req.query.page, req.query.pageSize || 10);
    return res.json({ items: pageItems, pagination });
  }
  res.json({ items });
}));

router.get('/attempts/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT a.*, s.slug AS subject_slug, s.name AS subject_name_joined FROM attempts a LEFT JOIN subjects s ON s.id = a.subject_id WHERE a.id = ?').get(id);
  if (!row) return res.status(404).json({ error: 'Attempt not found.' });
  const isOwner = req.user && req.user.id === row.user_id;
  if (!isOwner && !req.admin) return res.status(401).json({ error: 'Please sign in to view this result.', code: 'AUTH_REQUIRED' });
  res.json({
    attempt: {
      id: row.id, userId: row.user_id, subjectName: row.subject_name, subjectSlug: row.subject_slug, title: row.title, mode: row.mode,
      totalMarks: row.total_marks, awardedMarks: row.awarded_marks, percentage: row.percentage, durationSeconds: row.duration_seconds,
      createdAt: row.created_at, details: parseJson(row.details, []),
    },
  });
}));

// ---------- Bookmarks, progress, activity ----------
const validBookmarkTypes = new Set(['note', 'question', 'resource']);
function bookmarkTargetExists(type, id) {
  if (type === 'note') return !!db.prepare('SELECT 1 AS ok FROM topics WHERE id = ?').get(id);
  if (type === 'question') return !!db.prepare('SELECT 1 AS ok FROM questions WHERE id = ?').get(id);
  if (type === 'resource') return !!db.prepare("SELECT 1 AS ok FROM resources WHERE id = ? AND status = 'published'").get(id);
  return false;
}

router.post('/bookmarks', requireStudent, asyncHandler(async (req, res) => {
  const itemType = String(req.body?.itemType || '');
  const itemId = Number(req.body?.itemId);
  if (!validBookmarkTypes.has(itemType) || !Number.isInteger(itemId) || !bookmarkTargetExists(itemType, itemId)) {
    return res.status(400).json({ error: 'Invalid bookmark item.' });
  }
  db.prepare('INSERT OR IGNORE INTO bookmarks (user_id, item_type, item_id, created_at) VALUES (?, ?, ?, ?)').run(req.user.id, itemType, itemId, nowIso());
  res.status(201).json({ bookmarked: true });
}));

router.delete('/bookmarks/:itemType/:itemId', requireStudent, asyncHandler(async (req, res) => {
  const { itemType, itemId } = req.params;
  if (!validBookmarkTypes.has(itemType)) return res.status(400).json({ error: 'Invalid bookmark type.' });
  db.prepare('DELETE FROM bookmarks WHERE user_id = ? AND item_type = ? AND item_id = ?').run(req.user.id, itemType, Number(itemId));
  res.json({ bookmarked: false });
}));

router.post('/progress/topics/:topicId', requireStudent, asyncHandler(async (req, res) => {
  const topicId = Number(req.params.topicId);
  const topic = db.prepare('SELECT t.*, s.slug AS subject_slug FROM topics t JOIN subjects s ON s.id = t.subject_id WHERE t.id = ?').get(topicId);
  if (!topic) return res.status(404).json({ error: 'Topic not found.' });
  const existing = db.prepare('SELECT 1 AS ok FROM topic_progress WHERE user_id = ? AND topic_id = ?').get(req.user.id, topicId);
  const want = typeof req.body?.completed === 'boolean' ? req.body.completed : !existing;
  if (want) {
    db.prepare('INSERT OR IGNORE INTO topic_progress (user_id, topic_id, completed_at) VALUES (?, ?, ?)').run(req.user.id, topicId, nowIso());
    if (!existing) {
      db.prepare("INSERT INTO activity_log (user_id, type, ref_id, meta, created_at) VALUES (?, 'complete_topic', ?, ?, ?)").run(
        req.user.id, topicId, JSON.stringify({ subjectSlug: topic.subject_slug, topicSlug: topic.slug, title: topic.title }), nowIso()
      );
    }
  } else {
    db.prepare('DELETE FROM topic_progress WHERE user_id = ? AND topic_id = ?').run(req.user.id, topicId);
  }
  const totals = db.prepare('SELECT COUNT(*) AS total FROM topics WHERE subject_id = ?').get(topic.subject_id);
  const completed = db.prepare('SELECT COUNT(*) AS c FROM topic_progress tp JOIN topics t ON t.id = tp.topic_id WHERE tp.user_id = ? AND t.subject_id = ?').get(req.user.id, topic.subject_id).c;
  res.json({ completed: want, progress: { completed, total: totals.total, percent: totals.total ? Math.round((completed / totals.total) * 100) : 0 } });
}));

const ACTIVITY_TYPES = new Set(['view_note', 'view_paper', 'view_resource', 'search']);
router.post('/activity', requireStudent, asyncHandler(async (req, res) => {
  const type = String(req.body?.type || '');
  const refId = req.body?.refId === undefined || req.body?.refId === null ? null : Number(req.body.refId);
  if (!ACTIVITY_TYPES.has(type)) return res.status(400).json({ error: 'Invalid activity type.' });
  const meta = req.body?.meta && typeof req.body.meta === 'object' ? req.body.meta : {};
  const metaStr = JSON.stringify(meta);
  if (metaStr.length > 2000) return res.status(400).json({ error: 'Activity metadata too large.' });
  const recentCutoff = new Date(Date.now() - 3 * 60 * 1000).toISOString();
  const recent = db.prepare('SELECT id FROM activity_log WHERE user_id = ? AND type = ? AND ref_id IS ? AND created_at > ? LIMIT 1').get(req.user.id, type, refId, recentCutoff);
  if (!recent) {
    db.prepare('INSERT INTO activity_log (user_id, type, ref_id, meta, created_at) VALUES (?, ?, ?, ?, ?)').run(req.user.id, type, refId, metaStr, nowIso());
  }
  res.json({ ok: true });
}));

// ---------- Profile ----------
router.patch('/profile', requireStudent, asyncHandler(async (req, res) => {
  const body = req.body || {};
  const current = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  const fullName = body.fullName !== undefined ? String(body.fullName).trim() : current.full_name;
  if (fullName.length < 2 || fullName.length > 100) return res.status(400).json({ error: 'Please enter a valid full name.' });

  const curriculumId = body.curriculumId !== undefined ? Number(body.curriculumId) : current.curriculum_id;
  const qualificationId = body.qualificationId !== undefined ? Number(body.qualificationId) : current.qualification_id;
  const curriculum = db.prepare('SELECT * FROM curricula WHERE id = ? AND active = 1').get(curriculumId);
  if (!curriculum) return res.status(400).json({ error: 'Please choose a valid curriculum.' });
  const qualification = db.prepare('SELECT * FROM qualifications WHERE id = ?').get(qualificationId);
  if (!qualification || qualification.curriculum_id !== curriculum.id) return res.status(400).json({ error: 'Please choose a qualification that belongs to your curriculum.' });

  let subjects = parseJson(current.subjects, []);
  if (body.subjects !== undefined) {
    if (!Array.isArray(body.subjects) || !body.subjects.length) return res.status(400).json({ error: 'Please select at least one subject.' });
    subjects = [...new Set(body.subjects.map(String))];
    const valid = db.prepare(`SELECT slug FROM subjects WHERE slug IN (${subjects.map(() => '?').join(',')})`).all(...subjects);
    if (valid.length !== subjects.length) return res.status(400).json({ error: 'One or more selected subjects are invalid.' });
  }

  let securityQuestion = current.security_question;
  let securityAnswerHash = current.security_answer_hash;
  if (body.securityQuestion !== undefined && body.securityQuestion !== '') {
    if (!securityQuestions.includes(body.securityQuestion)) return res.status(400).json({ error: 'Please choose a valid security question.' });
    const answer = String(body.securityAnswer || '').trim();
    if (answer.length < 2) return res.status(400).json({ error: 'Please provide a security answer.' });
    securityQuestion = body.securityQuestion;
    securityAnswerHash = hashSecret(answer.toLowerCase().replace(/\s+/g, ' '));
  }

  db.prepare('UPDATE users SET full_name = ?, curriculum_id = ?, qualification_id = ?, subjects = ?, security_question = ?, security_answer_hash = ?, updated_at = ? WHERE id = ?').run(
    fullName, curriculumId, qualificationId, JSON.stringify(subjects), securityQuestion, securityAnswerHash, nowIso(), req.user.id
  );
  res.json({ user: getUserFull(req.user.id) });
}));

router.post('/profile/password', requireStudent, asyncHandler(async (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');
  const issues = passwordIssues(newPassword);
  if (issues.length) return res.status(400).json({ error: `New password must contain ${issues.join(', ')}.` });
  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);
  if (!verifySecret(currentPassword, row.password_hash)) return res.status(400).json({ error: 'Your current password is incorrect.' });
  db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(hashSecret(newPassword), nowIso(), req.user.id);
  revokeAllSessions(req.user.id, 'student', req.user.sessionId);
  res.json({ ok: true, message: 'Password updated. Other devices have been signed out.' });
}));

// ---------- Dashboard aggregate ----------
router.get('/dashboard', requireStudent, asyncHandler(async (req, res) => {
  const user = getUserFull(req.user.id);
  const now = new Date();
  const subjects = user.subjects.map((s) => {
    const totalTopics = db.prepare('SELECT COUNT(*) AS c FROM topics WHERE subject_id = ?').get(s.id).c;
    const completedTopics = db.prepare('SELECT COUNT(*) AS c FROM topic_progress tp JOIN topics t ON t.id = tp.topic_id WHERE tp.user_id = ? AND t.subject_id = ?').get(req.user.id, s.id).c;
    const stats = db.prepare('SELECT COUNT(*) AS attempts, ROUND(AVG(percentage), 1) AS avg, MAX(percentage) AS best FROM attempts WHERE user_id = ? AND subject_id = ?').get(req.user.id, s.id);
    return { ...s, totalTopics, completedTopics, progressPercent: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0, attempts: stats.attempts || 0, avgScore: stats.avg ?? null, bestScore: stats.best ?? null };
  });

  const activityRows = db.prepare("SELECT * FROM activity_log WHERE user_id = ? AND type IN ('view_note','view_paper','view_resource') ORDER BY created_at DESC LIMIT 24").all(req.user.id);
  const seen = new Set();
  const recent = [];
  for (const a of activityRows) {
    const key = `${a.type}:${a.ref_id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const meta = parseJson(a.meta, {});
    let url = '/subjects';
    if (a.type === 'view_note' && meta.subjectSlug && meta.topicSlug) url = `/subjects/${meta.subjectSlug}/topics/${meta.topicSlug}`;
    else if (a.type === 'view_paper') url = `/past-papers${a.ref_id ? `?open=${a.ref_id}` : ''}`;
    else if (a.type === 'view_resource') url = `/study-resources${a.ref_id ? `?open=${a.ref_id}` : ''}`;
    recent.push({ id: a.id, type: a.type, refId: a.ref_id, title: meta.title || 'Resource', subtitle: meta.subtitle || meta.subjectName || '', url, createdAt: a.created_at });
    if (recent.length >= 6) break;
  }

  const savedNotes = db.prepare(`
    SELECT b.id, b.item_id AS topic_id, b.created_at, t.title, t.slug AS topic_slug, s.name AS subject_name, s.slug AS subject_slug, s.icon, s.color
    FROM bookmarks b JOIN topics t ON t.id = b.item_id JOIN subjects s ON s.id = t.subject_id
    WHERE b.user_id = ? AND b.item_type = 'note' ORDER BY b.created_at DESC LIMIT 8
  `).all(req.user.id).map((b) => ({ id: b.id, topicId: b.topic_id, title: b.title, subjectName: b.subject_name, subjectSlug: b.subject_slug, topicSlug: b.topic_slug, icon: b.icon, color: b.color, savedAt: b.created_at, url: `/subjects/${b.subject_slug}/topics/${b.topic_slug}` }));

  const bookmarkedQuestions = db.prepare(`
    SELECT b.id, b.item_id AS question_id, b.created_at, q.prompt, q.type, q.marks, q.difficulty, t.title AS topic_title, t.slug AS topic_slug, s.name AS subject_name, s.slug AS subject_slug
    FROM bookmarks b JOIN questions q ON q.id = b.item_id JOIN topics t ON t.id = q.topic_id JOIN subjects s ON s.id = q.subject_id
    WHERE b.user_id = ? AND b.item_type = 'question' ORDER BY b.created_at DESC LIMIT 12
  `).all(req.user.id).map((b) => ({ id: b.id, questionId: b.question_id, prompt: b.prompt, type: b.type, marks: b.marks, difficulty: b.difficulty, topicTitle: b.topic_title, subjectName: b.subject_name, savedAt: b.created_at, url: `/subjects/${b.subject_slug}/topics/${b.topic_slug}#questions` }));

  const attemptRows = db.prepare(`
    SELECT a.*, s.slug AS subject_slug FROM attempts a LEFT JOIN subjects s ON s.id = a.subject_id
    WHERE a.user_id = ? ORDER BY a.created_at DESC, a.id DESC
  `).all(req.user.id);
  const totalAttempts = attemptRows.length;
  const avgScore = totalAttempts ? Math.round((attemptRows.reduce((sum, a) => sum + a.percentage, 0) / totalAttempts) * 10) / 10 : null;
  const bestScore = totalAttempts ? Math.max(...attemptRows.map((a) => a.percentage)) : null;
  const recentAttempts = attemptRows.slice(0, 6).map((a) => ({
    id: a.id, subjectName: a.subject_name, subjectSlug: a.subject_slug, title: a.title, mode: a.mode,
    totalMarks: a.total_marks, awardedMarks: a.awarded_marks, percentage: a.percentage, durationSeconds: a.duration_seconds, createdAt: a.created_at,
  }));
  const attemptsTrend = [...attemptRows].slice(0, 10).reverse().map((a) => ({ label: new Date(a.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }), percentage: a.percentage, title: a.title, subjectName: a.subject_name }));

  // Study activity for last 14 days (learning events + attempts)
  const dayKeys = [];
  for (let i = 13; i >= 0; i -= 1) {
    const d = addDays(startOfDay(now), -i);
    dayKeys.push({ date: d, key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, label: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) });
  }
  const since = addDays(startOfDay(now), -13).toISOString();
  const acts = db.prepare("SELECT type, created_at FROM activity_log WHERE user_id = ? AND created_at >= ? AND type IN ('view_note','view_paper','view_resource','complete_test','complete_topic')").all(req.user.id, since);
  const actCounts = {};
  for (const a of acts) {
    const d = new Date(a.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    actCounts[key] = (actCounts[key] || 0) + 1;
  }
  const activityChart = dayKeys.map((d) => ({ label: d.label, count: actCounts[d.key] || 0 }));
  const activeDays = dayKeys.filter((d) => (actCounts[d.key] || 0) > 0).length;

  // Weak topics from attempt details
  const weakMap = new Map();
  for (const a of attemptRows) {
    const details = parseJson(a.details, []);
    for (const d of details) {
      if (!d.topicId) continue;
      const cur = weakMap.get(d.topicId) || { topicId: d.topicId, topicTitle: d.topicTitle, topicSlug: d.topicSlug, subjectSlug: a.subject_slug, subjectName: a.subject_name, awarded: 0, max: 0, attempts: 0 };
      cur.awarded += d.awarded || 0;
      cur.max += d.max || 0;
      cur.attempts += 1;
      weakMap.set(d.topicId, cur);
    }
  }
  const weakTopics = [...weakMap.values()]
    .map((w) => ({ ...w, accuracy: w.max ? Math.round((w.awarded / w.max) * 100) : 0 }))
    .filter((w) => w.accuracy < 75)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 4)
    .map((w) => ({ ...w, url: w.subjectSlug && w.topicSlug ? `/subjects/${w.subjectSlug}/topics/${w.topicSlug}` : '/subjects' }));

  const totalTopics = subjects.reduce((sum, s) => sum + s.totalTopics, 0);
  const completedTopics = subjects.reduce((sum, s) => sum + s.completedTopics, 0);

  res.json({
    user,
    subjects,
    stats: {
      completedTopics, totalTopics, progressPercent: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0,
      testsCompleted: totalAttempts, avgScore, bestScore, activeDays,
      savedNotes: savedNotes.length, bookmarkedQuestions: bookmarkedQuestions.length,
    },
    recent,
    savedNotes,
    bookmarkedQuestions,
    recentAttempts,
    analytics: { attemptsTrend, activityChart, weakTopics },
  });
}));

export default router;
