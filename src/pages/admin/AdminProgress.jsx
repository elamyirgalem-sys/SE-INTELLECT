import { useState } from 'react';
import { Activity, BarChart3, BookOpenCheck, Eye, Search, Target, TrendingUp, Users, X } from 'lucide-react';
import { buildQuery } from '../../lib/api.js';
import { useApi, useDebounced, usePageTitle } from '../../lib/hooks.js';
import { formatRelative, pluralize } from '../../lib/format.js';
import { Avatar, EmptyState, ErrorBlock, LoadingBlock, Pagination } from '../../components/Ui.jsx';
import { AdminHead } from './AdminUi.jsx';
import StudentDetailsModal from './StudentDetailsModal.jsx';

function scoreBadge(score) {
  if (score === null || score === undefined) return 'badge-muted';
  if (score >= 70) return 'badge-green';
  if (score >= 50) return 'badge-warning';
  return 'badge-danger';
}

export default function AdminProgress() {
  usePageTitle('Student Progress');
  const [search, setSearch] = useState('');
  const [curriculum, setCurriculum] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const debouncedSearch = useDebounced(search, 300);

  const query = buildQuery({ search: debouncedSearch, curriculum, page, pageSize: 12 });
  const { data, loading, error, reload } = useApi(`/admin/progress${query}`, [query]);
  const { data: meta } = useApi('/meta');

  const items = data?.items || [];
  const summary = data?.summary;
  const hasFilters = !!(search || curriculum);

  return (
    <div className="admin-page">
      <AdminHead title="Student Progress" subtitle="Topic completion and practice exam performance across every registered student, so you can see who is engaging and who may need support." />

      {summary && (
        <div className="admin-stats admin-stats-6">
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-green">
                <Users size={19} />
              </span>
              <span className="admin-stat-label">Learners</span>
            </div>
            <div className="admin-stat-value">{summary.learners}</div>
            <div className="admin-stat-hint">Registered students</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-soft">
                <Activity size={19} />
              </span>
              <span className="admin-stat-label">Active this week</span>
            </div>
            <div className="admin-stat-value">{summary.activeThisWeek}</div>
            <div className="admin-stat-hint">Any learning activity in 7 days</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-green">
                <Target size={19} />
              </span>
              <span className="admin-stat-label">Average topic progress</span>
            </div>
            <div className="admin-stat-value">{summary.averageProgress}%</div>
            <div className="admin-stat-hint">Completed topics ÷ selected topics</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-soft">
                <TrendingUp size={19} />
              </span>
              <span className="admin-stat-label">Average exam score</span>
            </div>
            <div className="admin-stat-value">{summary.averageScore !== null ? `${summary.averageScore}%` : '—'}</div>
            <div className="admin-stat-hint">Across all practice attempts</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-green">
                <BarChart3 size={19} />
              </span>
              <span className="admin-stat-label">Practice attempts</span>
            </div>
            <div className="admin-stat-value">{summary.totalAttempts}</div>
            <div className="admin-stat-hint">Submitted practice &amp; exam sessions</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-soft">
                <BookOpenCheck size={19} />
              </span>
              <span className="admin-stat-label">Topics completed</span>
            </div>
            <div className="admin-stat-value">{summary.topicsCompleted}</div>
            <div className="admin-stat-hint">Marked complete by students</div>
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
              aria-label="Search student progress"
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
          {hasFilters && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setSearch('');
                setCurriculum('');
                setPage(1);
              }}
            >
              <X size={15} /> Clear
            </button>
          )}
          <span className="admin-toolbar-note">Sorted by topic progress, then practice attempts</span>
        </div>

        {loading && !data && <LoadingBlock label="Loading student progress…" />}
        {error && <ErrorBlock error={error} onRetry={reload} title="We could not load student progress" />}

        {data && (
          <>
            {items.length === 0 ? (
              <EmptyState icon={TrendingUp} title={hasFilters ? 'No students match these filters' : 'No student progress to show yet'}>
                {hasFilters ? 'Try a different search term or clear the filters.' : 'Progress appears here as students complete topics and practise exams.'}
              </EmptyState>
            ) : (
              <div className="table-wrap">
                <table className="data admin-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Curriculum</th>
                      <th>Subjects</th>
                      <th>Topic progress</th>
                      <th>Practice exams</th>
                      <th>Average score</th>
                      <th>Last active</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <div className="admin-person-cell">
                            <Avatar name={s.fullName} size="sm" />
                            <div>
                              <strong>{s.fullName}</strong>
                              <span className="cell-sub">
                                {s.studentCode || `#${s.id}`} · {s.email}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>{s.curriculum ? <span className="badge badge-soft">{s.curriculum.shortName}</span> : <span className="muted">Not selected</span>}</td>
                        <td>{pluralize(s.subjectCount, 'subject')}</td>
                        <td>
                          <div className="admin-progress-cell">
                            <div className="progress thin">
                              <span style={{ width: `${s.progressPercent}%` }} />
                            </div>
                            <span className="tiny muted nowrap">
                              {s.completedTopics}/{s.totalTopics} · {s.progressPercent}%
                            </span>
                          </div>
                        </td>
                        <td>{s.attempts}</td>
                        <td>
                          {s.avgScore !== null && s.avgScore !== undefined ? (
                            <span className={`badge ${scoreBadge(s.avgScore)}`}>{s.avgScore}%</span>
                          ) : (
                            <span className="muted">No attempts</span>
                          )}
                        </td>
                        <td>
                          {s.lastActiveAt ? (
                            <>
                              <span>{formatRelative(s.lastActiveAt)}</span>
                              {s.activeThisWeek && <span className="cell-sub online-sub">Active this week</span>}
                            </>
                          ) : (
                            <span className="muted">No activity yet</span>
                          )}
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
