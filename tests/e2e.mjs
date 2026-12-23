/**
 * SE-INTELLECT - end-to-end test suite
 *
 * Drives the real application in an installed Chrome/Edge browser against a running server.
 *
 *   npm run build
 *   npm run start            (in another terminal, or set E2E_BASE_URL)
 *   npm run test:e2e
 *
 * The suite creates its own uniquely named test students and uploads a few small test PDFs,
 * which it removes again at the end. Run it against a development database.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { chromium } from 'playwright-core';
import PDFDocument from 'pdfkit';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BASE = (process.env.E2E_BASE_URL || 'http://localhost:4173').replace(/\/$/, '');
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL || 'e2e-admin@se-intellect.test';
const ADMIN_PASSWORD = process.env.E2E_ADMIN_PASSWORD || 'E2eAdminPass2026';
const RUN = Date.now().toString(36).slice(-6).toUpperCase();
const STUDENT_NAME = `E2E Student ${RUN}`;
const STUDENT_EMAIL = `e2e.student.${RUN.toLowerCase()}@se-intellect.test`;
const STUDENT_PASSWORD = 'StudentPass2026';
const TMP_DIR = path.join(os.tmpdir(), 'se-intellect-e2e');

const SINGLE_TITLE = `E2E Algebra Worksheet ${RUN}`;
const BULK_TITLES = [`UNEB UCE Biology Revision Notes 2024`, `UNEB UCE Chemistry Study Guide 2024`];

const results = [];
const createdResourceIds = new Set();
const createdVideoIds = new Set();

function record(name, pass, detail = '') {
  results.push({ name, pass, detail });
  console.log(`  ${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? `  ->  ${detail}` : ''}`);
}

function assert(name, cond, detail = '') {
  record(name, !!cond, detail);
  return !!cond;
}

async function step(label, fn) {
  console.log(`\n== ${label}`);
  try {
    await fn();
  } catch (err) {
    record(`${label} (unexpected error)`, false, String(err && err.message ? err.message : err).split('\n')[0]);
  }
}

// ---------- tiny fetch helpers for API-level checks ----------
async function api(method, urlPath, { body, cookie, raw = false, headers: extraHeaders = {} } = {}) {
  const headers = { ...extraHeaders };
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isForm && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(BASE + urlPath, {
    method,
    headers,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    redirect: 'manual',
  });
  const setCookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
  let data = null;
  const ct = res.headers.get('content-type') || '';
  if (raw) data = Buffer.from(await res.arrayBuffer());
  else if (ct.includes('application/json')) data = await res.json().catch(() => null);
  else data = await res.text().catch(() => '');
  return { status: res.status, data, setCookies, headers: res.headers };
}

function pickCookie(setCookies, name) {
  for (const c of setCookies) {
    const first = c.split(';')[0];
    if (first.startsWith(`${name}=`)) return first;
  }
  return '';
}

function makePdf(file, heading, lines) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 56 });
    const stream = fs.createWriteStream(file);
    stream.on('finish', resolve);
    stream.on('error', reject);
    doc.pipe(stream);
    doc.fontSize(18).fillColor('#1e5238').text('SE-INTELLECT', { continued: false });
    doc.moveDown(0.4);
    doc.fontSize(15).fillColor('#26352d').text(heading);
    doc.moveDown(0.8);
    doc.fontSize(10.5).fillColor('#465a4f');
    for (const line of lines) doc.text(line, { lineGap: 3 });
    doc.end();
  });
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
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p));
}

function trackPage(page, bucket) {
  page.on('pageerror', (err) => bucket.push(String(err && err.message ? err.message : err)));
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    if (/Failed to load resource/i.test(text)) return; // expected 4xx responses during negative tests
    bucket.push(text);
  });
}

async function main() {
  const executablePath = findBrowser();
  if (!executablePath) {
    console.error('No Chrome/Edge browser found. Set CHROME_PATH to a Chromium-based browser executable.');
    process.exit(2);
  }
  console.log(`SE-INTELLECT e2e suite  |  target: ${BASE}  |  run: ${RUN}`);
  console.log(`Browser: ${executablePath}`);

  // ---------- prepare test PDFs ----------
  fs.mkdirSync(TMP_DIR, { recursive: true });
  const pdf1 = path.join(TMP_DIR, 'IGCSE_Mathematics_Algebra_Worksheet_2025.pdf');
  const pdf2 = path.join(TMP_DIR, 'IGCSE_Mathematics_Algebra_Worksheet_2025_Revised.pdf');
  const pdf3 = path.join(TMP_DIR, 'UNEB_UCE_Biology_Revision_Notes_2024.pdf');
  const pdf4 = path.join(TMP_DIR, 'UNEB_UCE_Chemistry_Study_Guide_2024.pdf');
  await makePdf(pdf1, 'IGCSE Mathematics - Algebra Worksheet (2025)', [
    'This worksheet covers expanding brackets, factorising and solving linear equations.',
    'It was generated by the SE-INTELLECT automated test suite to verify content uploads.',
  ]);
  await makePdf(pdf2, 'IGCSE Mathematics - Algebra Worksheet (2025) - Revised', [
    'Revised edition used to verify replacing an uploaded file and incrementing its version.',
    'This file has different content from the original upload.',
  ]);
  await makePdf(pdf3, 'UNEB UCE Biology - Revision Notes (2024)', ['Cell structure, transport across membranes and enzymes.', 'Uploaded in bulk by the automated test suite.']);
  await makePdf(pdf4, 'UNEB UCE Chemistry - Study Guide (2024)', ['Atomic structure, bonding and the mole concept.', 'Uploaded in bulk by the automated test suite.']);

  // ---------- ensure an administrator exists (secure CLI, never hardcoded in the app) ----------
  console.log('\n== Preparing administrator account via server CLI');
  const cli = spawnSync(
    process.execPath,
    ['server/create-admin.js', '--email', ADMIN_EMAIL, '--password', ADMIN_PASSWORD, '--name', 'E2E Administrator'],
    { cwd: ROOT, encoding: 'utf8' }
  );
  console.log(`  ${(cli.stdout || cli.stderr || '').trim().split('\n')[0]}`);
  if (cli.status !== 0) {
    console.error('Could not prepare the administrator account. Is the database reachable?');
    process.exit(2);
  }

  const browser = await chromium.launch({ executablePath, headless: true, args: ['--no-sandbox'] });

  const adminErrors = [];
  const studentErrors = [];
  const adminCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const studentCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const admin = await adminCtx.newPage();
  const student = await studentCtx.newPage();
  admin.setDefaultTimeout(15000);
  student.setDefaultTimeout(15000);
  trackPage(admin, adminErrors);
  trackPage(student, studentErrors);

  let adminCookie = '';
  let studentCookie = '';
  let resourceId = null;
  let donationRefs = [];

  // =========================================================
  await step('Health and private admin API', async () => {
    const health = await api('GET', '/api/health');
    assert('API health endpoint responds', health.status === 200 && health.data?.ok === true, `status ${health.status}`);

    const overview = await api('GET', '/api/admin/overview');
    assert('Admin overview rejects unauthenticated requests', overview.status === 401, `status ${overview.status}`);

    const students = await api('GET', '/api/admin/students');
    assert('Admin students endpoint rejects unauthenticated requests', students.status === 401, `status ${students.status}`);

    const publish = await api('POST', '/api/admin/resources/1/publish');
    assert('Admin write endpoint rejects unauthenticated requests', publish.status === 401, `status ${publish.status}`);
  });

  // =========================================================
  await step('Administrator login page', async () => {
    await admin.goto(`${BASE}/admin/login`, { waitUntil: 'networkidle' });
    assert('Admin login page renders the portal card', await admin.locator('.admin-login-card').isVisible());
    assert(
      'Admin login page shows "Administrator Portal"',
      (await admin.locator('.admin-login-title h1').innerText()).trim() === 'Administrator Portal'
    );
    assert(
      'Admin login page shows SE-INTELLECT wordmark',
      (await admin.locator('.admin-login-word').innerText()).replace(/[^A-Za-z]/g, '').toUpperCase() === 'SEINTELLECT'
    );
    assert('Password is masked by default', (await admin.getAttribute('#admin-password', 'type')) === 'password');

    // show / hide password toggle
    await admin.click('.input-action');
    assert('Show-password toggle reveals the password field', (await admin.getAttribute('#admin-password', 'type')) === 'text');
    await admin.click('.input-action');

    // wrong credentials
    await admin.fill('#admin-email', ADMIN_EMAIL);
    await admin.fill('#admin-password', 'DefinitelyWrong123');
    await admin.click('button[type=submit]');
    await admin.waitForSelector('.alert-error', { timeout: 8000 });
    assert('Invalid administrator credentials are rejected', admin.url().endsWith('/admin/login'), await admin.locator('.alert-error').innerText());

    // student credentials must not work on the admin portal either (verified later once a student exists)
    await admin.fill('#admin-password', ADMIN_PASSWORD);
    await admin.click('button[type=submit]');
    await admin.waitForURL('**/admin/dashboard', { timeout: 12000 });
    await admin.waitForSelector('.admin-stat', { timeout: 12000 });
    assert('Valid administrator signs in to /admin/dashboard', admin.url().endsWith('/admin/dashboard'));
    assert('Admin shell with sidebar is visible', await admin.locator('.admin-shell .admin-sidebar').isVisible());

    const cookies = await adminCtx.cookies();
    adminCookie = cookies.filter((c) => c.name === 'sei_admin_session').map((c) => `${c.name}=${c.value}`).join('; ');
    assert('Admin session cookie is httpOnly', cookies.find((c) => c.name === 'sei_admin_session')?.httpOnly === true);
  });

  // =========================================================
  await step('Admin sidebar and all portal pages', async () => {
    const labels = (await admin.locator('.admin-nav-link').allInnerTexts()).map((t) => t.trim());
    const expected = ['Overview', 'Registered Students', 'Login Activity', 'Live Activity', 'Student Progress', 'Content Management', 'Video Studies', 'Examination Management', 'Admin Settings', 'Audit Logs'];
    assert('Sidebar lists all ten admin sections', expected.every((e) => labels.includes(e)), labels.join(', '));

    const pages = [
      ['/admin/dashboard', 'Overview'],
      ['/admin/students', 'Registered Students'],
      ['/admin/login-activity', 'Login Activity'],
      ['/admin/live-activity', 'Live Activity'],
      ['/admin/progress', 'Student Progress'],
      ['/admin/content', 'Content Management'],
      ['/admin/videos', 'Video Studies'],
      ['/admin/examinations', 'Examination Management'],
      ['/admin/settings', 'Admin Settings'],
      ['/admin/audit-logs', 'Audit Logs'],
    ];
    for (const [url, heading] of pages) {
      await admin.goto(`${BASE}${url}`, { waitUntil: 'networkidle' });
      const h1 = (await admin.locator('.admin-head h1').first().innerText()).trim();
      assert(`${heading} page loads`, h1 === heading, h1);
    }

    // Settings tabs
    await admin.goto(`${BASE}/admin/settings`, { waitUntil: 'networkidle' });
    const tabTexts = (await admin.locator('.admin-tabs .tab').allInnerTexts()).map((t) => t.trim());
    assert('Settings page exposes all tabs', tabTexts.length === 5, tabTexts.join(' | '));
    for (const label of ['Administrators', 'Curricula & categories', 'Subjects & topics', 'Donations']) {
      await admin.locator('.admin-tabs .tab', { hasText: label }).first().click();
      await admin.waitForTimeout(450);
      assert(`Settings tab "${label}" renders content`, (await admin.locator('.admin-tab-body').innerText()).trim().length > 20);
    }

    // Question preview modal on Examination Management
    await admin.goto(`${BASE}/admin/examinations`, { waitUntil: 'networkidle' });
    await admin.waitForSelector('table.admin-table tbody tr');
    await admin.locator('table.admin-table tbody tr button[title="Preview question"]').first().click();
    await admin.waitForSelector('.qpreview');
    assert('Question preview modal renders the question', (await admin.locator('.qpreview').innerText()).trim().length > 10);
    await admin.locator('.modal-foot button', { hasText: 'Close' }).click();
    await admin.waitForSelector('.qpreview', { state: 'detached' });
  });

  // =========================================================
  await step('Student registration (UI)', async () => {
    await student.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
    await student.waitForSelector('#reg-name');
    await student.fill('#reg-name', STUDENT_NAME);
    await student.fill('#reg-email', STUDENT_EMAIL);
    await student.fill('#reg-password', STUDENT_PASSWORD);
    await student.fill('#reg-confirm', STUDENT_PASSWORD);
    assert('Password rules show as satisfied', (await student.locator('.pw-rules .ok').count()) === 3);

    await student.locator('.choice-card', { hasText: 'Cambridge International' }).first().click();
    await student.locator('.chip', { hasText: /^IGCSE$/ }).first().click();
    await student.getByRole('button', { name: 'Add Mathematics', exact: true }).click();
    await student.getByRole('button', { name: 'Add Biology', exact: true }).click();
    await student.selectOption('#reg-question', { index: 1 });
    await student.fill('#reg-answer', 'Blue');

    await student.locator('button[type=submit]').click();
    await student.waitForURL('**/dashboard', { timeout: 20000 });
    await student.waitForSelector('.dash-head', { timeout: 12000 });
    const greeting = await student.locator('.dash-head h1').innerText();
    assert('Student is registered and lands on the dashboard', greeting.includes('E2E'), greeting.trim());

    const cookies = await studentCtx.cookies();
    studentCookie = cookies.filter((c) => c.name === 'sei_session').map((c) => `${c.name}=${c.value}`).join('; ');
    assert('Student session cookie is separate from the admin cookie', !!studentCookie && cookies.every((c) => c.name !== 'sei_admin_session'));

    // API check of the account
    const me = await api('GET', '/api/auth/me', { cookie: studentCookie });
    assert('New account has the student role only', me.status === 200 && me.data?.user?.roles?.includes('student') && !me.data?.user?.roles?.includes('admin'));
    assert('Student curriculum and subjects saved', me.data?.user?.curriculum?.name?.includes('Cambridge') && me.data?.user?.subjectSlugs?.includes('mathematics') && me.data?.user?.subjectSlugs?.includes('biology'), `${me.data?.user?.curriculum?.name} · ${(me.data?.user?.subjectSlugs || []).join(', ')}`);
  });

  // =========================================================
  await step('New registration appears in Registered Students', async () => {
    await admin.goto(`${BASE}/admin/students`, { waitUntil: 'networkidle' });
    await admin.fill('.admin-search input', STUDENT_EMAIL);
    await admin.waitForFunction((email) => document.querySelector('table.admin-table tbody')?.innerText.includes(email), STUDENT_EMAIL, { timeout: 10000 });
    const rowText = await admin.locator('table.admin-table tbody tr').first().innerText();
    assert('Registered student row shows name, email and status', rowText.includes(STUDENT_NAME) && rowText.includes(STUDENT_EMAIL) && rowText.includes('Active'));
    assert('Registered student row shows a student ID', /[A-Z]{2,}[A-Z0-9-]*\d/.test(rowText), rowText.split('\n')[0]);

    await admin.locator('table.admin-table tbody tr').first().getByRole('button', { name: /View profile/ }).click();
    await admin.waitForSelector('.student-detail');
    const detail = await admin.locator('.student-detail').innerText();
    assert('Student profile modal shows profile, progress and exam sections', detail.includes(STUDENT_EMAIL) && detail.includes('Learning progress by subject') && detail.includes('Recent practice & exams') && detail.includes('Recent sessions'));
    assert('Student profile never shows a password', !/password\s*:/i.test(detail));
    await admin.locator('.modal-foot button', { hasText: 'Close' }).click();
    await admin.waitForSelector('.student-detail', { state: 'detached' });
  });

  // =========================================================
  await step('Student login: failed and successful attempts are recorded', async () => {
    const loginCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const loginPage = await loginCtx.newPage();
    loginPage.setDefaultTimeout(15000);
    trackPage(loginPage, studentErrors);

    await loginPage.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
    await loginPage.fill('#login-email', STUDENT_EMAIL);
    await loginPage.fill('#login-password', 'WrongPassword99');
    await loginPage.locator('button[type=submit]').click();
    await loginPage.waitForSelector('.alert-error', { timeout: 8000 });
    assert('Wrong student password is rejected', loginPage.url().includes('/login'), (await loginPage.locator('.alert-error').innerText()).trim());

    await loginPage.fill('#login-password', STUDENT_PASSWORD);
    await loginPage.locator('button[type=submit]').click();
    await loginPage.waitForURL('**/dashboard', { timeout: 15000 });
    assert('Correct student password signs in', loginPage.url().endsWith('/dashboard'));

    // A student must not be able to sign in through the administrator portal.
    const crossCtx = await browser.newContext();
    const crossPage = await crossCtx.newPage();
    await crossPage.goto(`${BASE}/admin/login`, { waitUntil: 'networkidle' });
    await crossPage.fill('#admin-email', STUDENT_EMAIL);
    await crossPage.fill('#admin-password', STUDENT_PASSWORD);
    await crossPage.locator('button[type=submit]').click();
    await crossPage.waitForSelector('.alert-error', { timeout: 8000 });
    assert('Student account cannot sign in to the Administrator Portal', crossPage.url().endsWith('/admin/login'));
    await crossCtx.close();

    await loginPage.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
    await loginPage.waitForTimeout(400);

    await admin.goto(`${BASE}/admin/login-activity`, { waitUntil: 'networkidle' });
    await admin.waitForSelector('table.admin-table tbody tr');
    const allText = await admin.locator('table.admin-table').innerText();
    assert('Login activity lists the student', allText.includes(STUDENT_EMAIL));
    assert('Login activity records a successful sign-in', allText.includes('Successful'));
    assert('Login activity records failed attempts separately', allText.includes('Failed') && allText.includes('Incorrect password'));

    await admin.locator('.admin-seg-btn', { hasText: 'Failed attempts' }).click();
    await admin.waitForSelector('.admin-inline-alert');
    await admin.waitForFunction(() => {
      const rows = [...document.querySelectorAll('table.admin-table tbody tr')];
      return rows.length > 0 && rows.every((tr) => tr.innerText.includes('Failed'));
    }, null, { timeout: 10000 });
    const failedRows = await admin.locator('table.admin-table tbody tr').count();
    assert('Failed-attempts filter shows only failed sign-ins', failedRows >= 1, `${failedRows} failed row(s)`);
    assert('Failed-attempts view explains that passwords are never shown', (await admin.locator('.admin-inline-alert').innerText()).includes('Passwords are never recorded'));

    await admin.locator('.admin-seg-btn', { hasText: 'All attempts' }).click();
    await admin.waitForTimeout(500);
    await loginCtx.close();
  });

  // =========================================================
  await step('Students cannot reach the admin portal or admin APIs', async () => {
    await student.goto(`${BASE}/admin/dashboard`, { waitUntil: 'networkidle' });
    await student.waitForURL('**/admin/login', { timeout: 8000 });
    assert('Visiting /admin/dashboard as a student redirects to the admin login', student.url().endsWith('/admin/login') && (await student.locator('.admin-shell').count()) === 0);

    for (const [method, url] of [
      ['GET', '/api/admin/overview'],
      ['GET', '/api/admin/students'],
      ['GET', '/api/admin/login-activity'],
      ['GET', '/api/admin/resources'],
      ['POST', '/api/admin/resources/1/publish'],
      ['PATCH', '/api/admin/students/1/status'],
    ]) {
      const res = await api(method, url, { cookie: studentCookie, body: method === 'PATCH' ? { status: 'suspended' } : undefined });
      assert(`Student session is rejected by ${method} ${url}`, res.status === 401 || res.status === 403, `status ${res.status}`);
    }

    const adminMe = await api('GET', '/api/admin/auth/me', { cookie: studentCookie });
    assert('Student cookie is not recognised by the admin auth endpoint', adminMe.status === 200 && adminMe.data?.admin === null);

    const escalation = await api('PATCH', '/api/profile', { cookie: studentCookie, body: { roles: ['admin'], role: 'admin' } });
    assert('Profile update cannot promote a student to administrator', escalation.status === 200 && escalation.data?.user?.roles?.includes('student') && !escalation.data?.user?.roles?.includes('admin'));
  });

  // =========================================================
  await step('Live Activity shows authenticated sessions', async () => {
    await student.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
    await admin.goto(`${BASE}/admin/live-activity`, { waitUntil: 'networkidle' });
    await admin.waitForSelector('table.admin-table tbody tr', { timeout: 10000 });
    const liveText = await admin.locator('.admin-page').innerText();
    assert('Live Activity lists active sessions', liveText.includes(STUDENT_EMAIL) && liveText.includes(ADMIN_EMAIL));
    const liveRows = await admin.locator('table.admin-table tbody tr').count();
    assert('Live Activity shows at least two live sessions (student + admin)', liveRows >= 2, `${liveRows} sessions`);
    assert('Live Activity explains the inactivity timeout', /inactivity timeout/i.test(liveText));
  });

  // =========================================================
  await step('Content Management: single upload with auto-categorisation (UI)', async () => {
    await admin.goto(`${BASE}/admin/content`, { waitUntil: 'networkidle' });
    await admin.waitForSelector('.admin-stat');
    await admin.locator('.admin-head-actions button', { hasText: 'Add new resource' }).click();
    await admin.waitForSelector('.modal');

    await admin.setInputFiles('.modal input[type=file]', pdf1);
    await admin.waitForSelector('.detect-banner:not(.is-loading)', { timeout: 12000 });
    const banner = await admin.locator('.detect-banner').innerText();
    assert('File name is auto-categorised on upload', banner.includes('Auto-categorised from the file name'), banner.replace(/\s+/g, ' ').slice(0, 120));

    const detected = {
      title: await admin.inputValue('#res-title'),
      qualification: (await admin.locator('#res-qualification option:checked').innerText()).trim(),
      subject: (await admin.locator('#res-subject option:checked').innerText()).trim(),
      category: (await admin.locator('#res-category option:checked').innerText()).trim(),
      year: await admin.inputValue('#res-year'),
    };
    assert('Auto-detected title, qualification, subject, category and year', detected.qualification === 'IGCSE' && detected.subject === 'Mathematics' && detected.category === 'Worksheet' && detected.year === '2025' && /IGCSE Mathematics Algebra Worksheet 2025/i.test(detected.title), JSON.stringify(detected));

    await admin.fill('#res-title', SINGLE_TITLE);
    await admin.fill('#res-description', 'Automated end-to-end test worksheet. Safe to delete.');
    await admin.selectOption('#res-visibility', 'registered');
    await admin.locator('.modal-foot button', { hasText: 'Publish resource' }).click();
    await admin.waitForSelector('.modal', { state: 'detached', timeout: 20000 });
    await admin.waitForFunction((t) => document.querySelector('#resource-library')?.innerText.includes(t), SINGLE_TITLE, { timeout: 12000 });
    assert('Uploaded resource appears in the admin resource library', true, SINGLE_TITLE);

    const found = await api('GET', `/api/admin/resources?search=${encodeURIComponent(SINGLE_TITLE)}`, { cookie: adminCookie });
    const item = found.data?.items?.find((r) => r.title === SINGLE_TITLE);
    resourceId = item?.id || null;
    if (resourceId) createdResourceIds.add(resourceId);
    assert('Resource metadata saved to the database', !!item && item.status === 'published' && item.visibility === 'registered' && item.category?.name === 'Worksheet' && item.subject?.name === 'Mathematics' && item.year === 2025 && item.isOfficial === false, item ? `#${item.id} · ${item.category?.name} · ${item.subject?.name} · ${item.curriculum?.shortName} ${item.qualification?.name} · ${item.year}` : 'not found');
  });

  // =========================================================
  await step('Uploaded resource is live on the student subject page, search and viewer', async () => {
    await student.goto(`${BASE}/subjects/mathematics`, { waitUntil: 'networkidle' });
    await student.waitForSelector('.subject-side');
    const sideText = await student.locator('.subject-side').innerText();
    assert('Resource appears under Mathematics on the student site', sideText.includes(SINGLE_TITLE));
    assert('Resource is grouped under the correct category heading', sideText.includes('Worksheet') || sideText.includes('Worksheets'), sideText.split('\n').slice(0, 4).join(' / '));

    // PDF viewer
    const card = student.locator('.res-card', { hasText: SINGLE_TITLE }).first();
    await card.getByRole('button', { name: /View/ }).click();
    await student.waitForSelector('.viewer-modal');
    await student.waitForSelector('.pdf-viewer', { timeout: 15000 });
    await student.waitForFunction(() => {
      const c = document.querySelector('.pdf-canvas-wrap canvas');
      return c && c.width > 100 && c.height > 100;
    }, null, { timeout: 20000 });
    assert('Integrated PDF viewer renders the document canvas', true);
    const pageTotal = (await student.locator('.pdf-page-total').innerText()).trim();
    assert('PDF viewer shows page navigation', pageTotal.startsWith('/'), pageTotal);
    const zoomBefore = (await student.locator('.pdf-zoom-label').innerText()).trim();
    await student.locator('.pdf-btn[aria-label="Zoom in"]').click();
    await student.waitForTimeout(350);
    const zoomAfter = (await student.locator('.pdf-zoom-label').innerText()).trim();
    assert('PDF viewer zoom control changes the zoom level', zoomBefore !== zoomAfter, `${zoomBefore} -> ${zoomAfter}`);
    assert('PDF viewer offers a download button', (await student.locator('.pdf-download').count()) === 1);
    await student.locator('.viewer-head .modal-close').click();
    await student.waitForSelector('.viewer-modal', { state: 'detached' });

    // Site search
    await student.goto(`${BASE}/search?q=${encodeURIComponent(SINGLE_TITLE)}`, { waitUntil: 'networkidle' });
    await student.waitForSelector('.search-results', { timeout: 10000 });
    const resultsText = await student.locator('.search-results').innerText();
    assert('Site search finds the uploaded resource', resultsText.includes(SINGLE_TITLE));

    // Permissions: registered-only files require a signed-in student
    const anonDownload = await api('GET', `/api/resources/${resourceId}/download`, { raw: true });
    assert('Registered-only resource is blocked for anonymous visitors', anonDownload.status === 401 || anonDownload.status === 403, `status ${anonDownload.status}`);
    const anonMeta = await api('GET', `/api/resources/${resourceId}`);
    assert('Anonymous visitors see the resource as locked', anonMeta.status === 200 && anonMeta.data?.resource?.canAccess === false);

    const studentDownload = await api('GET', `/api/resources/${resourceId}/download`, { cookie: studentCookie, raw: true });
    assert('Signed-in student can download the resource', studentDownload.status === 200 && studentDownload.data?.slice(0, 4)?.toString() === '%PDF', `status ${studentDownload.status}, ${studentDownload.data?.length} bytes`);
    const studentMeta = await api('GET', `/api/resources/${resourceId}`, { cookie: studentCookie });
    assert('Signed-in student can access the resource', studentMeta.status === 200 && studentMeta.data?.resource?.canAccess === true);
  });

  // =========================================================
  await step('Unpublish and publish from the CMS (UI)', async () => {
    await admin.goto(`${BASE}/admin/content`, { waitUntil: 'networkidle' });
    await admin.fill('.admin-search input', SINGLE_TITLE);
    await admin.waitForFunction((t) => document.querySelector('#resource-library')?.innerText.includes(t), SINGLE_TITLE, { timeout: 10000 });
    await admin.locator('#resource-library button[title="Unpublish (move to drafts)"]').first().click();
    await admin.waitForFunction(() => {
      const row = [...document.querySelectorAll('#resource-library tbody tr')].find((tr) => tr.innerText.includes('E2E Algebra Worksheet'));
      return row && row.innerText.includes('Draft');
    }, null, { timeout: 10000 });
    assert('Unpublish moves the resource to drafts', true);

    const draftForStudent = await api('GET', `/api/resources/${resourceId}`, { cookie: studentCookie });
    assert('Draft resource is hidden from students', draftForStudent.status === 404 || draftForStudent.status === 403, `status ${draftForStudent.status}`);
    await student.goto(`${BASE}/subjects/mathematics`, { waitUntil: 'networkidle' });
    assert('Draft resource disappears from the student subject page', !(await student.locator('.subject-side').innerText()).includes(SINGLE_TITLE));

    await admin.locator('#resource-library button[title="Publish to the student site"]').first().click();
    await admin.waitForFunction(() => {
      const row = [...document.querySelectorAll('#resource-library tbody tr')].find((tr) => tr.innerText.includes('E2E Algebra Worksheet'));
      return row && row.innerText.includes('Published');
    }, null, { timeout: 10000 });
    await student.goto(`${BASE}/subjects/mathematics`, { waitUntil: 'networkidle' });
    assert('Publishing again makes the resource visible to students', (await student.locator('.subject-side').innerText()).includes(SINGLE_TITLE));
  });

  // =========================================================
  await step('Edit metadata and replace file (versioning)', async () => {
    const editedTitle = `${SINGLE_TITLE} Revised`;
    const patched = await api('PATCH', `/api/admin/resources/${resourceId}`, { cookie: adminCookie, body: { title: editedTitle } });
    assert('Editing resource metadata updates the title', patched.status === 200 && patched.data?.resource?.title === editedTitle, `status ${patched.status}`);

    const fd = new FormData();
    fd.append('file', new Blob([fs.readFileSync(pdf2)], { type: 'application/pdf' }), path.basename(pdf2));
    const replaced = await api('POST', `/api/admin/resources/${resourceId}/replace-file`, { cookie: adminCookie, body: fd });
    assert('Replacing the file increments the version', replaced.status === 200 && replaced.data?.resource?.version === 2, `status ${replaced.status}, version ${replaced.data?.resource?.version}`);

    const fresh = await api('GET', `/api/resources/${resourceId}/download`, { cookie: studentCookie, raw: true });
    assert('Students receive the replacement file', fresh.status === 200 && fresh.data?.length === fs.statSync(pdf2).size, `${fresh.data?.length} bytes`);

    await student.goto(`${BASE}/subjects/mathematics`, { waitUntil: 'networkidle' });
    assert('Student subject page reflects the edited title', (await student.locator('.subject-side').innerText()).includes(editedTitle));
  });

  // =========================================================
  await step('Bulk upload of multiple PDFs (UI)', async () => {
    await admin.goto(`${BASE}/admin/content`, { waitUntil: 'networkidle' });
    await admin.locator('.admin-head-actions button', { hasText: 'Bulk upload' }).click();
    await admin.waitForSelector('.modal');
    await admin.setInputFiles('.modal input[type=file]', [pdf3, pdf4]);
    await admin.waitForFunction(() => document.querySelectorAll('.bulk-mini-row').length === 2, null, { timeout: 8000 });
    assert('Bulk upload accepts multiple files at once', true, '2 files queued');

    await admin.locator('.modal-foot button', { hasText: /Review 2 files/ }).click();
    await admin.waitForFunction(() => document.querySelectorAll('.bulk-item').length === 2, null, { timeout: 8000 });
    await admin.waitForFunction(() => {
      const text = [...document.querySelectorAll('.bulk-item-head')].map((el) => el.innerText).join(' ');
      return !/detecting details/.test(text);
    }, null, { timeout: 12000 });
    const detectedText = await admin.locator('.bulk-queue').innerText();
    assert('Each file in the batch is auto-categorised before upload', /detected:/.test(detectedText), detectedText.split('\n').slice(0, 3).join(' | ').slice(0, 140));

    await admin.selectOption('#bulk-visibility', 'registered');
    await admin.selectOption('#bulk-status', 'published');
    await admin.locator('.modal-foot button', { hasText: /Upload 2 files/ }).click();
    await admin.waitForSelector('.bulk-summary', { timeout: 30000 });
    const summary = (await admin.locator('.bulk-summary').innerText()).replace(/\s+/g, ' ');
    assert('Bulk upload reports every file as uploaded', summary.includes('2 of 2 files uploaded'), summary.slice(0, 100));
    assert('Bulk results show one row per file', (await admin.locator('.bulk-result.is-done').count()) === 2);
    await admin.locator('.modal-foot button', { hasText: /^Done$/ }).click();
    await admin.waitForSelector('.modal', { state: 'detached' });

    for (const title of BULK_TITLES) {
      const found = await api('GET', `/api/admin/resources?search=${encodeURIComponent(title)}`, { cookie: adminCookie });
      const item = found.data?.items?.find((r) => r.title === title);
      if (item) createdResourceIds.add(item.id);
      assert(`Bulk-uploaded resource saved: ${title}`, !!item && item.status === 'published' && item.visibility === 'registered', item ? `#${item.id} · ${item.curriculum?.shortName} ${item.qualification?.name} · ${item.subject?.name} · ${item.year}` : 'not found');
    }

    await student.goto(`${BASE}/subjects/biology`, { waitUntil: 'networkidle' });
    assert('Bulk Biology notes appear on the Biology subject page', (await student.locator('.subject-side').innerText()).includes(BULK_TITLES[0]));
    await student.goto(`${BASE}/subjects/chemistry`, { waitUntil: 'networkidle' });
    assert('Bulk Chemistry guide appears on the Chemistry subject page', (await student.locator('.subject-side').innerText()).includes(BULK_TITLES[1]));
  });

  // =========================================================
  await step('Practice mode: answer, instant marking and results', async () => {
    await student.goto(`${BASE}/practice`, { waitUntil: 'networkidle' });
    await student.waitForFunction(() => document.querySelectorAll('#pr-subject option').length > 1, null, { timeout: 10000 });
    await student.selectOption('#pr-subject', 'mathematics');
    await student.selectOption('#pr-count', '5');
    await student.locator('button', { hasText: 'Start practice' }).click();
    await student.waitForSelector('.exam-card', { timeout: 12000 });
    assert('Practice session starts with five questions', (await student.locator('.q-palette .palette-btn').count()) === 5);

    for (let i = 0; i < 5; i += 1) {
      const mcq = student.locator('.q-option-btn');
      if ((await mcq.count()) > 0) {
        await mcq.first().click();
      } else {
        await student.fill('#exam-answer', 'The gradient is the rate of change of y with respect to x. Show the method, substitute the values and state the final answer with units.');
      }
      await student.locator('.exam-actions button', { hasText: 'Check answer' }).click();
      await student.waitForSelector('.feedback-panel', { timeout: 10000 });
      if (i === 0) assert('Instant marking shows feedback with marks and explanation', /marks/.test(await student.locator('.feedback-panel').innerText()));
      const finish = student.locator('.exam-actions button', { hasText: 'Finish & see results' });
      if ((await finish.count()) > 0) {
        await finish.click();
        break;
      }
      await student.locator('.exam-actions button', { hasText: 'Next question' }).click();
      await student.waitForTimeout(250);
    }

    await student.waitForURL('**/results/**', { timeout: 15000 });
    await student.waitForSelector('.result-head');
    const resultText = await student.locator('.result-summary').innerText();
    assert('Results page shows total marks and percentage', /\d+\s*\/\s*\d+/.test(resultText) && resultText.includes('%'), resultText.replace(/\s+/g, ' ').slice(0, 110));
    assert('Results page reviews every question', (await student.locator('.review-card').count()) === 5);

    await student.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
    await student.waitForSelector('.dash-section');
    const dashText = await student.locator('.dash-head').innerText();
    assert('Dashboard loads for the student after the attempt', dashText.includes('E2E'), dashText.split('\n').slice(0, 3).join(' | '));
  });

  // =========================================================
  await step('Public and student pages render without errors', async () => {
    const before = studentErrors.length;
    const routes = [
      ['/', 'h1'],
      ['/subjects', 'h1'],
      ['/subjects/mathematics', 'h1'],
      ['/subjects/mathematics/topics/algebra', '.topic-head'],
      ['/past-papers', 'h1'],
      ['/revision-notes', '.note-card'],
      ['/study-resources', 'h1'],
      ['/pricing', 'h1'],
      ['/profile', '.profile-grid'],
    ];
    for (const [url, sel] of routes) {
      await student.goto(`${BASE}${url}`, { waitUntil: 'networkidle' });
      const visible = await student.locator(sel).first().isVisible().catch(() => false);
      assert(`Page renders: ${url}`, visible);
    }

    // Brand logo: a spinning 3D cube with the emblem on all six faces
    await student.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    const cubeInfo = await student.evaluate(() => {
      const cube = document.querySelector('.navbar .logo3d-cube');
      if (!cube) return null;
      const faces = [...cube.querySelectorAll('.logo3d-face')];
      const style = getComputedStyle(cube);
      return {
        faces: faces.length,
        facesWithEmblem: faces.filter(
          (f) => (f.querySelector('.emblem-mono')?.textContent || '').trim() === 'SE' && f.querySelector('.emblem-disc') && f.querySelector('.emblem-spark')
        ).length,
        animation: style.animationName,
        iteration: style.animationIterationCount,
      };
    });
    assert('Navbar logo is a 3D cube with six faces', cubeInfo && cubeInfo.faces === 6, JSON.stringify(cubeInfo));
    assert('Every cube face carries the SE-INTELLECT emblem', cubeInfo && cubeInfo.facesWithEmblem === 6, `${cubeInfo?.facesWithEmblem}/6 faces`);
    assert('Cube logo keeps rotating', cubeInfo && cubeInfo.animation === 'logoSpin' && cubeInfo.iteration === 'infinite', JSON.stringify(cubeInfo));
    const wordmarkText = await student.locator('.navbar .brand-word').innerText();
    assert('Navbar wordmark reads SE-INTELLECT', wordmarkText.replace(/[^A-Za-z]/g, '').toUpperCase() === 'SEINTELLECT', wordmarkText);

    // KaTeX maths is rendered on a topic page
    await student.goto(`${BASE}/subjects/mathematics/topics/quadratic-equations`, { waitUntil: 'networkidle' });
    const katexCount = await student.locator('.katex').count();
    assert('Revision notes render maths with KaTeX', katexCount > 0, `${katexCount} formulas`);

    // Revision note PDF download works
    await student.goto(`${BASE}/revision-notes`, { waitUntil: 'networkidle' });
    const noteHref = await student.locator('.note-card a.link-btn').first().getAttribute('href');
    const pdfRes = await fetch(BASE + noteHref);
    assert('Revision notes PDF downloads', pdfRes.status === 200 && (pdfRes.headers.get('content-type') || '').includes('pdf'), noteHref);

    // Past papers list has downloadable papers
    await student.goto(`${BASE}/past-papers`, { waitUntil: 'networkidle' });
    await student.waitForSelector('.res-card', { timeout: 10000 });
    assert('Past papers library lists papers', (await student.locator('.res-card').count()) >= 1, `${await student.locator('.res-card').count()} cards`);

    assert('No uncaught JavaScript errors on public/student pages', studentErrors.length === before, studentErrors.slice(before).join(' | ').slice(0, 200));
  });

  // =========================================================
  await step('Donate page: Airtel Mobile Money and Mastercard', async () => {
    const before = studentErrors.length;
    await studentCtx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    await student.goto(`${BASE}/pricing`, { waitUntil: 'networkidle' });
    assert(
      'Donate page loads from the Pricing route',
      (await student.locator('h1').first().innerText()).toLowerCase().includes('free for every student')
    );
    const navLabels = (await student.locator('.nav-links .nav-link').allInnerTexts()).map((t) => t.trim());
    assert('Navbar offers Donate instead of Pricing', navLabels.includes('Donate') && !navLabels.includes('Pricing'), navLabels.join(', '));
    const bodyText = await student.locator('.donate-page').innerText();
    const priceCards = await student.locator('.price-card').count();
    assert(
      'No premium plans or paid tiers remain on the page',
      priceCards === 0 && !/join the waiting list|most awaited|coming soon|per term|UGX 15,000|UGX 30,000/i.test(bodyText),
      `price cards: ${priceCards}`
    );
    assert('Two donation methods are shown', (await student.locator('.donate-method').count()) === 2);
    const methodTitles = (await student.locator('.donate-method h2').allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());
    assert('Airtel Mobile Money is offered', methodTitles.some((t) => t.includes('Airtel Mobile Money')), methodTitles.join(' | '));
    assert(
      'Debit / Credit Card (Mastercard) is offered',
      methodTitles.some((t) => /Debit \/ Credit Card/.test(t) && t.includes('Mastercard')),
      methodTitles.join(' | ')
    );
    const numbers = (await student.locator('.donate-method .donate-number-value').allInnerTexts()).map((t) => t.trim());
    assert('Both methods show the donation number 0701 160 820', numbers.length === 2 && numbers.every((n) => n === '0701 160 820'), numbers.join(' | '));

    // Copy number
    await student.locator('.donate-method .donate-copy').first().click();
    await student.waitForTimeout(350);
    const copyLabel = (await student.locator('.donate-method .donate-copy').first().innerText()).trim();
    assert('Copy button copies the donation number', copyLabel.toLowerCase().includes('copied'), copyLabel);

    // Airtel Mobile Money pledge
    await student.locator('.donate-method').first().locator('.donate-method-cta').click();
    await student.waitForSelector('#donate-form');
    await student.locator('.donate-amount-chip', { hasText: '10,000' }).click();
    await student.fill('#donate-name', 'E2E Donor Airtel');
    await student.fill('#donate-email', 'e2e.donate.airtel@se-intellect.test');
    await student.locator('.modal-foot button[type=submit]').click();
    await student.waitForSelector('.donate-done', { timeout: 10000 });
    const airtelReceipt = (await student.locator('.donate-done').innerText()).replace(/\s+/g, ' ');
    const airtelRef = (airtelReceipt.match(/SEI-D-\d{4,}/) || [])[0];
    assert('Airtel pledge returns a receipt with a reference', !!airtelRef, airtelRef);
    assert(
      'Airtel receipt shows the amount, number and *185# steps',
      airtelReceipt.includes('UGX 10,000') && airtelReceipt.includes('0701 160 820') && airtelReceipt.includes('*185#'),
      airtelReceipt.slice(0, 160)
    );
    await student.locator('.modal-foot button', { hasText: 'Done' }).click();
    await student.waitForSelector('.donate-done', { state: 'detached' });

    // Debit / Credit Card (Mastercard) pledge
    await student.locator('.donate-method').nth(1).locator('.donate-method-cta').click();
    await student.waitForSelector('#donate-form');
    await student.locator('.donate-amount-chip', { hasText: '5,000' }).click();
    await student.fill('#donate-name', 'E2E Donor Card');
    await student.fill('#donate-email', 'e2e.donate.card@se-intellect.test');
    await student.locator('.modal-foot button[type=submit]').click();
    await student.waitForSelector('.donate-done', { timeout: 10000 });
    const cardReceipt = (await student.locator('.donate-done').innerText()).replace(/\s+/g, ' ');
    const cardRef = (cardReceipt.match(/SEI-D-\d{4,}/) || [])[0];
    assert('Mastercard pledge returns a receipt with its own reference', !!cardRef && cardRef !== airtelRef, cardRef);
    assert(
      'Mastercard receipt shows the amount, number and payment-link note',
      cardReceipt.includes('UGX 5,000') && cardReceipt.includes('0701 160 820') && /Mastercard/i.test(cardReceipt) && /payment link/i.test(cardReceipt),
      cardReceipt.slice(0, 180)
    );
    assert('Receipt makes clear no card details are collected', /never asks for your card number/i.test(cardReceipt));
    await student.locator('.modal-foot button', { hasText: 'Done' }).click();
    await student.waitForSelector('.donate-done', { state: 'detached' });

    donationRefs = [airtelRef, cardRef];

    // Validation and privacy
    const badAmount = await api('POST', '/api/donations', { body: { name: 'E2E Donor', email: 'e2e.donate.bad@se-intellect.test', amount: 100, method: 'airtel' } });
    assert('Donation API rejects amounts below UGX 500', badAmount.status === 400, `status ${badAmount.status}`);
    const badMethod = await api('POST', '/api/donations', { body: { name: 'E2E Donor', email: 'e2e.donate.bad@se-intellect.test', amount: 5000, method: 'visa' } });
    assert('Donation API rejects unknown methods', badMethod.status === 400, `status ${badMethod.status}`);
    const oldPlan = await api('POST', '/api/plan-interest', { body: { email: 'e2e.donate.bad@se-intellect.test', plan: 'plus' } });
    assert('Old plan-interest endpoint is gone', oldPlan.status === 404, `status ${oldPlan.status}`);
    const adminDonations = await api('GET', '/api/admin/donations');
    assert('Donation records are private to administrators', adminDonations.status === 401, `status ${adminDonations.status}`);

    assert('No uncaught JavaScript errors on the Donate page', studentErrors.length === before, studentErrors.slice(before).join(' | ').slice(0, 200));
  });

  // =========================================================
  await step('Admin Donations tab records and confirms pledges', async () => {
    await admin.goto(`${BASE}/admin/settings?tab=donations`, { waitUntil: 'networkidle' });
    await admin.waitForSelector('table.admin-table tbody tr', { timeout: 10000 });
    const rows = await admin.locator('table.admin-table tbody tr').allInnerTexts();
    assert('Donation pledges appear in the admin Donations tab', donationRefs.every((ref) => rows.some((r) => r.includes(ref))), `${rows.length} rows`);
    const summaryText = await admin.locator('.admin-panel').innerText();
    assert('Admin donations summary lists Airtel and Mastercard counts', /Airtel Mobile Money pledges/.test(summaryText) && /Mastercard pledges/.test(summaryText));

    const row = admin.locator('table.admin-table tbody tr', { hasText: donationRefs[0] }).first();
    await row.locator('select').selectOption('confirmed');
    await admin.waitForTimeout(900);
    const after = await api('GET', '/api/admin/donations', { cookie: adminCookie });
    const confirmed = (after.data?.items || []).find((d) => d.reference === donationRefs[0]);
    assert('Admin can mark a pledge as confirmed', confirmed?.status === 'confirmed', confirmed?.status);
    assert('Confirmed total updates in the summary', (after.data?.summary?.confirmedTotal || 0) >= 10000, String(after.data?.summary?.confirmedTotal));
  });

  // =========================================================
  await step('ELAM AI study assistant', async () => {
    const status = await api('GET', '/api/ai/status');
    assert('ELAM status endpoint reports the assistant', status.status === 200 && status.data?.name === 'ELAM' && ['library', 'ai'].includes(status.data?.mode), `mode ${status.data?.mode}`);

    const empty = await api('POST', '/api/ai/chat', { body: { message: '   ' } });
    assert('ELAM rejects an empty message', empty.status === 400, `status ${empty.status}`);
    const tooLong = await api('POST', '/api/ai/chat', { body: { message: 'a'.repeat(1001) } });
    assert('ELAM rejects an over-long message', tooLong.status === 400, `status ${tooLong.status}`);

    const hello = await api('POST', '/api/ai/chat', { body: { message: 'hello' } });
    assert('ELAM greets a visitor through the API', hello.status === 200 && /ELAM/.test(hello.data?.text || '') && /(hello|good (morning|afternoon|evening))/i.test(hello.data?.text || ''), (hello.data?.text || '').split('\n')[0]);
    assert('ELAM greeting offers follow-up suggestions', Array.isArray(hello.data?.suggestions) && hello.data.suggestions.length >= 3, `${hello.data?.suggestions?.length} suggestions`);

    const elamCtx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const elam = await elamCtx.newPage();
    const elamErrors = [];
    elam.on('pageerror', (e) => elamErrors.push(e.message));
    await elam.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    await elam.waitForSelector('.elam-fab');
    const fabPulse = await elam.evaluate(() => getComputedStyle(document.querySelector('.elam-fab-face')).animationName);
    assert('Floating "Ask ELAM" button is visible on the public site', (await elam.locator('.elam-fab').isVisible()) && /Ask ELAM/i.test(await elam.locator('.elam-fab').innerText()));
    await elam.locator('.elam-fab').click();
    await elam.waitForSelector('#elam-panel');
    assert('ELAM chat panel opens', await elam.locator('#elam-panel').isVisible());
    const greetingText = await elam.locator('.elam-msg.is-elam .elam-bubble').first().innerText();
    assert('ELAM introduces itself when the chat opens', /ELAM/.test(greetingText) && /study assistant/i.test(greetingText), greetingText.slice(0, 80));
    assert('Greeting shows clickable suggestion chips', (await elam.locator('.elam-chip').count()) >= 3);

    const avatarInfo = await elam.evaluate(() => {
      const fab = document.querySelector('.elam-fab-face img');
      const head = document.querySelector('.elam-avatar img');
      const msg = document.querySelector('.elam-msg-avatar img');
      const anim = (el) => (el ? getComputedStyle(el).animationName : '');
      return {
        fabLoaded: !!fab && fab.complete && fab.naturalWidth > 0,
        headLoaded: !!head && head.complete && head.naturalWidth > 0,
        msgLoaded: !!msg && msg.complete && msg.naturalWidth > 0,
        headAnim: anim(head),
        src: head ? head.getAttribute('src') : '',
      };
    });
    avatarInfo.fabAnim = fabPulse;
    assert('ELAM has an illustrated avatar in the launcher, header and replies', avatarInfo.fabLoaded && avatarInfo.headLoaded && avatarInfo.msgLoaded && /elam-avatar\.webp$/.test(avatarInfo.src), JSON.stringify(avatarInfo));
    assert('ELAM avatar is animated (floating photo with pulsing ring)', avatarInfo.headAnim === 'elamFloat' && avatarInfo.fabAnim === 'elamPulse', `${avatarInfo.headAnim} / ${avatarInfo.fabAnim}`);

    const sendElam = async (text, expectCount) => {
      await elam.fill('#elam-input', text);
      await elam.press('#elam-input', 'Enter');
      await elam.waitForFunction((n) => document.querySelectorAll('.elam-msg.is-elam .elam-bubble:not(.elam-typing)').length >= n && !document.querySelector('.elam-typing'), expectCount, { timeout: 10000 });
      await elam.waitForTimeout(150);
      return (await elam.locator('.elam-msg.is-elam .elam-bubble:not(.elam-typing)').last().innerText()).trim();
    };

    const greetingReply = await sendElam('hi', 2);
    assert('Typing "hi" gets a greeting from ELAM', /(hello|good (morning|afternoon|evening))/i.test(greetingReply) && /ELAM/.test(greetingReply), greetingReply.split('\n')[0]);

    const photoReply = await sendElam('What is photosynthesis?', 3);
    assert('ELAM explains photosynthesis', /photosynthesis/i.test(photoReply) && /chlorophyll|glucose|carbon dioxide/i.test(photoReply), photoReply.slice(0, 90));
    const photoLink = await elam.locator('.elam-msg.is-elam').last().locator('.elam-link').first().getAttribute('href');
    assert('ELAM links the answer to the matching revision note', /^\/subjects\/biology\/topics\//.test(photoLink || ''), photoLink || 'no link');

    const formulaReply = await sendElam('What is the quadratic formula?', 4);
    const formulaHasMath = await elam.locator('.elam-msg.is-elam').last().locator('.katex').count();
    assert('ELAM answers formula questions and renders the maths', /quadratic formula/i.test(formulaReply) && formulaHasMath > 0, `${formulaHasMath} rendered maths nodes`);

    const subjectsReply = await sendElam('What subjects do you teach?', 5);
    const subjectNames = ['Mathematics', 'Biology', 'Chemistry', 'Physics', 'English', 'Business Studies', 'Economics', 'Computer Science', 'ICT', 'Geography', 'History', 'Additional Mathematics'];
    assert('ELAM lists all 12 subjects it can help with', subjectNames.every((s) => subjectsReply.includes(s)), `${subjectNames.filter((s) => subjectsReply.includes(s)).length}/12 subjects`);

    const calcReply = await sendElam('What is 15% of 200?', 6);
    assert('ELAM answers quick calculations', /30/.test(calcReply), calcReply.split('\n')[0]);

    const fallbackReply = await sendElam('zzzz qqqq wwww', 7);
    assert('ELAM politely handles questions outside its notes', /(not sure|couldn.t find)/i.test(fallbackReply), fallbackReply.slice(0, 70));

    await elam.locator('.elam-head-btn[title="Start a new chat"]').click();
    await elam.waitForFunction(() => document.querySelectorAll('.elam-msg').length === 1);
    assert('Starting a new chat resets ELAM to the greeting', (await elam.locator('.elam-msg').count()) === 1 && /ELAM/.test(await elam.locator('.elam-bubble').first().innerText()));

    const topicReply = await sendElam('Explain the Cold War', 2);
    assert('ELAM can explain a topic from any subject (History)', /cold war/i.test(topicReply) && /1945|1991|USA|USSR/i.test(topicReply), topicReply.slice(0, 90));
    await elam.locator('.elam-msg.is-elam').last().locator('.elam-link').first().click();
    await elam.waitForURL(/\/subjects\/history\/topics\/the-cold-war/, { timeout: 8000 });
    assert('Clicking an ELAM link opens the revision note', /\/subjects\/history\/topics\/the-cold-war$/.test(elam.url()), elam.url());
    assert('No uncaught JavaScript errors while using ELAM', elamErrors.length === 0, elamErrors.join(' | ').slice(0, 160));

    // Mobile: the widget must fit a 390px screen without overflow
    const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const mm = await mCtx.newPage();
    await mm.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    await mm.waitForSelector('.elam-fab');
    await mm.locator('.elam-fab').click();
    await mm.waitForSelector('#elam-panel');
    const mOverflow = await mm.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const mBox = await mm.locator('#elam-panel').boundingBox();
    assert('ELAM chat fits on mobile without horizontal overflow', mOverflow <= 1 && mBox && mBox.x >= 0 && mBox.x + mBox.width <= 390, `overflow ${mOverflow}px, panel ${Math.round(mBox?.x)}–${Math.round((mBox?.x || 0) + (mBox?.width || 0))}px`);
    await mm.fill('#elam-input', 'hello');
    await mm.press('#elam-input', 'Enter');
    await mm.waitForFunction(() => document.querySelectorAll('.elam-msg.is-elam .elam-bubble:not(.elam-typing)').length >= 2 && !document.querySelector('.elam-typing'), null, { timeout: 10000 });
    assert('ELAM replies on mobile', /(hello|good (morning|afternoon|evening))/i.test(await mm.locator('.elam-msg.is-elam .elam-bubble:not(.elam-typing)').last().innerText()));
    await mCtx.close();
    await elamCtx.close();
  });

  // =========================================================
  await step('Video Studies: admin upload, streaming and student playback', async () => {
    // Generate a tiny valid MP4 with ffmpeg if available, otherwise use a minimal ftyp/moov placeholder.
    const vidPath = path.join(TMP_DIR, `e2e-video-${RUN}.mp4`);
    const ffmpeg = spawnSync('ffmpeg', ['-y', '-f', 'lavfi', '-i', 'color=c=0x0e4a30:s=160x90:d=1', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', vidPath], { encoding: 'utf8' });
    const hasFfmpeg = ffmpeg.status === 0 && fs.existsSync(vidPath) && fs.statSync(vidPath).size > 0;
    const videoTitle = `E2E Video Lesson ${RUN}`;

    const fd = new FormData();
    const bytes = hasFfmpeg ? fs.readFileSync(vidPath) : Buffer.from('000000186674797069736f6d0000020069736f6d69736f32', 'hex');
    fd.append('file', new Blob([bytes], { type: 'video/mp4' }), `e2e-video-${RUN}.mp4`);
    fd.append('title', videoTitle);
    fd.append('description', 'A short test lesson for video studies.');
    fd.append('visibility', 'public');
    fd.append('status', 'published');
    const up = await api('POST', '/api/admin/videos', { body: fd, cookie: adminCookie });
    assert('Administrator can upload a video lesson', up.status === 201 && up.data?.video?.title === videoTitle, `status ${up.status}`);
    const videoId = up.data?.video?.id;
    if (videoId) createdVideoIds.add(videoId);

    const pub = await api('GET', '/api/videos');
    assert('Uploaded video appears in the public Video Studies API', pub.status === 200 && (pub.data?.items || []).some((v) => v.id === videoId && v.canWatch));

    const stream = await api('GET', `/api/videos/${videoId}/stream`, { raw: true });
    assert('Video stream returns playable content with byte-range support', stream.status === 200 && String(stream.headers.get('content-type') || '').includes('video') && String(stream.headers.get('accept-ranges') || '') === 'bytes', `status ${stream.status}`);
    const range = await api('GET', `/api/videos/${videoId}/stream`, { raw: true, headers: { Range: 'bytes=0-15' } });
    assert('Video stream supports HTTP 206 partial range requests', range.status === 206 && String(range.headers.get('content-range') || '').startsWith('bytes 0-15/'), `status ${range.status}`);

    await admin.goto(`${BASE}/admin/videos`, { waitUntil: 'networkidle' });
    assert('Admin Video Studies page lists the uploaded video', (await admin.locator('.admin-page').innerText()).includes(videoTitle));

    await student.goto(`${BASE}/videos`, { waitUntil: 'networkidle' });
    assert('Video Studies page is reachable from the student site', (await student.locator('h1').first().innerText()).trim() === 'Video Studies');
    assert('Navbar includes a Video Studies link', (await student.locator('.nav-links .nav-link', { hasText: 'Video Studies' }).count()) === 1);
    assert('Published video appears in the student video player', (await student.locator('.video-stage-info h2').innerText()).includes(videoTitle));
    assert('HTML5 video element is rendered with a stream source', (await student.locator('.video-stage-media video').getAttribute('src')) === `/api/videos/${videoId}/stream`);

    // Unpublishing hides it from students immediately
    const unpub = await api('POST', `/api/admin/videos/${videoId}/unpublish`, { cookie: adminCookie });
    assert('Administrator can unpublish a video', unpub.status === 200 && unpub.data?.video?.status === 'draft');
    const pubAfter = await api('GET', '/api/videos');
    assert('Unpublished video is hidden from the student site', !(pubAfter.data?.items || []).some((v) => v.id === videoId));
    const repub = await api('POST', `/api/admin/videos/${videoId}/publish`, { cookie: adminCookie });
    assert('Administrator can re-publish a video', repub.status === 200 && repub.data?.video?.status === 'published');
  });

  // =========================================================
  await step('Mobile responsiveness', async () => {
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const m = await mobileCtx.newPage();
    await m.goto(`${BASE}/`, { waitUntil: 'networkidle' });
    const homeOverflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert('Student home has no horizontal overflow on mobile (390px)', homeOverflow <= 1, `overflow ${homeOverflow}px`);
    assert('Navbar collapses to a burger menu on mobile', await m.locator('.nav-burger').isVisible());
    await m.locator('.nav-burger').click();
    await m.waitForSelector('.mobile-panel');
    assert('Mobile navigation panel opens', await m.locator('.mobile-panel').isVisible());
    await m.locator('.mobile-panel .nav-icon-btn, .mobile-panel button').first().click().catch(() => {});

    await m.goto(`${BASE}/pricing`, { waitUntil: 'networkidle' });
    const donateOverflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert('Donate page has no horizontal overflow on mobile (390px)', donateOverflow <= 1, `overflow ${donateOverflow}px`);
    assert('Donation methods render on mobile', (await m.locator('.donate-method').count()) === 2);
    await m.locator('.donate-method-cta').first().click();
    await m.waitForSelector('#donate-form');
    const modalOverflow = await m.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert('Donation modal fits on mobile without horizontal overflow', modalOverflow <= 1, `overflow ${modalOverflow}px`);
    await mobileCtx.close();

    await admin.setViewportSize({ width: 390, height: 844 });
    await admin.goto(`${BASE}/admin/dashboard`, { waitUntil: 'networkidle' });
    await admin.waitForSelector('.admin-stat');
    const adminOverflow = await admin.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert('Admin dashboard has no horizontal overflow on mobile (390px)', adminOverflow <= 1, `overflow ${adminOverflow}px`);
    assert('Admin sidebar collapses behind a burger on mobile', (await admin.locator('.admin-burger').isVisible()) && !(await admin.locator('.admin-sidebar').evaluate((el) => el.classList.contains('open'))));
    await admin.locator('.admin-burger').click();
    await admin.waitForSelector('.admin-sidebar.open');
    assert('Admin sidebar opens as an off-canvas drawer on mobile', await admin.locator('.admin-sidebar.open').isVisible());
    await admin.locator('.admin-sidebar-backdrop').click({ position: { x: 360, y: 400 } });
    await admin.waitForFunction(() => !document.querySelector('.admin-sidebar')?.classList.contains('open'));

    await admin.setViewportSize({ width: 1440, height: 900 });

    // Tablet width for the admin content table
    await admin.setViewportSize({ width: 820, height: 1180 });
    await admin.goto(`${BASE}/admin/content`, { waitUntil: 'networkidle' });
    await admin.waitForSelector('.admin-stat');
    const tabletOverflow = await admin.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert('Admin content page has no horizontal overflow on tablet (820px)', tabletOverflow <= 1, `overflow ${tabletOverflow}px`);
    await admin.setViewportSize({ width: 1440, height: 900 });
  });

  // =========================================================
  await step('Audit log captures administrative actions', async () => {
    await admin.goto(`${BASE}/admin/audit-logs`, { waitUntil: 'networkidle' });
    await admin.waitForSelector('table.admin-table tbody tr');
    const auditText = await admin.locator('.admin-page').innerText();
    assert('Audit log records resource publishing', /resource\.publish/i.test(auditText), '');
    assert('Audit log records administrator sign-in', /admin\.login/i.test(auditText), '');
    assert('Audit log entries show the administrator and IP address', auditText.includes('E2E Administrator') && /\d+\.\d+\.\d+\.\d+|::1|127\.0\.0\.1/.test(auditText));
  });

  // =========================================================
  await step('Admin session sign-out', async () => {
    await admin.locator('.admin-sidebar-foot button', { hasText: 'Logout' }).click();
    await admin.waitForURL('**/admin/login', { timeout: 10000 });
    assert('Admin logout returns to the login page', admin.url().endsWith('/admin/login'));
    const after = await api('GET', '/api/admin/overview', { cookie: adminCookie });
    assert('Previous admin cookie is rejected after logout', after.status === 401, `status ${after.status}`);
    await admin.goto(`${BASE}/admin/students`, { waitUntil: 'networkidle' });
    await admin.waitForURL('**/admin/login', { timeout: 8000 });
    assert('Admin pages redirect to login once signed out', admin.url().endsWith('/admin/login'));
  });

  // =========================================================
  await step('Cleanup test resources', async () => {
    const login = await api('POST', '/api/admin/auth/login', { body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD } });
    const cookie = pickCookie(login.setCookies, 'sei_admin_session');
    let removed = 0;
    for (const id of createdResourceIds) {
      const del = await api('DELETE', `/api/admin/resources/${id}`, { cookie });
      if (del.status === 200) removed += 1;
    }
    assert('Test resources removed from the library', removed === createdResourceIds.size, `${removed}/${createdResourceIds.size} deleted`);

    let videosRemoved = 0;
    for (const id of createdVideoIds) {
      const del = await api('DELETE', `/api/admin/videos/${id}`, { cookie });
      if (del.status === 200) videosRemoved += 1;
    }
    assert('Test video lessons removed', videosRemoved === createdVideoIds.size, `${videosRemoved}/${createdVideoIds.size} deleted`);

    const list = await api('GET', '/api/admin/donations', { cookie });
    const testDonations = (list.data?.items || []).filter((d) => d.email.startsWith('e2e.donate.') && d.email.endsWith('@se-intellect.test'));
    let donationsRemoved = 0;
    for (const d of testDonations) {
      const del = await api('DELETE', `/api/admin/donations/${d.id}`, { cookie });
      if (del.status === 200) donationsRemoved += 1;
    }
    assert('Test donation pledges removed', donationsRemoved === testDonations.length && testDonations.length >= 2, `${donationsRemoved}/${testDonations.length} deleted`);
    await api('POST', '/api/admin/auth/logout', { cookie });
  });

  // ---------- console errors gathered in the admin portal ----------
  record('No uncaught JavaScript errors in the Administrator Portal', adminErrors.length === 0, adminErrors.slice(0, 3).join(' | ').slice(0, 240));

  await browser.close();

  // ---------- summary ----------
  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass);
  console.log('\n============================================================');
  console.log(`  ${passed} passed, ${failed.length} failed, ${results.length} checks`);
  if (failed.length) {
    console.log('\n  Failures:');
    for (const f of failed) console.log(`   - ${f.name}${f.detail ? `  (${f.detail})` : ''}`);
  }
  console.log('============================================================\n');
  process.exit(failed.length ? 1 : 0);
}

main().catch((err) => {
  console.error('\nE2E suite crashed:', err);
  process.exit(2);
});
