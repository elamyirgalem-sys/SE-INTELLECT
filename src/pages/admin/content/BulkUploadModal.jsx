import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, ArrowLeft, CheckCircle2, ChevronDown, ChevronUp, FileText, Info, RefreshCw, Sparkles, Trash2, UploadCloud, X, XCircle,
} from 'lucide-react';
import { api, uploadWithProgress } from '../../../lib/api.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { formatBytes, pluralize } from '../../../lib/format.js';
import Modal from '../../../components/Modal.jsx';
import { Spinner } from '../../../components/Ui.jsx';
import { ACCEPT_ATTR, SESSION_OPTIONS, extOf, validateFile } from './ResourceFormModal.jsx';

const MAX_FILES = 25;
let uidCounter = 0;
const nextId = () => {
  uidCounter += 1;
  return `bulk-${uidCounter}`;
};

const emptyDefaults = {
  curriculumId: '',
  qualificationId: '',
  subjectId: '',
  categoryId: '',
  visibility: 'registered',
  status: 'draft',
  board: '',
  description: '',
  autoDetect: true,
  allowDuplicate: false,
};

function statusLabel(status) {
  if (status === 'done') return 'Uploaded';
  if (status === 'duplicate') return 'Duplicate';
  if (status === 'error') return 'Failed';
  if (status === 'uploading') return 'Uploading';
  return 'Ready';
}

