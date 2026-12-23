/**
 * Verifies ELAM's optional LLM mode against a local mock OpenAI-compatible endpoint.
 * Usage: node tests/llm-mock.mjs   (starts its own mock provider and app server on spare ports)
 */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const MOCK_PORT = 4931;
const APP_PORT = 4932;
const dbFile = path.join(os.tmpdir(), `se-intellect-llm-${Date.now()}.db`);
fs.copyFileSync(path.join(ROOT, 'server', 'data', 'se-intellect.db'), dbFile);

let received = null;
const mock = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    received = { url: req.url, auth: req.headers.authorization, body: JSON.parse(body || '{}') };
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      choices: [{ message: { role: 'assistant', content: 'Entanglement is when two particles share a quantum state. $E = mc^2$' } }],
    }));
  });
});
await new Promise((resolve) => mock.listen(MOCK_PORT, '127.0.0.1', resolve));

const child = spawn(process.execPath, ['server/index.js'], {
  cwd: ROOT,
  env: {
    ...process.env,
    PORT: String(APP_PORT),
    HOST: '127.0.0.1',
    SEINTELLECT_DB: dbFile,
    AI_API_KEY: 'test-key-123',
    AI_BASE_URL: `http://127.0.0.1:${MOCK_PORT}/v1`,
    AI_MODEL: 'mock-model',
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let log = '';
child.stdout.on('data', (d) => { log += d; });
child.stderr.on('data', (d) => { log += d; });

async function waitForHealth() {
  for (let i = 0; i < 40; i += 1) {
    try {
      const r = await fetch(`http://127.0.0.1:${APP_PORT}/api/health`);
      if (r.ok) return true;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

let failed = 0;
const check = (name, ok, detail = '') => {
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  ->  ${detail}` : ''}`);
  if (!ok) failed += 1;
};

try {
  const up = await waitForHealth();
  check('Server starts with LLM mode configured', up);
  const status = await (await fetch(`http://127.0.0.1:${APP_PORT}/api/ai/status`)).json();
  check('Status reports ai mode and model', status.mode === 'ai' && status.model === 'mock-model', JSON.stringify(status));

  const res = await fetch(`http://127.0.0.1:${APP_PORT}/api/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'What is quantum entanglement?', history: [{ role: 'user', content: 'hello' }, { role: 'assistant', content: 'Hi!' }] }),
  });
  const data = await res.json();
  check('Open-ended question is answered by the model', res.status === 200 && data.mode === 'ai' && /Entanglement is when two particles/.test(data.text || ''), (data.text || '').slice(0, 60));
  check('Model call uses the configured key, base URL and model', received?.auth === 'Bearer test-key-123' && received?.url === '/v1/chat/completions' && received?.body?.model === 'mock-model', `${received?.url} · ${received?.body?.model}`);
  const sys = received?.body?.messages?.[0]?.content || '';
  check('System prompt sets the ELAM school-tutor persona', /You are ELAM/.test(sys) && /SE-INTELLECT/.test(sys) && /Mathematics/.test(sys));
  check('Conversation history is forwarded to the model', received?.body?.messages?.length === 4 && received.body.messages[1].content === 'hello', `${received?.body?.messages?.length} messages`);
  check('Answer still carries helpful links', Array.isArray(data.links) && data.links.length >= 1, `${data.links?.length} links`);

  // Greetings stay local and do not call the model
  received = null;
  const greet = await (await fetch(`http://127.0.0.1:${APP_PORT}/api/ai/chat`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'hello' }),
  })).json();
  check('Greetings are answered locally without a model call', received === null && /ELAM/.test(greet.text || ''), greet.text?.split('\n')[0]);

  // Provider failure falls back to the library
  await new Promise((resolve) => { mock.close(resolve); });
  const fallback = await (await fetch(`http://127.0.0.1:${APP_PORT}/api/ai/chat`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: 'What is osmosis?' }),
  })).json();
  check('If the model provider is down, ELAM falls back to its own notes', fallback.mode === 'library' && /Osmosis/i.test(fallback.text || ''), (fallback.text || '').split('\n')[0].slice(0, 70));
} finally {
  child.kill();
  try { mock.close(); } catch { /* already closed */ }
  for (const suffix of ['', '-wal', '-shm']) {
    try { fs.rmSync(dbFile + suffix, { force: true }); } catch { /* ignore */ }
  }
}

console.log(failed === 0 ? '\nLLM mock checks: all passed' : `\nLLM mock checks: ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
