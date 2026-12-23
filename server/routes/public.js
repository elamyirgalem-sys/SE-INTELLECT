import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { db, SERVER_ROOT, parseJson, getSetting } from '../db.js';
import { securityQuestions, resourceCategories } from '../content/curricula.js';
import { asyncHandler, clientIp } from '../helpers.js';
import { finishDoc } from '../pdf-utils.js';
import { buildSubjectFormulaDoc, buildTopicNotesDoc } from '../pdf-builders.js';
import { isValidEmail } from '../security.js';

const router = express.Router();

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

export const RESOURCE_SELECT = `
  SELECT r.*, c.code AS curriculum_code, c.name AS curriculum_name, c.short_name AS curriculum_short,
         q.code AS qualification_code, q.name AS qualification_name,
         s.slug AS subject_slug, s.name AS subject_name, s.icon AS subject_icon, s.color AS subject_color,
         t.slug AS topic_slug, t.title AS topic_title,
         cat.code AS category_code, cat.name AS category_name, cat.icon AS category_icon,
         u.full_name AS uploader_name
  FROM resources r
  LEFT JOIN curricula c ON c.id = r.curriculum_id
  LEFT JOIN qualifications q ON q.id = r.qualification_id
  LEFT JOIN subjects s ON s.id = r.subject_id
  LEFT JOIN topics t ON t.id = r.topic_id
  JOIN resource_categories cat ON cat.id = r.category_id
  LEFT JOIN users u ON u.id = r.uploaded_by
`;

export function canAccessResource(row, req) {
  if (req.admin) return true;
  if (row.visibility === 'public') return true;
  // Every non-public resource is free for registered students. Legacy rows saved as
  // "premium" before the platform became donation-funded are treated as registered-only.
  if (row.visibility === 'registered' || row.visibility === 'premium') return !!req.user;
  return false;
}

function lockReason(row, req) {
  if (canAccessResource(row, req)) return null;
  if (row.visibility === 'registered' || row.visibility === 'premium') return 'Sign in to access this resource';
  return 'Not available';
}

export function serializeResource(row, req, linked = null) {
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
    uploadDate: row.upload_date,
    updatedAt: row.updated_at,
    downloads: row.downloads,
    version: row.version,
    checksum: row.checksum,
    originalFilename: row.original_filename,
    fileUrl: `/api/resources/${row.id}/file`,
    downloadUrl: `/api/resources/${row.id}/download`,
    canAccess: canAccessResource(row, req),
    lockReason: lockReason(row, req),
    markScheme: linked ? serializeResource(linked, req) : undefined,
  };
}

export function getLinkedMarkSchemes(ids) {
  if (!ids.length) return new Map();
  const rows = db.prepare(`${RESOURCE_SELECT} WHERE r.status = 'published' AND cat.code = 'mark-scheme' AND r.related_resource_id IN (${ids.map(() => '?').join(',')})`).all(...ids);
  const map = new Map();
  for (const row of rows) {
    if (!map.has(row.related_resource_id)) map.set(row.related_resource_id, row);
  }
  return map;
}

// ---------- Meta & stats ----------

export function getPublicStats() {
  const count = (sql, ...params) => db.prepare(sql).get(...params).c;
  return {
    subjects: count('SELECT COUNT(*) AS c FROM subjects'),
    topics: count('SELECT COUNT(*) AS c FROM topics'),
    questions: count('SELECT COUNT(*) AS c FROM questions'),
    resources: count("SELECT COUNT(*) AS c FROM resources WHERE status = 'published'"),
    pastPapers: count("SELECT COUNT(*) AS c FROM resources r JOIN resource_categories cat ON cat.id = r.category_id WHERE r.status = 'published' AND cat.code = 'past-paper'"),
    curricula: count('SELECT COUNT(*) AS c FROM curricula WHERE active = 1'),
  };
}

