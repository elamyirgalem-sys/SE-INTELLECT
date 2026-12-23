import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, FileText, NotebookPen, ListChecks, Sigma, BookMarked, BookOpen, Lock, ArrowRight } from 'lucide-react';
import { api } from '../lib/api.js';
import { useDebounced, usePageTitle } from '../lib/hooks.js';
import { Icon } from '../lib/icons.js';
import MathText from '../components/MathText.jsx';
import { LoadingBlock } from '../components/Ui.jsx';

const GROUPS = [
  ['resources', 'Resources', FileText],
  ['topics', 'Topics & revision notes', NotebookPen],
  ['subjects', 'Subjects', BookOpen],
  ['questions', 'Practice questions', ListChecks],
  ['formulas', 'Formulas', Sigma],
  ['definitions', 'Definitions', BookMarked],
];

const SUGGESTIONS = ['Quadratic equations', 'Trigonometry', 'Cells', 'Moles', 'Demand and supply', 'Vectors', 'Probability', 'Past papers'];

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const urlQuery = params.get('q') || '';
  const [input, setInput] = useState(urlQuery);
  const debounced = useDebounced(input.trim(), 280);
  const [state, setState] = useState({ loading: false, data: null, error: null });
  usePageTitle(urlQuery ? `Search: ${urlQuery}` : 'Search');

  useEffect(() => {
    setInput(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (debounced !== urlQuery) {
      const next = new URLSearchParams(params);
      if (debounced) next.set('q', debounced);
      else next.delete('q');
      setParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  useEffect(() => {
    if (urlQuery.trim().length < 2) {
      setState({ loading: false, data: null, error: null });
      return undefined;
    }
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .get(`/search?q=${encodeURIComponent(urlQuery)}&limit=20`)
      .then((data) => {
        if (alive) setState({ loading: false, data, error: null });
      })
      .catch((err) => {
        if (alive) setState({ loading: false, data: null, error: err });
      });
    return () => {
      alive = false;
    };
  }, [urlQuery]);

  const data = state.data;
  const total = data?.total || 0;

  return (
    <div className="page">
      <div className="container">
        <header className="page-head">
          <span className="eyebrow">Search</span>
          <h1>Search everything on SE-INTELLECT</h1>
          <p className="lead">Subjects, topics, revision notes, past papers, questions, formulas and definitions — all in one place.</p>
        </header>

        <form
          className="search-page-bar card"
          onSubmit={(e) => {
            e.preventDefault();
            const term = input.trim();
            const next = new URLSearchParams(params);
            if (term) next.set('q', term);
            else next.delete('q');
            setParams(next, { replace: true });
          }}
        >
          <Search size={20} />
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="What would you like to revise?"
            aria-label="Search"
            autoFocus
          />
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>

        {urlQuery.trim().length < 2 ? (
          <div className="search-page-suggest">
            <p className="strong">Popular searches</p>
            <div className="row wrap mt-1" style={{ '--gap': '8px' }}>
              {SUGGESTIONS.map((s) => (
                <Link key={s} to={`/search?q=${encodeURIComponent(s)}`} className="chip">
                  <Search size={13} /> {s}
                </Link>
              ))}
            </div>
          </div>
        ) : state.loading && !data ? (
          <LoadingBlock label={`Searching for “${urlQuery}”…`} />
        ) : state.error ? (
          <div className="alert alert-error mt-3">{state.error.message}</div>
        ) : data && total === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">
              <Search size={26} />
            </span>
            <h3>No results for “{data.query}”</h3>
            <p>Try a different keyword, check your spelling, or browse subjects and revision notes instead.</p>
            <div className="row wrap center mt-1" style={{ '--gap': '8px' }}>
              <Link to="/subjects" className="btn btn-secondary btn-sm">
                Browse subjects
              </Link>
              <Link to="/revision-notes" className="btn btn-secondary btn-sm">
                Revision notes
              </Link>
            </div>
          </div>
        ) : data ? (
          <>
            <p className="result-count mt-3">
              <strong>{total}</strong> results for “{data.query}”
            </p>

            <div className="search-results">
              {GROUPS.map(([key, label, GroupIcon]) => {
                const items = data.groups[key] || [];
                if (!items.length) return null;
                return (
                  <section key={key} className="search-section card">
                    <div className="search-section-head">
                      <h2>
                        <GroupIcon size={18} /> {label}
                      </h2>
                      <span className="badge badge-soft">{items.length}</span>
                    </div>
                    <ul className="search-section-list">
                      {items.map((item, idx) => (
                        <li key={`${key}-${idx}`}>
                          {key === 'resources' ? (
                            <Link to={item.url} className="search-row">
                              <span className="search-result-icon">
                                <FileText size={18} />
                              </span>
                              <span className="grow">
                                <span className="search-row-title">{item.title}</span>
                                <span className="search-row-sub">{item.subtitle}</span>
                                {item.snippet && <span className="search-row-snippet">{item.snippet}</span>}
                              </span>
                              {item.canAccess === false ? (
                                <span className="badge badge-warning">
                                  <Lock size={11} /> {item.lockReason}
                                </span>
                              ) : (
                                <ArrowRight size={17} className="search-row-go" />
                              )}
                            </Link>
                          ) : key === 'formulas' ? (
                            <Link to={item.url} className="search-row">
                              <span className="search-result-icon">
                                <Sigma size={18} />
                              </span>
                              <span className="grow">
                                <span className="search-row-title">
                                  {item.title} — <MathText text={`$${item.latex}$`} />
                                </span>
                                <span className="search-row-sub">{item.subtitle}</span>
                                {item.note && <span className="search-row-snippet">{item.note}</span>}
                              </span>
                              <ArrowRight size={17} className="search-row-go" />
                            </Link>
                          ) : key === 'definitions' ? (
                            <Link to={item.url} className="search-row">
                              <span className="search-result-icon">
                                <BookMarked size={18} />
                              </span>
                              <span className="grow">
                                <span className="search-row-title">{item.title}</span>
                                <span className="search-row-sub">{item.subtitle}</span>
                                <span className="search-row-snippet">{item.meaning}</span>
                              </span>
                              <ArrowRight size={17} className="search-row-go" />
                            </Link>
                          ) : (
                            <Link to={item.url} className="search-row">
                              <span className="search-result-icon">
                                {key === 'questions' ? <ListChecks size={18} /> : key === 'subjects' ? <BookOpen size={18} /> : <Icon name={item.icon || 'BookOpen'} size={18} />}
                              </span>
                              <span className="grow">
                                <span className="search-row-title">{item.title}</span>
                                <span className="search-row-sub">{item.subtitle}</span>
                                {item.snippet && <span className="search-row-snippet">{item.snippet}</span>}
                              </span>
                              <ArrowRight size={17} className="search-row-go" />
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
