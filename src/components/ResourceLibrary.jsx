import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X, SlidersHorizontal, FolderOpen, RefreshCw } from 'lucide-react';
import { buildQuery } from '../lib/api.js';
import { useApi, useDebounced, usePageTitle } from '../lib/hooks.js';
import { useAuth } from '../context/AuthContext.jsx';
import ResourceCard from './ResourceCard.jsx';
import ResourceViewer from './ResourceViewer.jsx';
import { LoadingBlock, ErrorBlock, EmptyState, Pagination } from './Ui.jsx';

const PAGE_SIZE = 8;

export default function ResourceLibrary({ eyebrow, title, lead, note, fixedCategory = '', excludeCategory = '', categoryChips = null }) {
  usePageTitle(title);
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const [searchInput, setSearchInput] = useState(params.get('q') || '');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounced(searchInput, 350);

  const openId = params.get('open');
  const get = (key) => params.get(key) || '';
  const q = get('q');
  const category = get('category');
  const curriculum = get('curriculum');
  const qualification = get('qualification');
  const subject = get('subject');
  const year = get('year');
  const session = get('session');
  const paperNumber = get('paperNumber');
  const board = get('board');

  const updateParams = (changes) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete('open');
    setParams(next, { replace: true });
    setPage(1);
  };

  useEffect(() => {
    if (debouncedSearch !== q) updateParams({ q: debouncedSearch });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const apiQuery = buildQuery({
    category: fixedCategory || category,
    excludeCategory,
    subject,
    curriculum,
    qualification,
    year,
    session,
    paperNumber,
    board,
    search: q,
  });

  const { data, loading, error, reload } = useApi(`/resources${apiQuery}`, [user?.id]);
  const { data: filters } = useApi(`/resources/filters${fixedCategory ? `?category=${fixedCategory}` : ''}`);
  const { data: meta } = useApi('/meta');
  const { data: subjectsData } = useApi('/subjects');

  const items = data?.items || [];
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = items.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const curricula = meta?.curricula || [];
  const qualifications = useMemo(() => {
    if (curriculum) {
      const c = curricula.find((x) => x.code === curriculum);
      return c ? c.qualifications.map((x) => ({ code: x.code, name: x.name })) : [];
    }
    return curricula.flatMap((c) => c.qualifications.map((x) => ({ code: x.code, name: x.name })));
  }, [curricula, curriculum]);

  const subjects = subjectsData?.subjects || [];
  const activeFilterCount = [curriculum, qualification, subject, year, session, paperNumber, board, category].filter(Boolean).length + (q ? 1 : 0);

  const clearFilters = () => {
    setSearchInput('');
    const next = new URLSearchParams();
    if (openId) next.set('open', openId);
    setParams(next, { replace: true });
    setPage(1);
  };

  const openViewer = (res) => updateParams({ open: res.id });
  const closeViewer = () => {
    const next = new URLSearchParams(params);
    next.delete('open');
    setParams(next, { replace: true });
  };

  return (
    <div className="page">
      <div className="container">
        <header className="page-head">
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p className="lead">{lead}</p>
          {note && (
            <p className="page-note">
              <SlidersHorizontal size={15} /> {note}
            </p>
          )}
        </header>

        <div className="filter-bar card filter-bar-lg">
          <div className="filter-search">
            <div className="input-wrap">
              <Search size={17} className="input-icon" />
              <input
                className="input has-action"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by title, description or subject…"
                aria-label="Search resources"
              />
              {searchInput && (
                <button type="button" className="input-action" onClick={() => setSearchInput('')} aria-label="Clear search">
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          <div className="filter-grid">
            <label className="field">
              <span className="label">Curriculum</span>
              <select
                className="select select-sm"
                value={curriculum}
                onChange={(e) => {
                  const next = e.target.value;
                  const nextParams = new URLSearchParams(params);
                  if (next) nextParams.set('curriculum', next);
                  else nextParams.delete('curriculum');
                  // Qualification depends on curriculum, so reset it when the curriculum changes.
                  nextParams.delete('qualification');
                  nextParams.delete('open');
                  setParams(nextParams, { replace: true });
                  setPage(1);
                }}
              >
                <option value="">All curricula</option>
                {curricula.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="label">Qualification</span>
              <select className="select select-sm" value={qualification} onChange={(e) => updateParams({ qualification: e.target.value })}>
                <option value="">All qualifications</option>
                {qualifications.map((qq) => (
                  <option key={qq.code} value={qq.code}>
                    {qq.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="label">Subject</span>
              <select className="select select-sm" value={subject} onChange={(e) => updateParams({ subject: e.target.value })}>
                <option value="">All subjects</option>
                {subjects.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>

            {filters?.years?.length > 0 && (
              <label className="field">
                <span className="label">Year</span>
                <select className="select select-sm" value={year} onChange={(e) => updateParams({ year: e.target.value })}>
                  <option value="">All years</option>
                  {filters.years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {filters?.sessions?.length > 0 && (
              <label className="field">
                <span className="label">Session</span>
                <select className="select select-sm" value={session} onChange={(e) => updateParams({ session: e.target.value })}>
                  <option value="">All sessions</option>
                  {filters.sessions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {filters?.paperNumbers?.length > 0 && (
              <label className="field">
                <span className="label">Paper number</span>
                <select className="select select-sm" value={paperNumber} onChange={(e) => updateParams({ paperNumber: e.target.value })}>
                  <option value="">All papers</option>
                  {filters.paperNumbers.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {filters?.boards?.length > 0 && (
              <label className="field">
                <span className="label">Board</span>
                <select className="select select-sm" value={board} onChange={(e) => updateParams({ board: e.target.value })}>
                  <option value="">All boards</option>
                  {filters.boards.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {categoryChips && categoryChips.length > 0 && (
            <div className="row wrap filter-chips" style={{ '--gap': '8px' }}>
              {categoryChips.map((chip) => (
                <button
                  key={chip.code || 'all'}
                  type="button"
                  className={`chip${(category || '') === chip.code ? ' active' : ''}`}
                  onClick={() => updateParams({ category: chip.code })}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="row between wrap result-bar">
          <p className="result-count">
            {loading && !data ? (
              'Searching…'
            ) : (
              <>
                <strong>{items.length}</strong> {items.length === 1 ? 'resource' : 'resources'} found
                {q ? ` for “${q}”` : ''}
              </>
            )}
          </p>
          {activeFilterCount > 0 && (
            <button type="button" className="link-btn" onClick={clearFilters}>
              <RefreshCw size={14} /> Clear all filters ({activeFilterCount})
            </button>
          )}
        </div>

        {loading && !data ? (
          <LoadingBlock label="Loading resources…" />
        ) : error ? (
          <ErrorBlock error={error} onRetry={reload} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No resources match these filters"
            action={
              <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
                Clear all filters
              </button>
            }
          >
            Try removing a filter or searching with a different keyword. New resources are added regularly by administrators.
          </EmptyState>
        ) : (
          <>
            <div className="res-grid">
              {pageItems.map((r) => (
                <ResourceCard key={r.id} resource={r} showSubject onOpen={openViewer} onOpenMarkScheme={openViewer} />
              ))}
            </div>
            {items.length > PAGE_SIZE && (
              <div className="card mt-3" style={{ overflow: 'hidden' }}>
                <Pagination pagination={{ page: currentPage, pageSize: PAGE_SIZE, total: items.length, totalPages }} onChange={setPage} />
              </div>
            )}
          </>
        )}
      </div>

      <ResourceViewer open={!!openId} resourceId={openId ? Number(openId) : null} onClose={closeViewer} />
    </div>
  );
}
