/**
 * SE-INTELLECT — authentication session persistence test suite.
 *
 * Verifies the real, deployed authentication flow in a persistent browser profile:
 *   - registration & login create a persistent httpOnly cookie + DB session
 *   - page refresh keeps the user signed in
 *   - closing and reopening the browser keeps the user signed in
 *   - opening /login with a valid session redirects straight to the dashboard
 *   - explicit logout revokes the session and survives browser reopen
 *   - admin portal has the same persistent behaviour
 *   - opting out of "Remember me" still gives a browser-session-only cookie
 *   - HTTPS (Render / custom domain) sets the Secure attribute on cookies
 *
 * Run against a dedicated test server + temp DB (never touches real accounts):
 *   SEINTELLECT_DB=/tmp/sei-session-test.db PORT=4199 node server/index.js
 *   E2E_BASE_URL=http://localhost:4199 node tests/session-persistence.mjs
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';

const BASE = (process.env.E2E_BASE_URL || 'http://localhost:4199').replace(/\/$/, '');
const RUN = Date.now().toString(36).slice(-6).toUpperCase();
const STUDENT_NAME = `Persist Student ${RUN}`;
const STUDENT_EMAIL = `persist.student.${RUN.toLowerCase()}@se-intellect.test`;
const STUDENT_PASSWORD = 'StudentPass2026';
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL || 'e2e-admin@se-intellect.test';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || 'E2eAdminPass2026';
const PROFILE_DIR = path.join(os.tmpdir(), `se-intellect-persist-profile-${RUN}`);

const results = [];
function assert(name, cond, detail = '') {
  results.push({ name, pass: !!cond });
  console.log(`  ${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? `  ->  ${detail}` : ''}`);
  return !!cond;
}

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p));
}

async function studentSignOut(page) {
  await page.locator('.user-trigger').click();
  await page.locator('.user-dropdown button', { hasText: 'Sign out' }).click();
}

const launchOpts = (executablePath) => ({
  executablePath,
  headless: true,
  args: ['--no-sandbox'],
  viewport: { width: 1440, height: 900 },
});

async function main() {
  const executablePath = findBrowser();
  if (!executablePath) {
    console.error('No Chrome/Edge browser found. Set CHROME_PATH.');
    process.exit(2);
  }
  console.log(`Session persistence suite  |  target: ${BASE}  |  run: ${RUN}`);
  console.log(`Browser: ${executablePath}`);
  console.log(`Persistent profile: ${PROFILE_DIR}`);

  const errors = [];
  const attach = (page) => {
    page.on('pageerror', (e) => errors.push(String(e.message || e)));
    page.on('console', (m) => {
      if (m.type() === 'error' && !/Failed to load resource/i.test(m.text())) errors.push(m.text());
    });
  };

  // ---------- 1. First browser session: registration + login ----------
  let ctx = await chromium.launchPersistentContext(PROFILE_DIR, launchOpts(executablePath));
  let page = ctx.pages()[0] || await ctx.newPage();
  attach(page);
  page.setDefaultTimeout(20000);

  console.log('\n== Registration creates a persistent session');
  await page.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
  await page.fill('#reg-name', STUDENT_NAME);
  await page.fill('#reg-email', STUDENT_EMAIL);
  await page.fill('#reg-password', STUDENT_PASSWORD);
  await page.fill('#reg-confirm', STUDENT_PASSWORD);
  await page.locator('.choice-card', { hasText: 'Cambridge International' }).first().click();
  await page.locator('.chip', { hasText: /^IGCSE$/ }).first().click();
  await page.getByRole('button', { name: 'Add Mathematics', exact: true }).click();
  await page.selectOption('#reg-question', { index: 1 });
  await page.fill('#reg-answer', 'Blue');
  await page.locator('button[type=submit]').click();
  await page.waitForURL('**/dashboard', { timeout: 25000 });
  assert('Registration lands on the dashboard', page.url().endsWith('/dashboard'));

  let cookies = await ctx.cookies();
  let sess = cookies.find((c) => c.name === 'sei_session');
  assert('Student session cookie exists after registration', !!sess);
  assert('Student cookie is httpOnly', sess?.httpOnly === true);
  assert('Student cookie has SameSite=Lax', sess?.sameSite === 'Lax', String(sess?.sameSite));
  const daysToExpiry = sess?.expires ? (sess.expires - Date.now() / 1000) / 86400 : 0;
  assert('Student cookie is persistent (not a session cookie)', daysToExpiry > 29, `${daysToExpiry.toFixed(1)} days`);

  // Explicit logout so we can test the login form's default "remember me" behaviour.
  await studentSignOut(page);
  await page.waitForTimeout(600);
  assert('Explicit sign-out removes the student session', !(await ctx.cookies()).some((c) => c.name === 'sei_session'));

  console.log('\n== Login with default persistent "Remember me"');
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  assert('Remember-me checkbox is checked by default', await page.locator('.checkbox-row input[type=checkbox]').isChecked());
  await page.fill('#login-email', STUDENT_EMAIL);
  await page.fill('#login-password', STUDENT_PASSWORD);
  await page.click('button[type=submit]');
  await page.waitForURL('**/dashboard', { timeout: 20000 });
  assert('Login takes the student to the dashboard', page.url().endsWith('/dashboard'));

  cookies = await ctx.cookies();
  sess = cookies.find((c) => c.name === 'sei_session');
  assert('Login sets a persistent httpOnly student cookie', sess?.httpOnly === true && (sess.expires - Date.now() / 1000) / 86400 > 29);

  console.log('\n== Page refresh');
  await page.reload({ waitUntil: 'networkidle' });
  assert('Page refresh keeps the user on the dashboard', page.url().endsWith('/dashboard') && (await page.locator('.dash-head').isVisible()));

  console.log('\n== Closing and reopening the browser');
  await ctx.close();
  ctx = await chromium.launchPersistentContext(PROFILE_DIR, launchOpts(executablePath));
  page = ctx.pages()[0] || await ctx.newPage();
  attach(page);
  page.setDefaultTimeout(20000);

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  assert('Reopened browser still holds the persistent cookie', (await ctx.cookies()).some((c) => c.name === 'sei_session'));

  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
  assert('Reopened browser opens /dashboard without asking to log in', page.url().endsWith('/dashboard') && (await page.locator('.dash-head').isVisible()));

  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  assert('Visiting /login with a valid session redirects straight to dashboard', page.url().endsWith('/dashboard'));

  console.log('\n== Explicit logout and reopen');
  await studentSignOut(page);
  await page.waitForTimeout(800);
  assert('Logout clears the cookie', !(await ctx.cookies()).some((c) => c.name === 'sei_session'));
  const me = await page.evaluate(() => fetch('/api/auth/me').then((r) => r.json()));
  assert('Logout revokes the server-side session', me.user === null);

  await ctx.close();
  ctx = await chromium.launchPersistentContext(PROFILE_DIR, launchOpts(executablePath));
  page = ctx.pages()[0] || await ctx.newPage();
  attach(page);
  page.setDefaultTimeout(20000);
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
  assert('After logout + browser reopen, /dashboard redirects to /login', page.url().endsWith('/login'));

  // ---------- 2. Admin portal persistence ----------
  console.log('\n== Administrator portal persistence');
  await page.goto(`${BASE}/admin/login`, { waitUntil: 'networkidle' });
  assert('Admin remember-me checkbox is checked by default', await page.locator('.checkbox-row input[type=checkbox]').isChecked());
  await page.fill('#admin-email', ADMIN_EMAIL);
  await page.fill('#admin-password', ADMIN_PASSWORD);
  await page.click('button[type=submit]');
  await page.waitForURL('**/admin/dashboard', { timeout: 20000 });
  assert('Admin login reaches /admin/dashboard', page.url().endsWith('/admin/dashboard'));
  const adminCookie = (await ctx.cookies()).find((c) => c.name === 'sei_admin_session');
  assert('Admin cookie is persistent + httpOnly', adminCookie?.httpOnly === true && (adminCookie.expires - Date.now() / 1000) / 86400 > 29);

  await ctx.close();
  ctx = await chromium.launchPersistentContext(PROFILE_DIR, launchOpts(executablePath));
  page = ctx.pages()[0] || await ctx.newPage();
  attach(page);
  page.setDefaultTimeout(20000);
  await page.goto(`${BASE}/admin/dashboard`, { waitUntil: 'networkidle' });
  assert('Reopened browser keeps the admin signed in', page.url().endsWith('/admin/dashboard') && (await page.locator('.admin-sidebar').isVisible()));
  await page.goto(`${BASE}/admin/login`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  assert('Admin /login with valid session redirects to dashboard', page.url().endsWith('/admin/dashboard'));
  await page.locator('.admin-sidebar-foot button', { hasText: 'Logout' }).click();
  await page.waitForURL('**/admin/login', { timeout: 15000 });
  assert('Admin logout clears the admin cookie', !(await ctx.cookies()).some((c) => c.name === 'sei_admin_session'));

  // ---------- 3. API-level checks: opt-out & HTTPS Secure flag ----------
  console.log('\n== Opt-out and HTTPS cookie flags');
  const optOut = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: STUDENT_EMAIL, password: STUDENT_PASSWORD, remember: false }),
  });
  const optOutCookies = typeof optOut.headers.getSetCookie === 'function' ? optOut.headers.getSetCookie() : [];
  const optOutLine = optOutCookies.find((c) => c.startsWith('sei_session=')) || '';
  assert('Opting out of Remember me gives a browser-session-only cookie', optOut.status === 200 && !/max-age|expires=/i.test(optOutLine), optOutLine);

  const httpsLogin = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Forwarded-Proto': 'https' },
    body: JSON.stringify({ email: STUDENT_EMAIL, password: STUDENT_PASSWORD, remember: true }),
  });
  const httpsCookies = typeof httpsLogin.headers.getSetCookie === 'function' ? httpsLogin.headers.getSetCookie() : [];
  const httpsLine = httpsCookies.find((c) => c.startsWith('sei_session=')) || '';
  assert('HTTPS requests (Render / custom domain) get Secure + Max-Age + HttpOnly + SameSite=Lax', /Secure/i.test(httpsLine) && /Max-Age=2592000/i.test(httpsLine) && /HttpOnly/i.test(httpsLine) && /SameSite=Lax/i.test(httpsLine), httpsLine);

  await ctx.close();
  try { fs.rmSync(PROFILE_DIR, { recursive: true, force: true }); } catch { /* ignore */ }

  assert('No browser console/page errors during the suite', errors.length === 0, errors.slice(0, 3).join(' | '));

  const failed = results.filter((r) => !r.pass);
  console.log(`\n========================================`);
  console.log(`Session persistence: ${results.length - failed.length} passed, ${failed.length} failed, ${results.length} checks`);
  if (failed.length) {
    console.log('FAILED CHECKS:');
    for (const f of failed) console.log(`  - ${f.name}`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Suite crashed:', err);
  process.exit(1);
});
