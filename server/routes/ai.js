import express from 'express';
import { asyncHandler, clientIp } from '../helpers.js';
import { elamAnswer, elamInfo } from '../ai-tutor.js';

const router = express.Router();

const WINDOW_MS = 5 * 60 * 1000;
const MAX_MESSAGES = 40;
const hits = new Map();

function allow(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_MESSAGES) {
    hits.set(ip, recent);
    return false;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}

router.get('/status', (req, res) => {
  res.json({ ok: true, ...elamInfo() });
});

router.post('/chat', asyncHandler(async (req, res) => {
  const message = String(req.body?.message ?? '').trim();
  if (!message) return res.status(400).json({ error: 'Type a question for ELAM first.' });
  if (message.length > 1000) return res.status(400).json({ error: 'That message is a bit long — please keep questions under 1000 characters.' });

  const ip = clientIp(req) || 'unknown';
  if (!allow(ip)) return res.status(429).json({ error: 'ELAM needs a short break. Please try again in a few minutes.' });

  const history = Array.isArray(req.body?.history) ? req.body.history : [];
  const reply = await elamAnswer({ message, history });
  res.json({ ok: true, ...reply });
}));

export default router;
