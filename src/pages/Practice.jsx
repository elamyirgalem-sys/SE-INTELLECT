import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle, ArrowLeft, ArrowRight, BadgeCheck, Check, CheckCircle2, ChevronLeft, ChevronRight, ClipboardCheck, Clock, Eye, Lightbulb, ListChecks,
  Play, RotateCcw, Send, Sparkles, Target, Timer, X, XCircle, Lock,
} from 'lucide-react';
import { api, buildQuery } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/hooks.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { formatClock } from '../lib/format.js';
import MathText from '../components/MathText.jsx';
import { ConfirmDialog } from '../components/Modal.jsx';
import { Spinner } from '../components/Ui.jsx';

const TYPE_LABEL = { mcq: 'Multiple choice', short: 'Short answer', structured: 'Structured' };

function feedbackTone(res) {
  if (res.correct) return { cls: 'badge-green', label: 'Correct' };
  if (res.partial) return { cls: 'badge-warning', label: 'Partially correct' };
  return { cls: 'badge-danger', label: res.answered ? 'Incorrect' : 'Not answered' };
}

export default function Practice() {
  usePageTitle('Practice & Exam Mode');
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();

  const { data: subjectsData } = useApi('/subjects');
  const subjects = subjectsData?.subjects || [];

  const [subjectSlug, setSubjectSlug] = useState(params.get('subject') || '');
  const [topicSlug, setTopicSlug] = useState(params.get('topic') || 'all');
  const [count, setCount] = useState(Number(params.get('count')) || 10);
  const [difficulty, setDifficulty] = useState(params.get('difficulty') || 'all');
  const [mode, setMode] = useState(params.get('mode') === 'exam' ? 'exam' : 'practice');
  const [stage, setStage] = useState('setup');
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [submitOpen, setSubmitOpen] = useState(false);
  const submittedRef = useRef(false);
  const feedbackRef = useRef(null);

  const { data: subjectData } = useApi(subjectSlug ? `/subjects/${subjectSlug}` : null);
  const topics = subjectData?.topics || [];

  // Pick a sensible default subject once the list and the student's profile are available.
  useEffect(() => {
    if (subjectSlug || !subjects.length) return;
    const preferred = (user?.subjectSlugs || []).find((slug) => subjects.some((s) => s.slug === slug));
    setSubjectSlug(preferred || subjects[0].slug);
  }, [subjects, subjectSlug, user]);

  // Reset the topic if it does not belong to the selected subject.
  useEffect(() => {
    if (!subjectData) return;
    if (topicSlug !== 'all' && !subjectData.topics.some((t) => t.slug === topicSlug)) setTopicSlug('all');
  }, [subjectData, topicSlug]);

  const currentQuestion = session ? session.questions[session.current] : null;
  const currentAnswer = session && currentQuestion ? session.answers[currentQuestion.id] ?? '' : '';
  const currentCheck = session && currentQuestion ? session.checked[currentQuestion.id] : null;

  const submitAttempt = useCallback(async () => {
    if (!session || submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    setSubmitOpen(false);
    try {
      const responses = session.questions.map((q) => ({ questionId: q.id, answer: session.answers[q.id] ?? '' }));
      const res = await api.post('/attempts', {
        subjectSlug: session.subject.slug,
        title: session.title,
        mode: session.mode,
        durationSeconds: Math.round((Date.now() - session.startedAt) / 1000),
        responses,
      });
      toast.success('Your answers have been marked.');
      navigate(`/results/${res.attemptId}`);
    } catch (err) {
      submittedRef.current = false;
      setSubmitting(false);
      toast.error(err.message || 'We could not submit your answers.');
    }
  }, [session, navigate, toast]);

  const remaining = session && session.mode === 'exam' && session.endAt ? Math.max(0, Math.floor((session.endAt - now) / 1000)) : null;

  // Exam countdown
  useEffect(() => {
    if (stage !== 'running' || !session || session.mode !== 'exam') return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [stage, session]);

  useEffect(() => {
    if (stage === 'running' && session?.mode === 'exam' && remaining !== null && remaining <= 0 && !submittedRef.current) {
      toast.info('Time is up — submitting your paper.');
      submitAttempt();
    }
  }, [remaining, stage, session, submitAttempt, toast]);

  // Scroll the feedback panel into view after checking an answer.
  useEffect(() => {
    if (currentCheck && feedbackRef.current) feedbackRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [currentCheck]);

  const start = async () => {
    setError('');
    if (!subjectSlug) {
      setError('Please choose a subject first.');
      return;
    }
    setStarting(true);
    try {
      const res = await api.get(`/practice/questions${buildQuery({ subject: subjectSlug, topic: topicSlug, difficulty, count })}`);
      const durationSeconds = mode === 'exam' ? Math.min(90 * 60, Math.max(5 * 60, res.totalMarks * 90)) : 0;
      submittedRef.current = false;
      setSession({
        subject: res.subject,
        topic: res.topic,
        questions: res.questions,
        totalMarks: res.totalMarks,
        available: res.available,
        mode,
        title: `${res.subject.name}${res.topic ? ` · ${res.topic.title}` : ''} — ${mode === 'exam' ? 'Timed exam' : 'Practice'}`,
        startedAt: Date.now(),
        endAt: mode === 'exam' ? Date.now() + durationSeconds * 1000 : null,
        durationSeconds,
        answers: {},
        checked: {},
        current: 0,
      });
      setNow(Date.now());
      setStage('running');
      window.scrollTo({ top: 0 });
    } catch (err) {
      setError(err.message || 'We could not build your session.');
    } finally {
      setStarting(false);
    }
  };

  const setAnswer = (value) => {
    if (!session || !currentQuestion) return;
    setSession((s) => ({ ...s, answers: { ...s.answers, [currentQuestion.id]: value } }));
  };

  const checkAnswer = async () => {
    if (!session || !currentQuestion || checking) return;
    if (currentAnswer === '' || currentAnswer === undefined || currentAnswer === null) {
      toast.info('Choose an option or write an answer first.');
      return;
    }
    setChecking(true);
    try {
      const res = await api.post(`/questions/${currentQuestion.id}/check`, { answer: currentAnswer });
      setSession((s) => ({ ...s, checked: { ...s.checked, [currentQuestion.id]: res } }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setChecking(false);
    }
  };

  const goTo = (index) => {
    if (!session) return;
    const next = Math.min(session.questions.length - 1, Math.max(0, index));
    setSession((s) => ({ ...s, current: next }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nextQuestion = () => {
    if (!session) return;
    if (session.current >= session.questions.length - 1) {
      if (session.mode === 'practice') submitAttempt();
      else setSubmitOpen(true);
    } else {
      goTo(session.current + 1);
    }
  };

  const restart = () => {
    setStage('setup');
    setSession(null);
    setError('');
    submittedRef.current = false;
    window.scrollTo({ top: 0 });
  };

  const answeredCount = session ? session.questions.filter((q) => String(session.answers[q.id] ?? '').trim() !== '').length : 0;

  // ---------- Auth gate ----------
  if (!authLoading && !user) {
    return (
      <div className="page">
        <div className="container container-narrow">
          <div className="card card-pad-lg gate-card">
            <span className="gate-icon">
              <Lock size={26} />
            </span>
            <span className="eyebrow" style={{ justifyContent: 'center' }}>
              Practice &amp; exam mode
            </span>
            <h1>Sign in to start practising</h1>
            <p className="lead">
              Practice mode marks every answer instantly and explains the mark scheme. Exam mode runs a timer and marks the whole paper at the end.
              Both save to your progress dashboard — so you will need a free student account.
            </p>
            <div className="gate-points">
              <span>
                <CheckCircle2 size={16} /> Instant marking &amp; model answers
              </span>
              <span>
                <CheckCircle2 size={16} /> Timed exam conditions
              </span>
              <span>
                <CheckCircle2 size={16} /> Score history &amp; weak-topic tracking
              </span>
            </div>
            <div className="row wrap center mt-2" style={{ '--gap': '10px' }}>
              <Link to="/login" state={{ from: '/practice' }} className="btn btn-primary btn-lg">
                Sign in
              </Link>
              <Link to="/register" className="btn btn-secondary btn-lg">
                Create free account
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Running a session ----------
  if (stage === 'running' && session && currentQuestion) {
    const isLast = session.current === session.questions.length - 1;
    const isMcq = currentQuestion.type === 'mcq';
    const answered = String(currentAnswer).trim() !== '';
    const tone = currentCheck ? feedbackTone(currentCheck) : null;
    const timeLow = remaining !== null && remaining <= 60;

    return (
      <div className="page exam-page">
        <div className="container container-narrow">
          <div className="exam-top card">
            <div className="exam-top-main">
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setLeaveOpen(true)}>
                <ChevronLeft size={16} /> Leave
              </button>
              <div className="grow">
                <div className="row wrap" style={{ '--gap': '8px' }}>
                  <span className={`badge ${session.mode === 'exam' ? 'badge-info' : 'badge-soft'}`}>
                    {session.mode === 'exam' ? <Timer size={12} /> : <Sparkles size={12} />} {session.mode === 'exam' ? 'Exam mode' : 'Practice mode'}
                  </span>
                  <span className="badge badge-outline">{session.subject.name}</span>
                  {session.topic && <span className="badge badge-outline">{session.topic.title}</span>}
                </div>
                <p className="exam-progress-text">
                  Question <strong>{session.current + 1}</strong> of {session.questions.length} · {session.totalMarks} marks available
                </p>
              </div>
              {session.mode === 'exam' && remaining !== null && (
                <div className={`exam-timer${timeLow ? ' is-low' : ''}`} role="timer" aria-live="off">
                  <Clock size={17} />
                  <span>{formatClock(remaining)}</span>
                </div>
              )}
            </div>
            <div className="progress thin">
              <span style={{ width: `${((session.current + 1) / session.questions.length) * 100}%` }} />
            </div>
            <div className="q-palette" aria-label="Question navigation">
              {session.questions.map((q, i) => (
                <button
                  key={q.id}
                  type="button"
                  className={`palette-btn${i === session.current ? ' current' : ''}${String(session.answers[q.id] ?? '').trim() !== '' ? ' answered' : ''}`}
                  onClick={() => goTo(i)}
                  aria-label={`Go to question ${i + 1}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          <article className="exam-card card">
            <div className="q-head">
              <span className="q-num">Q{session.current + 1}</span>
              <span className="badge badge-outline">{TYPE_LABEL[currentQuestion.type] || currentQuestion.type}</span>
              <span className="badge badge-soft capitalize">{currentQuestion.difficulty}</span>
              <span className="badge badge-green">
                {currentQuestion.marks} {currentQuestion.marks === 1 ? 'mark' : 'marks'}
              </span>
              {currentQuestion.topicTitle && <span className="badge badge-muted">{currentQuestion.topicTitle}</span>}
            </div>

            <MathText as="div" className="exam-prompt" text={currentQuestion.prompt} />

            {isMcq ? (
              <div className="q-options q-options-interactive" role="radiogroup" aria-label="Answer options">
                {currentQuestion.options.map((opt, i) => {
                  const selected = String(currentAnswer) === String(i);
                  let cls = selected ? ' is-selected' : '';
                  if (currentCheck) {
                    if (i === currentCheck.correctIndex) cls = ' is-correct';
                    else if (selected) cls = ' is-wrong';
                    else cls = ' is-dim';
                  }
                  return (
                    <button
                      key={i}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`q-option q-option-btn${cls}`}
                      disabled={!!currentCheck}
                      onClick={() => setAnswer(String(i))}
                    >
                      <span className="q-letter">{String.fromCharCode(65 + i)}</span>
                      <MathText text={opt} />
                      {currentCheck && i === currentCheck.correctIndex && <CheckCircle2 size={18} className="q-correct-icon" />}
                      {currentCheck && selected && i !== currentCheck.correctIndex && <XCircle size={18} className="q-wrong-icon" />}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="field mt-2">
                <label className="label" htmlFor="exam-answer">
                  Your answer
                </label>
                <textarea
                  id="exam-answer"
                  className="textarea exam-textarea"
                  rows={6}
                  value={currentAnswer}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={!!currentCheck}
                  placeholder="Write your working and answer here. Marks are awarded for the key points in the mark scheme — show your method clearly."
                />
                <span className="hint">Tip: write the formula, substitute the values, then state your final answer with units.</span>
              </div>
            )}

            {currentCheck && (
              <div ref={feedbackRef} className="feedback-panel">
                <div className="feedback-head">
                  <span className={`badge ${tone.cls}`}>
                    {currentCheck.correct ? <CheckCircle2 size={13} /> : currentCheck.partial ? <Target size={13} /> : <XCircle size={13} />} {tone.label}
                  </span>
                  <strong>
                    {currentCheck.awarded} / {currentCheck.max} marks
                  </strong>
                  {isMcq && currentCheck.correctIndex !== null && currentCheck.correctIndex !== undefined && (
                    <span className="hint">Correct option: {String.fromCharCode(65 + currentCheck.correctIndex)}</span>
                  )}
                </div>

                {!isMcq && currentCheck.markScheme?.length > 0 && (
                  <div className="ans-block">
                    <h4>
                      <ClipboardCheck size={16} /> Mark scheme
                    </h4>
                    <ul className="markscheme">
                      {currentCheck.markScheme.map((p, i) => (
                        <li key={i} className={p.matched ? 'matched' : 'unmatched'}>
                          {p.matched ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                          <MathText text={p.text} />
                          <span className="ms-mark">{p.matched ? '1' : '0'}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {currentCheck.modelAnswer && (
                  <div className="ans-block">
                    <h4>
                      <BadgeCheck size={16} /> Model answer
                    </h4>
                    <MathText as="p" text={currentCheck.modelAnswer} />
                  </div>
                )}

                {currentCheck.explanation && (
                  <div className="ans-block ans-explain">
                    <h4>
                      <Lightbulb size={16} /> Explanation
                    </h4>
                    <MathText as="p" text={currentCheck.explanation} />
                  </div>
                )}
              </div>
            )}

            <div className="exam-actions">
              {session.mode === 'exam' ? (
                <>
                  <button type="button" className="btn btn-secondary" onClick={() => goTo(session.current - 1)} disabled={session.current === 0}>
                    <ArrowLeft size={16} /> Previous
                  </button>
                  <div className="row" style={{ '--gap': '10px' }}>
                    <button type="button" className="btn btn-soft" onClick={() => setSubmitOpen(true)} disabled={submitting}>
                      <Send size={15} /> Submit paper
                    </button>
                    {!isLast ? (
                      <button type="button" className="btn btn-primary" onClick={() => goTo(session.current + 1)}>
                        Next <ArrowRight size={16} />
                      </button>
                    ) : (
                      <button type="button" className="btn btn-primary" onClick={() => setSubmitOpen(true)}>
                        Review &amp; submit <Send size={15} />
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <span className="hint">
                    {session.current + 1} of {session.questions.length} · {Object.keys(session.checked).length} checked
                  </span>
                  <div className="row" style={{ '--gap': '10px' }}>
                    {!currentCheck ? (
                      <button type="button" className="btn btn-primary" onClick={checkAnswer} disabled={checking || !answered}>
                        {checking ? <Spinner /> : <Check size={17} />} Check answer
                      </button>
                    ) : isLast ? (
                      <button type="button" className="btn btn-primary" onClick={() => submitAttempt()} disabled={submitting}>
                        {submitting ? <Spinner /> : <Send size={16} />} Finish &amp; see results
                      </button>
                    ) : (
                      <button type="button" className="btn btn-primary" onClick={nextQuestion}>
                        Next question <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </article>

          {session.mode === 'practice' && !currentCheck && isLast && Object.keys(session.checked).length > 0 && (
            <p className="text-center mt-2">
              <button type="button" className="link-btn" onClick={() => submitAttempt()} disabled={submitting}>
                Finish now and see your results <ArrowRight size={14} />
              </button>
            </p>
          )}
        </div>

        <ConfirmDialog
          open={leaveOpen}
          onCancel={() => setLeaveOpen(false)}
          onConfirm={restart}
          title="Leave this session?"
          message="Your answers so far will not be saved. You can start a new session at any time."
          confirmLabel="Leave session"
          cancelLabel="Keep going"
        />
        <ConfirmDialog
          open={submitOpen}
          onCancel={() => setSubmitOpen(false)}
          onConfirm={submitAttempt}
          tone="primary"
          loading={submitting}
          title="Submit your paper?"
          message={
            answeredCount === session.questions.length
              ? 'You have answered every question. Once submitted, your paper will be marked and saved to your progress.'
              : `You have answered ${answeredCount} of ${session.questions.length} questions. Unanswered questions score zero. Submit anyway?`
          }
          confirmLabel="Submit and mark"
          cancelLabel="Keep working"
        />
      </div>
    );
  }

  // ---------- Setup ----------
  return (
    <div className="page">
      <div className="container">
        <header className="page-head">
          <span className="eyebrow">Practice &amp; exam mode</span>
          <h1>Practice Questions</h1>
          <p className="lead">
            Build a session from any subject or topic. Choose <strong>Practice mode</strong> for instant feedback after every question, or{' '}
            <strong>Exam mode</strong> for a timed paper marked at the end.
          </p>
        </header>

        <div className="practice-grid">
          <section className="card card-pad-lg">
            <h2 className="h-sm">Build your session</h2>

            {error && (
              <div className="alert alert-error mt-2" role="alert">
                <AlertCircle size={17} /> <span>{error}</span>
              </div>
            )}

            <div className="stack mt-3" style={{ '--gap': '18px' }}>
              <div className="form-grid">
                <div className="field">
                  <label className="label" htmlFor="pr-subject">
                    Subject
                  </label>
                  <select
                    id="pr-subject"
                    className="select"
                    value={subjectSlug}
                    onChange={(e) => {
                      setSubjectSlug(e.target.value);
                      setTopicSlug('all');
                    }}
                  >
                    {subjects.length === 0 && <option value="">Loading subjects…</option>}
                    {subjects.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="label" htmlFor="pr-topic">
                    Topic
                  </label>
                  <select id="pr-topic" className="select" value={topicSlug} onChange={(e) => setTopicSlug(e.target.value)} disabled={!subjectData}>
                    <option value="all">All topics ({subjectData ? `${topics.length}` : '…'})</option>
                    {topics.map((t) => (
                      <option key={t.slug} value={t.slug}>
                        {t.title} ({t.questionCount})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="label" htmlFor="pr-count">
                    Number of questions
                  </label>
                  <select id="pr-count" className="select" value={count} onChange={(e) => setCount(Number(e.target.value))}>
                    {[5, 10, 15, 20].map((n) => (
                      <option key={n} value={n}>
                        {n} questions
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label className="label" htmlFor="pr-difficulty">
                    Difficulty
                  </label>
                  <select id="pr-difficulty" className="select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                    <option value="all">All difficulties</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <span className="label">Mode</span>
                <div className="mode-grid">
                  <button type="button" className={`mode-card${mode === 'practice' ? ' active' : ''}`} onClick={() => setMode('practice')} aria-pressed={mode === 'practice'}>
                    <span className="mode-ico">
                      <Sparkles size={20} />
                    </span>
                    <span className="grow">
                      <strong>Practice mode</strong>
                      <span>Instant marking and explanations after every question. No timer.</span>
                    </span>
                    <span className="choice-radio">{mode === 'practice' && <Check size={13} />}</span>
                  </button>
                  <button type="button" className={`mode-card${mode === 'exam' ? ' active' : ''}`} onClick={() => setMode('exam')} aria-pressed={mode === 'exam'}>
                    <span className="mode-ico mode-ico-alt">
                      <Timer size={20} />
                    </span>
                    <span className="grow">
                      <strong>Exam mode</strong>
                      <span>Move freely between questions. A timer runs and the whole paper is marked at the end.</span>
                    </span>
                    <span className="choice-radio">{mode === 'exam' && <Check size={13} />}</span>
                  </button>
                </div>
              </div>

              <div className="row wrap between">
                <span className="hint">
                  <ListChecks size={14} style={{ verticalAlign: '-2px' }} /> Written answers are marked by matching key points — include the method and key terms.
                </span>
                <button type="button" className="btn btn-primary btn-lg" onClick={start} disabled={starting || !subjectSlug}>
                  {starting ? <Spinner /> : <Play size={18} />} {starting ? 'Building your session…' : mode === 'exam' ? 'Start timed exam' : 'Start practice'}
                </button>
              </div>
            </div>
          </section>

          <aside className="stack" style={{ '--gap': '18px' }}>
            <div className="soft-panel card-pad">
              <h3 className="h-sm">How marking works</h3>
              <ul className="info-list mt-2">
                <li>
                  <CheckCircle2 size={17} />
                  <span>
                    <strong>Multiple choice</strong> questions are marked instantly — one mark for the correct option.
                  </span>
                </li>
                <li>
                  <Target size={17} />
                  <span>
                    <strong>Short and structured</strong> questions earn one mark for each marking point your answer hits. Write clearly and include the
                    key terms.
                  </span>
                </li>
                <li>
                  <ClipboardCheck size={17} />
                  <span>After marking you see the full mark scheme, a model answer and an explanation for every question.</span>
                </li>
                <li>
                  <RotateCcw size={17} />
                  <span>Every attempt is saved to your dashboard, including weak topics to revisit.</span>
                </li>
              </ul>
            </div>

            <div className="card card-pad">
              <h3 className="h-sm">Exam mode timing</h3>
              <p className="hint mt-1">
                Timed papers allow about <strong>1.5 minutes per mark</strong> (minimum 5 minutes, maximum 90 minutes). The paper submits automatically when
                the timer reaches zero.
              </p>
              <Link to="/past-papers" className="link-arrow mt-2" style={{ display: 'inline-flex' }}>
                Browse past papers <ArrowRight size={15} />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
