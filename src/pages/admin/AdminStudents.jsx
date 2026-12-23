import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowUpDown, Eye, Search, UserCheck, UserX, Users, X } from 'lucide-react';
import { buildQuery } from '../../lib/api.js';
import { useApi, useDebounced, usePageTitle } from '../../lib/hooks.js';
import { formatDate, formatDateTime, formatRelative } from '../../lib/format.js';
import { EmptyState, ErrorBlock, LoadingBlock, Pagination, Avatar } from '../../components/Ui.jsx';
import { AdminHead, statusBadge } from './AdminUi.jsx';
import StudentDetailsModal from './StudentDetailsModal.jsx';

const SORTS = [
  { value: 'registered_desc', label: 'Newest registration first' },
  { value: 'registered_asc', label: 'Oldest registration first' },
  { value: 'last_login_desc', label: 'Most recent login first' },
  { value: 'last_login_asc', label: 'Least recent login first' },
  { value: 'name_asc', label: 'Name A → Z' },
  { value: 'name_desc', label: 'Name Z → A' },
];

export default function AdminStudents() {
  usePageTitle('Registered Students');
  const [search, setSearch] = useState('');
  const [curriculum, setCurriculum] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('registered_desc');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const debouncedSearch = useDebounced(search, 300);

  const query = buildQuery({ search: debouncedSearch, curriculum, status, sort, page, pageSize: 10 });
  const { data, loading, error, reload } = useApi(`/admin/students${query}`, [query]);
  const { data: meta } = useApi('/meta');

  const hasFilters = !!(search || curriculum || status || sort !== 'registered_desc');
  const clearFilters = () => {
    setSearch('');
    setCurriculum('');
    setStatus('');
    setSort('registered_desc');
    setPage(1);
  };

  const items = data?.items || [];
  const summary = data?.summary;

  return (
    <div className="admin-page">
      <AdminHead title="Registered Students" subtitle="Every student account on SE-INTELLECT, with curriculum, registration date, last login and account status.">
        <Link to="/admin/progress" className="btn btn-secondary btn-sm">
          <Activity size={15} /> Student progress
        </Link>
      </AdminHead>

      {summary && (
        <div className="admin-stats admin-stats-4">
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-green">
                <Users size={19} />
              </span>
              <span className="admin-stat-label">Total students</span>
            </div>
            <div className="admin-stat-value">{summary.total}</div>
            <div className="admin-stat-hint">All registered student accounts</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-soft">
                <UserCheck size={19} />
              </span>
              <span className="admin-stat-label">Active accounts</span>
            </div>
            <div className="admin-stat-value">{summary.active}</div>
            <div className="admin-stat-hint">Can sign in and study</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-warn">
                <UserX size={19} />
              </span>
              <span className="admin-stat-label">Suspended</span>
            </div>
            <div className="admin-stat-value">{summary.suspended}</div>
            <div className="admin-stat-hint">Blocked from signing in</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-green">
                <Activity size={19} />
              </span>
              <span className="admin-stat-label">Online now</span>
            </div>
            <div className="admin-stat-value">{summary.online}</div>
            <div className="admin-stat-hint">Matched by current filters</div>
          </div>
        </div>
      )}

      <div className="admin-panel">
        <div className="admin-toolbar">
          <div className="input-wrap admin-search">
            <Search size={16} className="input-icon" />
            <input
              className="input input-sm"
              type="search"
              placeholder="Search by name, email or student ID…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Search students"
            />
          </div>
          <select
            className="select select-sm"
            value={curriculum}
            onChange={(e) => {
              setCurriculum(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by curriculum"
          >
            <option value="">All curricula</option>
            {(meta?.curricula || []).map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            className="select select-sm"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by account status"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
          <div className="input-wrap admin-sort">
            <ArrowUpDown size={15} className="input-icon" />
            <select
              className="select select-sm"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort students"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          {hasFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              <X size={15} /> Clear
            </button>
          )}
        </div>

        {loading && !data && <LoadingBlock label="Loading registered students…" />}
        {error && <ErrorBlock error={error} onRetry={reload} title="We could not load registered students" />}

        {data && (
          <>
            {items.length === 0 ? (
              <EmptyState icon={Users} title={hasFilters ? 'No students match these filters' : 'No students have registered yet'}>
                {hasFilters
                  ? 'Try a different search term or clear the filters to see every registered student.'
                  : 'As soon as a student creates an account it will appear here automatically.'}
              </EmptyState>
            ) : (
              <div className="table-wrap">
                <table className="data admin-table">
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Full name</th>
                      <th>Email</th>
                      <th>Curriculum</th>
                      <th>Registration date</th>
                      <th>Last login</th>
                      <th>Account status</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <span className="mono-id">{s.studentCode || `#${s.id}`}</span>
                        </td>
                        <td>
                          <div className="admin-person-cell">
                            <Avatar name={s.fullName} size="sm" />
                            <div>
                              <strong>{s.fullName}</strong>
                              {s.online && (
                                <span className="cell-sub online-sub">
                                  <span className="live-dot live-dot-green" /> Online now
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>{s.email}</td>
                        <td>
                          {s.curriculum ? (
                            <>
                              <span className="badge badge-soft">{s.curriculum.shortName}</span>
                              {s.qualification && <span className="cell-sub">{s.qualification.name}</span>}
                            </>
                          ) : (
                            <span className="muted">Not selected</span>
                          )}
                        </td>
                        <td title={formatDateTime(s.registrationDate)}>{formatDate(s.registrationDate)}</td>
                        <td>
                          {s.lastLoginAt ? (
                            <>
                              <span>{formatRelative(s.lastLoginAt)}</span>
                              <span className="cell-sub">{formatDateTime(s.lastLoginAt)}</span>
                            </>
                          ) : (
                            <span className="muted">Never</span>
                          )}
                        </td>
                        <td>
                          <span className={`badge ${statusBadge(s.status)}`}>{s.status === 'active' ? 'Active' : 'Suspended'}</span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button type="button" className="btn btn-secondary btn-xs" onClick={() => setSelectedId(s.id)}>
                              <Eye size={14} /> View profile
                            </button>
                          </div>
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

      <StudentDetailsModal studentId={selectedId} open={!!selectedId} onClose={() => setSelectedId(null)} onChanged={reload} />
    </div>
  );
}