router.get('/meta', asyncHandler(async (req, res) => {
  const curricula = db.prepare('SELECT id, code, name, system, short_name, description, sort_order FROM curricula WHERE active = 1 ORDER BY sort_order').all();
  const quals = db.prepare('SELECT id, curriculum_id, code, name, sort_order FROM qualifications ORDER BY sort_order').all();
  res.json({
    curricula: curricula.map((c) => ({
      id: c.id, code: c.code, name: c.name, system: c.system, shortName: c.short_name, description: c.description,
      qualifications: quals.filter((q) => q.curriculum_id === c.id).map((q) => ({ id: q.id, code: q.code, name: q.name })),
    })),
    categories: resourceCategories,
    securityQuestions,
    boards: ['SE-INTELLECT', 'Cambridge International', 'UNEB'],
    stats: getPublicStats(),
  });
}));

router.get('/stats/public', asyncHandler(async (req, res) => {
  res.json(getPublicStats());
}));

// ---------- Subjects & topics ----------

function getCurriculaForSubjects() {
  const rows = db.prepare(`
    SELECT sc.subject_id, c.id, c.code, c.name, c.short_name
    FROM subject_curricula sc JOIN curricula c ON c.id = sc.curriculum_id
    WHERE c.active = 1 ORDER BY c.sort_order
  `).all();
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.subject_id)) map.set(r.subject_id, []);
    map.get(r.subject_id).push({ id: r.id, code: r.code, name: r.name, shortName: r.short_name });
  }
  return map;
}

router.get('/subjects', asyncHandler(async (req, res) => {
  const curriculumCode = req.query.curriculum ? String(req.query.curriculum) : null;
  let rows = db.prepare(`
    SELECT s.*,
      (SELECT COUNT(*) FROM topics t WHERE t.subject_id = s.id) AS topic_count,
      (SELECT COUNT(*) FROM questions q WHERE q.subject_id = s.id) AS question_count,
      (SELECT COUNT(*) FROM resources r WHERE r.subject_id = s.id AND r.status = 'published') AS resource_count
    FROM subjects s ORDER BY s.sort_order, s.name
  `).all();
  const curriculaMap = getCurriculaForSubjects();
  const result = rows.map((s) => ({
    id: s.id, slug: s.slug, name: s.name, icon: s.icon, color: s.color, tagline: s.tagline, description: s.description,
    topicCount: s.topic_count, questionCount: s.question_count, resourceCount: s.resource_count,
    curricula: curriculaMap.get(s.id) || [],
  }));
  const filtered = curriculumCode ? result.filter((s) => s.curricula.some((c) => c.code === curriculumCode)) : result;
  res.json({ subjects: filtered });
}));

// All revision-note topics across every subject (used by the Revision Notes library).
router.get('/topics', asyncHandler(async (req, res) => {
  const rows = db.prepare(`
    SELECT t.id, t.slug, t.title, t.summary, t.est_minutes, t.difficulty, t.content, t.order_index,
           s.id AS subject_id, s.slug AS subject_slug, s.name AS subject_name, s.icon AS subject_icon, s.color AS subject_color
    FROM topics t JOIN subjects s ON s.id = t.subject_id
    ORDER BY s.sort_order, t.order_index, t.id
  `).all();
  const qCounts = new Map(db.prepare('SELECT topic_id, COUNT(*) AS c FROM questions GROUP BY topic_id').all().map((r) => [r.topic_id, r.c]));
  const curriculaMap = getCurriculaForSubjects();
  res.json({
    topics: rows.map((t) => {
      const c = parseJson(t.content, {});
      return {
        id: t.id, slug: t.slug, title: t.title, summary: t.summary, estMinutes: t.est_minutes, difficulty: t.difficulty, orderIndex: t.order_index,
        subject: { id: t.subject_id, slug: t.subject_slug, name: t.subject_name, icon: t.subject_icon, color: t.subject_color },
        curricula: (curriculaMap.get(t.subject_id) || []).map((x) => ({ code: x.code, name: x.name, shortName: x.shortName })),
        counts: {
          definitions: (c.definitions || []).length, formulas: (c.formulas || []).length, workedExamples: (c.workedExamples || []).length,
          keyPoints: (c.keyPoints || []).length, questions: qCounts.get(t.id) || 0,
        },
        notesPdfUrl: `/api/topics/${t.id}/notes.pdf`,
        url: `/subjects/${t.subject_slug}/topics/${t.slug}`,
      };
    }),
  });
}));

