import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, Check, CheckCircle2, ChevronRight, Clock, ClipboardCheck, Download, Eye, EyeOff, Lightbulb,
  ListChecks, NotebookPen, Play, Sigma, Target, XCircle, BadgeCheck, BookOpen, Layers,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/hooks.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Icon } from '../lib/icons.js';
import MathText, { MathFormula } from '../components/MathText.jsx';
import TopicDiagram from '../components/TopicDiagram.jsx';
import { LoadingBlock, ErrorBlock } from '../components/Ui.jsx';

const TYPE_LABEL = { mcq: 'Multiple choice', short: 'Short answer', structured: 'Structured' };

function QuestionCard({ q, index, revealed, onToggle, bookmarked, onBookmark }) {
  const isMcq = q.type === 'mcq';
  return (
    <article className={`question-card${revealed ? ' is-revealed' : ''}`} id={`question-${q.id}`}>
      <div className="q-head">
        <span className="q-num">Q{index + 1}</span>
        <span className="badge badge-outline">{TYPE_LABEL[q.type] || q.type}</span>
        <span className="badge badge-soft capitalize">{q.difficulty}</span>
        <span className="badge badge-green">
          {q.marks} {q.marks === 1 ? 'mark' : 'marks'}
        </span>
        <button
          type="button"
          className={`q-bookmark${bookmarked ? ' active' : ''}`}
          onClick={onBookmark}
          aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark this question'}
          title={bookmarked ? 'Remove bookmark' : 'Bookmark this question'}
        >
          {bookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
        </button>
      </div>

      <MathText as="div" className="q-prompt" text={q.prompt} />

      {isMcq && (
        <div className="q-options">
          {q.options.map((opt, i) => {
            const cls = revealed ? (i === q.correctIndex ? ' is-correct' : ' is-dim') : '';
            return (
              <div key={i} className={`q-option${cls}`}>
                <span className="q-letter">{String.fromCharCode(65 + i)}</span>
                <MathText text={opt} />
                {revealed && i === q.correctIndex && <CheckCircle2 size={17} className="q-correct-icon" />}
              </div>
            );
          })}
        </div>
      )}

      <div className="q-actions">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onToggle}>
          {revealed ? <EyeOff size={15} /> : <Eye size={15} />} {revealed ? 'Hide answer' : 'Show answer'}
        </button>
        {!isMcq && !revealed && <span className="hint">Write your answer on paper first, then compare it with the mark scheme.</span>}
        {isMcq && !revealed && <span className="hint">Choose the option you think is correct, then reveal the answer.</span>}
      </div>

      {revealed && (
        <div className="answer-panel">
          {q.modelAnswer && (
            <div className="ans-block">
              <h4>
                <BadgeCheck size={16} /> Model answer
              </h4>
              <MathText as="p" text={q.modelAnswer} />
            </div>
          )}
          {q.markScheme?.length > 0 && (
            <div className="ans-block">
              <h4>
                <ClipboardCheck size={16} /> Mark scheme
              </h4>
              <ul className="markscheme">
                {q.markScheme.map((p, i) => (
                  <li key={i}>
                    <span className="ms-mark">1</span>
                    <MathText text={p.text} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {q.explanation && (
            <div className="ans-block ans-explain">
              <h4>
                <Lightbulb size={16} /> Explanation
              </h4>
              <MathText as="p" text={q.explanation} />
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default function Topic() {
  const { slug, topicSlug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useApi(`/subjects/${slug}/topics/${topicSlug}`, [user?.id]);
  usePageTitle(data ? `${data.topic.title} · ${data.subject.name}` : 'Revision notes');

  const [completed, setCompleted] = useState(false);
  const [progress, setProgress] = useState({ completed: 0, total: 0, percent: 0 });
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkedQ, setBookmarkedQ] = useState([]);
  const [revealed, setRevealed] = useState({});
  const [busy, setBusy] = useState('');
  const loggedRef = useRef('');

  useEffect(() => {
    if (!data) return;
    setCompleted(!!data.userState?.completed);
    setBookmarked(!!data.userState?.bookmarked);
    setBookmarkedQ(data.userState?.bookmarkedQuestions || []);
    setProgress(data.progress || { completed: 0, total: data.topicTotal, percent: 0 });
    setRevealed({});
  }, [data]);

  // Record that this student viewed the notes (once per topic visit).
  useEffect(() => {
    if (!data || !user) return;
    const key = `${user.id}:${data.topic.id}`;
    if (loggedRef.current === key) return;
    loggedRef.current = key;
    api
      .post('/activity', {
        type: 'view_note',
        refId: data.topic.id,
        meta: { title: data.topic.title, subjectName: data.subject.name, subjectSlug: data.subject.slug, topicSlug: data.topic.slug },
      })
      .catch(() => {});
  }, [data, user]);

  const toc = useMemo(() => {
    if (!data) return [];
    const c = data.topic.content || {};
    return [
      c.overview?.length || true ? ['overview', 'Overview'] : null,
      c.keyPoints?.length ? ['key-points', 'Key points'] : null,
      c.definitions?.length ? ['definitions', 'Definitions'] : null,
      c.formulas?.length ? ['formulas', 'Formulas'] : null,
      c.workedExamples?.length ? ['worked-examples', 'Worked examples'] : null,
      c.commonMistakes?.length ? ['common-mistakes', 'Common mistakes'] : null,
      c.examTips?.length ? ['exam-tips', 'Exam tips'] : null,
      data.questions.length ? ['questions', 'Practice questions'] : null,
    ].filter(Boolean);
  }, [data]);

  const requireAuth = () => {
    if (user) return true;
    toast.info('Sign in to save your progress and bookmarks.');
    navigate('/login', { state: { from: location.pathname } });
    return false;
  };

  if (loading && !data) return <LoadingBlock label="Opening revision notes…" />;
  if (error) {
    return (
      <div className="container page">
        <ErrorBlock error={error} onRetry={reload} title="We could not open this topic" />
      </div>
    );
  }
  if (!data) return null;

  const { subject, topic, questions, prev, next, topicIndex, topicTotal, notesPdfUrl } = data;
  const c = topic.content || {};

  const toggleComplete = async () => {
    if (!requireAuth() || busy) return;
    setBusy('complete');
    try {
      const res = await api.post(`/progress/topics/${topic.id}`, { completed: !completed });
      setCompleted(res.completed);
      setProgress(res.progress);
      toast.success(res.completed ? 'Topic marked as complete. Well done!' : 'Topic marked as not complete.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy('');
    }
  };

  const toggleBookmark = async () => {
    if (!requireAuth() || busy) return;
    setBusy('bookmark');
    try {
      if (bookmarked) {
        await api.del(`/bookmarks/note/${topic.id}`);
        setBookmarked(false);
        toast.success('Note removed from your saved notes.');
      } else {
        await api.post('/bookmarks', { itemType: 'note', itemId: topic.id });
        setBookmarked(true);
        toast.success('Note saved to your dashboard.');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy('');
    }
  };

  const toggleQuestionBookmark = async (qid) => {
    if (!requireAuth()) return;
    const isSaved = bookmarkedQ.includes(qid);
    try {
      if (isSaved) {
        await api.del(`/bookmarks/question/${qid}`);
        setBookmarkedQ((list) => list.filter((x) => x !== qid));
      } else {
        await api.post('/bookmarks', { itemType: 'question', itemId: qid });
        setBookmarkedQ((list) => [...list, qid]);
        toast.success('Question bookmarked.');
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="page topic-page" style={{ '--sc': subject.color }}>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <Link to="/subjects">Subjects</Link>
          <ChevronRight size={14} />
          <Link to={`/subjects/${subject.slug}`}>{subject.name}</Link>
          <ChevronRight size={14} />
          <span>{topic.title}</span>
        </nav>

        <header className="topic-head">
          <div className="row wrap" style={{ '--gap': '8px' }}>
            <span className="badge badge-soft">
              <Icon name={subject.icon} size={13} /> {subject.name}
            </span>
            <span className="badge badge-outline">
              Topic {topicIndex} of {topicTotal}
            </span>
            <span className="badge badge-outline capitalize">{topic.difficulty}</span>
            <span className="badge badge-outline">
              <Clock size={12} /> {topic.estMinutes} min read
            </span>
            <span className="badge badge-outline">
              <ListChecks size={12} /> {questions.length} questions
            </span>
          </div>
          <h1>{topic.title}</h1>
          <p className="lead">{topic.summary}</p>

          <div className="topic-actions">
            <Link to={`/practice?subject=${subject.slug}&topic=${topic.slug}`} className="btn btn-primary">
              <Play size={16} /> Practice this topic
            </Link>
            <button type="button" className={`btn ${completed ? 'btn-soft' : 'btn-secondary'}`} onClick={toggleComplete} disabled={busy === 'complete'}>
              {completed ? <CheckCircle2 size={17} /> : <Check size={17} />} {completed ? 'Completed' : 'Mark as complete'}
            </button>
            <button type="button" className={`btn ${bookmarked ? 'btn-soft' : 'btn-secondary'}`} onClick={toggleBookmark} disabled={busy === 'bookmark'}>
              {bookmarked ? <BookmarkCheck size={17} /> : <Bookmark size={17} />} {bookmarked ? 'Saved' : 'Save note'}
            </button>
            <a href={`${notesPdfUrl}?download=1`} className="btn btn-secondary" target="_blank" rel="noreferrer">
              <Download size={16} /> Download PDF
            </a>
          </div>

          {user && (
            <div className="topic-progress-line">
              <div className="progress thin">
                <span style={{ width: `${progress.total ? Math.round((progress.completed / progress.total) * 100) : 0}%` }} />
              </div>
              <span className="hint">
                {progress.completed} of {progress.total} {subject.name} topics completed
              </span>
            </div>
          )}
        </header>

        <div className="topic-layout">
          <div className="topic-main">
            {/* Overview */}
            <section id="overview" className="topic-section">
              <div className="topic-overview-grid">
                <div className="prose">
                  {(c.overview || []).map((p, i) => (
                    <MathText key={i} as="p" text={p} />
                  ))}
                </div>
                <TopicDiagram type={topic.diagram} title={topic.title} caption="Concept overview" />
              </div>
            </section>

            {/* Key points */}
            {c.keyPoints?.length > 0 && (
              <section id="key-points" className="topic-section">
                <h2 className="topic-h2">
                  <span className="th-ico">
                    <Target size={18} />
                  </span>
                  Key points
                </h2>
                <ul className="keypoints">
                  {c.keyPoints.map((k, i) => (
                    <li key={i}>
                      <CheckCircle2 size={19} />
                      <MathText text={k} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Definitions */}
            {c.definitions?.length > 0 && (
              <section id="definitions" className="topic-section">
                <h2 className="topic-h2">
                  <span className="th-ico">
                    <BookOpen size={18} />
                  </span>
                  Definitions
                </h2>
                <div className="def-grid">
                  {c.definitions.map((d, i) => (
                    <div key={i} className="def-card">
                      <span className="def-label">Definition</span>
                      <h3>{d.term}</h3>
                      <MathText as="p" text={d.meaning} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Formulas */}
            {c.formulas?.length > 0 && (
              <section id="formulas" className="topic-section">
                <h2 className="topic-h2">
                  <span className="th-ico">
                    <Sigma size={18} />
                  </span>
                  Formulas you must know
                </h2>
                <div className="formula-list">
                  {c.formulas.map((f, i) => (
                    <div key={i} className="formula-card">
                      <div className="formula-info">
                        <h3>{f.name}</h3>
                        {f.note && <p>{f.note}</p>}
                      </div>
                      <div className="formula-math">
                        <MathFormula latex={f.latex} display />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Worked examples */}
            {c.workedExamples?.length > 0 && (
              <section id="worked-examples" className="topic-section">
                <h2 className="topic-h2">
                  <span className="th-ico">
                    <NotebookPen size={18} />
                  </span>
                  Worked examples
                </h2>
                <div className="worked-list">
                  {c.workedExamples.map((w, i) => (
                    <article key={i} className="worked-card">
                      <div className="worked-head">
                        <span className="worked-num">{i + 1}</span>
                        <h3>{w.title}</h3>
                      </div>
                      <div className="worked-problem">
                        <span className="worked-label">Question</span>
                        <MathText as="p" text={w.problem} />
                      </div>
                      {w.steps?.length > 0 && (
                        <ol className="worked-steps">
                          {w.steps.map((s, j) => (
                            <li key={j}>
                              <span className="step-num">{j + 1}</span>
                              <MathText text={s} />
                            </li>
                          ))}
                        </ol>
                      )}
                      {w.answer && (
                        <div className="worked-answer">
                          <span className="worked-label">Answer</span>
                          <MathText as="p" text={w.answer} />
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* Common mistakes */}
            {c.commonMistakes?.length > 0 && (
              <section id="common-mistakes" className="topic-section">
                <h2 className="topic-h2">
                  <span className="th-ico th-ico-warn">
                    <XCircle size={18} />
                  </span>
                  Common mistakes to avoid
                </h2>
                <ul className="mistake-list">
                  {c.commonMistakes.map((m, i) => (
                    <li key={i}>
                      <XCircle size={18} />
                      <MathText text={m} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Exam tips */}
            {c.examTips?.length > 0 && (
              <section id="exam-tips" className="topic-section">
                <h2 className="topic-h2">
                  <span className="th-ico th-ico-tip">
                    <Lightbulb size={18} />
                  </span>
                  Exam tips
                </h2>
                <ul className="tip-list">
                  {c.examTips.map((t, i) => (
                    <li key={i}>
                      <Lightbulb size={18} />
                      <MathText text={t} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Practice questions */}
            {questions.length > 0 && (
              <section id="questions" className="topic-section">
                <div className="row between wrap mb-2">
                  <h2 className="topic-h2" style={{ marginBottom: 0 }}>
                    <span className="th-ico">
                      <ListChecks size={18} />
                    </span>
                    Practice questions
                  </h2>
                  <Link to={`/practice?subject=${subject.slug}&topic=${topic.slug}`} className="link-arrow">
                    Try them with instant marking <ArrowRight size={15} />
                  </Link>
                </div>
                <p className="muted small mb-2">
                  {questions.length} exam-style questions on this topic. Reveal each answer to see the model answer, mark scheme and explanation.
                </p>
                <div className="stack" style={{ '--gap': '16px' }}>
                  {questions.map((q, i) => (
                    <QuestionCard
                      key={q.id}
                      q={q}
                      index={i}
                      revealed={!!revealed[q.id]}
                      onToggle={() => setRevealed((r) => ({ ...r, [q.id]: !r[q.id] }))}
                      bookmarked={bookmarkedQ.includes(q.id)}
                      onBookmark={() => toggleQuestionBookmark(q.id)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Finish panel */}
            <section className="finish-panel soft-panel">
              <div>
                <h3>{completed ? 'Topic complete — nicely done.' : 'Finished reading this topic?'}</h3>
                <p>
                  {completed
                    ? 'Keep the momentum going: practise this topic with instant marking, or move on to the next one.'
                    : 'Mark it as complete to update your progress, then lock it in with a few practice questions.'}
                </p>
              </div>
              <div className="row wrap" style={{ '--gap': '10px' }}>
                <button type="button" className={`btn ${completed ? 'btn-soft' : 'btn-primary'}`} onClick={toggleComplete} disabled={busy === 'complete'}>
                  {completed ? <CheckCircle2 size={17} /> : <Check size={17} />} {completed ? 'Completed' : 'Mark as complete'}
                </button>
                <Link to={`/practice?subject=${subject.slug}&topic=${topic.slug}`} className="btn btn-secondary">
                  <Play size={16} /> Practise this topic
                </Link>
              </div>
            </section>

            {/* Prev / next */}
            <nav className="topic-nav" aria-label="Topic navigation">
              {prev ? (
                <Link to={`/subjects/${subject.slug}/topics/${prev.slug}`} className="topic-nav-card card card-hover">
                  <span className="tiny muted row" style={{ '--gap': '5px' }}>
                    <ArrowLeft size={14} /> Previous topic
                  </span>
                  <strong>{prev.title}</strong>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link to={`/subjects/${subject.slug}/topics/${next.slug}`} className="topic-nav-card topic-nav-next card card-hover">
                  <span className="tiny muted row" style={{ '--gap': '5px' }}>
                    Next topic <ArrowRight size={14} />
                  </span>
                  <strong>{next.title}</strong>
                </Link>
              ) : (
                <Link to={`/subjects/${subject.slug}`} className="topic-nav-card topic-nav-next card card-hover">
                  <span className="tiny muted row" style={{ '--gap': '5px' }}>
                    Back to subject <Layers size={14} />
                  </span>
                  <strong>All {subject.name} topics</strong>
                </Link>
              )}
            </nav>
          </div>

          <aside className="topic-aside">
            <div className="topic-toc card card-pad">
              <p className="toc-title">On this page</p>
              <ul>
                {toc.map(([id, label]) => (
                  <li key={id}>
                    <a href={`#${id}`}>{label}</a>
                  </li>
                ))}
              </ul>
              <div className="toc-cta">
                <p className="tiny strong">Ready to test yourself?</p>
                <Link to={`/practice?subject=${subject.slug}&topic=${topic.slug}`} className="btn btn-primary btn-sm btn-block">
                  <Play size={15} /> Start practice
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
