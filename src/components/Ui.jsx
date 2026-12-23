import { AlertCircle, ChevronLeft, ChevronRight, Inbox, RefreshCw } from 'lucide-react';
import { initials } from '../lib/format.js';

export function Spinner({ size = '' }) {
  return <span className={`spinner ${size === 'lg' ? 'spinner-lg' : ''}`.trim()} role="status" aria-label="Loading" />;
}

export function LoadingBlock({ label = 'Loading…' }) {
  return (
    <div className="loading-block">
      <Spinner size="lg" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorBlock({ error, onRetry, title = 'We could not load this page' }) {
  return (
    <div className="empty-state">
      <span className="empty-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger-dark)', borderColor: '#f1cfcb' }}>
        <AlertCircle size={26} />
      </span>
      <h3>{title}</h3>
      <p>{error?.message || 'Something went wrong. Please try again.'}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm mt-1" onClick={onRetry}>
          <RefreshCw size={15} /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: IconCmp = Inbox, title, children, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <IconCmp size={26} />
      </span>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

export function Avatar({ name, size = '' }) {
  return <span className={`avatar ${size ? `avatar-${size}` : ''}`.trim()}>{initials(name)}</span>;
}

export function StatCard({ icon: IconCmp, label, value, hint, tone = 'green' }) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span className={`stat-icon stat-icon-${tone}`}>{IconCmp && <IconCmp size={20} />}</span>
        <span className="stat-label">{label}</span>
      </div>
      <div className="stat-value">{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  );
}

export function Pagination({ pagination, onChange }) {
  if (!pagination) return null;
  const { page, pageSize, total, totalPages } = pagination;
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const pages = [];
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, Math.max(start + 4, 1));
  for (let p = start; p <= end; p += 1) pages.push(p);
  return (
    <div className="pagination">
      <span>
        Showing <strong>{from}</strong>–<strong>{to}</strong> of <strong>{total}</strong>
      </span>
      <div className="pagination-controls">
        <button type="button" className="page-btn" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
          <ChevronLeft size={16} />
        </button>
        {pages.map((p) => (
          <button key={p} type="button" className={`page-btn${p === page ? ' active' : ''}`} onClick={() => onChange(p)} aria-current={p === page ? 'page' : undefined}>
            {p}
          </button>
        ))}
        <button type="button" className="page-btn" onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Next page">
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
