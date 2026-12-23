import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { X, Download, Lock, FileText, Image as ImageIcon, Presentation, FileType, ExternalLink, Loader2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useBodyLock, useOnEscape } from '../lib/hooks.js';
import { formatBytes } from '../lib/format.js';
import PdfViewer from './PdfViewer.jsx';

const DOC_EXTS = ['doc', 'docx', 'ppt', 'pptx'];

function extIcon(ext) {
  if (ext === 'pdf') return FileText;
  if (['jpg', 'jpeg', 'png'].includes(ext)) return ImageIcon;
  if (['ppt', 'pptx'].includes(ext)) return Presentation;
  return FileType;
}

export default function ResourceViewer({ open, resourceId, initialResource = null, onClose }) {
  const { user } = useAuth();
  const [resource, setResource] = useState(initialResource);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const loggedRef = useRef(null);

  useBodyLock(open);
  useOnEscape(() => onClose?.(), open);

  useEffect(() => {
    if (!open) {
      setError(null);
      loggedRef.current = null;
      return undefined;
    }
    if (!resourceId) return undefined;
    let alive = true;
    setLoading(true);
    setError(null);
    api
      .get(`/resources/${resourceId}`)
      .then((d) => {
        if (!alive) return;
        setResource(d.resource);
        setLoading(false);
      })
      .catch((err) => {
        if (!alive) return;
        setError(err);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [open, resourceId]);

  // Log the view for signed-in students (once per open).
  useEffect(() => {
    if (!open || !resource || !user || !resource.canAccess) return;
    if (loggedRef.current === resource.id) return;
    loggedRef.current = resource.id;
    const isPaper = ['past-paper', 'mark-scheme'].includes(resource.category?.code);
    api
      .post('/activity', {
        type: isPaper ? 'view_paper' : 'view_resource',
        refId: resource.id,
        meta: {
          title: resource.title,
          subtitle: `${resource.category?.name || 'Resource'}${resource.subject ? ` · ${resource.subject.name}` : ''}`,
          subjectName: resource.subject?.name || '',
        },
      })
      .catch(() => {});
  }, [open, resource, user]);

  if (!open) return null;

  const ext = (resource?.fileExt || '').toLowerCase();
  const isImage = ['jpg', 'jpeg', 'png'].includes(ext);
  const isPdf = ext === 'pdf';
  const isDoc = DOC_EXTS.includes(ext);
  const ExtIcon = extIcon(ext);

  return createPortal(
    <div
      className="viewer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={resource?.title || 'Resource viewer'}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="viewer-modal">
        <div className="viewer-head">
          <div className="grow">
            {resource ? (
              <div className="row wrap viewer-badges" style={{ '--gap': '6px' }}>
                <span className="badge">
                  <ExtIcon size={13} /> {resource.category?.name}
                </span>
                {resource.subject && <span className="badge badge-outline">{resource.subject.name}</span>}
                {resource.qualification && <span className="badge badge-outline">{resource.qualification.name}</span>}
                {resource.year && <span className="badge badge-outline">{resource.year}</span>}
                {resource.isOfficial ? <span className="badge badge-info">Official paper</span> : <span className="badge badge-soft">Original SE-INTELLECT material</span>}
              </div>
            ) : null}
            <h3 className="viewer-title">{resource?.title || 'Loading resource…'}</h3>
            {resource && (
              <p className="viewer-sub">
                {resource.originalFilename} · {formatBytes(resource.fileSize)}
                {resource.version > 1 ? ` · Version ${resource.version}` : ''}
              </p>
            )}
          </div>
          <div className="viewer-head-actions">
            {resource?.canAccess && (
              <a className="btn btn-primary btn-sm" href={resource.downloadUrl} title="Download this file">
                <Download size={15} /> Download
              </a>
            )}
            <button type="button" className="modal-close" onClick={onClose} aria-label="Close viewer">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="viewer-body">
          {error && (
            <div className="pdf-state">
              <span className="empty-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger-dark)', borderColor: '#f1cfcb' }}>
                <X size={24} />
              </span>
              <p className="strong">This resource could not be opened</p>
              <p className="hint">{error.message}</p>
            </div>
          )}

          {!error && !resource && (
            <div className="pdf-state">
              <span className="spinner spinner-lg" />
              <p className="strong">Loading resource…</p>
            </div>
          )}

          {!error && resource && loading && !resource.canAccess && (
            <div className="pdf-state">
              <span className="spinner spinner-lg" />
            </div>
          )}

          {!error && resource && !resource.canAccess && (
            <div className="lock-panel">
              <span className="lock-icon">
                <Lock size={28} />
              </span>
              <h3>Sign in to view this resource</h3>
              <p>This resource is available to registered SE-INTELLECT students. Create a free account or sign in to open it.</p>
              <div className="row wrap center" style={{ '--gap': '10px' }}>
                {!user && (
                  <Link
                    to="/login"
                    state={{ from: `${window.location.pathname}${window.location.search}` }}
                    className="btn btn-primary"
                    onClick={onClose}
                  >
                    Sign in
                  </Link>
                )}
                {!user && (
                  <Link to="/register" className="btn btn-secondary" onClick={onClose}>
                    Create free account
                  </Link>
                )}
              </div>
              <p className="hint">Visibility: Registered Students Only · Free for every student</p>
            </div>
          )}

          {!error && resource && resource.canAccess && isPdf && (
            <PdfViewer url={resource.fileUrl} title={resource.title} downloadUrl={resource.downloadUrl} />
          )}

          {!error && resource && resource.canAccess && isImage && (
            <div className="viewer-image">
              <img src={resource.fileUrl} alt={resource.title} />
            </div>
          )}

          {!error && resource && resource.canAccess && !isPdf && !isImage && (
            <div className="lock-panel">
              <span className="lock-icon" style={{ background: 'var(--green-50)', color: 'var(--green-800)' }}>
                <ExtIcon size={28} />
              </span>
              <h3>{isDoc ? 'This document opens in its native application' : 'Download this resource'}</h3>
              <p>
                {resource.originalFilename} ({formatBytes(resource.fileSize)}) is a .{ext.toUpperCase()} file. Download it to open it in{' '}
                {ext.startsWith('ppt') ? 'PowerPoint' : 'Word'} or a compatible app.
              </p>
              <div className="row wrap center" style={{ '--gap': '10px' }}>
                <a className="btn btn-primary" href={resource.downloadUrl}>
                  <Download size={16} /> Download file
                </a>
                <a className="btn btn-secondary" href={resource.fileUrl} target="_blank" rel="noreferrer">
                  <ExternalLink size={15} /> Open in browser
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

export function ResourceMeta({ resource }) {
  return (
    <span className="row wrap" style={{ '--gap': '6px' }}>
      {resource.year && <span className="badge badge-outline">{resource.year}</span>}
      {resource.session && <span className="badge badge-outline">{resource.session}</span>}
      {resource.paperNumber && <span className="badge badge-outline">{resource.paperNumber}</span>}
    </span>
  );
}