router.get('/subjects/:slug', asyncHandler(async (req, res) => {
  const subject = db.prepare('SELECT * FROM subjects WHERE slug = ?').get(req.params.slug);
  if (!subject) return res.status(404).json({ error: 'Subject not found.' });
  const curriculaMap = getCurriculaForSubjects();
  const topics = db.prepare(`
    SELECT t.*,
      (SELECT COUNT(*) FROM questions q WHERE q.topic_id = t.id) AS question_count,
      (SELECT COUNT(*) FROM resources r WHERE r.topic_id = t.id AND r.status = 'published') AS resource_count
    FROM topics t WHERE t.subject_id = ? ORDER BY t.order_index, t.id
  `).all(subject.id);
  let completedIds = new Set();
  if (req.user) {
    completedIds = new Set(db.prepare('SELECT tp.topic_id FROM topic_progress tp JOIN topics t ON t.id = tp.topic_id WHERE tp.user_id = ? AND t.subject_id = ?').all(req.user.id, subject.id).map((r) => r.topic_id));
  }
  const subjectResources = db.prepare(`${RESOURCE_SELECT} WHERE r.status = 'published' AND r.subject_id = ? ORDER BY r.upload_date DESC, r.id`).all(subject.id);
  const linkedMap = getLinkedMarkSchemes(subjectResources.filter((r) => r.category_code === 'past-paper').map((r) => r.id));
  res.json({
    subject: {
      id: subject.id, slug: subject.slug, name: subject.name, icon: subject.icon, color: subject.color,
      tagline: subject.tagline, description: subject.description, curricula: curriculaMap.get(subject.id) || [],
    },
    topics: topics.map((t) => ({
      id: t.id, slug: t.slug, title: t.title, summary: t.summary, orderIndex: t.order_index,
      estMinutes: t.est_minutes, difficulty: t.difficulty, questionCount: t.question_count,
      resourceCount: t.resource_count, completed: completedIds.has(t.id),
    })),
    resources: subjectResources.map((r) => serializeResource(r, req, linkedMap.get(r.id) || null)),
    progress: {
      completed: completedIds.size,
      total: topics.length,
      percent: topics.length ? Math.round((completedIds.size / topics.length) * 100) : 0,
    },
    bookletUrl: `/api/subjects/${subject.slug}/formula-booklet.pdf`,
  });
}));

function parseTopicRow(t) {
  return {
    id: t.id, slug: t.slug, title: t.title, summary: t.summary, orderIndex: t.order_index,
    estMinutes: t.est_minutes, difficulty: t.difficulty, diagram: t.diagram,
    content: parseJson(t.content, {}),
  };
}

router.get('/subjects/:slug/topics/:topicSlug', asyncHandler(async (req, res) => {
  const subject = db.prepare('SELECT * FROM subjects WHERE slug = ?').get(req.params.slug);
  if (!subject) return res.status(404).json({ error: 'Subject not found.' });
  const allTopics = db.prepare('SELECT * FROM topics WHERE subject_id = ? ORDER BY order_index, id').all(subject.id);
  const idx = allTopics.findIndex((t) => t.slug === req.params.topicSlug);
  if (idx === -1) return res.status(404).json({ error: 'Topic not found.' });
  const row = allTopics[idx];
  const questionRows = db.prepare('SELECT * FROM questions WHERE topic_id = ? ORDER BY id').all(row.id);
  const questions = questionRows.map((q) => ({
    id: q.id, type: q.type, difficulty: q.difficulty, marks: q.marks, prompt: q.prompt,
    options: parseJson(q.options, []), correctIndex: q.correct_index, modelAnswer: q.model_answer || '',
    markScheme: parseJson(q.mark_scheme, []), explanation: q.explanation || '',
  }));
  let userState = { completed: false, bookmarked: false, bookmarkedQuestions: [] };
  if (req.user) {
    const completed = !!db.prepare('SELECT 1 AS ok FROM topic_progress WHERE user_id = ? AND topic_id = ?').get(req.user.id, row.id);
    const bookmarked = !!db.prepare("SELECT 1 AS ok FROM bookmarks WHERE user_id = ? AND item_type = 'note' AND item_id = ?").get(req.user.id, row.id);
    const bq = db.prepare("SELECT item_id FROM bookmarks WHERE user_id = ? AND item_type = 'question' AND item_id IN (SELECT id FROM questions WHERE topic_id = ?)").all(req.user.id, row.id).map((r) => r.item_id);
    userState = { completed, bookmarked, bookmarkedQuestions: bq };
  }
  const completedCount = req.user ? db.prepare('SELECT COUNT(*) AS c FROM topic_progress tp JOIN topics t ON t.id = tp.topic_id WHERE tp.user_id = ? AND t.subject_id = ?').get(req.user.id, subject.id).c : 0;
  const prev = idx > 0 ? { slug: allTopics[idx - 1].slug, title: allTopics[idx - 1].title } : null;
  const next = idx < allTopics.length - 1 ? { slug: allTopics[idx + 1].slug, title: allTopics[idx + 1].title } : null;
  res.json({
    subject: { id: subject.id, slug: subject.slug, name: subject.name, icon: subject.icon, color: subject.color, tagline: subject.tagline },
    topic: parseTopicRow(row),
    questions,
    prev, next,
    topicIndex: idx + 1,
    topicTotal: allTopics.length,
    userState,
    progress: { completed: completedCount, total: allTopics.length },
    notesPdfUrl: `/api/topics/${row.id}/notes.pdf`,
  });
}));

