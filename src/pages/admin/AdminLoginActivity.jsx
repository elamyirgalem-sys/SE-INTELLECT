import { useState } from 'react';
import { CalendarRange, CheckCircle2, Clock, LogIn, Search, ShieldAlert, Users, X, XCircle } from 'lucide-react';
import { buildQuery } from '../../lib/api.js';
import { useApi, useDebounced, usePageTitle } from '../../lib/hooks.js';
import { failureReasonLabel, formatDate, formatDateTime, formatRelative, formatTime, pluralize } from '../../lib/format.js';
import { EmptyState, ErrorBlock, LoadingBlock, Pagination } from '../../components/Ui.jsx';
import { AdminHead } from './AdminUi.jsx';

const RANGES = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: 'custom', label: 'Custom range' },
];

function todayInput(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function AdminLoginActivity() {
  usePageTitle('Login Activity');
  const [range, setRange] = useState('7d');
  const [from, setFrom] = useState(todayInput(-6));
  const [to, setTo] = useState(todayInput(0));
  const [status, setStatus] = useState('');
  const [portal, setPortal] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounced(search, 300);

  const query = buildQuery({
    range,
    from: range === 'custom' ? from : '',
    to: range === 'custom' ? to : '',
    status,
    portal,
    search: debouncedSearch,
    page,
    pageSize: 12,
  });
  const { data, loading, error, reload } = useApi(`/admin/login-activity${query}`, [query]);

  const items = data?.items || [];
  const summary = data?.summary;
  const hasFilters = !!(search || status || portal);

  const changeRange = (value) => {
    setRange(value);
    setPage(1);
  };

  return (
    <div className="admin-page">
      <AdminHead title="Login Activity" subtitle="A chronological record of every student and administrator sign-in attempt, with session details and failure reasons." />

      <div className="admin-panel">
        <div className="admin-range-bar">
          <div className="admin-range-chips" role="group" aria-label="Date range">
            {RANGES.map((r) => (
              <button key={r.value} type="button" className={`chip${range === r.value ? ' active' : ''}`} onClick={() => changeRange(r.value)} aria-pressed={range === r.value}>
                {r.label}
              </button>
            ))}
          </div>
          {range === 'custom' && (
            <div className="admin-custom-range">
              <label className="field-inline">
                <span>From</span>
                <input
                  type="date"
                  className="input input-sm"
                  value={from}
                  max={to}
                  onChange={(e) => {
                    setFrom(e.target.value);
                    setPage(1);
                  }}
                />
              </label>
              <label className="field-inline">
                <span>To</span>
                <input
                  type="date"
                  className="input input-sm"
                  value={to}
                  min={from}
                  onChange={(e) => {
                    setTo(e.target.value);
                    setPage(1);
                  }}
                />
              </label>
            </div>
          )}
          <span className="admin-range-note">
            <CalendarRange size={14} /> {summary ? `${formatDateTime(summary.from)} → ${formatDateTime(summary.to)}` : 'Loading…'}
          </span>
        </div>

        <div className="admin-toolbar">
          <div className="admin-seg" role="group" aria-label="Filter by result">
            <button
              type="button"
              className={`admin-seg-btn${status === '' ? ' active' : ''}`}
              onClick={() => {
                setStatus('');
                setPage(1);
              }}
            >
              All attempts
            </button>
            <button
              type="button"
              className={`admin-seg-btn${status === 'success' ? ' active' : ''}`}
              onClick={() => {
                setStatus('success');
                setPage(1);
              }}
            >
              <CheckCircle2 size={14} /> Successful
            </button>
            <button
              type="button"
              className={`admin-seg-btn admin-seg-danger${status === 'failed' ? ' active' : ''}`}
              onClick={() => {
                setStatus('failed');
                setPage(1);
              }}
            >
              <XCircle size={14} /> Failed attempts
            </button>
          </div>

          <select
            className="select select-sm"
            value={portal}
            onChange={(e) => {
              setPortal(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by portal"
          >
            <option value="">Students &amp; admins</option>
            <option value="student">Students only</option>
            <option value="admin">Administrators only</option>
          </select>

          <div className="input-wrap admin-search">
            <Search size={16} className="input-icon" />
            <input
              className="input input-sm"
              type="search"
              placeholder="Search name, email or IP address…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Search login activity"
            />
          </div>
          {hasFilters && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setSearch('');
                setStatus('');
                setPortal('');
                setPage(1);
              }}
            >
              <X size={15} /> Clear
            </button>
          )}
        </div>

        {summary && (
          <div className="admin-mini-stats">
            <div className="admin-mini-stat">
              <span className="admin-mini-icon tone-green">
                <LogIn size={17} />
              </span>
              <div>
                <strong>{summary.total}</strong>
                <span>Total attempts in range</span>
              </div>
            </div>
            <div className="admin-mini-stat">
              <span className="admin-mini-icon tone-green">
                <CheckCircle2 size={17} />
              </span>
              <div>
                <strong>{summary.success}</strong>
                <span>Successful sign-ins</span>
              </div>
            </div>
            <div className={`admin-mini-stat${summary.failed ? ' is-alert' : ''}`}>
              <span className="admin-mini-icon tone-danger">
                <ShieldAlert size={17} />
              </span>
              <div>
                <strong>{summary.failed}</strong>
                <span>Failed attempts</span>
              </div>
            </div>
            <div className="admin-mini-stat">
              <span className="admin-mini-icon tone-soft">
                <Users size={17} />
              </span>
              <div>
                <strong>{summary.uniqueUsers}</strong>
                <span>Unique users signed in</span>
              </div>
            </div>
          </div>
        )}

        {status === 'failed' && (
          <div className="alert alert-warning admin-inline-alert">
            <ShieldAlert size={17} />
            <span>
              Showing failed sign-in attempts only. Passwords are never recorded or displayed — only the reason the attempt was rejected, the time, IP address and device.
            </span>
          </div>
        )}

        {loading && !data && <LoadingBlock label="Loading login activity…" />}
        {error && <ErrorBlock error={error} onRetry={reload} title="We could not load login activity" />}

        {data && (
          <>
            {items.length === 0 ? (
              <EmptyState icon={LogIn} title={status === 'failed' ? 'No failed sign-in attempts in this period' : 'No sign-in activity in this period'}>
                {hasFilters || range !== '7d'
                  ? 'Try a wider date range or clear the filters.'
                  : 'When students or administrators sign in, every attempt is recorded here automatically.'}
              </EmptyState>
            ) : (
              <div className="table-wrap">
                <table className="data admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Login date</th>
                      <th>Login time</th>
                      <th>Status</th>
                      <th>Session information</th>
                      <th>Device / IP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((l) => (
                      <tr key={l.id} className={l.status === 'failed' ? 'row-failed' : undefined}>
                        <td>
                          <strong>{l.fullName || 'Unknown user'}</strong>
                          <span className="cell-sub">
                            <span className={`badge ${l.portal === 'admin' ? 'badge-premium' : 'badge-outline'}`}>{l.portal === 'admin' ? 'Administrator' : 'Student'}</span>
                            {l.studentCode ? ` ${l.studentCode}` : ''}
                          </span>
                        </td>
                        <td>{l.email || '—'}</td>
                        <td>{formatDate(l.createdAt)}</td>
                        <td className="nowrap">{formatTime(l.createdAt)}</td>
                        <td>
                          {l.status === 'success' ? (
                            <span className="badge badge-green">
                              <CheckCircle2 size={12} /> Successful
                            </span>
                          ) : (
                            <>
                              <span className="badge badge-danger">
                                <XCircle size={12} /> Failed
                              </span>
                              <span className="cell-sub">{failureReasonLabel(l.failureReason) || 'Rejected'}</span>
                            </>
                          )}
                        </td>
                        <td>
                          {l.session ? (
                            <>
                              <span className="session-line">
                                {l.session.active ? (
                                  <>
                                    <span className="live-dot live-dot-green" /> Active session
                                  </>
                                ) : l.session.ended ? (
                                  'Session ended'
                                ) : (
                                  'Session expired'
                                )}
                              </span>
                              <span className="cell-sub">
                                Started {formatTime(l.session.startedAt)} · last activity {formatRelative(l.session.lastActivityAt)}
                                {l.session.remember ? ' · remembered device' : ''}
                              </span>
                            </>
                          ) : (
                            <span className="muted">No session created</span>
                          )}
                        </td>
                        <td>
                          <span>{l.device || 'Unknown device'}</span>
                          <span className="cell-sub">{l.ip || 'IP unavailable'}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination pagination={data.pagination} onChange={setPage} />
          </>
        )}
      </div>

      <p className="admin-footnote">
        <Clock size={14} /> Timestamps are shown in your local time. {summary ? `${pluralize(summary.total, 'record')} in the selected range.` : ''} Passwords, session tokens and
        security answers are never stored in or exposed by this log.
      </p>
    </div>
  );
}
