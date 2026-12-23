import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Film, UploadCloud, X } from 'lucide-react';
import { api, uploadWithProgress } from '../../lib/api.js';
import { useApi } from '../../lib/hooks.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatBytes } from '../../lib/format.js';
import Modal from '../../components/Modal.jsx';
import { Spinner } from '../../components/Ui.jsx';

const ACCEPTED_EXT = ['mp4', 'webm', 'mov', 'm4v', 'ogv', 'ogg'];
const ACCEPT_ATTR = '.mp4,.webm,.mov,.m4v,.ogv,.ogg,video/*';
const MAX_BYTES = 250 * 1024 * 1024;

function extOf(name) {
  return String(name || '').split('.').pop().toLowerCase();
}

function validateFile(file) {
  const ext = extOf(file.name);
  if (!ACCEPTED_EXT.includes(ext)) return `Unsupported file type${ext ? ` ".${ext}"` : ''}. Allowed formats: MP4, WebM, MOV, M4V, OGG.`;
  if (file.size === 0) return 'That video is empty. Please choose a different file.';
  if (file.size > MAX_BYTES) return `That file is ${formatBytes(file.size)}. The maximum size is 250 MB.`;
  return '';
}

function emptyForm() {
  return { title: '', description: '', subjectId: '', curriculumId: '', level: '', visibility: 'public', status: 'published' };
}

function videoToForm(v) {
  return {
    title: v.title || '',
    description: v.description || '',
    subjectId: v.subject?.id ? String(v.subject.id) : '',
    curriculumId: v.curriculum?.id ? String(v.curriculum.id) : '',
    level: v.level || '',
    visibility: v.visibility || 'public',
    status: v.status || 'published',
  };
}