// On-the-fly PDF downloads
function setPdfHeaders(res, filename, download) {
  const safe = filename.replace(/[^\w.\- ]+/g, '').replace(/\s+/g, '-');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `${download ? 'attachment' : 'inline'}; filename="${safe}"; filename*=UTF-8''${encodeURIComponent(filename)}`);
}

router.get('/topics/:id/notes.pdf', asyncHandler(async (req, res, next) => {
  const row = db.prepare('SELECT t.*, s.name AS subject_name, s.slug AS subject_slug, s.description AS subject_description FROM topics t JOIN subjects s ON s.id = t.subject_id WHERE t.id = ?').get(Number(req.params.id));
  if (!row) return res.status(404).json({ error: 'Topic not found.' });
  const subject = { name: row.subject_name, slug: row.subject_slug, description: row.subject_description };
  const topic = parseTopicRow(row);
  const doc = buildTopicNotesDoc({ subject, topic, title: `${row.title} — Revision Notes` });
  setPdfHeaders(res, `SE-INTELLECT-${row.subject_slug}-${row.slug}-notes.pdf`, req.query.download === '1');
  finishDoc(doc, res).catch(next);
}));

router.get('/subjects/:slug/formula-booklet.pdf', asyncHandler(async (req, res, next) => {
  const subjectRow = db.prepare('SELECT * FROM subjects WHERE slug = ?').get(req.params.slug);
  if (!subjectRow) return res.status(404).json({ error: 'Subject not found.' });
  const topics = db.prepare('SELECT * FROM topics WHERE subject_id = ? ORDER BY order_index, id').all(subjectRow.id).map(parseTopicRow);
  const doc = buildSubjectFormulaDoc({
    subject: { name: subjectRow.name, description: subjectRow.description, topics },
    curriculumName: 'Cambridge International & UNEB',
  });
  setPdfHeaders(res, `SE-INTELLECT-${subjectRow.slug}-formula-booklet.pdf`, req.query.download === '1');
  finishDoc(doc, res).catch(next);
}));

// ---------- Resource library (public) ----------

function buildResourceQuery(query, req) {
  const where = ["r.status = 'published'"];
  const params = [];
  if (query.category) {
    const cats = String(query.category).split(',').map((s) => s.trim()).filter(Boolean);
    if (cats.length) { where.push(`cat.code IN (${cats.map(() => '?').join(',')})`); params.push(...cats); }
  }
  if (query.excludeCategory) {
    const cats = String(query.excludeCategory).split(',').map((s) => s.trim()).filter(Boolean);
    if (cats.length) { where.push(`cat.code NOT IN (${cats.map(() => '?').join(',')})`); params.push(...cats); }
  }
  if (query.subject) { where.push('s.slug = ?'); params.push(String(query.subject)); }
  if (query.curriculum) { where.push('c.code = ?'); params.push(String(query.curriculum)); }
  if (query.qualification) { where.push('q.code = ?'); params.push(String(query.qualification)); }
  if (query.year) { where.push('r.year = ?'); params.push(Number(query.year)); }
  if (query.session) { where.push('r.session = ?'); params.push(String(query.session)); }
  if (query.paperNumber) { where.push('r.paper_number = ?'); params.push(String(query.paperNumber)); }
  if (query.board) { where.push('r.board = ?'); params.push(String(query.board)); }
  if (query.search) {
    where.push('(r.title LIKE ? OR r.description LIKE ? OR s.name LIKE ?)');
    const term = `%${String(query.search).trim()}%`;
    params.push(term, term, term);
  }
  return { whereSql: where.join(' AND '), params };
}

