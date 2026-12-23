import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, ListChecks, Plus, Trash2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi } from '../../lib/hooks.js';
import { useToast } from '../../context/ToastContext.jsx';
import Modal from '../../components/Modal.jsx';
import { Spinner } from '../../components/Ui.jsx';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function emptyForm() {
  return {
    subjectId: '',
    topicId: '',
    type: 'mcq',
    difficulty: 'medium',
    prompt: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    modelAnswer: '',
    explanation: '',
    markScheme: [{ text: '', keywords: '' }],
  };
}

function questionToForm(q) {
  return {
    subjectId: String(q.subjectId),
    topicId: String(q.topicId),
    type: q.type,
    difficulty: q.difficulty,
    prompt: q.prompt || '',
    options: q.type === 'mcq' && q.options?.length ? q.options : ['', '', '', ''],
    correctIndex: q.type === 'mcq' ? q.correctIndex ?? 0 : 0,
    modelAnswer: q.modelAnswer || '',
    explanation: q.explanation || '',
    markScheme: q.type === 'mcq' ? [{ text: '', keywords: '' }] : (q.markScheme || []).map((p) => ({ text: p.text || '', keywords: (p.keywords || []).join(', ') })),
  };
}

export default function QuestionFormModal({ open, question = null, taxonomy, onClose, onSaved }) {
  const toast = useToast();
  const editing = !!question;
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(question ? questionToForm(question) : emptyForm());
    setErrors({});
    setFormError('');
    setSaving(false);
  }, [open, question]);

  const { data: topicsData } = useApi(open && form.subjectId ? `/admin/topics?subjectId=${form.subjectId}` : null, [form.subjectId, open]);
  const topics = topicsData?.topics || [];
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  const setOption = (index, value) =>
    setForm((f) => {
      const options = [...f.options];
      options[index] = value;
      return { ...f, options };
    });

  const addOption = () => setForm((f) => (f.options.length >= 6 ? f : { ...f, options: [...f.options, ''] }));
  const removeOption = (index) =>
    setForm((f) => {
      if (f.options.length <= 2) return f;
      const options = f.options.filter((_, i) => i !== index);
      let correctIndex = f.correctIndex;
      if (index === correctIndex) correctIndex = 0;
      else if (index < correctIndex) correctIndex -= 1;
      return { ...f, options, correctIndex };
    });

  const setPoint = (index, patch) =>
    setForm((f) => {
      const markScheme = f.markScheme.map((p, i) => (i === index ? { ...p, ...patch } : p));
      return { ...f, markScheme };
    });
  const addPoint = () => setForm((f) => ({ ...f, markScheme: [...f.markScheme, { text: '', keywords: '' }] }));
  const removePoint = (index) => setForm((f) => (f.markScheme.length <= 1 ? f : { ...f, markScheme: f.markScheme.filter((_, i) => i !== index) }));

  const validate = () => {
    const e = {};
    if (!form.subjectId) e.subjectId = 'Choose a subject.';
    if (!form.topicId) e.topicId = 'Choose a topic.';
    if (form.prompt.trim().length < 5) e.prompt = 'Write the question prompt (at least 5 characters).';
    if (form.type === 'mcq') {
      if (form.options.length < 2) e.options = 'Multiple choice questions need at least two options.';
      else if (form.options.some((o) => !o.trim())) e.options = 'Every option must have text. Remove empty options or fill them in.';
      if (form.correctIndex < 0 || form.correctIndex >= form.options.length) e.options = 'Select which option is correct.';
    } else {
      const filled = form.markScheme.filter((p) => p.text.trim());
      if (!filled.length) e.markScheme = 'Add at least one marking point. Each point is worth one mark.';
      if (form.markScheme.some((p) => !p.text.trim() && p.keywords.trim())) e.markScheme = 'A marking point has keywords but no description. Add the description or remove the point.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e?.preventDefault();
    if (saving) return;
    if (!validate()) {
      setFormError('Please fix the highlighted fields.');
      return;
    }
    setFormError('');
    setSaving(true);
    const payload = {
      subjectId: Number(form.subjectId),
      topicId: Number(form.topicId),
      type: form.type,
      difficulty: form.difficulty,
      prompt: form.prompt.trim(),
      explanation: form.explanation.trim(),
      modelAnswer: form.modelAnswer.trim(),
    };
    if (form.type === 'mcq') {
      payload.options = form.options.map((o) => o.trim());
      payload.correctIndex = Number(form.correctIndex);
    } else {
      payload.markScheme = form.markScheme
        .filter((p) => p.text.trim())
        .map((p) => ({
          text: p.text.trim(),
          keywords: p.keywords
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean),
        }));
    }
    try {
      if (editing) {
        await api.patch(`/admin/questions/${question.id}`, payload);
        toast.success('Question updated.');
      } else {
        await api.post('/admin/questions', payload);
        toast.success('Question added to the question bank.');
      }
      onSaved?.();
      onClose?.();
    } catch (err) {
      setFormError(err?.message || 'The question could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      size="lg"
      title={editing ? 'Edit question' : 'New question'}
      subtitle={editing ? `Question #${question.id} · ${question.subjectName} · ${question.topicTitle}` : 'Questions added here become available in Practice Questions and topic tests immediately.'}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="question-form" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner /> : null} {saving ? 'Saving…' : editing ? 'Save changes' : 'Add question'}
          </button>
        </>
      }
    >
      <form id="question-form" className="stack" style={{ '--gap': '16px' }} onSubmit={submit} noValidate>
        {formError && (
          <div className="alert alert-error" role="alert">
            <AlertTriangle size={17} />
            <span>{formError}</span>
          </div>
        )}

        <div className="form-grid-3">
          <div className="field">
            <label className="label" htmlFor="q-subject">
              Subject <span className="req">*</span>
            </label>
            <select
              id="q-subject"
              className={`select${errors.subjectId ? ' has-error' : ''}`}
              value={form.subjectId}
              onChange={(e) => update({ subjectId: e.target.value, topicId: '' })}
            >
              <option value="">Select subject…</option>
              {(taxonomy?.subjects || []).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            {errors.subjectId && <span className="error-text">{errors.subjectId}</span>}
          </div>
          <div className="field">
            <label className="label" htmlFor="q-topic">
              Topic <span className="req">*</span>
            </label>
            <select
              id="q-topic"
              className={`select${errors.topicId ? ' has-error' : ''}`}
              value={form.topicId}
              onChange={(e) => update({ topicId: e.target.value })}
              disabled={!form.subjectId}
            >
              <option value="">{form.subjectId ? (topics.length ? 'Select topic…' : 'Loading topics…') : 'Choose a subject first'}</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
            {errors.topicId && <span className="error-text">{errors.topicId}</span>}
          </div>
          <div className="field">
            <label className="label" htmlFor="q-difficulty">
              Difficulty
            </label>
            <select id="q-difficulty" className="select" value={form.difficulty} onChange={(e) => update({ difficulty: e.target.value })}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        <div className="field">
          <span className="label">Question type</span>
          <div className="qtype-grid" role="radiogroup" aria-label="Question type">
            {[
              { value: 'mcq', title: 'Multiple choice', sub: 'One correct option · 1 mark · marked instantly' },
              { value: 'short', title: 'Short answer', sub: '1–3 marking points · auto-marked by keywords' },
              { value: 'structured', title: 'Structured', sub: 'Multi-step written answer with a mark scheme' },
            ].map((t) => (
              <label key={t.value} className={`qtype-card${form.type === t.value ? ' is-selected' : ''}`}>
                <input type="radio" name="qtype" value={t.value} checked={form.type === t.value} onChange={() => update({ type: t.value })} />
                <strong>{t.title}</strong>
                <span>{t.sub}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="q-prompt">
            Question prompt <span className="req">*</span>
          </label>
          <textarea
            id="q-prompt"
            className={`textarea${errors.prompt ? ' has-error' : ''}`}
            rows={3}
            maxLength={5000}
            value={form.prompt}
            onChange={(e) => update({ prompt: e.target.value })}
            placeholder="Type the question exactly as students should see it. Use $...$ for inline maths, e.g. Solve $x^2 - 5x + 6 = 0$."
          />
          {errors.prompt && <span className="error-text">{errors.prompt}</span>}
          <span className="hint">Maths written between single dollar signs (e.g. $x^2$) is rendered beautifully for students.</span>
        </div>

        {form.type === 'mcq' ? (
          <div className="field">
            <div className="row between">
              <span className="label">
                Answer options <span className="req">*</span>
              </span>
              <span className="hint">Select the radio button beside the correct answer.</span>
            </div>
            <div className="opt-editor">
              {form.options.map((opt, i) => (
                <div key={i} className={`opt-row${form.correctIndex === i ? ' is-correct' : ''}`}>
                  <label className="opt-correct" title="Mark as the correct answer">
                    <input
                      type="radio"
                      name="q-correct"
                      checked={form.correctIndex === i}
                      onChange={() => update({ correctIndex: i })}
                      aria-label={`Option ${LETTERS[i]} is correct`}
                    />
                    <span className="opt-letter">{LETTERS[i]}</span>
                  </label>
                  <input
                    className="input input-sm"
                    type="text"
                    value={opt}
                    maxLength={500}
                    placeholder={`Option ${LETTERS[i]}`}
                    onChange={(e) => setOption(i, e.target.value)}
                    aria-label={`Option ${LETTERS[i]} text`}
                  />
                  {form.options.length > 2 && (
                    <button type="button" className="btn btn-ghost btn-xs" onClick={() => removeOption(i)} aria-label={`Remove option ${LETTERS[i]}`}>
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="row wrap mt-1" style={{ '--gap': '8px' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addOption} disabled={form.options.length >= 6}>
                <Plus size={15} /> Add option
              </button>
              <span className="hint">Between 2 and 6 options. Correct answer: {LETTERS[form.correctIndex] || '—'}</span>
            </div>
            {errors.options && <span className="error-text">{errors.options}</span>}
          </div>
        ) : (
          <div className="field">
            <div className="row between">
              <span className="label">
                Mark scheme <span className="req">*</span>
              </span>
              <span className="hint">One mark per marking point. Separate alternative keywords with commas.</span>
            </div>
            <div className="ms-editor">
              {form.markScheme.map((p, i) => (
                <div key={i} className="ms-row">
                  <span className="ms-num">{i + 1}</span>
                  <div className="grow">
                    <input
                      className="input input-sm"
                      type="text"
                      value={p.text}
                      maxLength={600}
                      placeholder={`Marking point ${i + 1} — what the student must say`}
                      onChange={(e) => setPoint(i, { text: e.target.value })}
                      aria-label={`Marking point ${i + 1}`}
                    />
                    <input
                      className="input input-sm mt-1"
                      type="text"
                      value={p.keywords}
                      placeholder="Accepted keywords, comma separated (e.g. gradient, dy/dx, rate of change)"
                      onChange={(e) => setPoint(i, { keywords: e.target.value })}
                      aria-label={`Keywords for marking point ${i + 1}`}
                    />
                  </div>
                  {form.markScheme.length > 1 && (
                    <button type="button" className="btn btn-ghost btn-xs" onClick={() => removePoint(i)} aria-label={`Remove marking point ${i + 1}`}>
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <div className="row wrap mt-1" style={{ '--gap': '8px' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addPoint}>
                <Plus size={15} /> Add marking point
              </button>
              <span className="badge badge-soft">
                <ListChecks size={13} /> Worth {Math.max(1, form.markScheme.filter((p) => p.text.trim()).length)} mark{form.markScheme.filter((p) => p.text.trim()).length === 1 ? '' : 's'}
              </span>
            </div>
            {errors.markScheme && <span className="error-text">{errors.markScheme}</span>}
          </div>
        )}

        <div className="field">
          <label className="label" htmlFor="q-model">
            Model answer
          </label>
          <textarea
            id="q-model"
            className="textarea"
            rows={form.type === 'mcq' ? 2 : 4}
            maxLength={5000}
            value={form.modelAnswer}
            onChange={(e) => update({ modelAnswer: e.target.value })}
            placeholder={form.type === 'mcq' ? 'Optional explanation of why the correct option is right.' : 'The full answer a top student would write, shown after marking.'}
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="q-explanation">
            Explanation / examiner note
          </label>
          <textarea
            id="q-explanation"
            className="textarea"
            rows={2}
            maxLength={3000}
            value={form.explanation}
            onChange={(e) => update({ explanation: e.target.value })}
            placeholder="Explain the reasoning or highlight common mistakes. Shown to students in the feedback panel."
          />
        </div>

        {form.type !== 'mcq' && (
          <div className="detect-banner">
            <CheckCircle2 size={16} />
            <span>
              Written answers are marked automatically by matching the student’s response against the marking points and keywords above. Clear, specific keywords give the most reliable marking.
            </span>
          </div>
        )}
      </form>
    </Modal>
  );
}
