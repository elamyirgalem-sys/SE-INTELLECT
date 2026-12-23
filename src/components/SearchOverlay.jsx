import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Search, X, FileText, NotebookPen, ListChecks, Sigma, BookMarked, CornerDownLeft, BookOpen } from 'lucide-react';
import { api } from '../lib/api.js';
import { useBodyLock, useDebounced, useOnEscape } from '../lib/hooks.js';
import { Icon } from '../lib/icons.js';
import MathText from './MathText.jsx';

const GROUPS = [
  ['resources', 'Resources', FileText],
  ['topics', 'Topics & revision notes', NotebookPen],
  ['subjects', 'Subjects', BookOpen],
  ['questions', 'Practice questions', ListChecks],
  ['formulas', 'Formulas', Sigma],
  ['definitions', 'Definitions', BookMarked],
];

const SUGGESTIONS = ['Quadratic equations', 'Trigonometry', 'Cells', 'Moles', 'Demand and supply', 'Vectors', 'Past papers'];

export default function SearchOverlay({ open, onClose }) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const debounced = useDebounced(q.trim(), 220);
  const [state, setState] = useState({ loading: false, data: null, error: null });
  const inputRef = useRef(null);
  useBodyLock(open);
  useOnEscape(onClose, open);

  useEffect(() => {
    if (open) {
      setQ('');
      setState({ loading: false, data: null, error: null });
      const t = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    if (!open || debounced.length < 2) {
      setState({ loading: false, data: null, error: null });
      return undefined;
    }
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .get(`/search?q=${encodeURIComponent(debounced)}&limit=4`)
      .then((data) => {
        if (alive) setState({ loading: false, data, error: null });
      })
      .catch((err) => {
        if (alive) setState({ loading: false, data: null, error: err });
      });
    return () => {
      alive = false;
    };
  }, [debounced, open]);

  if (!open) return null;

  const go = (url) => {
    onClose();
    navigate(url);
  };

  const submit = () => {
    const term = q.trim();
    if (term.length >= 2) go(`/search?q=${encodeURIComponent(term)}`);
  };

  const data = state.data;
  const hasResults = data && data.total > 0;
  const showEmpty = data && data.total === 0 && debounced.length >= 2 && !state.loading;

  return createPortal(
    <div
      className="search-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Search SE-INTELLECT"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="search-panel">
        <div className="search-panel-head">
          <Search size={20} className="search-panel-icon" />
          <input
            ref={inputRef}
            className="search-panel-input"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit();
            }}
            placeholder="Search subjects, topics, notes, past papers, questions, formulas, definitions…"
            aria-label="Search"
            autoComplete="off"
          />
          <button type="button" className="search-esc" onClick={onClose} aria-label="Close search">
            Esc
          </button>
        </div>

        <div className="search-panel-body">
          {q.trim().length < 2 && (
            <div className="search-suggest">
              <p className="search-suggest-title">Popular searches</p>
              <div className="row wrap" style={{ '--gap': '8px' }}>
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" className="chip" onClick={() => setQ(s)}>
                    <Search size={13} /> {s}
                  </button>
                ))}
              </div>
              <p className="hint mt-2">Type at least two characters to see instant results across the whole library.</p>
            </div>
          )}

          {state.loading && (
            <div className="search-loading">
              <span className="spinner" /> Searching…
            </div>
          )}

          {state.error && <div className="alert alert-error">{state.error.message}</div>}

          {showEmpty && (
            <div className="search-empty">
              <p className="strong">No results for “{data.query}”</p>
              <p className="hint">Try a different keyword, check your spelling, or browse the subjects page.</p>
            </div>
          )}

          {hasResults &&
            GROUPS.map(([key, label, GroupIcon]) => {
              const items = data.groups[key] || [];
              if (!items.length) return null;
              return (
                <div key={key} className="search-group">
                  <p className="search-group-title">
                    <GroupIcon size={14} /> {label}
                    <span className="search-group-count">{items.length}</span>
                  </p>
                  {items.map((item, idx) => (
                    <button key={`${key}-${idx}`} type="button" className="search-result" onClick={() => go(item.url)}>
                      <span className="search-result-icon">
                        {key === 'formulas' ? (
                          <Sigma size={17} />
                        ) : key === 'questions' ? (
                          <ListChecks size={17} />
                        ) : key === 'resources' ? (
                          <FileText size={17} />
                        ) : key === 'definitions' ? (
                          <BookMarked size={17} />
                        ) : (
                          <Icon name={item.icon || 'BookOpen'} size={17} />
                        )}
                      </span>
                      <span className="grow">
                        {key === 'formulas' ? (
                          <span className="search-result-title">
                            {item.title} — <MathText text={`$${item.latex}$`} />
                          </span>
                        ) : (
                          <span className="search-result-title">{item.title}</span>
                        )}
                        <span className="search-result-sub">{item.subtitle}</span>
                      </span>
                    </button>
                  ))}
                </div>
              );
            })}
        </div>

        <div className="search-panel-foot">
          <span className="row" style={{ '--gap': '6px' }}>
            <CornerDownLeft size={14} /> Press Enter to see all results
          </span>
          <button type="button" className="link-btn" onClick={onClose}>
            <X size={14} /> Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
