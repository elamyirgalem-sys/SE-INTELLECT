import { useEffect, useState } from 'react';
import { AlertTriangle, Info, RefreshCw } from 'lucide-react';
import { uploadWithProgress } from '../../../lib/api.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { formatBytes } from '../../../lib/format.js';
import Modal from '../../../components/Modal.jsx';
import { Spinner } from '../../../components/Ui.jsx';
import { FileDrop } from './ResourceFormModal.jsx';

export default function ReplaceFileModal({ open, resource, onClose, onReplaced }) {
  const toast = useToast();
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [duplicate, setDuplicate] = useState(null);

  useEffect(() => {
    if (!open) return;
    setFile(null);
    setProgress(0);
    setSaving(false);
    setError('');
    setDuplicate(null);
  }, [open, resource]);

  const submit = async (allowDuplicate = false) => {
    if (!file) {
      setError('Please choose a replacement file first.');
      return;
    }
    setError('');
    setDuplicate(null);
    setSaving(true);
    setProgress(0);
    try {
      const fd = new FormData();
      fd.append('file', file);
      if (allowDuplicate) fd.append('allowDuplicate', '1');
      const res = await uploadWithProgress(`/admin/resources/${resource.id}/replace-file`, fd, setProgress);
      toast.success(`“${resource.title}” now uses the new file (version ${res.resource.version}).`);
      onReplaced?.(res.resource);
      onClose?.();
    } catch (err) {
      if (err?.data?.code === 'DUPLICATE_FILE') setDuplicate({ message: err.message, duplicate: err.data.duplicate });
      else setError(err?.message || 'The file could not be replaced.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={saving ? undefined : onClose}
      title="Replace file"
      subtitle={resource ? resource.title : ''}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={() => submit(false)} disabled={saving || !file}>
            {saving ? <Spinner /> : <RefreshCw size={15} />} {saving ? `Uploading ${progress}%` : 'Replace file'}
          </button>
        </>
      }
    >
      <div className="stack" style={{ '--gap': '14px' }}>
        {resource && (
          <div className="soft-panel replace-current">
            <Info size={16} />
            <div>
              <strong>Current file:</strong> {resource.originalFilename} · {formatBytes(resource.fileSize)} · version {resource.version}
              <span className="hint">Replacing the file keeps the title, description, placement and links. The version number increases by one.</span>
            </div>
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertTriangle size={17} />
            <span>{error}</span>
          </div>
        )}

        {duplicate && (
          <div className="alert alert-warning" role="alert">
            <AlertTriangle size={17} />
            <div className="grow">
              <strong>This file matches another resource</strong>
              <p>{duplicate.message}</p>
              <button type="button" className="btn btn-secondary btn-sm mt-1" onClick={() => submit(true)} disabled={saving}>
                Replace anyway
              </button>
            </div>
          </div>
        )}

        <FileDrop file={file} onFile={setFile} disabled={saving} label="Replacement file" required />

        {saving && (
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
      </div>
    </Modal>
  );
}
