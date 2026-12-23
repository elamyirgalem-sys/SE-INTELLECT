export function formatDate(iso, opts = {}) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', ...opts });
}

export function formatDateLong(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  return `${formatDate(iso)} · ${formatTime(iso)}`;
}

export function formatRelative(iso) {
  if (!iso) return 'Never';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const diff = Math.round((Date.now() - d.getTime()) / 1000);
  if (diff < 10) return 'just now';
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} day${Math.floor(diff / 86400) === 1 ? '' : 's'} ago`;
  return formatDate(iso);
}

export function formatBytes(bytes, decimals = 1) {
  const n = Number(bytes) || 0;
  if (n <= 0) return '0 KB';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(n) / Math.log(1024)));
  const value = n / 1024 ** i;
  return `${value.toFixed(i === 0 ? 0 : decimals).replace(/\.0$/, '')} ${units[i]}`;
}

export function formatDuration(seconds) {
  const s = Math.max(0, Math.round(Number(seconds) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(sec).padStart(2, '0')}s`;
  return `${sec}s`;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function initials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return 'SE';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function firstName(name) {
  return String(name || '').trim().split(/\s+/)[0] || 'there';
}

export function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural || `${singular}s`}`;
}

export function gradeBand(percentage) {
  const p = Number(percentage) || 0;
  if (p >= 85) return { label: 'Outstanding', tone: 'green', message: 'Outstanding work — you have mastered this material.' };
  if (p >= 70) return { label: 'Strong', tone: 'green', message: 'Strong result. Refine the details and aim for the top band.' };
  if (p >= 55) return { label: 'Developing', tone: 'warning', message: 'A solid foundation. Revisit the topics below to lift your score.' };
  if (p >= 40) return { label: 'Needs work', tone: 'warning', message: 'Keep going — the review below shows exactly where marks were lost.' };
  return { label: 'Needs support', tone: 'danger', message: 'Do not worry. Work through the revision notes and try again.' };
}

export function titleCase(value) {
  return String(value || '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function visibilityLabel(visibility) {
  if (visibility === 'public') return 'Public';
  if (visibility === 'registered' || visibility === 'premium') return 'Registered Students Only';
  return visibility || '—';
}

export function visibilityShort(visibility) {
  if (visibility === 'public') return 'Public';
  if (visibility === 'registered' || visibility === 'premium') return 'Registered';
  return visibility || '—';
}

export function formatUGX(amount) {
  const n = Math.round(Number(amount) || 0);
  return `UGX ${n.toLocaleString('en-US')}`;
}

export function failureReasonLabel(reason) {
  const map = {
    invalid_credentials: 'Incorrect password',
    not_administrator: 'Not an administrator',
    not_student_account: 'Not a student account',
    account_suspended: 'Account suspended',
    rate_limited: 'Too many attempts',
  };
  return map[reason] || (reason ? titleCase(reason) : '');
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
