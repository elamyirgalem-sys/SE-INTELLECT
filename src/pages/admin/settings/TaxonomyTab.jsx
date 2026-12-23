import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, FolderTree, Layers, Pencil, Plus, Trash2 } from 'lucide-react';
import { api } from '../../../lib/api.js';
import { useApi } from '../../../lib/hooks.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { ICONS, Icon } from '../../../lib/icons.js';
import Modal, { ConfirmDialog } from '../../../components/Modal.jsx';
import { ErrorBlock, LoadingBlock, Spinner } from '../../../components/Ui.jsx';

function CurriculumModal({ open, item, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', code: '', system: '', shortName: '', description: '', sortOrder: 9, active: true });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSaving(false);
    setForm(
      item
        ? { name: item.name, code: item.code, system: item.system || '', shortName: item.shortName || '', description: item.description || '', sortOrder: item.sortOrder ?? 9, active: !!item.active }
        : { name: '', code: '', system: '', shortName: '', description: '', sortOrder: 9, active: true }
    );
  }, [open, item]);

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  const submit = async (e) => {
    e?.preventDefault();
    if (form.name.trim().length < 2) {
      setError('Enter a curriculum name.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (item) {
        await api.patch(`/admin/curricula/${item.id}`, { ...form, sortOrder: Number(form.sortOrder) || 0 });
        toast.success('Curriculum updated.');
      } else {
        await api.post('/admin/curricula', { ...form, sortOrder: Number(form.sortOrder) || 0 });
        toast.success('Curriculum created.');
      }
      onSaved?.();
      onClose?.();
    } catch (err) {
      setError(err.message || 'The curriculum could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title={item ? 'Edit curriculum' : 'Add curriculum'}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="curriculum-form" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner /> : null} {saving ? 'Saving…' : item ? 'Save changes' : 'Create curriculum'}
          </button>
        </>
      }
    >
      <form id="curriculum-form" className="stack" style={{ '--gap': '14px' }} onSubmit={submit} noValidate>
        {error && (
          <div className="alert alert-error" role="alert">
            <AlertTriangle size={17} />
            <span>{error}</span>
          </div>
        )}
        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="cur-name">
              Name <span className="req">*</span>
            </label>
            <input id="cur-name" className="input" type="text" maxLength={100} value={form.name} onChange={(e) => update({ name: e.target.value })} placeholder="e.g. Cambridge International" />
          </div>
          <div className="field">
            <label className="label" htmlFor="cur-short">
              Short name
            </label>
            <input id="cur-short" className="input" type="text" maxLength={40} value={form.shortName} onChange={(e) => update({ shortName: e.target.value })} placeholder="e.g. Cambridge" />
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="cur-system">
              Education system
            </label>
            <input id="cur-system" className="input" type="text" maxLength={80} value={form.system} onChange={(e) => update({ system: e.target.value })} placeholder="e.g. Cambridge Assessment International Education" />
          </div>
          <div className="field">
            <label className="label" htmlFor="cur-code">
              Code {item ? <span className="muted">(cannot be changed)</span> : <span className="muted">(optional)</span>}
            </label>
            <input id="cur-code" className="input" type="text" maxLength={40} value={form.code} disabled={!!item} onChange={(e) => update({ code: e.target.value })} placeholder="Generated from the name" />
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="cur-desc">
            Description
          </label>
          <textarea id="cur-desc" className="textarea" rows={2} maxLength={600} value={form.description} onChange={(e) => update({ description: e.target.value })} />
        </div>
        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="cur-order">
              Sort order
            </label>
            <input id="cur-order" className="input" type="number" value={form.sortOrder} onChange={(e) => update({ sortOrder: e.target.value })} />
          </div>
          <div className="field">
            <span className="label">Availability</span>
            <label className="checkbox-row settings-switch">
              <input type="checkbox" checked={form.active} onChange={(e) => update({ active: e.target.checked })} />
              <span>
                Active — shown to students during registration
                <span className="hint">Inactive curricula stay in the database but are hidden from students.</span>
              </span>
            </label>
          </div>
        </div>
        <button type="submit" className="sr-only" tabIndex={-1} aria-hidden="true">
          Submit
        </button>
      </form>
    </Modal>
  );
}

