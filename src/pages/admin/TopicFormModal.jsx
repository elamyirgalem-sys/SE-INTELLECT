import { useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, Info } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import Modal from '../../components/Modal.jsx';
import { Spinner } from '../../components/Ui.jsx';

const DIAGRAMS = [
  { value: 'conceptMap', label: 'Concept map (default)' },
  { value: 'parabola', label: 'Parabola / quadratic graph' },
  { value: 'triangle', label: 'Triangle' },
  { value: 'vector', label: 'Vector diagram' },
  { value: 'supplyDemand', label: 'Supply & demand diagram' },
  { value: 'normal', label: 'Normal distribution curve' },
  { value: 'tangent', label: 'Tangent to a curve' },
  { value: 'circuit', label: 'Electric circuit' },
  { value: 'cell', label: 'Cell diagram' },
  { value: 'logicGate', label: 'Logic gate' },
];

const lines = (text) =>
  String(text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

const paragraphs = (text) =>
  String(text || '')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean);

function emptyForm() {
  return {
    subjectId: '',
    title: '',
    slug: '',
    summary: '',
    estMinutes: 35,
    difficulty: 'Core',
    diagram: 'conceptMap',
    orderIndex: '',
    overview: '',
    keyPoints: '',
    definitions: '',
    formulas: '',
    workedExamples: '[]',
    commonMistakes: '',
    examTips: '',
  };
}

function topicToForm(t) {
  const c = t.content || {};
  return {
    subjectId: String(t.subjectId),
    title: t.title || '',
    slug: t.slug || '',
    summary: t.summary || '',
    estMinutes: t.estMinutes ?? 35,
    difficulty: t.difficulty || 'Core',
    diagram: t.diagram || 'conceptMap',
    orderIndex: t.orderIndex ?? '',
    overview: (c.overview || []).join('\n\n'),
    keyPoints: (c.keyPoints || []).join('\n'),
    definitions: (c.definitions || []).map((d) => `${d.term}: ${d.meaning}`).join('\n'),
    formulas: (c.formulas || []).map((f) => [f.name, f.latex, f.note || ''].join(' | ')).join('\n'),
    workedExamples: JSON.stringify(c.workedExamples || [], null, 2),
    commonMistakes: (c.commonMistakes || []).join('\n'),
    examTips: (c.examTips || []).join('\n'),
  };
}