router.get('/resources', asyncHandler(async (req, res) => {
  const { whereSql, params } = buildResourceQuery(req.query, req);
  const rows = db.prepare(`${RESOURCE_SELECT} WHERE ${whereSql} ORDER BY r.upload_date DESC, r.id`).all(...params);
  const linkedMap = getLinkedMarkSchemes(rows.filter((r) => r.category_code === 'past-paper').map((r) => r.id));
  res.json({ items: rows.map((r) => serializeResource(r, req, linkedMap.get(r.id) || null)), total: rows.length });
}));

router.get('/resources/filters', asyncHandler(async (req, res) => {
  const category = req.query.category ? String(req.query.category) : null;
  const rows = db.prepare(`
    SELECT DISTINCT r.year, r.session, r.paper_number, r.board, c.code AS curriculum_code, c.name AS curriculum_name,
           q.code AS qualification_code, q.name AS qualification_name, s.slug AS subject_slug, s.name AS subject_name
    FROM resources r
    LEFT JOIN curricula c ON c.id = r.curriculum_id
    LEFT JOIN qualifications q ON q.id = r.qualification_id
    LEFT JOIN subjects s ON s.id = r.subject_id
    JOIN resource_categories cat ON cat.id = r.category_id
    WHERE r.status = 'published' ${category ? 'AND cat.code = ?' : ''}
  `).all(...(category ? [category] : []));
  const uniq = (arr, keyFn) => {
    const m = new Map();
    for (const item of arr) { const k = keyFn(item); if (k !== null && k !== undefined && k !== '' && !m.has(k)) m.set(k, item); }
    return [...m.values()];
  };
  res.json({
    boards: uniq(rows.map((r) => r.board).filter(Boolean)).sort(),
    years: [...new Set(rows.map((r) => r.year).filter(Boolean))].sort((a, b) => b - a),
    sessions: [...new Set(rows.map((r) => r.session).filter(Boolean))].sort(),
    paperNumbers: [...new Set(rows.map((r) => r.paper_number).filter(Boolean))].sort(),
    curricula: uniq(rows.filter((r) => r.curriculum_code), (r) => r.curriculum_code).map((r) => ({ code: r.curriculum_code, name: r.curriculum_name })),
    qualifications: uniq(rows.filter((r) => r.qualification_code), (r) => `${r.curriculum_code}:${r.qualification_code}`).map((r) => ({ code: r.qualification_code, name: r.qualification_name, curriculumCode: r.curriculum_code })),
    subjects: uniq(rows.filter((r) => r.subject_slug), (r) => r.subject_slug).map((r) => ({ slug: r.subject_slug, name: r.subject_name })),
  });
}));

router.get('/resources/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare(`${RESOURCE_SELECT} WHERE r.id = ?`).get(id);
  if (!row) return res.status(404).json({ error: 'Resource not found.' });
  if (row.status !== 'published' && !req.admin) return res.status(404).json({ error: 'Resource not found.' });
  let linked = null;
  if (row.category_code === 'past-paper') {
    linked = db.prepare(`${RESOURCE_SELECT} WHERE r.status = 'published' AND cat.code = 'mark-scheme' AND r.related_resource_id = ? LIMIT 1`).get(row.id) || null;
  } else if (row.related_resource_id) {
    linked = db.prepare(`${RESOURCE_SELECT} WHERE r.id = ?`).get(row.related_resource_id) || null;
  }
  res.json({ resource: serializeResource(row, req, linked) });
}));

