import { useCallback, useState } from 'react';
import {
  Eye, EyeOff, Film, Globe, HardDrive, Pencil, Play, Plus, RefreshCw, Search, Trash2, UploadCloud, Users, X,
} from 'lucide-react';
import { api, buildQuery } from '../../lib/api.js';
import { useApi, useDebounced, usePageTitle } from '../../lib/hooks.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatBytes, formatDate, formatRelative, pluralize, visibilityLabel, visibilityShort } from '../../lib/format.js';
import Modal from '../../components/Modal.jsx';
import { ConfirmDialog } from '../../components/Modal.jsx';
import { EmptyState, ErrorBlock, LoadingBlock } from '../../components/Ui.jsx';
import { AdminHead } from './AdminUi.jsx';
import VideoFormModal from './VideoFormModal.jsx';

export default function AdminVideos() {
  usePageTitle('Video Studies');
  const toast = useToast();
  const [filters, setFilters] = useState({ search: '', status: '' });
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [previewVideo, setPreviewVideo] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const debouncedSearch = useDebounced(filters.search, 300);
  const query = buildQuery({ ...filters, search: debouncedSearch });
  const { data: list, loading, error, reload } = useApi(`/admin/videos${query}`, [query]);

  const refresh = useCallback(() => reload(), [reload]);
  const items = list?.items || [];
  const summary = list?.summary || {};
  const hasFilters = Object.values(filters).some((v) => v !== '');
  const setFilter = (patch) => setFilters((f) => ({ ...f, ...patch }));

  const togglePublish = async (video) => {
    setBusyId(video.id);
    try {
      if (video.status === 'published') {
        await api.post(`/admin/videos/${video.id}/unpublish`);
        toast.success(`“${video.title}” is now a draft and hidden from students.`);
      } else {
        await api.post(`/admin/videos/${video.id}/publish`);
        toast.success(`“${video.title}” is now live in Video Studies.`);
      }
      refresh();
    } catch (err) {
      toast.error(err.message || 'Could not change publication status.');
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.del(`/admin/videos/${deleteTarget.id}`);
      toast.success(`“${deleteTarget.title}” was deleted.`);
      setDeleteTarget(null);
      refresh();
    } catch (err) {
      toast.error(err.message || 'Could not delete this video.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-page">
      <AdminHead title="Video Studies" subtitle="Upload video lessons for your students. Published videos appear immediately in the Video Studies section on the student site.">
        <button type="button" className="btn btn-secondary btn-sm" onClick={refresh}><RefreshCw size={14} /> Refresh</button>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}>
          <Plus size={16} /> Upload video
        </button>
      </AdminHead>

      <section className="admin-stats" aria-label="Video statistics">
        <div className="admin-stat">
          <div className="admin-stat-top"><span className="admin-stat-icon tone-green"><Film size={19} /></span><span className="admin-stat-label">Total videos</span></div>
          <div className="admin-stat-value">{summary.allTotal ?? '—'}</div>
          <div className="admin-stat-hint">{summary.published ?? 0} published · {summary.drafts ?? 0} draft{(summary.drafts || 0) === 1 ? '' : 's'}</div>
        </div>
        <div className="admin-stat">
          <div className="admin-stat-top"><span className="admin-stat-icon tone-blue"><Globe size={19} /></span><span className="admin-stat-label">Live for students</span></div>
          <div className="admin-stat-value">{summary.published ?? '—'}</div>
          <div className="admin-stat-hint">Visible in the Video Studies section</div>
        </div>
        <div className="admin-stat">
          <div className="admin-stat-top"><span className="admin-stat-icon tone-amber"><Play size={19} /></span><span className="admin-stat-label">Total views</span></div>
          <div className="admin-stat-value">{summary.totalViews ?? '—'}</div>
          <div className="admin-stat-hint">Times students pressed play</div>
        </div>
        <div className="admin-stat">
          <div className="admin-stat-top"><span className="admin-stat-icon tone-green"><HardDrive size={19} /></span><span className="admin-stat-label">Video storage</span></div>
          <div className="admin-stat-value">{formatBytes(summary.storageBytes || 0)}</div>
          <div className="admin-stat-hint">Uploaded lesson files</div>
        </div>
      </section>

      <div className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>Video library</h2>
            <p>{list ? `${pluralize(items.length, 'video')} found` : 'All uploaded video lessons'}</p>
          </div>
        </div>

        <div className="admin-toolbar admin-toolbar-wrap">
          <div className="input-wrap admin-search">
            <Search size={16} className="input-icon" />
            <input className="input input-sm" type="search" placeholder="Search video title or subject…" value={filters.search} onChange={(e) => setFilter({ search: e.target.value })} aria-label="Search videos" />
          </div>
          <select className="select select-sm" value={filters.status} onChange={(e) => setFilter({ status: e.target.value })} aria-label="Filter by status">
            <option value="">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
          {hasFilters && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFilters({ search: '', status: '' })}><X size={15} /> Clear filters</button>}
        </div>

        {loading && !list && <LoadingBlock label="Loading video lessons…" />}
        {error && <ErrorBlock error={error} onRetry={refresh} title="We could not load the video library" />}

        {list && (items.length === 0 ? (
          <EmptyState
            icon={UploadCloud}
            title={hasFilters ? 'No videos match these filters' : 'No video lessons yet'}
            action={hasFilters
              ? <button type="button" className="btn btn-secondary btn-sm" onClick={() => setFilters({ search: '', status: '' })}>Clear filters</button>
              : <button type="button" className="btn btn-primary btn-sm" onClick={() => { setEditing(null); setFormOpen(true); }}><Plus size={15} /> Upload your first video</button>}
          >
            {hasFilters ? 'Try a different search term or clear the filters.' : 'Upload a video lesson and it will appear here and in the Video Studies section on the student site as soon as it is published.'}
          </EmptyState>
        ) : (
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Video lesson</th>
                  <th>Subject / Level</th>
                  <th>Upload date</th>
                  <th>Size</th>
                  <th>Visibility</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((v) => (
                  <tr key={v.id}>
                    <td className="res-name-cell">
                      <span className="res-ext">{v.fileExt || 'mp4'}</span>
                      <div>
                        <strong>{v.title}</strong>
                        <span className="cell-sub">{v.originalFilename}</span>
                        {v.description && <span className="cell-sub res-desc-clamp">{v.description}</span>}
                      </div>
                    </td>
                    <td>
                      {v.subject ? <span className="badge badge-outline">{v.subject.name}</span> : <span className="muted">All subjects</span>}
                      {v.level && <span className="cell-sub">{v.level}</span>}
                    </td>
                    <td><span>{formatDate(v.uploadDate)}</span><span className="cell-sub">{formatRelative(v.uploadDate)}</span></td>
                    <td className="nowrap">{formatBytes(v.fileSize)}</td>
                    <td>
                      <span className={`badge ${v.visibility === 'public' ? 'badge-info' : 'badge-soft'}`} title={visibilityLabel(v.visibility)}>
                        {v.visibility === 'public' ? <Globe size={12} /> : <Users size={12} />} {visibilityShort(v.visibility)}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${v.status === 'published' ? 'badge-green' : 'badge-muted'}`}>{v.status === 'published' ? 'Published' : 'Draft'}</span>
                      {v.views > 0 && <span className="cell-sub">{pluralize(v.views, 'view')}</span>}
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button type="button" className="btn btn-icon btn-xs btn-secondary" title="Watch preview" aria-label={`Preview ${v.title}`} onClick={() => setPreviewVideo(v)}><Play size={15} /></button>
                        <button type="button" className="btn btn-icon btn-xs btn-secondary" title="Edit details" aria-label={`Edit ${v.title}`} onClick={() => { setEditing(v); setFormOpen(true); }}><Pencil size={15} /></button>
                        <button type="button" className="btn btn-icon btn-xs btn-secondary" title={v.status === 'published' ? 'Unpublish' : 'Publish'} aria-label={v.status === 'published' ? `Unpublish ${v.title}` : `Publish ${v.title}`} disabled={busyId === v.id} onClick={() => togglePublish(v)}>
                          {v.status === 'published' ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                        <button type="button" className="btn btn-icon btn-xs btn-danger" title="Delete" aria-label={`Delete ${v.title}`} onClick={() => setDeleteTarget(v)}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      <VideoFormModal open={formOpen} onClose={() => setFormOpen(false)} video={editing} onSaved={refresh} />

      <Modal open={!!previewVideo} onClose={() => setPreviewVideo(null)} title={previewVideo?.title || 'Video preview'} size="lg">
        {previewVideo && (
          <div className="stack" style={{ '--gap': '12px' }}>
            <video className="admin-video-player" src={previewVideo.streamUrl} controls playsInline preload="metadata" />
            <p className="muted" style={{ margin: 0 }}>
              {[previewVideo.subject?.name, previewVideo.level, formatBytes(previewVideo.fileSize), visibilityLabel(previewVideo.visibility)].filter(Boolean).join(' · ')}
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete video lesson?"
        message={`Delete “${deleteTarget?.title || ''}”? This permanently removes the video file and it will no longer appear on the student site.`}
        confirmLabel="Delete video"
        loading={deleting}
      />
    </div>
  );
}
