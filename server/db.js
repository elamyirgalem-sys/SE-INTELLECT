import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { restoreDatabase, restoreUploads, attachDatabaseSync, scheduleDatabaseSync } from './supabase-sync.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SERVER_ROOT = __dirname;
export const DATA_DIR = path.join(__dirname, 'data');
export const UPLOAD_ROOT = path.join(__dirname, 'uploads');
export const RESOURCE_UPLOAD_DIR = path.join(UPLOAD_ROOT, 'resources');
export const SEED_UPLOAD_DIR = path.join(UPLOAD_ROOT, 'seed');
export const VIDEO_UPLOAD_DIR = path.join(UPLOAD_ROOT, 'videos');
export const DB_PATH = process.env.SEINTELLECT_DB || path.join(DATA_DIR, 'se-intellect.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(RESOURCE_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(SEED_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(VIDEO_UPLOAD_DIR, { recursive: true });

// Restore the persisted database snapshot from Supabase Storage (when configured)
// before opening the connection so accounts, sessions and content survive deploys.
await restoreDatabase(DB_PATH);
await restoreUploads(UPLOAD_ROOT);

const rawDb = new DatabaseSync(DB_PATH);

// Wrap statements so any write schedules a mirrored snapshot to Supabase Storage.
// Read-only methods stay direct; only .run() and .exec() mark the DB dirty.
const db = new Proxy(rawDb, {
  get(target, prop) {
    if (prop === 'prepare') {
      return (sql) => {
        const stmt = target.prepare(sql);
        return {
          get: (...args) => stmt.get(...args),
          all: (...args) => stmt.all(...args),
          run: (...args) => {
            const result = stmt.run(...args);
            scheduleDatabaseSync();
            return result;
          },
        };
      };
    }
    if (prop === 'exec') {
      return (sql) => {
        const result = target.exec(sql);
        scheduleDatabaseSync();
        return result;
      };
    }
    const value = target[prop];
    return typeof value === 'function' ? value.bind(target) : value;
  },
});

attachDatabaseSync(rawDb, DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

export { db };
export const nowIso = () => new Date().toISOString();

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS curricula (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      system TEXT,
      short_name TEXT,
      description TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS qualifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      curriculum_id INTEGER NOT NULL REFERENCES curricula(id) ON DELETE CASCADE,
      code TEXT NOT NULL,
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      UNIQUE(curriculum_id, code)
    );
    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'BookOpen',
      color TEXT NOT NULL DEFAULT '#286B4B',
      tagline TEXT,
      description TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS subject_curricula (
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      curriculum_id INTEGER NOT NULL REFERENCES curricula(id) ON DELETE CASCADE,
      PRIMARY KEY (subject_id, curriculum_id)
    );
    CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      slug TEXT NOT NULL,
      title TEXT NOT NULL,
      summary TEXT,
      order_index INTEGER NOT NULL DEFAULT 0,
      est_minutes INTEGER NOT NULL DEFAULT 35,
      difficulty TEXT NOT NULL DEFAULT 'Core',
      diagram TEXT NOT NULL DEFAULT 'conceptMap',
      content TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      UNIQUE(subject_id, slug)
    );
    CREATE TABLE IF NOT EXISTS resource_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      icon TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_code TEXT UNIQUE,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      security_question TEXT,
      security_answer_hash TEXT,
      curriculum_id INTEGER REFERENCES curricula(id) ON DELETE SET NULL,
      qualification_id INTEGER REFERENCES qualifications(id) ON DELETE SET NULL,
      subjects TEXT NOT NULL DEFAULT '[]',
      plan TEXT NOT NULL DEFAULT 'free',
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','suspended')),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      last_login_at TEXT
    );
    CREATE TABLE IF NOT EXISTS user_roles (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK(role IN ('student','admin')),
      assigned_at TEXT NOT NULL,
      assigned_by INTEGER,
      PRIMARY KEY (user_id, role)
    );
    CREATE TABLE IF NOT EXISTS user_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      token_hash TEXT UNIQUE NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      portal TEXT NOT NULL CHECK(portal IN ('student','admin')),
      remember INTEGER NOT NULL DEFAULT 0,
      ip TEXT,
      user_agent TEXT,
      created_at TEXT NOT NULL,
      last_activity_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      revoked_at TEXT
    );
    CREATE TABLE IF NOT EXISTS login_activity (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      email TEXT,
      full_name TEXT,
      portal TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('success','failed')),
      failure_reason TEXT,
      ip TEXT,
      user_agent TEXT,
      session_id INTEGER,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      admin_email TEXT,
      action TEXT NOT NULL,
      entity_type TEXT,
      entity_id TEXT,
      details TEXT,
      ip TEXT,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS resources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      curriculum_id INTEGER REFERENCES curricula(id) ON DELETE SET NULL,
      qualification_id INTEGER REFERENCES qualifications(id) ON DELETE SET NULL,
      subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
      topic_id INTEGER REFERENCES topics(id) ON DELETE SET NULL,
      category_id INTEGER NOT NULL REFERENCES resource_categories(id),
      year INTEGER,
      session TEXT,
      paper_number TEXT,
      board TEXT NOT NULL DEFAULT 'SE-INTELLECT',
      visibility TEXT NOT NULL DEFAULT 'public' CHECK(visibility IN ('public','registered','premium')),
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published')),
      file_path TEXT NOT NULL,
      original_filename TEXT,
      stored_filename TEXT,
      file_ext TEXT,
      mime_type TEXT,
      file_size INTEGER NOT NULL DEFAULT 0,
      is_official INTEGER NOT NULL DEFAULT 0,
      source_type TEXT NOT NULL DEFAULT 'original',
      checksum TEXT,
      related_resource_id INTEGER REFERENCES resources(id) ON DELETE SET NULL,
      uploaded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      upload_date TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      downloads INTEGER NOT NULL DEFAULT 0,
      version INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK(type IN ('mcq','short','structured')),
      difficulty TEXT NOT NULL DEFAULT 'medium',
      marks INTEGER NOT NULL DEFAULT 1,
      prompt TEXT NOT NULL,
      options TEXT,
      correct_index INTEGER,
      model_answer TEXT,
      mark_scheme TEXT,
      explanation TEXT,
      curriculum_id INTEGER REFERENCES curricula(id) ON DELETE SET NULL,
      qualification_id INTEGER REFERENCES qualifications(id) ON DELETE SET NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
      subject_name TEXT,
      title TEXT,
      mode TEXT NOT NULL DEFAULT 'practice',
      total_marks INTEGER NOT NULL DEFAULT 0,
      awarded_marks INTEGER NOT NULL DEFAULT 0,
      percentage REAL NOT NULL DEFAULT 0,
      duration_seconds INTEGER NOT NULL DEFAULT 0,
      details TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      item_type TEXT NOT NULL CHECK(item_type IN ('note','question','resource')),
      item_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE(user_id, item_type, item_id)
    );
    CREATE TABLE IF NOT EXISTS topic_progress (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      topic_id INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
      completed_at TEXT NOT NULL,
      PRIMARY KEY (user_id, topic_id)
    );
    CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      type TEXT NOT NULL,
      ref_id INTEGER,
      meta TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS donations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      amount INTEGER NOT NULL,
      method TEXT NOT NULL CHECK(method IN ('airtel','mastercard')),
      note TEXT,
      status TEXT NOT NULL DEFAULT 'pledged',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
    CREATE TABLE IF NOT EXISTS videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      subject_id INTEGER REFERENCES subjects(id) ON DELETE SET NULL,
      curriculum_id INTEGER REFERENCES curricula(id) ON DELETE SET NULL,
      level TEXT,
      visibility TEXT NOT NULL DEFAULT 'public' CHECK(visibility IN ('public','registered')),
      status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('draft','published')),
      file_path TEXT NOT NULL,
      original_filename TEXT,
      stored_filename TEXT,
      mime_type TEXT,
      file_size INTEGER NOT NULL DEFAULT 0,
      uploaded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      upload_date TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      views INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_videos_status ON videos(status, upload_date);
    CREATE INDEX IF NOT EXISTS idx_sessions_token ON user_sessions(token_hash);
    CREATE INDEX IF NOT EXISTS idx_sessions_user ON user_sessions(user_id, portal);
    CREATE INDEX IF NOT EXISTS idx_login_created ON login_activity(created_at);
    CREATE INDEX IF NOT EXISTS idx_login_user ON login_activity(user_id);
    CREATE INDEX IF NOT EXISTS idx_resources_status ON resources(status, category_id);
    CREATE INDEX IF NOT EXISTS idx_attempts_user ON attempts(user_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_activity_user ON activity_log(user_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_questions_subject ON questions(subject_id, topic_id);
  `);
}

export const parseJson = (value, fallback) => {
  if (value === null || value === undefined) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

export function getSetting(key, fallback = null) {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
  return row ? row.value : fallback;
}

export function setSetting(key, value) {
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, String(value));
}

export function audit(req, action, entityType = null, entityId = null, details = null) {
  const admin = req?.admin;
  db.prepare(
    'INSERT INTO admin_audit_logs (admin_id, admin_email, action, entity_type, entity_id, details, ip, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(
    admin?.id || null,
    admin?.email || 'system',
    action,
    entityType,
    entityId === null || entityId === undefined ? null : String(entityId),
    details ? (typeof details === 'string' ? details : JSON.stringify(details)) : null,
    req?.ip || null,
    nowIso()
  );
}

initSchema();