function serveResourceFile(req, res, download) {
  const id = Number(req.params.id);
  const row = db.prepare(`${RESOURCE_SELECT} WHERE r.id = ?`).get(id);
  if (!row) return res.status(404).json({ error: 'Resource not found.' });
  if (row.status !== 'published' && !req.admin) return res.status(404).json({ error: 'Resource not found.' });
  if (!canAccessResource(row, req)) {
    return res.status(401).json({ error: lockReason(row, req), code: 'AUTH_REQUIRED' });
  }
  const abs = path.resolve(SERVER_ROOT, row.file_path);
  const uploadsRoot = path.resolve(SERVER_ROOT, 'uploads');
  if (!abs.startsWith(uploadsRoot) || !fs.existsSync(abs)) return res.status(404).json({ error: 'The file for this resource could not be found.' });
  const ext = (row.file_ext || '').toLowerCase();
  const mime = row.mime_type || MIME_BY_EXT[ext] || 'application/octet-stream';
  const asciiName = `${(row.title || 'resource').replace(/[^\w.\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 80) || 'resource'}.${ext}`;
  const disposition = download ? 'attachment' : (['pdf', 'jpg', 'jpeg', 'png'].includes(ext) ? 'inline' : 'attachment');
  res.setHeader('Content-Type', mime);
  res.setHeader('Content-Length', row.file_size);
  res.setHeader('Content-Disposition', `${disposition}; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(row.original_filename || asciiName)}`);
  res.setHeader('Cache-Control', 'private, max-age=300');
  if (download) db.prepare('UPDATE resources SET downloads = downloads + 1 WHERE id = ?').run(id);
  fs.createReadStream(abs).pipe(res);
}

router.get('/resources/:id/file', (req, res) => serveResourceFile(req, res, false));
router.get('/resources/:id/download', (req, res) => serveResourceFile(req, res, true));

// ---------- Search ----------

const stripMath = (s) => String(s || '').replace(/\$[^$]*\$/g, ' ').replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}]/g, ' ').replace(/\s+/g, ' ').trim();

function snippet(text, tokens, len = 130) {
  const clean = stripMath(text || '');
  const lower = clean.toLowerCase();
  let pos = -1;
  for (const t of tokens) { const p = lower.indexOf(t); if (p !== -1 && (pos === -1 || p < pos)) pos = p; }
  if (pos === -1) return clean.slice(0, len) + (clean.length > len ? '…' : '');
  const start = Math.max(0, pos - 45);
  return (start > 0 ? '…' : '') + clean.slice(start, start + len) + (start + len < clean.length ? '…' : '');
}