export default function VideoFormModal({ open, onClose, video = null, onSaved, initialFile = null }) {
  const toast = useToast();
  const editing = !!video;
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [formError, setFormError] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);
  const { data: taxonomy } = useApi('/admin/taxonomy');

  useEffect(() => {
    if (!open) return;
    setForm(editing ? videoToForm(video) : emptyForm());
    setFile(initialFile || null);
    setFileError(initialFile ? validateFile(initialFile) : '');
    setFormError('');
    setErrors({});
    setProgress(0);
    setDragOver(false);
  }, [open, editing, video, initialFile]);

  const subjects = taxonomy?.subjects || [];
  const curricula = taxonomy?.curricula || [];
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  const pickFile = (picked) => {
    if (!picked) return;
    const err = validateFile(picked);
    setFile(picked);
    setFileError(err);
    if (err) return;
    if (!form.title.trim()) {
      const base = picked.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      update({ title: base.slice(0, 180) });
    }
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Please enter a title for this video lesson.';
    if (!editing && !file) e.file = 'Please choose a video file to upload.';
    if (file && fileError) e.file = fileError;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    if (saving) return;
    if (!validate()) {
      setFormError('Please fix the highlighted fields and try again.');
      return;
    }
    setFormError('');
    setSaving(true);
    setProgress(0);
    try {
      let saved;
      if (editing) {
        const res = await api.patch(`/admin/videos/${video.id}`, form);
        saved = res.video;
        toast.success('Video lesson updated.');
      } else {
        const fd = new FormData();
        fd.append('file', file);
        for (const [key, value] of Object.entries(form)) {
          if (value === '' || value === null || value === undefined) continue;
          fd.append(key, String(value));
        }
        const res = await uploadWithProgress('/admin/videos', fd, setProgress);
        saved = res.video;
        toast.success(saved.status === 'published' ? 'Video uploaded and live in the Video Studies section.' : 'Video uploaded as a draft.');
      }
      onSaved?.(saved);
      onClose?.();
    } catch (err) {
      setFormError(err?.message || 'The video could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title={editing ? 'Edit video lesson' : 'Upload video lesson'}
      subtitle={editing ? 'Update details or publish status. The video appears on the student site when published.' : 'Upload a study video — it appears in the Video Studies section as soon as it is published.'}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="button" className="btn btn-primary" onClick={submit} disabled={saving}>
            {saving ? <Spinner /> : <UploadCloud size={16} />}
            {saving ? (progress > 0 ? `Uploading ${progress}%` : 'Saving…') : editing ? 'Save changes' : 'Upload video'}
          </button>
        </>
      }
    >
      <div className="stack" style={{ '--gap': '18px' }}>
        {formError && (
          <div className="alert alert-error"><AlertTriangle size={17} /><span>{formError}</span></div>
        )}

        {!editing && (
          <div
            className={`video-dropzone${dragOver ? ' is-over' : ''}${errors.file ? ' has-error' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); pickFile(e.dataTransfer.files?.[0]); }}
          >
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT_ATTR}
              className="sr-only"
              onChange={(e) => pickFile(e.target.files?.[0])}
            />
            {file ? (
              <div className="video-drop-file">
                <span className="video-drop-ico"><Film size={22} /></span>
                <div className="grow">
                  <strong>{file.name}</strong>
                  <span>{formatBytes(file.size)} · {extOf(file.name).toUpperCase()}</span>
                </div>
                {!fileError && <span className="badge badge-green"><CheckCircle2 size={13} /> Ready</span>}
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setFile(null); setFileError(''); if (inputRef.current) inputRef.current.value = ''; }} aria-label="Remove file">
                  <X size={15} />
                </button>
              </div>
            ) : (
              <button type="button" className="video-drop-empty" onClick={() => inputRef.current?.click()}>
                <UploadCloud size={30} />
                <strong>Choose a video or drag it here</strong>
                <span>MP4, WebM, MOV, M4V or OGG · up to 250 MB · MP4 works on every device</span>
              </button>
            )}
          </div>
        )}
        {errors.file && <span className="error-text">{errors.file}</span>}
        {fileError && <span className="error-text">{fileError}</span>}
        {saving && progress > 0 && (
          <div className="upload-progress">
            <div className="upload-progress-bar" style={{ width: `${progress}%` }} />
            <span>{progress}%</span>
          </div>
        )}
        {editing && video && (
          <div className="alert alert-info">
            <Film size={17} />
            <span>Current file: <strong>{video.originalFilename || `video #${video.id}`}</strong> ({formatBytes(video.fileSize || 0)})</span>
          </div>
        )}

        <div className="field">
          <label className="label" htmlFor="vid-title">Title <span className="req">*</span></label>
          <input id="vid-title" className={`input${errors.title ? ' has-error' : ''}`} value={form.title} onChange={(e) => update({ title: e.target.value })} placeholder="e.g. IGCSE Mathematics — Quadratic Equations" maxLength={180} />
          {errors.title && <span className="error-text">{errors.title}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="vid-desc">Description <span className="muted">(optional)</span></label>
          <textarea id="vid-desc" className="textarea" rows={3} value={form.description} onChange={(e) => update({ description: e.target.value })} placeholder="What topics does this lesson cover?" maxLength={3000} />
        </div>

        <div className="form-grid">
          <div className="field">
            <label className="label" htmlFor="vid-curriculum">Curriculum <span className="muted">(optional)</span></label>
            <select id="vid-curriculum" className="select" value={form.curriculumId} onChange={(e) => update({ curriculumId: e.target.value })}>
              <option value="">All curricula</option>
              {curricula.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="vid-subject">Subject <span className="muted">(optional)</span></label>
            <select id="vid-subject" className="select" value={form.subjectId} onChange={(e) => update({ subjectId: e.target.value })}>
              <option value="">All subjects</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="vid-level">Level <span className="muted">(optional)</span></label>
            <input id="vid-level" className="input" value={form.level} onChange={(e) => update({ level: e.target.value })} placeholder="e.g. IGCSE, UCE, A Level" maxLength={80} />
          </div>
          <div className="field">
            <label className="label" htmlFor="vid-visibility">Who can watch</label>
            <select id="vid-visibility" className="select" value={form.visibility} onChange={(e) => update({ visibility: e.target.value })}>
              <option value="public">Everyone (visitors &amp; students)</option>
              <option value="registered">Registered students only</option>
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="vid-status">Status</label>
            <select id="vid-status" className="select" value={form.status} onChange={(e) => update({ status: e.target.value })}>
              <option value="published">Published — visible to students</option>
              <option value="draft">Draft — hidden</option>
            </select>
          </div>
        </div>
      </div>
    </Modal>
  );
}
