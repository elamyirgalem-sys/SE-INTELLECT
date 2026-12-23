import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { db, SERVER_ROOT } from '../db.js';
import { asyncHandler } from '../helpers.js';

const router = express.Router();

const MIME_BY_EXT = {
  mp4: 'video/mp4',
  m4v: 'video/x-m4v',
  webm: 'video/webm',
  ogv: 'video/ogg',
  ogg: 'video/ogg',
  mov: 'video/quicktime',
};

export const VIDEO_SELECT = `
  SELECT v.*, s.slug AS subject_slug, s.name AS subject_name, s.icon AS subject_icon, s.color AS subject_color,
         c.code AS curriculum_code, c.name AS curriculum_name, c.short_name AS curriculum_short,
         u.full_name AS uploader_name
  FROM videos v
  LEFT JOIN subjects s ON s.id = v.subject_id
  LEFT JOIN curricula c ON c.id = v.curriculum_id
  LEFT JOIN users u ON u.id = v.uploaded_by
`;

export function canWatchVideo(row, req) {
  if (req.admin || row.visibility === 'public') return true;
  if (row.visibility === 'registered') return !!req.user;
  return false;
}

export function serializeVideo(row, req) {
  const canWatch = canWatchVideo(row, req);
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    subject: row.subject_id ? { id: row.subject_id, slug: row.subject_slug, name: row.subject_name, icon: row.subject_icon, color: row.subject_color } : null,
    curriculum: row.curriculum_id ? { id: row.curriculum_id, code: row.curriculum_code, name: row.curriculum_name, shortName: row.curriculum_short } : null,
    level: row.level || '',
    visibility: row.visibility,
    status: row.status,
    mimeType: row.mime_type,
    fileSize: row.file_size,
    uploadDate: row.upload_date,
    updatedAt: row.updated_at,
    views: row.views,
    uploaderName: row.uploader_name || null,
    streamUrl: `/api/videos/${row.id}/stream`,
    canWatch,
    lockReason: canWatch ? null : (row.visibility === 'registered' ? 'Sign in to watch this video lesson' : 'Not available'),
  };
}

router.get('/videos', asyncHandler(async (req, res) => {
  const where = ["v.status = 'published'"];
  const params = [];
  const subject = String(req.query.subject || '').trim();
  const curriculum = String(req.query.curriculum || '').trim();
  const q = String(req.query.q || '').trim().slice(0, 120);
  if (subject) { where.push('s.slug = ?'); params.push(subject); }
  if (curriculum) { where.push('c.code = ?'); params.push(curriculum); }
  if (q) {
    where.push('(v.title LIKE ? OR v.description LIKE ? OR s.name LIKE ?)');
    const like = `%${q}%`;
    params.push(like, like, like);
  }
  const rows = db.prepare(`${VIDEO_SELECT} WHERE ${where.join(' AND ')} ORDER BY v.upload_date DESC, v.id DESC`).all(...params);
  const items = rows.map((r) => serializeVideo(r, req));
  res.json({
    items: req.admin ? items : items.filter((v) => v.canWatch),
    total: req.admin ? items.length : items.filter((v) => v.canWatch).length,
    subjects: [...new Map(rows.filter((r) => r.subject_id).map((r) => [r.subject_id, { id: r.subject_id, slug: r.subject_slug, name: r.subject_name }])).values()],
  });
}));

router.get('/videos/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare(`${VIDEO_SELECT} WHERE v.id = ?`).get(id);
  if (!row || (row.status !== 'published' && !req.admin)) return res.status(404).json({ error: 'Video lesson not found.' });
  const video = serializeVideo(row, req);
  if (!video.canWatch) return res.status(401).json({ error: video.lockReason, code: 'AUTH_REQUIRED' });
  res.json({ video });
}));

function streamVideo(req, res, download = false) {
  const id = Number(req.params.id);
  const row = db.prepare(`${VIDEO_SELECT} WHERE v.id = ?`).get(id);
  if (!row || (row.status !== 'published' && !req.admin)) return res.status(404).json({ error: 'Video lesson not found.' });
  if (!canWatchVideo(row, req)) return res.status(401).json({ error: serializeVideo(row, req).lockReason, code: 'AUTH_REQUIRED' });

  const abs = path.resolve(SERVER_ROOT, row.file_path);
  const uploadsRoot = path.resolve(SERVER_ROOT, 'uploads');
  if (!abs.startsWith(uploadsRoot + path.sep) || !fs.existsSync(abs)) {
    return res.status(404).json({ error: 'The video file could not be found.' });
  }

  const stat = fs.statSync(abs);
  const total = stat.size;
  const ext = String(row.stored_filename || row.original_filename || '').split('.').pop().toLowerCase();
  const mime = row.mime_type || MIME_BY_EXT[ext] || 'video/mp4';
  const safeName = `${(row.title || 'video-lesson').replace(/[^\w.\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 80) || 'video-lesson'}.${ext || 'mp4'}`;

  res.setHeader('Content-Type', mime);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'private, max-age=3600');
  if (download) res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);

  const range = req.headers.range;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(String(range).trim());
    if (!match) {
      res.setHeader('Content-Range', `bytes */${total}`);
      return res.status(416).end();
    }
    let start = match[1] === '' ? null : Number(match[1]);
    let end = match[2] === '' ? null : Number(match[2]);
    if (start === null && end !== null) {
      start = Math.max(0, total - end);
      end = total - 1;
    } else {
      if (start === null) start = 0;
      if (end === null || end >= total) end = total - 1;
    }
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= total || start > end) {
      res.setHeader('Content-Range', `bytes */${total}`);
      return res.status(416).end();
    }
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
    res.setHeader('Content-Length', end - start + 1);
    if (req.method === 'HEAD') return res.end();
    return fs.createReadStream(abs, { start, end }).pipe(res);
  }

  res.setHeader('Content-Length', total);
  if (req.method === 'HEAD') return res.end();
  return fs.createReadStream(abs).pipe(res);
}

router.get('/videos/:id/stream', (req, res) => streamVideo(req, res, false));
router.get('/videos/:id/download', (req, res) => streamVideo(req, res, true));
router.post('/videos/:id/view', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT id, status, visibility FROM videos WHERE id = ?').get(id);
  if (!row || (row.status !== 'published' && !req.admin)) return res.status(404).json({ error: 'Video lesson not found.' });
  if (!canWatchVideo(row, req)) return res.status(401).json({ error: 'Sign in to watch this video lesson.', code: 'AUTH_REQUIRED' });
  db.prepare('UPDATE videos SET views = views + 1 WHERE id = ?').run(id);
  res.json({ ok: true });
}));

export default router;
