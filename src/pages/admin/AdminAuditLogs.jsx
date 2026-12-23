import { useState } from 'react';
import { ScrollText, Search, ShieldCheck, X } from 'lucide-react';
import { buildQuery } from '../../lib/api.js';
import { useApi, useDebounced, usePageTitle } from '../../lib/hooks.js';
import { formatDateTime, formatRelative, titleCase } from '../../lib/format.js';
import { EmptyState, ErrorBlock, LoadingBlock, Pagination } from '../../components/Ui.jsx';
import { AdminHead } from './AdminUi.jsx';

function actionTone(action) {
  if (!action) return 'badge-muted';
  if (/delete|suspend|revoke/.test(action)) return 'badge-danger';
  if (/create|publish|replace/.test(action)) return 'badge-green';
  if (/update|settings/.test(action)) return 'badge-info';
  return 'badge-soft';
}

function detailPairs(details) {
  if (!details || typeof details !== 'object') return [];
  return Object.entries(details)
    .filter(([, v]) => v !== null && v !== undefined && v !== '' && !(typeof v === 'object' && Object.keys(v).length === 0))
    .map(([k, v]) => [k, typeof v === 'object' ? JSON.stringify(v) : String(v)]);
}

export default function AdminAuditLogs() {
  usePageTitle('Audit Logs');
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounced(search, 300);

  const query = buildQuery({ search: debouncedSearch, action, page, pageSize: 15 });
  const { data, loading, error, reload } = useApi(`/admin/audit-logs${query}`, [query]);

  const items = data?.items || [];
  const hasFilters = !!(search || action);

  return (
    <div className="admin-page">
      <AdminHead title="Audit Logs" subtitle="Every administrative action is recorded with who did it, what changed, when, and from which IP address." />

      <div className="admin-panel">
        <div className="admin-toolbar">
          <div className="input-wrap admin-search">
            <Search size={16} className="input-icon" />
            <input
              className="input input-sm"
              type="search"
              placeholder="Search action, administrator, details…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Search audit logs"
            />
          </div>
          <select
            className="select select-sm"
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by action"
          >
            <option value="">All actions</option>
            {(data?.actions || []).map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setSearch('');
                setAction('');
                setPage(1);
              }}
            >
              <X size={15} /> Clear
            </button>
          )}
          {data && <span className="admin-toolbar-note">{data.total} matching entries</span>}
        </div>

        {loading && !data && <LoadingBlock label="Loading audit logs…" />}
        {error && <ErrorBlock error={error} onRetry={reload} title="We could not load the audit log" />}

        {data && (
          <>
            {items.length === 0 ? (
              <EmptyState icon={ScrollText} title={hasFilters ? 'No audit entries match these filters' : 'No audit entries yet'}>
                {hasFilters ? 'Try a different search term or action.' : 'Administrator actions such as publishing resources, suspending students and changing settings will be listed here.'}
              </EmptyState>
            ) : (
              <div className="table-wrap">
                <table className="data admin-table admin-table-audit">
                  <thead>
                    <tr>
                      <th>When</th>
                      <th>Administrator</th>
                      <th>Action</th>
                      <th>Entity</th>
                      <th>Details</th>
                      <th>IP address</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((a) => {
                      const pairs = detailPairs(a.details);
                      return (
                        <tr key={a.id}>
                          <td>
                            <span>{formatRelative(a.createdAt)}</span>
                            <span className="cell-sub">{formatDateTime(a.createdAt)}</span>
                          </td>
                          <td>
                            <strong>{a.adminName || 'System'}</strong>
                            <span className="cell-sub">{a.adminEmail || '—'}</span>
                          </td>
                          <td>
                            <span className={`badge ${actionTone(a.action)}`}>{a.action}</span>
                          </td>
                          <td>
                            {a.entityType ? (
                              <>
                                <span>{titleCase(a.entityType)}</span>
                                {a.entityId ? <span className="cell-sub">#{a.entityId}</span> : null}
                              </>
                            ) : (
                              <span className="muted">—</span>
                            )}
                          </td>
                          <td className="audit-details-cell">
                            {pairs.length === 0 ? (
                              <span className="muted">—</span>
                            ) : (
                              <>
                                <span className="audit-detail-line">
                                  {pairs.slice(0, 3).map(([k, v]) => (
                                    <span key={k} className="audit-pair">
                                      <em>{k}:</em> {v.length > 70 ? `${v.slice(0, 70)}…` : v}
                                    </span>
                                  ))}
                                </span>
                                <details className="audit-json">
                                  <summary>Full details</summary>
                                  <pre>{JSON.stringify(a.details, null, 2)}</pre>
                                </details>
                              </>
                            )}
                          </td>
                          <td>
                            <span className="mono-id">{a.ip || '—'}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination pagination={data.pagination} onChange={setPage} />
          </>
        )}
      </div>

      <p className="admin-footnote">
        <ShieldCheck size={14} /> Audit entries are written by the server only. They cannot be edited or deleted from the Administrator Portal.
      </p>
    </div>
  );
}
