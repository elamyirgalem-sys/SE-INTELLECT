import crypto from 'node:crypto';

const SCRYPT_KEYLEN = 64;

export function hashSecret(secret) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(secret), salt, SCRYPT_KEYLEN).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifySecret(secret, stored) {
  if (!stored || typeof stored !== 'string') return false;
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  try {
    const actual = crypto.scryptSync(String(secret), salt, SCRYPT_KEYLEN);
    const expected = Buffer.from(expectedHex, 'hex');
    return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export const normalizeAnswer = (answer) =>
  String(answer || '').trim().toLowerCase().replace(/\s+/g, ' ');

export function hashAnswer(answer) {
  return hashSecret(normalizeAnswer(answer));
}

export function verifyAnswer(answer, stored) {
  return verifySecret(normalizeAnswer(answer), stored);
}

export function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

export function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function randomFilename(ext) {
  return `${crypto.randomUUID()}${ext ? '.' + ext : ''}`;
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
}

export function passwordIssues(password) {
  const issues = [];
  if (typeof password !== 'string' || password.length < 8) issues.push('at least 8 characters');
  if (!/[A-Za-z]/.test(password || '')) issues.push('a letter');
  if (!/[0-9]/.test(password || '')) issues.push('a number');
  return issues;
}

export function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