router.get('/search', asyncHandler(async (req, res) => {
  const raw = String(req.query.q || '').trim();
  const limit = Math.min(30, Math.max(3, Number(req.query.limit) || 8));
  const empty = { query: raw, groups: { subjects: [], topics: [], resources: [], questions: [], formulas: [], definitions: [] }, total: 0 };
  if (raw.length < 2) return res.json(empty);
  const tokens = raw.toLowerCase().split(/\s+/).filter((t) => t.length > 0).slice(0, 6);

  const matches = (haystack) => {
    const h = haystack.toLowerCase();
    return tokens.every((t) => h.includes(t));
  };
  const score = (title, body) => {
    const t = (title || '').toLowerCase();
    const b = (body || '').toLowerCase();
    let s = 0;
    for (const tok of tokens) {
      if (t === tok) s += 40; else if (t.startsWith(tok)) s += 25; else if (t.includes(tok)) s += 15;
      if (b.includes(tok)) s += 2;
    }
    return s;
  };

  // Subjects
  const subjectRows = db.prepare(`
    SELECT s.*, (SELECT GROUP_CONCAT(t.title, ' ') FROM topics t WHERE t.subject_id = s.id) AS topic_titles,
           (SELECT COUNT(*) FROM topics t WHERE t.subject_id = s.id) AS topic_count
    FROM subjects s
  `).all();
  const subjects = subjectRows
    .map((s) => ({ s, hay: `${s.name} ${s.tagline || ''} ${s.description || ''} ${s.topic_titles || ''}`, title: s.name, body: `${s.tagline} ${s.description}` }))
    .filter((x) => matches(x.hay))
    .map((x) => ({ score: score(x.title, x.body), item: { type: 'subject', title: x.s.name, subtitle: `${x.s.topic_count} topics · ${x.s.tagline || ''}`, snippet: snippet(x.s.description, tokens), url: `/subjects/${x.s.slug}`, icon: x.s.icon, color: x.s.color } }))
    .sort((a, b) => b.score - a.score).slice(0, limit).map((x) => x.item);

  // Topics + formulas + definitions
  const topicRows = db.prepare(`
    SELECT t.*, s.name AS subject_name, s.slug AS subject_slug, s.icon AS subject_icon, s.color AS subject_color
    FROM topics t JOIN subjects s ON s.id = t.subject_id ORDER BY s.sort_order, t.order_index
  `).all();
  const topicResults = [];
  const formulas = [];
  const definitions = [];
  for (const t of topicRows) {
    const content = parseJson(t.content, {});
    const plainContent = stripMath([...(content.overview || []), ...(content.keyPoints || [])].join(' '));
    const hay = `${t.title} ${t.summary || ''} ${t.subject_name} ${plainContent}`;
    if (matches(hay)) {
      topicResults.push({ score: score(t.title, `${t.summary} ${plainContent}`), item: { type: 'topic', title: t.title, subjectName: t.subject_name, subjectSlug: t.subject_slug, topicSlug: t.slug, subtitle: `${t.subject_name} · ${t.est_minutes} min read`, snippet: snippet(t.summary || plainContent, tokens), url: `/subjects/${t.subject_slug}/topics/${t.slug}`, icon: t.subject_icon, color: t.subject_color } });
    }
    for (const f of content.formulas || []) {
      const fh = `${f.name} ${f.latex} ${f.note || ''} ${t.title} ${t.subject_name}`;
      if (matches(fh)) {
        formulas.push({ score: score(f.name, `${f.note || ''} ${f.latex}`), item: { type: 'formula', title: f.name, latex: f.latex, note: f.note || '', subjectName: t.subject_name, subjectSlug: t.subject_slug, topicSlug: t.slug, topicTitle: t.title, subtitle: `${t.subject_name} · ${t.title}`, snippet: snippet(f.note || '', tokens), url: `/subjects/${t.subject_slug}/topics/${t.slug}#formulas` } });
      }
    }
    for (const d of content.definitions || []) {
      const dh = `${d.term} ${d.meaning} ${t.title} ${t.subject_name}`;
      if (matches(dh)) {
        definitions.push({ score: score(d.term, d.meaning), item: { type: 'definition', title: d.term, meaning: d.meaning, subjectName: t.subject_name, subjectSlug: t.subject_slug, topicSlug: t.slug, topicTitle: t.title, subtitle: `${t.subject_name} · ${t.title}`, snippet: snippet(d.meaning, tokens), url: `/subjects/${t.subject_slug}/topics/${t.slug}#definitions` } });
      }
    }
  }
  topicResults.sort((a, b) => b.score - a.score);
  formulas.sort((a, b) => b.score - a.score);
  definitions.sort((a, b) => b.score - a.score);

  // Questions
  const questionRows = db.prepare(`
    SELECT q.*, t.title AS topic_title, t.slug AS topic_slug, s.name AS subject_name, s.slug AS subject_slug
    FROM questions q JOIN topics t ON t.id = q.topic_id JOIN subjects s ON s.id = q.subject_id
  `).all();
  const questions = [];
  for (const q of questionRows) {
    const hay = `${q.prompt} ${q.model_answer || ''} ${q.explanation || ''} ${q.topic_title} ${q.subject_name}`;
    if (matches(hay)) {
      questions.push({ score: score(stripMath(q.prompt), `${q.explanation || ''} ${q.model_answer || ''}`), item: { type: 'question', id: q.id, title: snippet(q.prompt, tokens, 95), subtitle: `${q.subject_name} · ${q.topic_title} · ${q.marks} ${q.marks === 1 ? 'mark' : 'marks'}`, snippet: snippet(q.explanation || q.model_answer, tokens), url: `/subjects/${q.subject_slug}/topics/${q.topic_slug}#questions` } });
    }
  }
  questions.sort((a, b) => b.score - a.score);

  // Resources (published only)
  const resourceRows = db.prepare(`${RESOURCE_SELECT} WHERE r.status = 'published'`).all();
  const linkedMap = getLinkedMarkSchemes(resourceRows.filter((r) => r.category_code === 'past-paper').map((r) => r.id));
  const resources = [];
  for (const r of resourceRows) {
    const hay = `${r.title} ${r.description || ''} ${r.subject_name || ''} ${r.category_name} ${r.board} ${r.year || ''} ${r.qualification_name || ''} ${r.curriculum_name || ''} ${r.topic_title || ''}`;
    if (matches(hay)) {
      const ser = serializeResource(r, req, linkedMap.get(r.id) || null);
      const isPaper = ['past-paper', 'mark-scheme'].includes(r.category_code);
      resources.push({ score: score(r.title, `${r.description || ''} ${r.subject_name || ''}`), item: { type: 'resource', id: r.id, title: r.title, subtitle: `${r.category_name} · ${r.subject_name || 'All subjects'} · ${r.year || ''}`, snippet: snippet(r.description, tokens), url: isPaper ? `/past-papers?open=${r.id}` : `/study-resources?open=${r.id}`, categoryCode: r.category_code, canAccess: ser.canAccess, lockReason: ser.lockReason } });
    }
  }
  resources.sort((a, b) => b.score - a.score);

  const groups = {
    subjects,
    topics: topicResults.slice(0, limit).map((x) => x.item),
    resources: resources.slice(0, limit).map((x) => x.item),
    questions: questions.slice(0, limit).map((x) => x.item),
    formulas: formulas.slice(0, limit).map((x) => x.item),
    definitions: definitions.slice(0, limit).map((x) => x.item),
  };
  const total = subjects.length + topicResults.length + resources.length + questions.length + formulas.length + definitions.length;
  res.json({ query: raw, groups, total });
}));

