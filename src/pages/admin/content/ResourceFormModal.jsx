import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileUp, Info, Sparkles, UploadCloud, X } from 'lucide-react';
import { api, uploadWithProgress } from '../../../lib/api.js';
import { useApi } from '../../../lib/hooks.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { formatBytes } from '../../../lib/format.js';
import Modal from '../../../components/Modal.jsx';
import { Spinner } from '../../../components/Ui.jsx';

export const ACCEPTED_EXT = ['pdf', 'docx', 'doc', 'pptx', 'ppt', 'jpg', 'jpeg', 'png'];
export const ACCEPT_ATTR = '.pdf,.docx,.doc,.pptx,.ppt,.jpg,.jpeg,.png';
export const MAX_FILE_BYTES = 60 * 1024 * 1024;
export const SESSION_OPTIONS = ['February/March', 'May/June', 'October/November'];

export function extOf(name) {
  return String(name || '').split('.').pop().toLowerCase();
}

export function validateFile(file) {
  const ext = extOf(file.name);
  if (!ACCEPTED_EXT.includes(ext)) {
    return `Unsupported file type${ext ? ` “.${ext}”` : ''}. Allowed formats: PDF, DOCX, DOC, PPTX, PPT, JPG, PNG.`;
  }
  if (file.size > MAX_FILE_BYTES) {
    return `“${file.name}” is ${formatBytes(file.size)}. The maximum file size is 60 MB.`;
  }
  if (file.size === 0) return `“${file.name}” is empty. Please choose a different file.`;
  return '';
}

export function emptyResourceForm() {
  return {
    title: '',
    description: '',
    curriculumId: '',
    qualificationId: '',
    subjectId: '',
    topicId: '',
    categoryId: '',
    year: '',
    session: '',
    paperNumber: '',
    board: 'SE-INTELLECT',
    visibility: 'registered',
    status: 'draft',
    isOfficial: false,
    relatedResourceId: '',
  };
}

export function resourceToForm(r) {
  return {
    title: r.title || '',
    description: r.description || '',
    curriculumId: r.curriculum?.id ? String(r.curriculum.id) : '',
    qualificationId: r.qualification?.id ? String(r.qualification.id) : '',
    subjectId: r.subject?.id ? String(r.subject.id) : '',
    topicId: r.topic?.id ? String(r.topic.id) : '',
    categoryId: r.category?.id ? String(r.category.id) : '',
    year: r.year ?? '',
    session: r.session || '',
    paperNumber: r.paperNumber || '',
    board: r.board || 'SE-INTELLECT',
    visibility: r.visibility || 'registered',
    status: r.status || 'draft',
    isOfficial: !!r.isOfficial,
    relatedResourceId: r.relatedResourceId ? String(r.relatedResourceId) : '',
  };
}

