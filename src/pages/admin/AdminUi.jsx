export function AdminHead({ title, subtitle, children }) {
  return (
    <div className="admin-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="admin-head-actions">{children}</div>}
    </div>
  );
}

export function LiveDot({ tone = 'green' }) {
  return <span className={`live-dot live-dot-${tone}`} aria-hidden="true" />;
}

export function adminInitialsAvatar(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function statusBadge(status) {
  return status === 'active' ? 'badge-green' : 'badge-danger';
}
