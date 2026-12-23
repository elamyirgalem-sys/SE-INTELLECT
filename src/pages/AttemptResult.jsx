import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BadgeCheck, CheckCircle2, ClipboardCheck, Clock, Lightbulb, Play, Printer, Target, Trophy, XCircle, MinusCircle,
} from 'lucide-react';
import { useApi, usePageTitle } from '../lib/hooks.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDateTime, formatDuration, gradeBand, pluralize } from '../lib/format.js';
import MathText from '../components/MathText.jsx';
import { LoadingBlock, ErrorBlock } from '../components/Ui.jsx';

const TYPE_LABEL = { mcq: 'Multiple choice', short: 'Short answer', structured: 'Structured' };

export default function AttemptResult() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi(`/attempts/${id}`, [user?.id]);
  usePageTitle('Your result');

  if (loading && !data) return <LoadingBlock label="Marking your paper…" />;
  if (error) {
    return (
      <div className="container page">
        <ErrorBlock error={error} onRetry={reload} title="We could not load this result" />
      </div>
    );
  }
  if (!data) return null;

  const { attempt } = data;
  const details = attempt.details || [];
  const band = gradeBand(attempt.percentage);
  const correct = details.filter((d) => d.correct).length;
  const partial = details.filter((d) => d.partial).length;
  const incorrect = details.filter((d) => d.answered && !d.correct && !d.partial).length;
  const unanswered = details.filter((d) => !d.answered).length;

  const topicMap = new Map();
  for (const d of details) {
    const key = d.topicId || d.topicTitle || 'other';
    const cur = topicMap.get(key) || { topicId: d.topicId, topicTitle: d.topicTitle || 'General', topicSlug: d.topicSlug, awarded: 0, max: 0, count: 0 };
    cur.awarded += d.awarded;
    cur.max += d.max;
    cur.count += 1;
    topicMap.set(key, cur);
  }
  const topicRows = [...topicMap.values()]
    .map((t) => ({ ...t, accuracy: t.max ? Math.round((t.awarded / t.max) * 100) : 0 }))
    .sort((a, b) => a.accuracy - b.accuracy);
  const toRevise = topicRows.filter((t) => t.accuracy < 100);

  const circumference = 2 * Math.PI * 52;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(100, attempt.percentage)) / 100);

  return (
    <div className="page result-page">
      <div className="container container-narrow">
        <div className="row between wrap no-print">
          <Link to="/dashboard" className="link-btn">
            <ArrowLeft size={16} /> Back to dashboard
          </Link>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
            <Printer size={15} /> Print result
          </button>
        </div>

        <header className="result-head">
          <span className="eyebrow">Result · {attempt.mode === 'exam' ? 'Exam mode' : 'Practice mode'}</span>
          <h1>{attempt.title}</h1>
          <p className="muted">
            {attempt.subjectName} · {formatDateTime(attempt.createdAt)} · {formatDuration(attempt.durationSeconds)}
          </p>
        </header>

        <section className="result-summary card">
          <div className="result-ring" aria-label={`Score ${attempt.percentage}%`}>
            <svg viewBox="0 0 120 120" role="img">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#E8F3EB" strokeWidth="11" />
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke={attempt.percentage >= 70 ? '#286B4B' : attempt.percentage >= 50 ? '#C08A2E' : '#B0463C'}
                strokeWidth="11"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div className="result-ring-center">
              <strong>{attempt.percentage}%</strong>
              <span>score</span>
            </div>
          </div>

          <div className="grow">
            <div className="row wrap" style={{ '--gap': '8px' }}>
              <span className={`badge ${band.tone === 'green' ? 'badge-green' : band.tone === 'warning' ? 'badge-warning' : 'badge-danger'}`}>
                <Trophy size={13} /> {band.label}
              </span>
              <span className="badge badge-outline">
                {attempt.awardedMarks} / {attempt.totalMarks} marks
              </span>
              <span className="badge badge-outline">{pluralize(details.length, 'question')}</span>
            </div>
            <p className="result-message">{band.message}</p>

            <div className="result-stats">
              <div>
                <CheckCircle2 size={17} />
                <strong>{correct}</strong>
                <span>Correct</span>
              </div>
              <div>
                <Target size={17} />
                <strong>{partial}</strong>
                <span>Partial</span>
              </div>
              <div>
                <XCircle size={17} />
                <strong>{incorrect}</strong>
                <span>Incorrect</span>
              </div>
              <div>
                <MinusCircle size={17} />
                <strong>{unanswered}</strong>
                <span>Unanswered</span>
              </div>
            </div>

            <div className="row wrap no-print" style={{ '--gap': '10px' }}>
              <Link to="/practice" className="btn btn-primary">
                <Play size={16} /> Try another paper
              </Link>
              {toRevise.length > 0 && (
                <a href="#review" className="btn btn-secondary">
                  Review your answers <ArrowRight size={15} />
                </a>
              )}
            </div>
          </div>
        </section>

        {topicRows.length > 0 && (
          <section className="card card-pad mt-3">
            <div className="chart-head">
              <h3>
                <Target size={17} /> Performance by topic
              </h3>
              <span className="hint">{toRevise.length === 0 ? 'Every topic at 100%' : `${pluralize(toRevise.length, 'topic')} to revisit`}</span>
            </div>
            <ul className="topic-result-list">
              {topicRows.map((t) => (
                <li key={t.topicId || t.topicTitle}>
                  <div className="grow">
                    <div className="row between">
                      <strong>{t.topicTitle}</strong>
                      <span className={`badge ${t.accuracy >= 75 ? 'badge-green' : t.accuracy >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                        {t.awarded}/{t.max} marks · {t.accuracy}%
                      </span>
                    </div>
                    <div className="progress thin mt-1">
                      <span
                        style={{
                          width: `${t.accuracy}%`,
                          background: t.accuracy >= 75 ? undefined : t.accuracy >= 50 ? 'linear-gradient(90deg,#e2b765,#c08a2e)' : 'linear-gradient(90deg,#d98c83,#b0463c)',
                        }}
                      />
                    </div>
                  </div>
                  {t.topicSlug && (
                    <Link to={`/subjects/${attempt.subjectSlug}/topics/${t.topicSlug}`} className="btn btn-secondary btn-xs no-print">
                      Revise topic
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section id="review" className="result-review">
          <div className="section-head" style={{ marginBottom: 16 }}>
            <div>
              <span className="eyebrow">Question review</span>
              <h2>Every question, marked and explained</h2>
            </div>
          </div>

          <div className="stack" style={{ '--gap': '16px' }}>
            {details.map((d, i) => {
              const isMcq = d.type === 'mcq';
              const studentIdx = isMcq && d.studentAnswer !== '' ? Number(d.studentAnswer) : null;
              const tone = d.correct ? 'ok' : d.partial ? 'partial' : d.answered ? 'bad' : 'blank';
              return (
                <article key={`${d.questionId}-${i}`} className={`review-card card review-${tone}`}>
                  <div className="q-head">
                    <span className="q-num">Q{i + 1}</span>
                    <span className="badge badge-outline">{TYPE_LABEL[d.type] || d.type}</span>
                    {d.topicTitle && <span className="badge badge-soft">{d.topicTitle}</span>}
                    <span className="badge badge-outline">
                      {d.awarded}/{d.max} {d.max === 1 ? 'mark' : 'marks'}
                    </span>
                    <span className={`badge ${d.correct ? 'badge-green' : d.partial ? 'badge-warning' : 'badge-danger'}`}>
                      {d.correct ? 'Correct' : d.partial ? 'Partially correct' : d.answered ? 'Incorrect' : 'Not answered'}
                    </span>
                  </div>

                  <MathText as="div" className="q-prompt" text={d.prompt} />

                  {isMcq && (
                    <div className="q-options">
                      {(d.options || []).map((opt, oi) => {
                        const isCorrect = oi === d.correctIndex;
                        const isChosen = studentIdx === oi;
                        let cls = ' is-dim';
                        if (isCorrect) cls = ' is-correct';
                        else if (isChosen) cls = ' is-wrong';
                        return (
                          <div key={oi} className={`q-option${cls}`}>
                            <span className="q-letter">{String.fromCharCode(65 + oi)}</span>
                            <MathText text={opt} />
                            {isCorrect && <CheckCircle2 size={17} className="q-correct-icon" />}
                            {isChosen && !isCorrect && <XCircle size={17} className="q-wrong-icon" />}
                            {isChosen && <span className="badge badge-outline">Your answer</span>}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {!isMcq && (
                    <div className="review-answer">
                      <div className="ans-block">
                        <h4>
                          <ClipboardCheck size={16} /> Your answer
                        </h4>
                        {d.answered ? <MathText as="p" text={d.studentAnswer} /> : <p className="muted">You did not answer this question.</p>}
                      </div>
                    </div>
                  )}

                  <div className="answer-panel">
                    {d.modelAnswer && (
                      <div className="ans-block">
                        <h4>
                          <BadgeCheck size={16} /> Model answer
                        </h4>
                        <MathText as="p" text={d.modelAnswer} />
                      </div>
                    )}
                    {!isMcq && d.gradedMarkScheme?.length > 0 && (
                      <div className="ans-block">
                        <h4>
                          <ClipboardCheck size={16} /> Mark scheme
                        </h4>
                        <ul className="markscheme">
                          {d.gradedMarkScheme.map((p, pi) => (
                            <li key={pi} className={p.matched ? 'matched' : 'unmatched'}>
                              {p.matched ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                              <MathText text={p.text} />
                              <span className="ms-mark">{p.matched ? '1' : '0'}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {d.explanation && (
                      <div className="ans-block ans-explain">
                        <h4>
                          <Lightbulb size={16} /> Explanation
                        </h4>
                        <MathText as="p" text={d.explanation} />
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <div className="result-foot no-print">
          <div className="row" style={{ '--gap': '8px' }}>
            <Clock size={16} /> Time taken: {formatDuration(attempt.durationSeconds)}
          </div>
          <Link to="/practice" className="btn btn-primary">
            <Play size={16} /> Practise again
          </Link>
        </div>
      </div>
    </div>
  );
}