/** Shared curriculum → qualification → subject → topic select group. */
export function ResourceTaxonomyFields({ form, setForm, taxonomy, topics, errors = {} }) {
  const curricula = taxonomy?.curricula || [];
  const subjects = taxonomy?.subjects || [];
  const selectedCurriculum = curricula.find((c) => String(c.id) === String(form.curriculumId));
  const qualifications = selectedCurriculum?.qualifications || [];

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  return (
    <div className="form-grid">
      <div className="field">
        <label className="label" htmlFor="res-curriculum">
          Curriculum <span className="req">*</span>
        </label>
        <select
          id="res-curriculum"
          className={`select${errors.curriculumId ? ' has-error' : ''}`}
          value={form.curriculumId}
          onChange={(e) => {
            const curriculumId = e.target.value;
            const cur = curricula.find((c) => String(c.id) === curriculumId);
            const qualStillValid = cur?.qualifications.some((q) => String(q.id) === String(form.qualificationId));
            update({ curriculumId, qualificationId: qualStillValid ? form.qualificationId : '' });
          }}
        >
          <option value="">Select curriculum…</option>
          {curricula.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {errors.curriculumId && <span className="error-text">{errors.curriculumId}</span>}
      </div>

      <div className="field">
        <label className="label" htmlFor="res-qualification">
          Qualification <span className="req">*</span>
        </label>
        <select
          id="res-qualification"
          className={`select${errors.qualificationId ? ' has-error' : ''}`}
          value={form.qualificationId}
          onChange={(e) => update({ qualificationId: e.target.value })}
          disabled={!form.curriculumId}
        >
          <option value="">{form.curriculumId ? 'Select qualification…' : 'Choose a curriculum first'}</option>
          {qualifications.map((q) => (
            <option key={q.id} value={q.id}>
              {q.name}
            </option>
          ))}
        </select>
        {errors.qualificationId && <span className="error-text">{errors.qualificationId}</span>}
      </div>

      <div className="field">
        <label className="label" htmlFor="res-subject">
          Subject <span className="req">*</span>
        </label>
        <select
          id="res-subject"
          className={`select${errors.subjectId ? ' has-error' : ''}`}
          value={form.subjectId}
          onChange={(e) => update({ subjectId: e.target.value, topicId: '' })}
        >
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
        <label className="label" htmlFor="res-topic">
          Topic <span className="muted">(optional)</span>
        </label>
        <select id="res-topic" className="select" value={form.topicId} onChange={(e) => update({ topicId: e.target.value })} disabled={!form.subjectId}>
          <option value="">{form.subjectId ? 'No specific topic' : 'Choose a subject first'}</option>
          {(topics || []).map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function ResourceClassificationFields({ form, setForm, taxonomy, errors = {}, idPrefix = 'res' }) {
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));
  return (
    <>
      <div className="form-grid">
        <div className="field">
          <label className="label" htmlFor={`${idPrefix}-category`}>
            Category <span className="req">*</span>
          </label>
          <select
            id={`${idPrefix}-category`}
            className={`select${errors.categoryId ? ' has-error' : ''}`}
            value={form.categoryId}
            onChange={(e) => update({ categoryId: e.target.value })}
          >
            <option value="">Select category…</option>
            {(taxonomy?.categories || []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.categoryId && <span className="error-text">{errors.categoryId}</span>}
        </div>
        <div className="field">
          <label className="label" htmlFor={`${idPrefix}-year`}>
            Exam year
          </label>
          <input
            id={`${idPrefix}-year`}
            className={`input${errors.year ? ' has-error' : ''}`}
            type="number"
            min="1980"
            max={new Date().getFullYear() + 1}
            placeholder="e.g. 2025"
            value={form.year}
            onChange={(e) => update({ year: e.target.value })}
          />
          {errors.year && <span className="error-text">{errors.year}</span>}
        </div>
        <div className="field">
          <label className="label" htmlFor={`${idPrefix}-session`}>
            Session
          </label>
          <select id={`${idPrefix}-session`} className="select" value={form.session} onChange={(e) => update({ session: e.target.value })}>
            <option value="">Not specified</option>
            {SESSION_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            {form.session && !SESSION_OPTIONS.includes(form.session) && <option value={form.session}>{form.session}</option>}
          </select>
        </div>
        <div className="field">
          <label className="label" htmlFor={`${idPrefix}-paper`}>
            Paper number
          </label>
          <input
            id={`${idPrefix}-paper`}
            className="input"
            type="text"
            placeholder="e.g. Paper 2"
            maxLength={20}
            value={form.paperNumber}
            onChange={(e) => update({ paperNumber: e.target.value })}
          />
        </div>
      </div>

      <div className="form-grid">
        <div className="field">
          <label className="label" htmlFor={`${idPrefix}-visibility`}>
            Visibility
          </label>
          <select id={`${idPrefix}-visibility`} className="select" value={form.visibility} onChange={(e) => update({ visibility: e.target.value })}>
            <option value="public">Public — anyone, including visitors</option>
            <option value="registered">Registered Students Only</option>
          </select>
          <span className="hint">
            {form.visibility === 'public'
              ? 'Visible and downloadable without signing in.'
              : 'Students must be signed in to view or download. Every resource is free for registered students.'}
          </span>
        </div>
        <div className="field">
          <label className="label" htmlFor={`${idPrefix}-status`}>
            Publication status
          </label>
          <select id={`${idPrefix}-status`} className="select" value={form.status} onChange={(e) => update({ status: e.target.value })}>
            <option value="draft">Save as draft — hidden from students</option>
            <option value="published">Publish — live on the student site</option>
          </select>
          <span className="hint">{form.status === 'published' ? 'Appears immediately in the matching subject, category and year.' : 'Only administrators can see drafts.'}</span>
        </div>
      </div>
    </>
  );
}

export function FileDrop({ file, onFile, disabled, label = 'File', required = false }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleFiles = (fileList) => {
    const f = fileList?.[0];
    if (!f) return;
    const problem = validateFile(f);
    if (problem) {
      setLocalError(problem);
      return;
    }
    setLocalError('');
    onFile(f);
  };

  return (
    <div className="field">
      <span className="label">
        {label} {required && <span className="req">*</span>}
      </span>
      <div
        className={`upload-drop${drag ? ' is-drag' : ''}${file ? ' has-file' : ''}${disabled ? ' is-disabled' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          if (!disabled) handleFiles(e.dataTransfer.files);
        }}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Choose a file to upload"
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT_ATTR}
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
        {file ? (
          <>
            <span className="upload-drop-icon ok">
              <CheckCircle2 size={22} />
            </span>
            <div className="grow">
              <strong>{file.name}</strong>
              <span>
                {formatBytes(file.size)} · .{extOf(file.name).toUpperCase()} · click to choose a different file
              </span>
            </div>
            <button
              type="button"
              className="modal-close"
              onClick={(e) => {
                e.stopPropagation();
                onFile(null);
              }}
              aria-label="Remove selected file"
            >
              <X size={16} />
            </button>
          </>
        ) : (
          <>
            <span className="upload-drop-icon">
              <UploadCloud size={24} />
            </span>
            <div>
              <strong>Drop a file here or click to browse</strong>
              <span>PDF, DOCX, DOC, PPTX, PPT, JPG or PNG · up to 60 MB</span>
            </div>
          </>
        )}
      </div>
      {localError && <span className="error-text">{localError}</span>}
    </div>
  );
}

export default function ResourceFormModal({ open, mode = 'create', resource = null, taxonomy, onClose, onSaved }) {
  const toast = useToast();
  const editing = mode === 'edit' && resource;
  const [form, setForm] = useState(emptyResourceForm);
  const [file, setFile] = useState(null);
  const [detected, setDetected] = useState(null);
  const [inspecting, setInspecting] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [duplicate, setDuplicate] = useState(null);
  const [progress, setProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [papers, setPapers] = useState([]);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setFormError('');
    setDuplicate(null);
    setProgress(0);
    setFile(null);
    setDetected(null);
    setInspecting(false);
    setForm(editing ? resourceToForm(resource) : emptyResourceForm());
    if (!editing) {
      api
        .get('/admin/resources?category=past-paper&pageSize=100&sort=title')
        .then((d) => setPapers(d.items || []))
        .catch(() => setPapers([]));
    }
  }, [open, editing, resource]);

  const { data: topicsData } = useApi(open && form.subjectId ? `/admin/topics?subjectId=${form.subjectId}` : null, [form.subjectId, open]);
  const topics = topicsData?.topics || [];

  const selectedCurriculum = useMemo(() => (taxonomy?.curricula || []).find((c) => String(c.id) === String(form.curriculumId)), [taxonomy, form.curriculumId]);

  const handleFile = async (f) => {
    setFile(f);
    setDetected(null);
    setDuplicate(null);
    setFormError('');
    setErrors((e) => ({ ...e, file: undefined }));
    if (!f) return;
    setInspecting(true);
    try {
      const guess = await api.post('/admin/resources/inspect', { filename: f.name });
      const detectedParts = [];
      if (guess.categoryName) detectedParts.push(guess.categoryName);
      if (guess.qualificationName) detectedParts.push(guess.qualificationName);
      if (guess.subjectName) detectedParts.push(guess.subjectName);
      if (guess.year) detectedParts.push(String(guess.year));
      if (guess.session) detectedParts.push(guess.session);
      if (guess.paperNumber) detectedParts.push(guess.paperNumber);
      setDetected({ parts: detectedParts, guess });
      setForm((prev) => ({
        ...prev,
        title: prev.title.trim() ? prev.title : guess.title || '',
        curriculumId: guess.curriculumId ? String(guess.curriculumId) : prev.curriculumId,
        qualificationId: guess.qualificationId ? String(guess.qualificationId) : prev.qualificationId,
        subjectId: guess.subjectId ? String(guess.subjectId) : prev.subjectId,
        categoryId: guess.categoryId ? String(guess.categoryId) : prev.categoryId,
        year: guess.year ? String(guess.year) : prev.year,
        session: guess.session || prev.session,
        paperNumber: guess.paperNumber || prev.paperNumber,
        board: guess.board || prev.board,
      }));
    } catch {
      setDetected({ parts: [], guess: {} });
    } finally {
      setInspecting(false);
    }
  };

  const validate = () => {
    const e = {};
    if (form.title.trim().length < 2) e.title = 'Please enter a title (at least 2 characters).';
    if (!form.curriculumId) e.curriculumId = 'Choose a curriculum.';
    if (!form.qualificationId) e.qualificationId = 'Choose a qualification.';
    if (!form.subjectId) e.subjectId = 'Choose a subject.';
    if (!form.categoryId) e.categoryId = 'Choose a category.';
    if (form.year !== '' && (Number(form.year) < 1980 || Number(form.year) > new Date().getFullYear() + 1 || !Number.isInteger(Number(form.year)))) {
      e.year = 'Enter a valid exam year.';
    }
    if (!editing && !file) e.file = 'Please choose a file to upload.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (allowDuplicate = false, overrides = {}) => {
    if (saving) return;
    if (!validate()) {
      setFormError('Please fix the highlighted fields and try again.');
      return;
    }
    const data = { ...form, ...overrides };
    setFormError('');
    setDuplicate(null);
    setSaving(true);
    setProgress(0);
    try {
      let saved;
      if (editing) {
        const payload = { ...data, year: data.year === '' ? null : Number(data.year), relatedResourceId: data.relatedResourceId || null };
        const res = await api.patch(`/admin/resources/${resource.id}`, payload);
        saved = res.resource;
        toast.success(resource.status !== saved.status ? (saved.status === 'published' ? 'Resource updated and published.' : 'Resource updated and moved to drafts.') : 'Resource updated.');
      } else {
        const fd = new FormData();
        fd.append('file', file);
        for (const [key, value] of Object.entries(data)) {
          if (value === '' || value === null || value === undefined) continue;
          fd.append(key, typeof value === 'boolean' ? (value ? '1' : '0') : String(value));
        }
        if (allowDuplicate) fd.append('allowDuplicate', '1');
        const res = await uploadWithProgress('/admin/resources', fd, setProgress);
        saved = res.resource;
        toast.success(saved.status === 'published' ? 'Resource published and live on the student site.' : 'Resource saved as a draft.');
      }
      onSaved?.(saved);
      onClose?.();
    } catch (err) {
      if (err?.data?.code === 'DUPLICATE_FILE') {
        setDuplicate({ message: err.message, duplicate: err.data.duplicate });
      } else {
        setFormError(err?.message || 'The resource could not be saved. Please try again.');
        if (Array.isArray(err?.data?.errors)) {
          const next = {};
          err.data.errors.forEach((msg) => {
            if (/title/i.test(msg)) next.title = msg;
            else if (/curriculum/i.test(msg)) next.curriculumId = msg;
            else if (/qualification/i.test(msg)) next.qualificationId = msg;
            else if (/subject/i.test(msg)) next.subjectId = msg;
            else if (/category/i.test(msg)) next.categoryId = msg;
            else if (/year/i.test(msg)) next.year = msg;
          });
          setErrors(next);
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      size="lg"
      title={editing ? 'Edit resource' : 'Add new resource'}
      subtitle={
        editing
          ? `${resource.originalFilename} · ${formatBytes(resource.fileSize)} · version ${resource.version}`
          : 'Upload a file, check the automatically detected details, then publish it to the student site.'
      }
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          {editing ? (
            <button type="button" className="btn btn-primary" onClick={() => submit(false)} disabled={saving}>
              {saving ? <Spinner /> : null} {saving ? 'Saving…' : 'Save changes'}
            </button>
          ) : (
            <>
              <button type="button" className="btn btn-secondary" onClick={() => submit(false, { status: 'draft' })} disabled={saving || inspecting}>
                Save as draft
              </button>
              <button type="button" className="btn btn-primary" onClick={() => submit(false, { status: 'published' })} disabled={saving || inspecting}>
                {saving ? <Spinner /> : <FileUp size={16} />} {saving ? `Uploading ${progress}%` : 'Publish resource'}
              </button>
            </>
          )}
        </>
      }
    >
      <form
        className="stack resource-form"
        style={{ '--gap': '16px' }}
        onSubmit={(e) => {
          e.preventDefault();
          submit(false);
        }}
      >
        {formError && (
          <div className="alert alert-error" role="alert">
            <AlertTriangle size={17} />
            <span>{formError}</span>
          </div>
        )}

        {duplicate && (
          <div className="alert alert-warning" role="alert">
            <AlertTriangle size={17} />
            <div className="grow">
              <strong>Possible duplicate file</strong>
              <p>{duplicate.message}</p>
              <button type="button" className="btn btn-secondary btn-sm mt-1" onClick={() => submit(true)} disabled={saving}>
                Upload anyway
              </button>
            </div>
          </div>
        )}

        {!editing && <FileDrop file={file} onFile={handleFile} disabled={saving} />}
        {errors.file && <span className="error-text">{errors.file}</span>}

        {inspecting && (
          <div className="detect-banner is-loading">
            <Spinner /> Reading the file name to detect its category, subject and year…
          </div>
        )}
        {!inspecting && detected && (
          <div className={`detect-banner${detected.parts.length ? '' : ' is-empty'}`}>
            {detected.parts.length ? (
              <>
                <Sparkles size={16} />
                <span>
                  <strong>Auto-categorised from the file name:</strong> {detected.parts.join(' · ')}. Check every field below before publishing.
                </span>
              </>
            ) : (
              <>
                <Info size={16} />
                <span>We could not detect details from this file name. Please complete the fields below manually.</span>
              </>
            )}
          </div>
        )}

        <div className="field">
          <label className="label" htmlFor="res-title">
            Title <span className="req">*</span>
          </label>
          <input
            id="res-title"
            className={`input${errors.title ? ' has-error' : ''}`}
            type="text"
            maxLength={160}
            value={form.title}
            onChange={(e) => update({ title: e.target.value })}
            placeholder="e.g. IGCSE Mathematics — Algebra & Sequences Revision Notes"
          />
          {errors.title && <span className="error-text">{errors.title}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="res-description">
            Description
          </label>
          <textarea
            id="res-description"
            className="textarea"
            rows={2}
            maxLength={2000}
            value={form.description}
            onChange={(e) => update({ description: e.target.value })}
            placeholder="A short summary shown to students on the subject page and in search results."
          />
        </div>

        <ResourceTaxonomyFields form={form} setForm={setForm} taxonomy={taxonomy} topics={topics} errors={errors} />
        <ResourceClassificationFields form={form} setForm={setForm} taxonomy={taxonomy} errors={errors} />

        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="res-board">
              Examination board / source label
            </label>
            <input id="res-board" className="input" type="text" maxLength={60} value={form.board} onChange={(e) => update({ board: e.target.value })} placeholder="SE-INTELLECT" />
            <span className="hint">Use “Cambridge International” or “UNEB” only for genuine official materials.</span>
          </div>
          {editing && (
            <div className="field">
              <label className="label" htmlFor="res-related">
                Linked past paper <span className="muted">(optional)</span>
              </label>
              <input id="res-related" className="input" type="text" value={resource.relatedResourceId ? `Resource #${resource.relatedResourceId}` : 'None'} disabled />
              <span className="hint">Links are managed when the resource is created.</span>
            </div>
          )}
          {!editing && (
            <div className="field">
              <label className="label" htmlFor="res-related">
                Linked past paper <span className="muted">(optional — useful for mark schemes)</span>
              </label>
              <select id="res-related" className="select" value={form.relatedResourceId} onChange={(e) => update({ relatedResourceId: e.target.value })}>
                <option value="">Not linked</option>
                {papers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                    {p.year ? ` (${p.year})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <label className="checkbox-row">
          <input type="checkbox" checked={form.isOfficial} onChange={(e) => update({ isOfficial: e.target.checked })} />
          <span>
            This is a genuine official examination paper or mark scheme from the awarding body
            <span className="hint">Leave unticked for original SE-INTELLECT practice material, notes and worksheets.</span>
          </span>
        </label>

        {!editing && saving && (
          <div className="upload-progress">
            <div className="row between">
              <span className="tiny strong">Uploading {file?.name}</span>
              <span className="tiny muted">{progress}%</span>
            </div>
            <div className="progress thin">
              <span style={{ width: `${progress}%` }} />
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