function QualificationModal({ open, item, curriculumId, curriculumName, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', code: '', sortOrder: 9 });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSaving(false);
    setForm(item ? { name: item.name, code: item.code, sortOrder: item.sortOrder ?? 9 } : { name: '', code: '', sortOrder: 9 });
  }, [open, item]);

  const submit = async (e) => {
    e?.preventDefault();
    if (form.name.trim().length < 2) {
      setError('Enter a qualification name, for example “IGCSE” or “UACE”.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (item) {
        await api.patch(`/admin/qualifications/${item.id}`, { name: form.name.trim(), sortOrder: Number(form.sortOrder) || 0 });
        toast.success('Qualification updated.');
      } else {
        await api.post('/admin/qualifications', { curriculumId, name: form.name.trim(), code: form.code.trim(), sortOrder: Number(form.sortOrder) || 0 });
        toast.success('Qualification added.');
      }
      onSaved?.();
      onClose?.();
    } catch (err) {
      setError(err.message || 'The qualification could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title={item ? 'Edit qualification' : 'Add qualification'}
      subtitle={curriculumName ? `Curriculum: ${curriculumName}` : ''}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="qualification-form" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner /> : null} {saving ? 'Saving…' : item ? 'Save changes' : 'Add qualification'}
          </button>
        </>
      }
    >
      <form id="qualification-form" className="stack" style={{ '--gap': '14px' }} onSubmit={submit} noValidate>
        {error && (
          <div className="alert alert-error" role="alert">
            <AlertTriangle size={17} />
            <span>{error}</span>
          </div>
        )}
        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="qual-name">
              Qualification name <span className="req">*</span>
            </label>
            <input id="qual-name" className="input" type="text" maxLength={80} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. IGCSE" />
          </div>
          <div className="field">
            <label className="label" htmlFor="qual-code">
              Code {item ? <span className="muted">(cannot be changed)</span> : <span className="muted">(optional)</span>}
            </label>
            <input id="qual-code" className="input" type="text" maxLength={40} value={form.code} disabled={!!item} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} placeholder="Generated from the name" />
          </div>
        </div>
        <div className="field" style={{ maxWidth: 180 }}>
          <label className="label" htmlFor="qual-order">
            Sort order
          </label>
          <input id="qual-order" className="input" type="number" value={form.sortOrder} onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))} />
        </div>
        <button type="submit" className="sr-only" tabIndex={-1} aria-hidden="true">
          Submit
        </button>
      </form>
    </Modal>
  );
}

function CategoryModal({ open, item, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', code: '', description: '', icon: 'FolderOpen', sortOrder: 9 });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setSaving(false);
    setForm(item ? { name: item.name, code: item.code, description: item.description || '', icon: item.icon || 'FolderOpen', sortOrder: item.sortOrder ?? 9 } : { name: '', code: '', description: '', icon: 'FolderOpen', sortOrder: 9 });
  }, [open, item]);

  const submit = async (e) => {
    e?.preventDefault();
    if (form.name.trim().length < 2) {
      setError('Enter a category name.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (item) {
        await api.patch(`/admin/categories/${item.id}`, { name: form.name.trim(), description: form.description.trim(), icon: form.icon, sortOrder: Number(form.sortOrder) || 0 });
        toast.success('Category updated.');
      } else {
        await api.post('/admin/categories', { name: form.name.trim(), code: form.code.trim(), description: form.description.trim(), icon: form.icon, sortOrder: Number(form.sortOrder) || 0 });
        toast.success('Category created.');
      }
      onSaved?.();
      onClose?.();
    } catch (err) {
      setError(err.message || 'The category could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title={item ? 'Edit category' : 'Add resource category'}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="category-form" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner /> : null} {saving ? 'Saving…' : item ? 'Save changes' : 'Create category'}
          </button>
        </>
      }
    >
      <form id="category-form" className="stack" style={{ '--gap': '14px' }} onSubmit={submit} noValidate>
        {error && (
          <div className="alert alert-error" role="alert">
            <AlertTriangle size={17} />
            <span>{error}</span>
          </div>
        )}
        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="cat-name">
              Category name <span className="req">*</span>
            </label>
            <input id="cat-name" className="input" type="text" maxLength={80} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Topic Tests" />
          </div>
          <div className="field">
            <label className="label" htmlFor="cat-code">
              Code {item ? <span className="muted">(cannot be changed)</span> : <span className="muted">(optional)</span>}
            </label>
            <input id="cat-code" className="input" type="text" maxLength={40} value={form.code} disabled={!!item} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} placeholder="Generated from the name" />
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="cat-desc">
            Description
          </label>
          <textarea id="cat-desc" className="textarea" rows={2} maxLength={300} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
        </div>
        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="cat-icon">
              Icon
            </label>
            <div className="row" style={{ '--gap': '8px' }}>
              <span className="admin-person-icon">
                <Icon name={form.icon} size={16} />
              </span>
              <select id="cat-icon" className="select" value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}>
                {Object.keys(ICONS).map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label className="label" htmlFor="cat-order">
              Sort order
            </label>
            <input id="cat-order" className="input" type="number" value={form.sortOrder} onChange={(e) => setForm((f) => ({ ...f, sortOrder: e.target.value }))} />
          </div>
        </div>
        <button type="submit" className="sr-only" tabIndex={-1} aria-hidden="true">
          Submit
        </button>
      </form>
    </Modal>
  );
}

