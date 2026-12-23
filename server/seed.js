import fs from 'node:fs';
import path from 'node:path';
import { curricula, resourceCategories } from './content/curricula.js';
import { subjects } from './content/index.js';
import { seedResources } from './content/resources.js';
import { generateSeedPdfs } from '../scripts/generate-pdfs.js';
import { sha256 } from './security.js';

const args = new Set(process.argv.slice(2));
const reset = args.has('--reset') || args.has('--force');

const DATA_DIR = path.join(process.cwd(), 'server', 'data');
const DB_PATH = process.env.SEINTELLECT_DB || path.join(DATA_DIR, 'se-intellect.db');
const SERVER_ROOT = path.join(process.cwd(), 'server');
const RESOURCE_UPLOAD_DIR = path.join(SERVER_ROOT, 'uploads', 'resources');

function removeDatabaseFiles() {
  for (const suffix of ['', '-wal', '-shm']) {
    const file = DB_PATH + suffix;
    if (fs.existsSync(file)) fs.rmSync(file, { force: true });
  }
}

function clearUploadedResources() {
  if (!fs.existsSync(RESOURCE_UPLOAD_DIR)) return;
  for (const entry of fs.readdirSync(RESOURCE_UPLOAD_DIR)) {
    const file = path.join(RESOURCE_UPLOAD_DIR, entry);
    if (fs.statSync(file).isFile()) fs.rmSync(file, { force: true });
  }
}

