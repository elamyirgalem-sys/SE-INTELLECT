import { hashSecret, isValidEmail, passwordIssues } from './security.js';

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) out[key] = true;
      else {
        out[key] = next;
        i += 1;
      }
    }
  }
  return out;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const email = String(args.email || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = String(args.password || process.env.ADMIN_PASSWORD || '');
  const name = String(args.name || process.env.ADMIN_NAME || 'SE-INTELLECT Administrator').trim();

  if (!email || !isValidEmail(email)) {
    console.error('Provide a valid administrator email: npm run admin:create -- --email admin@example.com --password "..." --name "Admin Name"');
    process.exit(1);
  }
  if (!password) {
    console.error('Provide a password via --password or the ADMIN_PASSWORD environment variable. Passwords are never hardcoded in application code.');
    process.exit(1);
  }
  const issues = passwordIssues(password);
  if (password.length < 10) issues.push('at least 10 characters');
  if (issues.length) {
    console.error(`Password must contain: ${[...new Set(issues)].join(', ')}.`);
    process.exit(1);
  }

  const { db, nowIso } = await import('./db.js');
  const existing = db.prepare('SELECT id, full_name, email FROM users WHERE email = ?').get(email);
  const now = nowIso();

  if (existing) {
    const hasAdmin = db.prepare("SELECT 1 AS ok FROM user_roles WHERE user_id = ? AND role = 'admin'").get(existing.id);
    if (hasAdmin) {
      console.log(`Administrator ${email} already exists. No changes were made.`);
      return;
    }
    db.prepare("INSERT INTO user_roles (user_id, role, assigned_at, assigned_by) VALUES (?, 'admin', ?, NULL)").run(existing.id, now);
    db.prepare("UPDATE users SET status = 'active', updated_at = ? WHERE id = ?").run(now, existing.id);
    console.log(`Existing account ${email} was authorised as an administrator through the secure CLI.`);
    return;
  }

  const info = db.prepare(
    'INSERT INTO users (full_name, email, password_hash, status, plan, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(name || 'SE-INTELLECT Administrator', email, hashSecret(password), 'active', 'premium', now, now);
  const userId = Number(info.lastInsertRowid);
  const code = `SEI-ADMIN-${String(userId).padStart(4, '0')}`;
  db.prepare('UPDATE users SET student_code = ? WHERE id = ?').run(code, userId);
  db.prepare("INSERT INTO user_roles (user_id, role, assigned_at, assigned_by) VALUES (?, 'admin', ?, NULL)").run(userId, now);
  db.prepare('INSERT INTO admin_audit_logs (admin_id, admin_email, action, entity_type, entity_id, details, ip, created_at) VALUES (NULL, ?, ?, ?, ?, ?, NULL, ?)').run(
    email, 'admin.bootstrap', 'user', String(userId), JSON.stringify({ email, via: 'server-cli' }), now
  );
  console.log(`Administrator created: ${email} (${code}). Sign in at /admin/login.`);
}

main().catch((err) => {
  console.error('Failed to create administrator:', err.message);
  process.exit(1);
});