export default function TaxonomyTab() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi('/admin/taxonomy');
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.del(`/admin/qualifications/${deleteTarget.id}`);
      toast.success(`Qualification “${deleteTarget.name}” deleted.`);
      setDeleteTarget(null);
      reload();
    } catch (err) {
      toast.error(err.message || 'The qualification could not be deleted.');
    } finally {
      setDeleting(false);
    }
  };

  if (loading && !data) return <LoadingBlock label="Loading curricula and categories…" />;
  if (error) return <ErrorBlock error={error} onRetry={reload} title="We could not load curricula and categories" />;
  if (!data) return null;

  return (
    <>
      <div className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>
              <Layers size={18} /> Curricula &amp; qualifications
            </h2>
            <p>Curricula and their qualifications are used by registration, resource uploads and student filters.</p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModal({ type: 'curriculum' })}>
            <Plus size={15} /> Add curriculum
          </button>
        </div>

        <div className="taxonomy-grid">
          {data.curricula.map((c) => (
            <div key={c.id} className={`taxonomy-card${c.active ? '' : ' is-inactive'}`}>
              <div className="taxonomy-card-head">
                <div className="grow">
                  <strong>{c.name}</strong>
                  <span className="cell-sub">
                    {c.system} · code <code>{c.code}</code> · short name “{c.shortName}”
                  </span>
                </div>
                <span className={`badge ${c.active ? 'badge-green' : 'badge-muted'}`}>{c.active ? 'Active' : 'Inactive'}</span>
                <button type="button" className="btn btn-icon btn-xs btn-secondary" title="Edit curriculum" aria-label={`Edit ${c.name}`} onClick={() => setModal({ type: 'curriculum', item: c })}>
                  <Pencil size={14} />
                </button>
              </div>
              {c.description && <p className="taxonomy-desc">{c.description}</p>}
              <div className="taxonomy-quals">
                {c.qualifications.length === 0 && <span className="hint">No qualifications yet.</span>}
                {c.qualifications.map((q) => (
                  <span key={q.id} className="qual-chip">
                    <span>
                      {q.name} <em>{q.code}</em>
                    </span>
                    <button type="button" title="Edit qualification" aria-label={`Edit ${q.name}`} onClick={() => setModal({ type: 'qualification', item: q, curriculumId: c.id, curriculumName: c.name })}>
                      <Pencil size={12} />
                    </button>
                    <button type="button" title="Delete qualification" aria-label={`Delete ${q.name}`} onClick={() => setDeleteTarget({ ...q, curriculumName: c.name })}>
                      <Trash2 size={12} />
                    </button>
                  </span>
                ))}
                <button type="button" className="btn btn-secondary btn-xs" onClick={() => setModal({ type: 'qualification', curriculumId: c.id, curriculumName: c.name })}>
                  <Plus size={13} /> Add qualification
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>
              <FolderTree size={18} /> Resource categories
            </h2>
            <p>Categories organise the library: past papers, mark schemes, revision notes, worksheets, study guides, practice questions and formula sheets.</p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModal({ type: 'category' })}>
            <Plus size={15} /> Add category
          </button>
        </div>
        <div className="table-wrap">
          <table className="data admin-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Code</th>
                <th>Description</th>
                <th>Order</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.categories.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <div className="admin-person-cell">
                      <span className="admin-person-icon">
                        <Icon name={cat.icon} size={15} />
                      </span>
                      <strong>{cat.name}</strong>
                    </div>
                  </td>
                  <td>
                    <code>{cat.code}</code>
                  </td>
                  <td>{cat.description || <span className="muted">—</span>}</td>
                  <td>{cat.sortOrder}</td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="btn btn-secondary btn-xs" onClick={() => setModal({ type: 'category', item: cat })}>
                        <Pencil size={14} /> Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <CurriculumModal open={modal?.type === 'curriculum'} item={modal?.item || null} onClose={() => setModal(null)} onSaved={reload} />
      <QualificationModal
        open={modal?.type === 'qualification'}
        item={modal?.item || null}
        curriculumId={modal?.curriculumId}
        curriculumName={modal?.curriculumName}
        onClose={() => setModal(null)}
        onSaved={reload}
      />
      <CategoryModal open={modal?.type === 'category'} item={modal?.item || null} onClose={() => setModal(null)} onSaved={reload} />

      <ConfirmDialog
        open={!!deleteTarget}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this qualification?"
        confirmLabel="Delete qualification"
        message={
          deleteTarget
            ? `“${deleteTarget.name}” (${deleteTarget.curriculumName}) will be removed. Qualifications that are still used by students or resources cannot be deleted.`
            : ''
        }
      >
        {deleteTarget && (
          <div className="alert alert-warning">
            <CheckCircle2 size={17} />
            <span>If this qualification is in use, the server will refuse the deletion and explain how many records still depend on it.</span>
          </div>
        )}
      </ConfirmDialog>
    </>
  );
}