export default function TopicFormModal({ open, topic = null, subjects = [], onClose, onSaved }) {
  const toast = useToast();
  const editing = !!topic;
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [showContent, setShowContent] = useState(!editing);

  useEffect(() => {
    if (!open) return;
    setForm(topic ? topicToForm(topic) : emptyForm());
    setErrors({});
    setFormError('');
    setSaving(false);
    setShowContent(!topic);
  }, [open, topic]);

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  const submit = async (e) => {
    e?.preventDefault();
    if (saving) return;
    const errs = {};
    if (!form.subjectId) errs.subjectId = 'Choose a subject.';
    if (form.title.trim().length < 2) errs.title = 'Enter a topic title.';
    if (!Number.isFinite(Number(form.estMinutes)) || Number(form.estMinutes) < 1) errs.estMinutes = 'Enter the estimated study time in minutes.';
    let worked = [];
    try {
      const parsed = JSON.parse(form.workedExamples || '[]');
      if (!Array.isArray(parsed)) throw new Error('not array');
      worked = parsed;
    } catch {
      errs.workedExamples = 'Worked examples must be a valid JSON list. Leave it as [] if there are none.';
    }
    const definitions = lines(form.definitions).map((line) => {
      const idx = line.indexOf(':');
      return idx > 0 ? { term: line.slice(0, idx).trim(), meaning: line.slice(idx + 1).trim() } : { term: line, meaning: '' };
    });
    if (definitions.some((d) => !d.meaning)) errs.definitions = 'Write each definition as “Term: meaning” on its own line.';
    const formulas = lines(form.formulas).map((line) => {
      const parts = line.split('|').map((p) => p.trim());
      return { name: parts[0] || '', latex: parts[1] || '', note: parts[2] || '' };
    });
    if (formulas.some((f) => !f.name || !f.latex)) errs.formulas = 'Write each formula as “Name | LaTeX | optional note” on its own line.';

    setErrors(errs);
    if (Object.keys(errs).length) {
      setFormError('Please fix the highlighted fields.');
      if (errs.workedExamples || errs.definitions || errs.formulas) setShowContent(true);
      return;
    }

    const payload = {
      subjectId: Number(form.subjectId),
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      summary: form.summary.trim(),
      estMinutes: Number(form.estMinutes),
      difficulty: form.difficulty,
      diagram: form.diagram,
      orderIndex: form.orderIndex === '' ? undefined : Number(form.orderIndex),
      content: {
        overview: paragraphs(form.overview),
        keyPoints: lines(form.keyPoints),
        definitions,
        formulas,
        workedExamples: worked,
        commonMistakes: lines(form.commonMistakes),
        examTips: lines(form.examTips),
      },
    };

    setFormError('');
    setSaving(true);
    try {
      if (editing) {
        await api.patch(`/admin/topics/${topic.id}`, payload);
        toast.success('Topic and revision notes updated.');
      } else {
        await api.post('/admin/topics', payload);
        toast.success('Topic created with its revision notes.');
      }
      onSaved?.();
      onClose?.();
    } catch (err) {
      setFormError(err?.message || 'The topic could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      size="lg"
      title={editing ? 'Edit topic & revision notes' : 'New topic'}
      subtitle={editing ? `${topic.title} · ${topic.questionCount ?? 0} questions linked` : 'Create a revision topic with notes, definitions, formulas and worked examples.'}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="topic-form" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner /> : <BookOpen size={15} />} {saving ? 'Saving…' : editing ? 'Save changes' : 'Create topic'}
          </button>
        </>
      }
    >
      <form id="topic-form" className="stack" style={{ '--gap': '16px' }} onSubmit={submit} noValidate>
        {formError && (
          <div className="alert alert-error" role="alert">
            <AlertTriangle size={17} />
            <span>{formError}</span>
          </div>
        )}

        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="topic-subject">
              Subject <span className="req">*</span>
            </label>
            <select id="topic-subject" className={`select${errors.subjectId ? ' has-error' : ''}`} value={form.subjectId} onChange={(e) => update({ subjectId: e.target.value })}>
              <option value="">Select subject…</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            {errors.subjectId && <span className="error-text">{errors.subjectId}</span>}
          </div>
          <div className="field">
            <label className="label" htmlFor="topic-title">
              Topic title <span className="req">*</span>
            </label>
            <input
              id="topic-title"
              className={`input${errors.title ? ' has-error' : ''}`}
              type="text"
              maxLength={140}
              value={form.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="e.g. Quadratic Equations"
            />
            {errors.title && <span className="error-text">{errors.title}</span>}
          </div>
        </div>

        <div className="form-grid-3">
          <div className="field">
            <label className="label" htmlFor="topic-difficulty">
              Difficulty
            </label>
            <select id="topic-difficulty" className="select" value={form.difficulty} onChange={(e) => update({ difficulty: e.target.value })}>
              <option value="Core">Core</option>
              <option value="Extended">Extended</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="topic-minutes">
              Estimated study time (minutes)
            </label>
            <input
              id="topic-minutes"
              className={`input${errors.estMinutes ? ' has-error' : ''}`}
              type="number"
              min="1"
              max="600"
              value={form.estMinutes}
              onChange={(e) => update({ estMinutes: e.target.value })}
            />
            {errors.estMinutes && <span className="error-text">{errors.estMinutes}</span>}
          </div>
          <div className="field">
            <label className="label" htmlFor="topic-order">
              Order in subject <span className="muted">(optional)</span>
            </label>
            <input id="topic-order" className="input" type="number" min="1" value={form.orderIndex} onChange={(e) => update({ orderIndex: e.target.value })} placeholder="Auto" />
          </div>
        </div>

        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="topic-diagram">
              Diagram shown on the topic page
            </label>
            <select id="topic-diagram" className="select" value={form.diagram} onChange={(e) => update({ diagram: e.target.value })}>
              {DIAGRAMS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="topic-slug">
              URL slug <span className="muted">(optional)</span>
            </label>
            <input id="topic-slug" className="input" type="text" maxLength={80} value={form.slug} onChange={(e) => update({ slug: e.target.value })} placeholder="Generated from the title" />
          </div>
        </div>

        <div className="field">
          <label className="label" htmlFor="topic-summary">
            Summary
          </label>
          <textarea
            id="topic-summary"
            className="textarea"
            rows={2}
            maxLength={600}
            value={form.summary}
            onChange={(e) => update({ summary: e.target.value })}
            placeholder="One or two sentences describing what this topic covers."
          />
        </div>

        <div className="topic-content-toggle">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowContent((v) => !v)}>
            <BookOpen size={15} /> {showContent ? 'Hide revision note content' : 'Edit revision note content'}
          </button>
          <span className="hint">Notes, definitions, formulas and worked examples are shown on the student topic page.</span>
        </div>

        {showContent && (
          <div className="topic-content-editor">
            <div className="detect-banner">
              <Info size={16} />
              <span>
                Use <code>$...$</code> for inline maths and <code>$$...$$</code> for display maths. These notes appear immediately on the student topic page and in Revision Notes.
              </span>
            </div>

            <div className="field">
              <label className="label" htmlFor="topic-overview">
                Overview paragraphs
              </label>
              <textarea
                id="topic-overview"
                className="textarea"
                rows={4}
                value={form.overview}
                onChange={(e) => update({ overview: e.target.value })}
                placeholder="Write an engaging introduction. Separate paragraphs with a blank line."
              />
            </div>

            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="topic-keypoints">
                  Key points <span className="muted">(one per line)</span>
                </label>
                <textarea
                  id="topic-keypoints"
                  className="textarea"
                  rows={5}
                  value={form.keyPoints}
                  onChange={(e) => update({ keyPoints: e.target.value })}
                  placeholder={'A quadratic equation has the form $ax^2 + bx + c = 0$\nThe discriminant determines the number of real roots'}
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="topic-mistakes">
                  Common mistakes <span className="muted">(one per line)</span>
                </label>
                <textarea
                  id="topic-mistakes"
                  className="textarea"
                  rows={5}
                  value={form.commonMistakes}
                  onChange={(e) => update({ commonMistakes: e.target.value })}
                  placeholder={'Forgetting to divide by $2a$ in the quadratic formula\nIgnoring the sign of the discriminant'}
                />
              </div>
            </div>

            <div className="field">
              <label className="label" htmlFor="topic-examtips">
                Exam tips <span className="muted">(one per line)</span>
              </label>
              <textarea
                id="topic-examtips"
                className="textarea"
                rows={3}
                value={form.examTips}
                onChange={(e) => update({ examTips: e.target.value })}
                placeholder={'Show every step of your working — method marks are awarded even if the final answer is wrong.'}
              />
            </div>

            <div className="field">
              <label className="label" htmlFor="topic-definitions">
                Definitions <span className="muted">(one per line, format: Term: meaning)</span>
              </label>
              <textarea
                id="topic-definitions"
                className={`textarea${errors.definitions ? ' has-error' : ''}`}
                rows={4}
                value={form.definitions}
                onChange={(e) => update({ definitions: e.target.value })}
                placeholder={'Quadratic equation: An equation of the form $ax^2 + bx + c = 0$ where $a \\neq 0$\nDiscriminant: The expression $b^2 - 4ac$'}
              />
              {errors.definitions && <span className="error-text">{errors.definitions}</span>}
            </div>

            <div className="field">
              <label className="label" htmlFor="topic-formulas">
                Formulas <span className="muted">(one per line, format: Name | LaTeX | optional note)</span>
              </label>
              <textarea
                id="topic-formulas"
                className={`textarea${errors.formulas ? ' has-error' : ''}`}
                rows={4}
                value={form.formulas}
                onChange={(e) => update({ formulas: e.target.value })}
                placeholder={'Quadratic formula | x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a} | Works for every quadratic equation'}
              />
              {errors.formulas && <span className="error-text">{errors.formulas}</span>}
            </div>

            <div className="field">
              <label className="label" htmlFor="topic-worked">
                Worked examples <span className="muted">(JSON list)</span>
              </label>
              <textarea
                id="topic-worked"
                className={`textarea code-textarea${errors.workedExamples ? ' has-error' : ''}`}
                rows={6}
                value={form.workedExamples}
                onChange={(e) => update({ workedExamples: e.target.value })}
                spellCheck={false}
              />
              {errors.workedExamples && <span className="error-text">{errors.workedExamples}</span>}
              <span className="hint">
                Each example: {'{ "title": "…", "problem": "…", "steps": ["…", "…"], "answer": "…" }'}. Use $...$ inside text for maths.
              </span>
            </div>
          </div>
        )}

        <button type="submit" className="sr-only" tabIndex={-1} aria-hidden="true">
          Submit
        </button>
      </form>
    </Modal>
  );
}
