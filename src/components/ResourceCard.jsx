import { Eye, Download, Lock, FileText, Image as ImageIcon, Presentation, FileType, ClipboardCheck } from 'lucide-react';
import { formatBytes } from '../lib/format.js';

function ExtIcon({ ext, size = 22 }) {
  if (ext === 'pdf') return <FileText size={size} />;
  if (['jpg', 'jpeg', 'png'].includes(ext)) return <ImageIcon size={size} />;
  if (['ppt', 'pptx'].includes(ext)) return <Presentation size={size} />;
  return <FileType size={size} />;
}

export default function ResourceCard({ resource, onOpen, onOpenMarkScheme, showSubject = false, compact = false }) {
  const ext = (resource.fileExt || '').toLowerCase();
  const canAccess = resource.canAccess;
  return (
    <article className={`res-card${compact ? ' res-card-compact' : ''}`}>
      <span className="res-icon" aria-hidden="true">
        <ExtIcon ext={ext} size={compact ? 19 : 23} />
        <em>{ext.toUpperCase()}</em>
      </span>

      <div className="res-main">
        <div className="row wrap" style={{ '--gap': '6px' }}>
          <span className="badge badge-soft">{resource.category?.name}</span>
          {showSubject && resource.subject && <span className="badge badge-outline">{resource.subject.name}</span>}
          {resource.qualification && <span className="badge badge-outline">{resource.qualification.name}</span>}
          {resource.year && <span className="badge badge-outline">{resource.year}</span>}
          {!compact && resource.session && <span className="badge badge-outline">{resource.session}</span>}
          {!compact && resource.paperNumber && <span className="badge badge-outline">{resource.paperNumber}</span>}
          {!compact &&
            (resource.isOfficial ? <span className="badge badge-info">Official paper</span> : <span className="badge badge-muted">Original</span>)}
          {!canAccess && (
            <span className="badge badge-warning">
              <Lock size={11} /> Registered
            </span>
          )}
        </div>

        <h3 className="res-title">{resource.title}</h3>
        {!compact && resource.description && <p className="res-desc">{resource.description}</p>}
        {!compact && (
          <p className="res-meta">
            {resource.board || 'SE-INTELLECT'} · {formatBytes(resource.fileSize)} · {resource.downloads} download{resource.downloads === 1 ? '' : 's'}
            {resource.downloads !== undefined ? '' : ''}
          </p>
        )}
      </div>

      <div className="res-actions">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpen(resource)}>
          <Eye size={15} /> View
        </button>
        {resource.markScheme && onOpenMarkScheme && (
          <button type="button" className="btn btn-soft btn-sm" onClick={() => onOpenMarkScheme(resource.markScheme)}>
            <ClipboardCheck size={15} /> Mark scheme
          </button>
        )}
        {canAccess && (
          <a className="btn btn-secondary btn-sm" href={resource.downloadUrl} title="Download this resource">
            <Download size={15} /> <span className="hide-sm">Download</span>
          </a>
        )}
      </div>
    </article>
  );
}
