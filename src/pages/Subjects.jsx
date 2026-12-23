import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X, BookOpen } from 'lucide-react';
import { useApi, usePageTitle } from '../lib/hooks.js';
import SubjectCard from '../components/SubjectCard.jsx';
import { LoadingBlock, ErrorBlock, EmptyState } from '../components/Ui.jsx';

export default function Subjects() {
  usePageTitle('Subjects');
  const [params, setParams] = useSearchParams();
  const curriculum = params.get('curriculum') || '';
  const [query, setQuery] = useState('');
  const { data, loading, error, reload } = useApi('/subjects');
  const { data: meta } = useApi('/meta');

  const subjects = data?.subjects || [];
  const curricula = meta?.curricula || [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects.filter((s) => {
      if (curriculum && !s.curricula.some((c) => c.code === curriculum)) return false;
      if (!q) return true;
      return `${s.name} ${s.tagline} ${s.description}`.toLowerCase().includes(q);
    });
  }, [subjects, curriculum, query]);

  const setCurriculum = (code) => {
    const next = new URLSearchParams(params);
    if (code) next.set('curriculum', code);
    else next.delete('curriculum');
    setParams(next, { replace: true });
  };

  const activeCurriculum = curricula.find((c) => c.code === curriculum);

  return (
    <div className="page">
      <div className="container">
        <header className="page-head">
          <span className="eyebrow">Subjects</span>
          <h1>Explore our subjects</h1>
          <p className="lead">
            {activeCurriculum
              ? `Showing subjects for ${activeCurriculum.name} (${activeCurriculum.qualifications.map((q) => q.name).join(', ')}).`
              : 'Twelve subjects, each broken down into clear topics with revision notes, exam-style questions and resources for Cambridge International and UNEB.'}
          </p>
        </header>

        <div className="filter-bar card">
          <div className="input-wrap grow" style={{ minWidth: 220 }}>
            <Search size={17} className="input-icon" />
            <input
              className="input has-action"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subjects, e.g. Mathematics, Economics…"
              aria-label="Search subjects"
            />
            {query && (
              <button type="button" className="input-action" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </div>
          <div className="row wrap" style={{ '--gap': '8px' }}>
            <button type="button" className={`chip${curriculum === '' ? ' active' : ''}`} onClick={() => setCurriculum('')}>
              All curricula
            </button>
            {curricula.map((c) => (
              <button key={c.code} type="button" className={`chip${curriculum === c.code ? ' active' : ''}`} onClick={() => setCurriculum(c.code)}>
                {c.shortName || c.name}
              </button>
            ))}
          </div>
        </div>

        {loading && !data ? (
          <LoadingBlock label="Loading subjects…" />
        ) : error ? (
          <ErrorBlock error={error} onRetry={reload} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No subjects match your search"
            action={
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setQuery('');
                  setCurriculum('');
                }}
              >
                Clear filters
              </button>
            }
          >
            Try a different keyword or view all curricula.
          </EmptyState>
        ) : (
          <>
            <p className="result-count">
              Showing <strong>{filtered.length}</strong> of {subjects.length} subjects
            </p>
            <div className="subject-grid">
              {filtered.map((s) => (
                <SubjectCard key={s.slug} subject={s} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