async function main() {
  if (reset) {
    removeDatabaseFiles();
    clearUploadedResources();
    console.log('• Cleared local database and uploaded resource files.');
  }

  // Importing db.js opens (and initialises) the database connection after any reset.
  const { db, nowIso } = await import('./db.js');

  const existing = db.prepare('SELECT COUNT(*) AS c FROM subjects').get().c;
  if (existing > 0) {
    console.log(`Database already seeded (${existing} subjects). Use "npm run seed:reset" to rebuild it.`);
    return;
  }

  // Ensure the generated PDF assets exist.
  const missing = seedResources.filter((r) => !fs.existsSync(path.join(SERVER_ROOT, 'uploads', 'seed', `${r.key}.pdf`)));
  if (missing.length) {
    console.log(`Generating ${missing.length} missing seed PDFs…`);
    await generateSeedPdfs({ quiet: true });
  }

  const now = nowIso();

  // Curricula and qualifications
  const curriculumIds = {};
  const qualificationIds = {};
  curricula.forEach((c, idx) => {
    const info = db.prepare(
      'INSERT INTO curricula (code, name, system, short_name, description, active, sort_order, created_at) VALUES (?, ?, ?, ?, ?, 1, ?, ?)'
    ).run(c.code, c.name, c.system, c.shortName, c.description, idx + 1, now);
    const cid = Number(info.lastInsertRowid);
    curriculumIds[c.code] = cid;
    for (const q of c.qualifications) {
      const qi = db.prepare('INSERT INTO qualifications (curriculum_id, code, name, sort_order) VALUES (?, ?, ?, ?)').run(cid, q.code, q.name, q.sortOrder || 0);
      qualificationIds[`${c.code}:${q.code}`] = Number(qi.lastInsertRowid);
    }
  });

  // Resource categories
  const categoryIds = {};
  for (const cat of resourceCategories) {
    const info = db.prepare('INSERT INTO resource_categories (code, name, description, icon, sort_order) VALUES (?, ?, ?, ?, ?)').run(cat.code, cat.name, cat.description, cat.icon, cat.sortOrder);
    categoryIds[cat.code] = Number(info.lastInsertRowid);
  }

  // Subjects, topics, questions
  const subjectIds = {};
  const topicIds = {};
  let topicCount = 0;
  let questionCount = 0;

  subjects.forEach((s, sIdx) => {
    const info = db.prepare(
      'INSERT INTO subjects (slug, name, icon, color, tagline, description, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(s.slug, s.name, s.icon || 'BookOpen', s.color || '#286B4B', s.tagline || '', s.description || '', sIdx + 1, now, now);
    const sid = Number(info.lastInsertRowid);
    subjectIds[s.slug] = sid;
    for (const cid of Object.values(curriculumIds)) {
      db.prepare('INSERT OR IGNORE INTO subject_curricula (subject_id, curriculum_id) VALUES (?, ?)').run(sid, cid);
    }
    s.topics.forEach((t, tIdx) => {
      const tInfo = db.prepare(
        'INSERT INTO topics (subject_id, slug, title, summary, order_index, est_minutes, difficulty, diagram, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(sid, t.slug, t.title, t.summary || '', tIdx + 1, t.estMinutes || 35, t.difficulty || 'Core', t.diagram || 'conceptMap', JSON.stringify(t.content || {}), now, now);
      const tid = Number(tInfo.lastInsertRowid);
      topicIds[`${s.slug}/${t.slug}`] = tid;
      topicCount += 1;
      for (const q of t.questions || []) {
        db.prepare(
          'INSERT INTO questions (subject_id, topic_id, type, difficulty, marks, prompt, options, correct_index, model_answer, mark_scheme, explanation, curriculum_id, qualification_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?)'
        ).run(
          sid, tid, q.type, q.difficulty || 'medium', q.marks || 1, q.prompt,
          q.options ? JSON.stringify(q.options) : null,
          q.type === 'mcq' ? q.correctIndex : null,
          q.modelAnswer || '', q.markScheme ? JSON.stringify(q.markScheme) : null,
          q.explanation || '', now, now
        );
        questionCount += 1;
      }
    });
  });

  // Seed resources (original SE-INTELLECT PDFs)
  const resourceIds = {};
  const insertResource = db.prepare(`
    INSERT INTO resources (
      title, description, curriculum_id, qualification_id, subject_id, topic_id, category_id,
      year, session, paper_number, board, visibility, status, file_path, original_filename, stored_filename,
      file_ext, mime_type, file_size, is_official, source_type, checksum, related_resource_id,
      uploaded_by, upload_date, updated_at, downloads, version
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, 0, 1)
  `);

  const ordered = [...seedResources].sort((a, b) => (a.category === 'mark-scheme' ? 1 : 0) - (b.category === 'mark-scheme' ? 1 : 0));
  for (const r of ordered) {
    const filePath = path.join(SERVER_ROOT, 'uploads', 'seed', `${r.key}.pdf`);
    const stat = fs.statSync(filePath);
    const checksum = sha256(fs.readFileSync(filePath));
    const linkedId = r.linkedKey ? resourceIds[r.linkedKey] || null : null;
    const info = insertResource.run(
      r.title, r.description, curriculumIds[r.curriculum] || null,
      qualificationIds[`${r.curriculum}:${r.qualification}`] || null,
      r.subject ? subjectIds[r.subject] || null : null,
      r.subject && r.topicSlug ? topicIds[`${r.subject}/${r.topicSlug}`] || null : null,
      categoryIds[r.category], r.year || null, r.session || null, r.paperNumber || null,
      r.board || 'SE-INTELLECT', r.visibility || 'public', r.status || 'published',
      `uploads/seed/${r.key}.pdf`, `${r.key}.pdf`, `${r.key}.pdf`, 'pdf', 'application/pdf', stat.size,
      r.isOfficial ? 1 : 0, r.sourceType || 'original', checksum, linkedId, now, now
    );
    resourceIds[r.key] = Number(info.lastInsertRowid);
  }

  // Default settings
  db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)').run('inactivity_timeout_minutes', '15');
  db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)').run('platform_name', 'SE-INTELLECT');
  db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)').run('donation_number', '0701160820');

  console.log('Seed complete:');
  console.log(`  • ${subjects.length} subjects`);
  console.log(`  • ${topicCount} topics`);
  console.log(`  • ${questionCount} questions`);
  console.log(`  • ${seedResources.length} published original resources`);
  console.log(`  • ${Object.keys(curriculumIds).length} curricula and ${Object.keys(qualificationIds).length} qualifications`);
  console.log('  • No student or administrator accounts were created.');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
