import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Download, ListChecks, NotebookPen, Search, Sigma, X, NotebookText } from 'lucide-react';
import { useApi, usePageTitle } from '../lib/hooks.js';
import { Icon } from '../lib/icons.js';
import { LoadingBlock, ErrorBlock, EmptyState } from '../components/Ui.jsx';

export default function RevisionNotes() {
  usePageTitle('Revision Notes');
  const { data, loading, error, reload } = useApi('/topics');
  const { data: meta } = useApi('/meta');
  const [query, setQuery] = useState('');
  const [curriculum, setCurriculum] = useState('');
  const [subject, setSubject] = useState('');

  const topics = data?.topics || [];
  const curricula = meta?.curricula || [];

  const subjectOptions = useMemo(() => {
    const map = new Map();
    for (const t of topics) if (!map.has(t.subject.slug)) map.set(t.subject.slug, t.subject);
    return [...map.values()];
  }, [topics]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return topics.filter((t) => {
      if (curriculum && !t.curricula.some((c) => c.code === curriculum)) return false;
      if (subject && t.subject.slug !== subject) return false;
      if (!q) return true;
      return `${t.title} ${t.summary} ${t.subject.name}`.toLowerCase().includes(q);
    });
  }, [topics, curriculum, subject, query]);

  const hasFilters = !!(query || curriculum || subject);

  return (
    <div className="page">
      <div className="container">
        <header className="page-head">
          <span className="eyebrow">Revision notes</span>
          <h1>Revision Notes Library</h1>
          <p className="lead">
            Clear, structured notes for every topic — definitions, key points, formulas, worked examples, common mistakes and exam tips. Search the
            library, read online, or download any topic as a PDF.
          </p>
        </header>

        <div className="filter-bar card">
          <div className="input-wrap grow" style={{ minWidth: 230 }}>
            <Search size={17} className="input-icon" />
            <input
              className="input has-action"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes, e.g. quadratic equations, osmosis, elasticity…"
              aria-label="Search revision notes"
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
          <select className="select select-sm" value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Filter by subject" style={{ maxWidth: 230 }}>
            <option value="">All subjects</option>
            {subjectOptions.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="row between wrap result-bar">
          <p className="result-count">
            <strong>{filtered.length}</strong> of {topics.length} topics
          </p>
          {hasFilters && (
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                setQuery('');
                setCurriculum('');
                setSubject('');
              }}
            >
              <X size={14} /> Clear filters
            </button>
          )}
        </div>

        {loading && !data ? (
          <LoadingBlock label="Loading revision notes…" />
        ) : error ? (
          <ErrorBlock error={error} onRetry={reload} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={NotebookText}
            title="No topics match your search"
            action={
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setQuery('');
                  setCurriculum('');
                  setSubject('');
                }}
              >
                Clear filters
              </button>
            }
          >
            Try a different keyword or choose another subject.
          </EmptyState>
        ) : (
          <div className="note-grid">
            {filtered.map((t) => (
              <article key={t.id} className="note-card card card-hover" style={{ '--sc': t.subject.color }}>
                <div className="note-top">
                  <span className="subject-icon subject-icon-sm">
                    <Icon name={t.subject.icon} size={18} />
                  </span>
                  <span className="note-subject">{t.subject.name}</span>
                  <span className="badge badge-outline">{t.difficulty}</span>
                </div>
                <h3>
                  <Link to={t.url}>{t.title}</Link>
                </h3>
                <p className="note-summary">{t.summary}</p>
                <div className="note-counts">
                  <span>
                    <BookOpen size={14} /> {t.counts.definitions} definitions
                  </span>
                  <span>
                    <Sigma size={14} /> {t.counts.formulas} formulas
                  </span>
                  <span>
                    <NotebookPen size={14} /> {t.counts.workedExamples} worked examples
                  </span>
                  <span>
                    <ListChecks size={14} /> {t.counts.questions} questions
                  </span>
                </div>
                <div className="note-foot">
                  <Link to={t.url} className="link-arrow">
                    Read notes <ArrowRight size={15} />
                  </Link>
                  <a href={`${t.notesPdfUrl}?download=1`} className="link-btn" target="_blank" rel="noreferrer">
                    <Download size={15} /> Download PDF
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