// ---------- Donations ----------

const DONATION_METHODS = {
  airtel: 'Airtel Mobile Money',
  mastercard: 'Debit / Credit Card (Mastercard)',
};

router.post('/donations', asyncHandler(async (req, res) => {
  const name = String(req.body?.name || '').trim().slice(0, 100);
  const email = String(req.body?.email || '').trim().toLowerCase();
  const amount = Number(req.body?.amount);
  const method = String(req.body?.method || '').trim().toLowerCase();
  const note = String(req.body?.note || '').trim().slice(0, 500);

  if (name.length < 2) return res.status(400).json({ error: 'Please enter your name.' });
  if (!isValidEmail(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (!Number.isInteger(amount) || amount < 500 || amount > 10000000) {
    return res.status(400).json({ error: 'Please enter a donation amount between UGX 500 and UGX 10,000,000.' });
  }
  if (!Object.hasOwn(DONATION_METHODS, method)) {
    return res.status(400).json({ error: 'Please choose Airtel Mobile Money or Debit / Credit Card (Mastercard).' });
  }

  const recent = db.prepare('SELECT COUNT(*) AS c FROM donations WHERE email = ? AND created_at > ?').get(
    email, new Date(Date.now() - 10 * 60 * 1000).toISOString()
  ).c;
  if (recent >= 6) {
    return res.status(429).json({ error: 'You have already recorded several donation pledges. Please wait a few minutes before trying again.' });
  }

  const now = new Date().toISOString();
  const info = db.prepare(
    'INSERT INTO donations (reference, name, email, amount, method, note, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run('pending', name, email, amount, method, note || null, 'pledged', now, now);
  const id = Number(info.lastInsertRowid);
  const reference = `SEI-D-${String(id).padStart(4, '0')}`;
  db.prepare('UPDATE donations SET reference = ? WHERE id = ?').run(reference, id);

  const donationNumber = getSetting('donation_number', '0701160820');
  const prettyAmount = `UGX ${amount.toLocaleString('en-US')}`;
  const message = method === 'airtel'
    ? `Send ${prettyAmount} to ${donationNumber} using Airtel Mobile Money and quote ${reference} as the reference.`
    : `Keep ${reference} safe. Our team will send a secure Mastercard payment link to ${email}; card donations are received on the SE-INTELLECT line ${donationNumber}.`;

  res.status(201).json({
    ok: true,
    donation: {
      id, reference, name, email, amount, method, methodLabel: DONATION_METHODS[method],
      note: note || '', status: 'pledged', createdAt: now,
    },
    donationNumber,
    message,
  });
}));

export default router;