export default function BulkUploadModal({ open, taxonomy, onClose, onUploaded }) {
  const toast = useToast();
  const inputRef = useRef(null);
  const [phase, setPhase] = useState('select'); // select | review | uploading | done
  const [queue, setQueue] = useState([]);
  const [defaults, setDefaults] = useState(emptyDefaults);
  const [drag, setDrag] = useState(false);
  const [selectError, setSelectError] = useState('');
  const [progress, setProgress] = useState(0);
  const [summary, setSummary] = useState(null);
  const [retrying, setRetrying] = useState(false);

  const curricula = taxonomy?.curricula || [];
  const subjects = taxonomy?.subjects || [];
  const categories = taxonomy?.categories || [];
  const selectedCurriculum = curricula.find((c) => String(c.id) === String(defaults.curriculumId));

  const validItems = useMemo(() => queue.filter((q) => q.status !== 'error'), [queue]);
  const failedItems = useMemo(() => queue.filter((q) => q.status === 'error'), [queue]);
  const duplicateItems = useMemo(() => queue.filter((q) => q.status === 'duplicate'), [queue]);
  const doneItems = useMemo(() => queue.filter((q) => q.status === 'done'), [queue]);
  const inspectingCount = queue.filter((q) => q.inspecting).length;

  const resetAll = () => {
    setPhase('select');
    setQueue([]);
    setDefaults(emptyDefaults);
    setSelectError('');
    setProgress(0);
    setSummary(null);
    setRetrying(false);
  };

  const close = () => {
    if (phase === 'uploading' || retrying) return;
    resetAll();
    onClose?.();
  };

  const patchItem = (id, patch) => setQueue((q) => q.map((item) => (item.id === id ? { ...item, ...(typeof patch === 'function' ? patch(item) : patch) } : item)));

  const addFiles = (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setSelectError('');
    const accepted = [];
    const rejected = [];
    for (const f of files) {
      const problem = validateFile(f);
      if (problem) rejected.push({ file: f, problem });
      else accepted.push(f);
    }
    const existingNames = new Set(queue.map((p) => `${p.name}:${p.size}`));
    const fresh = accepted.filter((f) => !existingNames.has(`${f.name}:${f.size}`));
    const duplicatesInSelection = accepted.length - fresh.length;
    if (fresh.length + queue.length > MAX_FILES) {
      setSelectError(`You can upload up to ${MAX_FILES} files at a time. Please add fewer files.`);
      return;
    }
    if (duplicatesInSelection > 0) {
      setSelectError(`${pluralize(duplicatesInSelection, 'file was', 'files were')} skipped because the same file is already in this batch.`);
    }
    const newItems = fresh.map((file) => ({
      id: nextId(),
      file,
      name: file.name,
      size: file.size,
      status: 'pending',
      error: '',
      inspecting: true,
      detectedText: '',
      autoNote: '',
      title: '',
      curriculumId: '',
      qualificationId: '',
      subjectId: '',
      categoryId: '',
      year: '',
      session: '',
      paperNumber: '',
      resource: null,
      autoCategorised: false,
    }));
    const rejectedItems = rejected.map(({ file, problem }) => ({
      id: nextId(),
      file: null,
      name: file.name,
      size: file.size,
      status: 'error',
      error: problem,
      inspecting: false,
      detectedText: '',
      autoNote: '',
      title: '',
      curriculumId: '',
      qualificationId: '',
      subjectId: '',
      categoryId: '',
      year: '',
      session: '',
      paperNumber: '',
      resource: null,
      autoCategorised: false,
    }));
    if (!newItems.length && !rejectedItems.length) return;
    setQueue((prev) => [...prev, ...newItems, ...rejectedItems]);
    // Kick off filename inspection for each accepted file.
    for (const item of newItems) {
      api
        .post('/admin/resources/inspect', { filename: item.name })
        .then((g) => {
          const parts = [];
          if (g.categoryName) parts.push(g.categoryName);
          if (g.qualificationName) parts.push(g.qualificationName);
          if (g.subjectName) parts.push(g.subjectName);
          if (g.year) parts.push(String(g.year));
          if (g.session) parts.push(g.session);
          if (g.paperNumber) parts.push(g.paperNumber);
          patchItem(item.id, (it) => ({
            inspecting: false,
            detectedText: parts.join(' · '),
            title: it.title.trim() ? it.title : g.title || '',
            curriculumId: it.curriculumId || (g.curriculumId ? String(g.curriculumId) : ''),
            qualificationId: it.qualificationId || (g.qualificationId ? String(g.qualificationId) : ''),
            subjectId: it.subjectId || (g.subjectId ? String(g.subjectId) : ''),
            categoryId: it.categoryId || (g.categoryId ? String(g.categoryId) : ''),
            year: it.year || (g.year ? String(g.year) : ''),
            session: it.session || g.session || '',
            paperNumber: it.paperNumber || g.paperNumber || '',
            autoNote: parts.length ? 'auto' : 'none',
          }));
        })
        .catch(() => {
          patchItem(item.id, { inspecting: false, autoNote: 'none', detectedText: '' });
        });
    }
  };

  const removeItem = (id) => setQueue((q) => q.filter((item) => item.id !== id));

  const buildFormData = (items, extraDefaults = {}) => {
    const fd = new FormData();
    const itemsPayload = items.map((it) => ({
      title: it.title.trim(),
      curriculumId: it.curriculumId,
      qualificationId: it.qualificationId,
      subjectId: it.subjectId,
      categoryId: it.categoryId,
      year: it.year,
      session: it.session,
      paperNumber: it.paperNumber,
    }));
    items.forEach((it) => fd.append('files', it.file));
    fd.append('defaults', JSON.stringify({ ...defaults, ...extraDefaults }));
    fd.append('items', JSON.stringify(itemsPayload));
    return fd;
  };

  const applyResults = (items, results) => {
    const byId = new Map();
    items.forEach((it, i) => {
      const r = results[i];
      if (!r) {
        byId.set(it.id, { status: 'error', error: 'No response was received for this file.', resource: null });
      } else if (r.ok) {
        byId.set(it.id, { status: 'done', error: '', resource: r.resource, autoCategorised: !!r.autoCategorised });
      } else if (r.code === 'DUPLICATE_FILE') {
        byId.set(it.id, { status: 'duplicate', error: r.error, duplicate: r.duplicate, resource: null });
      } else {
        byId.set(it.id, { status: 'error', error: r.error || 'Upload failed.', resource: null });
      }
    });
    setQueue((q) => q.map((it) => (byId.has(it.id) ? { ...it, ...byId.get(it.id) } : it)));
    return byId;
  };

  const startUpload = async () => {
    if (!validItems.length) {
      setSelectError('Add at least one valid file before uploading.');
      return;
    }
    if (validItems.length > MAX_FILES) {
      setSelectError(`You can upload up to ${MAX_FILES} files at a time.`);
      return;
    }
    setSelectError('');
    setPhase('uploading');
    setProgress(0);
    setSummary(null);
    setQueue((q) => q.map((it) => (it.status === 'error' ? it : { ...it, status: 'uploading', error: '' })));
    try {
      const res = await uploadWithProgress('/admin/resources/bulk', buildFormData(validItems), setProgress);
      applyResults(validItems, res.results || []);
      setSummary({ uploaded: res.uploaded, failed: res.failed, total: res.results?.length || 0 });
      if (res.uploaded > 0) onUploaded?.();
      setPhase('done');
      if (res.failed === 0) toast.success(`${pluralize(res.uploaded, 'file')} uploaded successfully.`);
      else toast.info(`${res.uploaded} uploaded, ${res.failed} need attention.`);
    } catch (err) {
      setQueue((q) => q.map((it) => (it.status === 'uploading' ? { ...it, status: 'error', error: err.message || 'Upload failed.' } : it)));
      setSelectError(err.message || 'The upload could not be completed.');
      setPhase('review');
    }
  };

  const retryDuplicates = async (ids = null) => {
    const targets = duplicateItems.filter((it) => !ids || ids.includes(it.id));
    if (!targets.length) return;
    setRetrying(true);
    setProgress(0);
    setQueue((q) => q.map((it) => (targets.some((t) => t.id === it.id) ? { ...it, status: 'uploading', error: '' } : it)));
    try {
      const res = await uploadWithProgress('/admin/resources/bulk', buildFormData(targets, { allowDuplicate: true }), setProgress);
      const map = applyResults(targets, res.results || []);
      let ok = 0;
      map.forEach((v) => {
        if (v.status === 'done') ok += 1;
      });
      setSummary((s) => {
        const uploaded = (s?.uploaded || 0) + ok;
        const failed = (s?.total || queue.length) - uploaded;
        return { uploaded, failed, total: s?.total || queue.length };
      });
      if (ok > 0) onUploaded?.();
      if (ok === targets.length) toast.success(`${pluralize(ok, 'duplicate file')} uploaded anyway.`);
      else toast.info(`${ok} of ${targets.length} uploaded.`);
    } catch (err) {
      setQueue((q) => q.map((it) => (targets.some((t) => t.id === it.id) ? { ...it, status: 'duplicate', error: err.message || 'Upload failed.' } : it)));
      toast.error(err.message || 'The retry could not be completed.');
    } finally {
      setRetrying(false);
    }
  };

  const backToReviewFailed = () => {
    setQueue((q) => q.filter((it) => it.status !== 'done').map((it) => ({ ...it, status: it.status === 'error' && !it.file ? 'error' : 'pending', error: it.status === 'duplicate' ? '' : it.error, inspecting: false })));
    setSummary(null);
    setProgress(0);
    setPhase('review');
  };

  const uploadAnotherBatch = () => {
    resetAll();
  };

  const totals = useMemo(() => {
    const totalBytes = queue.reduce((sum, it) => sum + (it.size || 0), 0);
    return { totalBytes };
  }, [queue]);

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      title="Bulk upload resources"
      subtitle="Upload up to 25 files at once. Details are detected from file names where possible, and every file can be checked before publishing."
      footer={
        phase === 'select' || phase === 'review' ? (
          <>
            <button type="button" className="btn btn-ghost" onClick={close}>
              Cancel
            </button>
            {phase === 'review' && (
              <button type="button" className="btn btn-secondary" onClick={() => setPhase('select')} disabled={!queue.length}>
                <ArrowLeft size={15} /> Add more files
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={phase === 'select' ? () => setPhase('review') : startUpload} disabled={!validItems.length || inspectingCount > 0}>
              {phase === 'select' ? `Review ${pluralize(validItems.length, 'file')}` : `Upload ${pluralize(validItems.length, 'file')}`}
            </button>
          </>
        ) : phase === 'uploading' ? (
          <span className="tiny muted">
            <Spinner /> Uploading {validItems.length} files… {progress}%
          </span>
        ) : (
          <>
            <button type="button" className="btn btn-ghost" onClick={uploadAnotherBatch}>
              Upload more files
            </button>
            {duplicateItems.length > 0 && (
              <button type="button" className="btn btn-secondary" onClick={() => retryDuplicates()} disabled={retrying}>
                {retrying ? <Spinner /> : <RefreshCw size={15} />} Upload {pluralize(duplicateItems.length, 'duplicate')} anyway
              </button>
            )}
            {failedItems.length > 0 && (
              <button type="button" className="btn btn-secondary" onClick={backToReviewFailed} disabled={retrying}>
                Fix {pluralize(failedItems.length, 'failed file')}
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={close} disabled={retrying}>
              Done
            </button>
          </>
        )
      }
    >
      {phase === 'select' && (
        <div className="stack" style={{ '--gap': '14px' }}>
          <div
            className={`upload-drop upload-drop-lg${drag ? ' is-drag' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              addFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              accept={ACCEPT_ATTR}
              className="sr-only"
              tabIndex={-1}
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = '';
              }}
            />
            <span className="upload-drop-icon">
              <UploadCloud size={26} />
            </span>
            <div>
              <strong>Drop files here or click to browse</strong>
              <span>Select several PDFs, documents, slides or images at once — up to 25 files, 60 MB each.</span>
            </div>
          </div>

          {selectError && (
            <div className="alert alert-warning">
              <AlertTriangle size={17} />
              <span>{selectError}</span>
            </div>
          )}

          {queue.length > 0 && (
            <div className="bulk-mini-list">
              {queue.map((it) => (
                <div key={it.id} className={`bulk-mini-row${it.status === 'error' ? ' is-error' : ''}`}>
                  <span className="res-ext">{extOf(it.name)}</span>
                  <div className="grow">
                    <strong>{it.name}</strong>
                    <span>
                      {formatBytes(it.size)}
                      {it.status === 'error' ? ` · ${it.error}` : ''}
                    </span>
                  </div>
                  <button type="button" className="btn btn-ghost btn-xs" onClick={() => removeItem(it.id)} aria-label={`Remove ${it.name}`}>
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="detect-banner">
            <Info size={16} />
            <span>
              Files are checked for type, size and duplicates before upload. You will be able to review the detected curriculum, qualification, subject, category and year for every
              file on the next step.
            </span>
          </div>
        </div>
      )}

      {phase === 'review' && (
        <div className="stack" style={{ '--gap': '18px' }}>
          {selectError && (
            <div className="alert alert-error" role="alert">
              <AlertTriangle size={17} />
              <span>{selectError}</span>
            </div>
          )}

          <section className="bulk-section">
            <div className="bulk-section-head">
              <div>
                <h4>Batch defaults</h4>
                <p>Applied to any file whose details are not found automatically or edited individually.</p>
              </div>
            </div>
            <div className="form-grid-3">
              <div className="field">
                <label className="label" htmlFor="bulk-curriculum">
                  Curriculum
                </label>
                <select
                  id="bulk-curriculum"
                  className="select select-sm"
                  value={defaults.curriculumId}
                  onChange={(e) => {
                    const curriculumId = e.target.value;
                    const cur = curricula.find((c) => String(c.id) === curriculumId);
                    const qualOk = cur?.qualifications.some((q) => String(q.id) === String(defaults.qualificationId));
                    setDefaults((d) => ({ ...d, curriculumId, qualificationId: qualOk ? d.qualificationId : '' }));
                  }}
                >
                  <option value="">Not set</option>
                  {curricula.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="label" htmlFor="bulk-qualification">
                  Qualification
                </label>
                <select
                  id="bulk-qualification"
                  className="select select-sm"
                  value={defaults.qualificationId}
                  onChange={(e) => setDefaults((d) => ({ ...d, qualificationId: e.target.value }))}
                  disabled={!defaults.curriculumId}
                >
                  <option value="">Not set</option>
                  {(selectedCurriculum?.qualifications || []).map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="label" htmlFor="bulk-subject">
                  Subject
                </label>
                <select id="bulk-subject" className="select select-sm" value={defaults.subjectId} onChange={(e) => setDefaults((d) => ({ ...d, subjectId: e.target.value }))}>
                  <option value="">Not set</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="label" htmlFor="bulk-category">
                  Category
                </label>
                <select id="bulk-category" className="select select-sm" value={defaults.categoryId} onChange={(e) => setDefaults((d) => ({ ...d, categoryId: e.target.value }))}>
                  <option value="">Not set</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label className="label" htmlFor="bulk-visibility">
                  Visibility
                </label>
                <select id="bulk-visibility" className="select select-sm" value={defaults.visibility} onChange={(e) => setDefaults((d) => ({ ...d, visibility: e.target.value }))}>
                  <option value="public">Public</option>
                  <option value="registered">Registered Students Only</option>
                </select>
              </div>
              <div className="field">
                <label className="label" htmlFor="bulk-status">
                  After upload
                </label>
                <select id="bulk-status" className="select select-sm" value={defaults.status} onChange={(e) => setDefaults((d) => ({ ...d, status: e.target.value }))}>
                  <option value="draft">Save as drafts</option>
                  <option value="published">Publish immediately</option>
                </select>
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label className="label" htmlFor="bulk-board">
                  Board / source label
                </label>
                <input
                  id="bulk-board"
                  className="input input-sm"
                  type="text"
                  placeholder="e.g. SE-INTELLECT, Cambridge International or UNEB"
                  value={defaults.board}
                  onChange={(e) => setDefaults((d) => ({ ...d, board: e.target.value }))}
                />
              </div>
              <div className="field">
                <label className="label" htmlFor="bulk-description">
                  Shared description <span className="muted">(optional)</span>
                </label>
                <input
                  id="bulk-description"
                  className="input input-sm"
                  type="text"
                  placeholder="Added to every resource in this batch"
                  value={defaults.description}
                  onChange={(e) => setDefaults((d) => ({ ...d, description: e.target.value }))}
                />
              </div>
            </div>
            <div className="bulk-toggles">
              <label className="checkbox-row">
                <input type="checkbox" checked={defaults.autoDetect} onChange={(e) => setDefaults((d) => ({ ...d, autoDetect: e.target.checked }))} />
                <span>
                  <Sparkles size={14} /> Auto-categorise from file names
                  <span className="hint">Category, qualification, subject, year, session and paper found in the file name take priority when this is on.</span>
                </span>
              </label>
              <label className="checkbox-row">
                <input type="checkbox" checked={defaults.allowDuplicate} onChange={(e) => setDefaults((d) => ({ ...d, allowDuplicate: e.target.checked }))} />
                <span>
                  Allow duplicate files
                  <span className="hint">Upload files even when an identical file already exists in the library.</span>
                </span>
              </label>
            </div>
          </section>

          <section className="bulk-section">
            <div className="bulk-section-head">
              <div>
                <h4>
                  Files to upload <span className="badge badge-soft">{queue.length}</span>
                </h4>
                <p>{formatBytes(totals.totalBytes)} total · {pluralize(validItems.length, 'valid file')} · {pluralize(failedItems.length, 'file')} with problems</p>
              </div>
              {inspectingCount > 0 && (
                <span className="tiny muted">
                  <Spinner /> Detecting details for {inspectingCount} file{inspectingCount === 1 ? '' : 's'}…
                </span>
              )}
            </div>

            <div className="bulk-queue">
              {queue.map((it, index) => (
                <div key={it.id} className={`bulk-item${it.status === 'error' ? ' is-error' : ''}`}>
                  <div className="bulk-item-head">
                    <span className="res-ext">{extOf(it.name)}</span>
                    <div className="grow">
                      <strong>
                        {index + 1}. {it.name}
                      </strong>
                      <span>
                        {formatBytes(it.size)}
                        {it.inspecting ? ' · detecting details…' : it.detectedText ? ` · detected: ${it.detectedText}` : ' · no details detected from file name'}
                      </span>
                    </div>
                    <button type="button" className="btn btn-ghost btn-xs" onClick={() => removeItem(it.id)} aria-label={`Remove ${it.name}`}>
                      <Trash2 size={15} />
                    </button>
                  </div>

                  {it.status === 'error' ? (
                    <div className="bulk-item-error">
                      <XCircle size={15} /> {it.error}
                    </div>
                  ) : (
                    <div className="bulk-item-fields">
                      <div className="field">
                        <label className="label" htmlFor={`bulk-title-${it.id}`}>
                          Title
                        </label>
                        <input
                          id={`bulk-title-${it.id}`}
                          className="input input-sm"
                          type="text"
                          maxLength={160}
                          value={it.title}
                          placeholder="Title (defaults to the file name)"
                          onChange={(e) => patchItem(it.id, { title: e.target.value })}
                        />
                      </div>
                      <div className="field">
                        <label className="label" htmlFor={`bulk-cat-${it.id}`}>
                          Category
                        </label>
                        <select id={`bulk-cat-${it.id}`} className="select select-sm" value={it.categoryId} onChange={(e) => patchItem(it.id, { categoryId: e.target.value })}>
                          <option value="">Use batch default</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field">
                        <label className="label" htmlFor={`bulk-sub-${it.id}`}>
                          Subject
                        </label>
                        <select id={`bulk-sub-${it.id}`} className="select select-sm" value={it.subjectId} onChange={(e) => patchItem(it.id, { subjectId: e.target.value })}>
                          <option value="">Use batch default</option>
                          {subjects.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field">
                        <label className="label" htmlFor={`bulk-year-${it.id}`}>
                          Year
                        </label>
                        <input
                          id={`bulk-year-${it.id}`}
                          className="input input-sm"
                          type="number"
                          min="1980"
                          max={new Date().getFullYear() + 1}
                          placeholder="—"
                          value={it.year}
                          onChange={(e) => patchItem(it.id, { year: e.target.value })}
                        />
                      </div>
                      <div className="field">
                        <label className="label" htmlFor={`bulk-session-${it.id}`}>
                          Session
                        </label>
                        <select id={`bulk-session-${it.id}`} className="select select-sm" value={it.session} onChange={(e) => patchItem(it.id, { session: e.target.value })}>
                          <option value="">—</option>
                          {SESSION_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <div className="detect-banner">
            <Info size={16} />
            <span>
              Every file is validated again on the server. Identical files already in the library are flagged as duplicates and are not uploaded unless you choose to allow them.
            </span>
          </div>
        </div>
      )}

      {phase === 'uploading' && (
        <div className="bulk-uploading">
          <span className="spinner spinner-lg" />
          <h3>Uploading {pluralize(validItems.length, 'file')}…</h3>
          <p>Please keep this window open while the files are stored and added to the library.</p>
          <div className="progress">
            <span style={{ width: `${progress}%` }} />
          </div>
          <strong>{progress}%</strong>
        </div>
      )}

      {phase === 'done' && (
        <div className="stack" style={{ '--gap': '16px' }}>
          {summary && (
            <div className={`bulk-summary${summary.failed === 0 ? ' is-ok' : ' is-warn'}`}>
              <span className="bulk-summary-icon">{summary.failed === 0 ? <CheckCircle2 size={26} /> : <AlertTriangle size={26} />}</span>
              <div>
                <h3>
                  {summary.uploaded} of {summary.total} files uploaded
                </h3>
                <p>
                  {summary.failed === 0
                    ? 'Every file was stored and added to the library.'
                    : `${summary.failed} file${summary.failed === 1 ? '' : 's'} could not be uploaded. Review the messages below — duplicates can be uploaded anyway, and other files can be fixed and retried.`}
                </p>
              </div>
            </div>
          )}

          <div className="bulk-results">
            {queue.map((it) => (
              <div key={it.id} className={`bulk-result is-${it.status}`}>
                <span className="bulk-result-icon">
                  {it.status === 'done' ? <CheckCircle2 size={18} /> : it.status === 'duplicate' ? <AlertTriangle size={18} /> : it.status === 'uploading' ? <Spinner /> : <XCircle size={18} />}
                </span>
                <div className="grow">
                  <strong>
                    {it.name} <span className={`badge ${it.status === 'done' ? 'badge-green' : it.status === 'duplicate' ? 'badge-warning' : it.status === 'uploading' ? 'badge-info' : 'badge-danger'}`}>{statusLabel(it.status)}</span>
                  </strong>
                  {it.status === 'done' && it.resource && (
                    <span>
                      {it.resource.category?.name} · {it.resource.subject?.name} · {it.resource.curriculum?.shortName}
                      {it.resource.year ? ` · ${it.resource.year}` : ''} · {it.resource.status === 'published' ? 'Published' : 'Draft'}
                      {it.autoCategorised ? ' · auto-categorised' : ''}
                    </span>
                  )}
                  {it.status === 'duplicate' && (
                    <>
                      <span>{it.error}</span>
                      <button type="button" className="btn btn-secondary btn-xs mt-1" onClick={() => retryDuplicates([it.id])} disabled={retrying}>
                        <RefreshCw size={13} /> Upload this file anyway
                      </button>
                    </>
                  )}
                  {it.status === 'error' && <span>{it.error}</span>}
                  {it.status === 'uploading' && <span>Uploading…</span>}
                </div>
              </div>
            ))}
          </div>

          {failedItems.length > 0 && (
            <div className="detect-banner">
              <Info size={16} />
              <span>
                Use <strong>Fix failed files</strong> below to return to the review step with only the failed files. Duplicate files can be uploaded as they are with <strong>Upload duplicates anyway</strong>.
              </span>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
