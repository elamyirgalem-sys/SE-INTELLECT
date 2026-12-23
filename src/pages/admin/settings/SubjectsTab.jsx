import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, BookOpen, FileQuestion, FolderOpen, Layers, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../../../lib/api.js';
import { useApi } from '../../../lib/hooks.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { ICONS, Icon } from '../../../lib/icons.js';
import Modal, { ConfirmDialog } from '../../../components/Modal.jsx';
import { EmptyState, ErrorBlock, LoadingBlock, Spinner } from '../../../components/Ui.jsx';
import TopicFormModal from '../TopicFormModal.jsx';

const emptySubject = { name: '', slug: '', icon: 'BookOpen', color: '#286B4B', tagline: '', description: '', sortOrder: 99, curricula: [] };

function SubjectModal({ open, item, curricula, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(emptySubject);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSaving(false);
    setForm(
      item
        ? { name: item.name, slug: item.slug, icon: item.icon || 'BookOpen', color: item.color || '#286B4B', tagline: item.tagline || '', description: item.description || '', sortOrder: item.sortOrder ?? 99, curricula: item.curricula || [] }
        : emptySubject
    );
  }, [open, item]);

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));
  const toggleCurriculum = (code) =>
    setForm((f) => ({ ...f, curricula: f.curricula.includes(code) ? f.curricula.filter((c) => c !== code) : [...f.curricula, code] }));

  const submit = async (e) => {
    e?.preventDefault();
    if (form.name.trim().length < 2) {
      setError('Enter a subject name.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = { ...form, name: form.name.trim(), slug: form.slug.trim(), sortOrder: Number(form.sortOrder) || 0 };
      if (item) {
        await api.patch(`/admin/subjects/${item.id}`, payload);
        toast.success('Subject updated.');
      } else {
        await api.post('/admin/subjects', payload);
        toast.success('Subject created.');
      }
      onSaved?.();
      onClose?.();
    } catch (err) {
      setError(err.message || 'The subject could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title={item ? 'Edit subject' : 'Add subject'}
      subtitle={item ? `${item.topicCount} topics · ${item.questionCount} questions · ${item.resourceCount} resources` : 'New subjects appear on the Subjects page and in admin upload forms immediately.'}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="subject-form" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner /> : null} {saving ? 'Saving…' : item ? 'Save changes' : 'Create subject'}
          </button>
        </>
      }
    >
      <form id="subject-form" className="stack" style={{ '--gap': '14px' }} onSubmit={submit} noValidate>
        {error && (
          <div className="alert alert-error" role="alert">
            <AlertTriangle size={17} />
            <span>{error}</span>
          </div>
        )}
        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="sub-name">
              Subject name <span className="req">*</span>
            </label>
            <input id="sub-name" className="input" type="text" maxLength={80} value={form.name} onChange={(e) => update({ name: e.target.value })} placeholder="e.g. Further Mathematics" />
          </div>
          <div className="field">
            <label className="label" htmlFor="sub-slug">
              URL slug <span className="muted">(optional)</span>
            </label>
            <input id="sub-slug" className="input" type="text" maxLength={80} value={form.slug} onChange={(e) => update({ slug: e.target.value })} placeholder="Generated from the name" />
          </div>
        </div>
        <div className="form-grid-3">
          <div className="field">
            <label className="label" htmlFor="sub-icon">
              Icon
            </label>
            <div className="row" style={{ '--gap': '8px' }}>
              <span className="subject-icon subject-icon-sm" style={{ background: `${form.color}1f`, color: form.color }}>
                <Icon name={form.icon} size={18} />
              </span>
              <select id="sub-icon" className="select" value={form.icon} onChange={(e) => update({ icon: e.target.value })}>
                {Object.keys(ICONS).map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label className="label" htmlFor="sub-color">
              Accent colour
            </label>
            <div className="row" style={{ '--gap': '8px' }}>
              <input id="sub-color" type="color" className="color-input" value={form.color} onChange={(e) => update({ color: e.target.value })} aria-label="Accent colour" />
              <input className="input input-sm" type="text" maxLength={7} value={form.color} onChange={(e) => update({ color: e.target.value })} aria-label="Accent colour hex code" />
            </div>
          </div>
          <div className="field">
            <label className="label" htmlFor="sub-order">
              Sort order
            </label>
            <input id="sub-order" className="input" type="number" value={form.sortOrder} onChange={(e) => update({ sortOrder: e.target.value })} />
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="sub-tagline">
            Tagline
          </label>
          <input id="sub-tagline" className="input" type="text" maxLength={200} value={form.tagline} onChange={(e) => update({ tagline: e.target.value })} placeholder="A short line shown on the subject card" />
        </div>
        <div className="field">
          <label className="label" htmlFor="sub-desc">
            Description
          </label>
          <textarea id="sub-desc" className="textarea" rows={2} maxLength={1200} value={form.description} onChange={(e) => update({ description: e.target.value })} />
        </div>
        <div className="field">
          <span className="label">Available under curricula</span>
          <div className="row wrap" style={{ '--gap': '14px' }}>
            {curricula.map((c) => (
              <label key={c.code} className="checkbox-row">
                <input type="checkbox" checked={form.curricula.includes(c.code)} onChange={() => toggleCurriculum(c.code)} />
                <span>{c.name}</span>
              </label>
            ))}
          </div>
          <span className="hint">Students can only pick this subject if it is available under their curriculum.</span>
        </div>
        <button type="submit" className="sr-only" tabIndex={-1} aria-hidden="true">
          Submit
        </button>
      </form>
    </Modal>
  );
}

export default function SubjectsTab() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi('/admin/subjects');
  const { data: taxonomy } = useApi('/admin/taxonomy');
  const [selectedId, setSelectedId] = useState(null);
  const [subjectModal, setSubjectModal] = useState(null); // { item } | { item: null }
  const [topicModal, setTopicModal] = useState(null); // { topic } | { topic: null }
  const [deleteSubject, setDeleteSubject] = useState(null);
  const [deleteTopic, setDeleteTopic] = useState(null);
  const [busy, setBusy] = useState(false);
  const topicsRef = useRef(null);

  const subjects = data?.subjects || [];
  const selected = subjects.find((s) => s.id === selectedId) || null;

  const { data: topicsData, loading: topicsLoading, error: topicsError, reload: reloadTopics } = useApi(selectedId ? `/admin/topics?subjectId=${selectedId}` : null, [selectedId]);
  const topics = topicsData?.topics || [];

  useEffect(() => {
    if (!selectedId && subjects.length) setSelectedId(subjects[0].id);
  }, [subjects, selectedId]);

  const openTopics = (id) => {
    setSelectedId(id);
    setTimeout(() => topicsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  const confirmDeleteSubject = async () => {
    if (!deleteSubject) return;
    setBusy(true);
    try {
      await api.del(`/admin/subjects/${deleteSubject.id}`);
      toast.success(`Subject “${deleteSubject.name}” deleted.`);
      if (selectedId === deleteSubject.id) setSelectedId(null);
      setDeleteSubject(null);
      reload();
    } catch (err) {
      toast.error(err.message || 'The subject could not be deleted.');
    } finally {
      setBusy(false);
    }
  };

  const confirmDeleteTopic = async () => {
    if (!deleteTopic) return;
    setBusy(true);
    try {
      await api.del(`/admin/topics/${deleteTopic.id}`);
      toast.success(`Topic “${deleteTopic.title}” deleted.`);
      setDeleteTopic(null);
      reloadTopics();
      reload();
    } catch (err) {
      toast.error(err.message || 'The topic could not be deleted.');
    } finally {
      setBusy(false);
    }
  };

  if (loading && !data) return <LoadingBlock label="Loading subjects…" />;
  if (error) return <ErrorBlock error={error} onRetry={reload} title="We could not load subjects" />;
  if (!data) return null;

  return (
    <>
      <div className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>
              <Layers size={18} /> Subjects
            </h2>
            <p>Subjects shown on the student site. Select a subject to manage its topics and revision notes.</p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setSubjectModal({ item: null })}>
            <Plus size={15} /> Add subject
          </button>
        </div>

        <div className="table-wrap">
          <table className="data admin-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Curricula</th>
                <th>Topics</th>
                <th>Questions</th>
                <th>Resources</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {subjects.map((s) => (
                <tr key={s.id} className={selectedId === s.id ? 'is-selected-row' : undefined}>
                  <td>
                    <div className="admin-person-cell">
                      <span className="subject-icon subject-icon-sm" style={{ background: `${s.color}1f`, color: s.color }}>
                        <Icon name={s.icon} size={17} />
                      </span>
                      <div>
                        <strong>{s.name}</strong>
                        <span className="cell-sub">
                          /subjects/{s.slug} · order {s.sortOrder}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="row wrap" style={{ '--gap': '4px' }}>
                      {(s.curricula || []).map((code) => (
                        <span key={code} className="badge badge-soft">
                          {taxonomy?.curricula.find((c) => c.code === code)?.shortName || code}
                        </span>
                      ))}
                      {(s.curricula || []).length === 0 && <span className="muted">None</span>}
                    </div>
                  </td>
                  <td>{s.topicCount}</td>
                  <td>{s.questionCount}</td>
                  <td>{s.resourceCount}</td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="btn btn-secondary btn-xs" onClick={() => openTopics(s.id)}>
                        <BookOpen size={14} /> Topics
                      </button>
                      <button type="button" className="btn btn-icon btn-xs btn-secondary" title="Edit subject" aria-label={`Edit ${s.name}`} onClick={() => setSubjectModal({ item: s })}>
                        <Pencil size={14} />
                      </button>
                      <button type="button" className="btn btn-icon btn-xs btn-danger-soft" title="Delete subject" aria-label={`Delete ${s.name}`} onClick={() => setDeleteSubject(s)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-panel" ref={topicsRef} id="topics-panel">
        <div className="admin-panel-head">
          <div>
            <h2>
              <BookOpen size={18} /> Topics &amp; revision notes {selected ? `— ${selected.name}` : ''}
            </h2>
            <p>Topics power the subject pages, revision notes library and practice questions. Notes can be edited here without touching code.</p>
          </div>
          {selected && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setTopicModal({ topic: null })}>
              <Plus size={15} /> New topic
            </button>
          )}
        </div>

        {!selected && <EmptyState icon={BookOpen} title="Choose a subject">Select a subject above to see and manage its topics.</EmptyState>}
        {selected && topicsLoading && !topicsData && <LoadingBlock label="Loading topics…" />}
        {selected && topicsError && <ErrorBlock error={topicsError} onRetry={reloadTopics} title="We could not load topics" />}
        {selected && topicsData && topics.length === 0 && (
          <EmptyState
            icon={BookOpen}
            title={`${selected.name} has no topics yet`}
            action={
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setTopicModal({ topic: null })}>
                <Plus size={15} /> Create the first topic
              </button>
            }
          >
            Add a topic with revision notes, definitions, formulas and worked examples.
          </EmptyState>
        )}
        {selected && topicsData && topics.length > 0 && (
          <div className="table-wrap">
            <table className="data admin-table">
              <thead>
                <tr>
                  <th style={{ width: 52 }}>Order</th>
                  <th>Topic</th>
                  <th>Difficulty</th>
                  <th>Study time</th>
                  <th>Questions</th>
                  <th>Notes content</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {topics.map((t) => {
                  const c = t.content || {};
                  const bits = [
                    c.keyPoints?.length ? `${c.keyPoints.length} key points` : null,
                    c.definitions?.length ? `${c.definitions.length} definitions` : null,
                    c.formulas?.length ? `${c.formulas.length} formulas` : null,
                    c.workedExamples?.length ? `${c.workedExamples.length} worked examples` : null,
                  ].filter(Boolean);
                  return (
                    <tr key={t.id}>
                      <td>{t.orderIndex}</td>
                      <td>
                        <strong>{t.title}</strong>
                        <span className="cell-sub">
                          /{t.slug}
                          {t.summary ? ` · ${t.summary}` : ''}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-outline">{t.difficulty}</span>
                      </td>
                      <td>{t.estMinutes} min</td>
                      <td>
                        <span className="badge badge-soft">
                          <FileQuestion size={12} /> {t.questionCount}
                        </span>
                      </td>
                      <td>{bits.length ? bits.join(' · ') : <span className="muted">No notes written yet</span>}</td>
                      <td>
                        <div className="table-actions">
                          <button type="button" className="btn btn-secondary btn-xs" onClick={() => setTopicModal({ topic: t })}>
                            <Pencil size={14} /> Edit
                          </button>
                          <button type="button" className="btn btn-icon btn-xs btn-danger-soft" title="Delete topic" aria-label={`Delete ${t.title}`} onClick={() => setDeleteTopic(t)}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <SubjectModal open={!!subjectModal} item={subjectModal?.item || null} curricula={taxonomy?.curricula || []} onClose={() => setSubjectModal(null)} onSaved={reload} />

      <TopicFormModal
        open={!!topicModal}
        topic={topicModal?.topic || null}
        subjects={subjects}
        onClose={() => setTopicModal(null)}
        onSaved={() => {
          reloadTopics();
          reload();
        }}
      />

      <ConfirmDialog
        open={!!deleteSubject}
        onCancel={() => {
          if (!busy) setDeleteSubject(null);
        }}
        onConfirm={confirmDeleteSubject}
        loading={busy}
        title="Delete this subject?"
        confirmLabel="Delete subject"
        message={
          deleteSubject
            ? `“${deleteSubject.name}” will be removed along with its ${deleteSubject.topicCount} topic(s) and ${deleteSubject.questionCount} question(s). Uploaded resources are kept but become unassigned.`
            : ''
        }
      >
        {deleteSubject && (
          <div className="alert alert-error">
            <FolderOpen size={17} />
            <span>This cannot be undone. Consider renaming the subject instead if students still need it.</span>
          </div>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={!!deleteTopic}
        onCancel={() => {
          if (!busy) setDeleteTopic(null);
        }}
        onConfirm={confirmDeleteTopic}
        loading={busy}
        title="Delete this topic?"
        confirmLabel="Delete topic"
        message={deleteTopic ? `“${deleteTopic.title}” and its revision notes will be removed. ${deleteTopic.questionCount} linked question(s) will also be deleted.` : ''}
      />
    </>
  );
}
