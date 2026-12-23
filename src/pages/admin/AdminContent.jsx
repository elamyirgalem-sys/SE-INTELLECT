import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, BookOpenCheck, ChevronDown, Clock, Download, Eye, EyeOff, FileCheck2, FileStack, FileText, FolderKanban, FolderOpen, Globe, HardDrive, Layers,
  Pencil, Plus, RefreshCw, Search, Trash2, TrendingUp, UploadCloud, X,
} from 'lucide-react';
import { api, buildQuery } from '../../lib/api.js';
import { useApi, useDebounced, usePageTitle } from '../../lib/hooks.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatBytes, formatDate, formatDateTime, formatRelative, pluralize, visibilityLabel, visibilityShort } from '../../lib/format.js';
import { Icon } from '../../lib/icons.js';
import { ConfirmDialog } from '../../components/Modal.jsx';
import ResourceViewer from '../../components/ResourceViewer.jsx';
import { EmptyState, ErrorBlock, LoadingBlock, Pagination } from '../../components/Ui.jsx';
import { AdminHead } from './AdminUi.jsx';
import ResourceFormModal from './content/ResourceFormModal.jsx';
import BulkUploadModal from './content/BulkUploadModal.jsx';
import ReplaceFileModal from './content/ReplaceFileModal.jsx';

const EMPTY_FILTERS = { search: '', curriculum: '', qualification: '', subject: '', category: '', status: '', visibility: '', sort: '' };

function visibilityBadge(v) {
  if (v === 'public') return 'badge-info';
  return 'badge-soft';
}

export default function AdminContent() {
  usePageTitle('Content Management');
  const toast = useToast();
  const tableRef = useRef(null);

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [treeCurriculumId, setTreeCurriculumId] = useState(null);
  const [expandedSubject, setExpandedSubject] = useState(null);
  const [formModal, setFormModal] = useState(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [replaceTarget, setReplaceTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [previewId, setPreviewId] = useState(null);

  const debouncedSearch = useDebounced(filters.search, 300);
  const query = buildQuery({ ...filters, search: debouncedSearch, page, pageSize: 10 });

  const { data: list, loading, error, reload: reloadList } = useApi(`/admin/resources${query}`, [query]);
  const { data: stats, reload: reloadStats } = useApi('/admin/resources/stats');
  const { data: treeData, reload: reloadTree } = useApi('/admin/resources/tree');
  const { data: taxonomy } = useApi('/admin/taxonomy');

  const refreshAll = useCallback(() => {
    reloadList();
    reloadStats();
    reloadTree();
  }, [reloadList, reloadStats, reloadTree]);

  const tree = treeData?.tree || [];
  const activeTree = tree.find((t) => t.id === treeCurriculumId) || tree[0] || null;

  useEffect(() => {
    if (tree.length && !tree.some((t) => t.id === treeCurriculumId)) setTreeCurriculumId(tree[0].id);
  }, [treeData, treeCurriculumId]); // eslint-disable-line react-hooks/exhaustive-deps

  const setFilter = (patch) => {
    setFilters((f) => ({ ...f, ...patch }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  };

  const focusResources = (patch) => {
    setFilter(patch);
    setTimeout(() => tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  const hasFilters = useMemo(() => Object.values(filters).some((v) => v !== ''), [filters]);
  const filterCurriculum = taxonomy?.curricula.find((c) => c.code === filters.curriculum);
  const filterQualifications = filterCurriculum?.qualifications || [];

  const togglePublish = async (r) => {
    setBusyId(r.id);
    try {
      if (r.status === 'published') {
        await api.post(`/admin/resources/${r.id}/unpublish`);
        toast.success(`“${r.title}” was moved to drafts and is no longer visible to students.`);
      } else {
        await api.post(`/admin/resources/${r.id}/publish`);
        toast.success(`“${r.title}” is now live on the student site.`);
      }
      refreshAll();
    } catch (err) {
      toast.error(err.message || 'The publication status could not be changed.');
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.del(`/admin/resources/${deleteTarget.id}`);
      toast.success(`“${deleteTarget.title}” was deleted from the library.`);
      setDeleteTarget(null);
      refreshAll();
    } catch (err) {
      toast.error(err.message || 'The resource could not be deleted.');
    } finally {
      setDeleting(false);
    }
  };

  const items = list?.items || [];

  return (
    <div className="admin-page">
      <AdminHead title="Content Management" subtitle="Upload past papers, mark schemes, revision notes, worksheets and study guides. Published resources appear immediately in the right place on the student site.">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setBulkOpen(true)}>
          <UploadCloud size={15} /> Bulk upload
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setFormModal({ mode: 'create' })}>
          <Plus size={16} /> Add new resource
        </button>
      </AdminHead>

      {stats && (
        <section className="admin-stats" aria-label="Content statistics">
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-green">
                <FolderKanban size={19} />
              </span>
              <span className="admin-stat-label">Total resources</span>
            </div>
            <div className="admin-stat-value">{stats.totalResources}</div>
            <div className="admin-stat-hint">
              {stats.published} published · {stats.drafts} draft{stats.drafts === 1 ? '' : 's'}
            </div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-soft">
                <FileText size={19} />
              </span>
              <span className="admin-stat-label">Past papers</span>
            </div>
            <div className="admin-stat-value">{stats.pastPapers}</div>
            <div className="admin-stat-hint">Exam papers in the library</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-green">
                <FileCheck2 size={19} />
              </span>
              <span className="admin-stat-label">Mark schemes</span>
            </div>
            <div className="admin-stat-value">{stats.markSchemes}</div>
            <div className="admin-stat-hint">Model answers &amp; marking points</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-soft">
                <BookOpenCheck size={19} />
              </span>
              <span className="admin-stat-label">Revision notes</span>
            </div>
            <div className="admin-stat-value">{stats.revisionNotes}</div>
            <div className="admin-stat-hint">Downloadable note packs</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-green">
                <Pencil size={19} />
              </span>
              <span className="admin-stat-label">Worksheets</span>
            </div>
            <div className="admin-stat-value">{stats.worksheets}</div>
            <div className="admin-stat-hint">{stats.formulaSheets} formula sheets · {stats.practiceQuestions} practice sets</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-soft">
                <Layers size={19} />
              </span>
              <span className="admin-stat-label">Study guides</span>
            </div>
            <div className="admin-stat-value">{stats.studyGuides}</div>
            <div className="admin-stat-hint">Topic-by-topic guides</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-green">
                <HardDrive size={19} />
              </span>
              <span className="admin-stat-label">Storage used</span>
            </div>
            <div className="admin-stat-value">{formatBytes(stats.storageBytes)}</div>
            <div className="admin-stat-hint">Across {pluralize(stats.totalResources, 'stored file')}</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-soft">
                <TrendingUp size={19} />
              </span>
              <span className="admin-stat-label">Total downloads</span>
            </div>
            <div className="admin-stat-value">{stats.totalDownloads}</div>
            <div className="admin-stat-hint">By students and visitors</div>
          </div>
        </section>
      )}

      <section className="admin-content-top">
        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>Content organisation</h2>
              <p>Curriculum → qualification → subject → category. Select any category to filter the resource library below.</p>
            </div>
          </div>

          {!treeData && <LoadingBlock label="Loading content tree…" />}
          {treeData && (
            <>
              <div className="tree-tabs" role="tablist" aria-label="Curriculum">
                {tree.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTree?.id === t.id}
                    className={`tree-tab${activeTree?.id === t.id ? ' active' : ''}`}
                    onClick={() => {
                      setTreeCurriculumId(t.id);
                      setExpandedSubject(null);
                    }}
                  >
                    <span>{t.name}</span>
                    <span className="tree-tab-count">{t.total}</span>
                  </button>
                ))}
              </div>

              {activeTree && (
                <div className="tree-body">
                  <div className="tree-quals">
                    <span className="tree-quals-label">Qualifications:</span>
                    {activeTree.qualifications.map((q) => (
                      <span key={q.id} className="badge badge-outline">
                        {q.name}
                      </span>
                    ))}
                    <button type="button" className="link-btn tree-qual-link" onClick={() => focusResources({ curriculum: activeTree.code, subject: '', category: '', qualification: '' })}>
                      View all {activeTree.shortName} resources
                    </button>
                  </div>

                  <div className="tree-subjects">
                    {activeTree.subjects.map((s) => {
                      const open = expandedSubject === s.id;
                      return (
                        <div key={s.id} className={`tree-subject${open ? ' is-open' : ''}`}>
                          <button
                            type="button"
                            className="tree-subject-head"
                            onClick={() => setExpandedSubject(open ? null : s.id)}
                            aria-expanded={open}
                          >
                            <span className="subject-icon subject-icon-xs" style={{ background: `${s.color}1f`, color: s.color }}>
                              <Icon name={s.icon} size={15} />
                            </span>
                            <strong>{s.name}</strong>
                            <span className="tree-count">{s.total}</span>
                            <ChevronDown size={16} className="tree-chevron" />
                          </button>
                          {open && (
                            <div className="tree-cats">
                              {s.categories.map((c) => (
                                <button
                                  key={c.code}
                                  type="button"
                                  className={`tree-cat${filters.curriculum === activeTree.code && filters.subject === s.slug && filters.category === c.code ? ' active' : ''}`}
                                  onClick={() => focusResources({ curriculum: activeTree.code, subject: s.slug, category: c.code, qualification: '' })}
                                >
                                  <Icon name={c.icon} size={14} />
                                  <span className="grow">{c.name}</span>
                                  <span className="tree-cat-count">{c.total}</span>
                                </button>
                              ))}
                              {s.categories.every((c) => c.total === 0) && <span className="hint tree-empty-hint">No resources yet for this subject.</span>}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {activeTree.unassignedTotal > 0 && (
                    <p className="hint tree-unassigned">
                      {pluralize(activeTree.unassignedTotal, 'resource')} in {activeTree.shortName} not yet assigned to a subject.{' '}
                      <button type="button" className="link-btn" onClick={() => focusResources({ curriculum: activeTree.code, subject: '', category: '' })}>
                        Review them
                      </button>
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>Recently uploaded</h2>
              <p>Newest files added to the library</p>
            </div>
          </div>
          {!stats && <LoadingBlock label="Loading…" />}
          {stats && stats.recentlyUploaded.length === 0 && <EmptyState icon={FileStack} title="No resources yet">Upload your first resource to see it here.</EmptyState>}
          {stats && stats.recentlyUploaded.length > 0 && (
            <ul className="recent-uploads">
              {stats.recentlyUploaded.map((r) => (
                <li key={r.id}>
                  <span className="res-ext">{r.fileExt}</span>
                  <div className="grow">
                    <strong>{r.title}</strong>
                    <span>
                      {r.categoryName} · {r.subjectName || 'No subject'} · {formatBytes(r.fileSize)}
                    </span>
                  </div>
                  <div className="recent-uploads-meta">
                    <span className={`badge ${r.status === 'published' ? 'badge-green' : 'badge-muted'}`}>{r.status === 'published' ? 'Published' : 'Draft'}</span>
                    <span className="tiny muted nowrap">{formatRelative(r.uploadDate)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <div className="admin-panel" ref={tableRef} id="resource-library">
        <div className="admin-panel-head">
          <div>
            <h2>Resource library</h2>
            <p>
              {list ? `${pluralize(list.total, 'resource')} match${list.total === 1 ? 'es' : ''} the current filters` : 'All uploaded files and their metadata'}
            </p>
          </div>
          <div className="row wrap" style={{ '--gap': '8px' }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={refreshAll}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        </div>

        <div className="admin-toolbar admin-toolbar-wrap">
          <div className="input-wrap admin-search">
            <Search size={16} className="input-icon" />
            <input
              className="input input-sm"
              type="search"
              placeholder="Search title, description or file name…"
              value={filters.search}
              onChange={(e) => setFilter({ search: e.target.value })}
              aria-label="Search resources"
            />
          </div>
          <select className="select select-sm" value={filters.curriculum} onChange={(e) => setFilter({ curriculum: e.target.value, qualification: '' })} aria-label="Filter by curriculum">
            <option value="">All curricula</option>
            {(taxonomy?.curricula || []).map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
          <select className="select select-sm" value={filters.qualification} onChange={(e) => setFilter({ qualification: e.target.value })} aria-label="Filter by qualification" disabled={!filterQualifications.length}>
            <option value="">All qualifications</option>
            {filterQualifications.map((q) => (
              <option key={q.code} value={q.code}>
                {q.name}
              </option>
            ))}
          </select>
          <select className="select select-sm" value={filters.subject} onChange={(e) => setFilter({ subject: e.target.value })} aria-label="Filter by subject">
            <option value="">All subjects</option>
            {(taxonomy?.subjects || []).map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
          <select className="select select-sm" value={filters.category} onChange={(e) => setFilter({ category: e.target.value })} aria-label="Filter by category">
            <option value="">All categories</option>
            {(taxonomy?.categories || []).map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
          <select className="select select-sm" value={filters.status} onChange={(e) => setFilter({ status: e.target.value })} aria-label="Filter by publication status">
            <option value="">Any status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
          <select className="select select-sm" value={filters.visibility} onChange={(e) => setFilter({ visibility: e.target.value })} aria-label="Filter by visibility">
            <option value="">Any visibility</option>
            <option value="public">Public</option>
            <option value="registered">Registered Students Only</option>
          </select>
          <select className="select select-sm" value={filters.sort} onChange={(e) => setFilter({ sort: e.target.value })} aria-label="Sort resources">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A → Z</option>
            <option value="size_desc">Largest file first</option>
            <option value="downloads">Most downloaded</option>
          </select>
          {hasFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              <X size={15} /> Clear filters
            </button>
          )}
        </div>

        {hasFilters && (
          <div className="admin-active-filters">
            <span className="tiny muted">Active filters:</span>
            {filters.search && (
              <button type="button" className="chip active" onClick={() => setFilter({ search: '' })}>
                “{filters.search}” <X size={12} />
              </button>
            )}
            {filters.curriculum && (
              <button type="button" className="chip active" onClick={() => setFilter({ curriculum: '', qualification: '' })}>
                {taxonomy?.curricula.find((c) => c.code === filters.curriculum)?.shortName || filters.curriculum} <X size={12} />
              </button>
            )}
            {filters.qualification && (
              <button type="button" className="chip active" onClick={() => setFilter({ qualification: '' })}>
                {filterQualifications.find((q) => q.code === filters.qualification)?.name || filters.qualification} <X size={12} />
              </button>
            )}
            {filters.subject && (
              <button type="button" className="chip active" onClick={() => setFilter({ subject: '' })}>
                {taxonomy?.subjects.find((s) => s.slug === filters.subject)?.name || filters.subject} <X size={12} />
              </button>
            )}
            {filters.category && (
              <button type="button" className="chip active" onClick={() => setFilter({ category: '' })}>
                {taxonomy?.categories.find((c) => c.code === filters.category)?.name || filters.category} <X size={12} />
              </button>
            )}
            {filters.status && (
              <button type="button" className="chip active" onClick={() => setFilter({ status: '' })}>
                {filters.status === 'published' ? 'Published' : 'Draft'} <X size={12} />
              </button>
            )}
            {filters.visibility && (
              <button type="button" className="chip active" onClick={() => setFilter({ visibility: '' })}>
                {visibilityShort(filters.visibility)} <X size={12} />
              </button>
            )}
          </div>
        )}

        {loading && !list && <LoadingBlock label="Loading resources…" />}
        {error && <ErrorBlock error={error} onRetry={reloadList} title="We could not load the resource library" />}

        {list && (
          <>
            {items.length === 0 ? (
              <EmptyState
                icon={FolderOpen}
                title={hasFilters ? 'No resources match these filters' : 'The library is empty'}
                action={
                  hasFilters ? (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
                      Clear filters
                    </button>
                  ) : (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setFormModal({ mode: 'create' })}>
                      <Plus size={15} /> Add your first resource
                    </button>
                  )
                }
              >
                {hasFilters ? 'Try removing a filter or searching for a different phrase.' : 'Upload past papers, mark schemes, notes and worksheets to publish them to students.'}
              </EmptyState>
            ) : (
              <div className="table-wrap">
                <table className="data admin-table admin-table-resources">
                  <thead>
                    <tr>
                      <th>Resource name</th>
                      <th>Subject</th>
                      <th>Curriculum</th>
                      <th>Category</th>
                      <th>Year</th>
                      <th>Upload date</th>
                      <th>File size</th>
                      <th>Visibility</th>
                      <th>Status</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((r) => (
                      <tr key={r.id}>
                        <td className="res-name-cell">
                          <span className="res-ext">{r.fileExt}</span>
                          <div>
                            <strong>{r.title}</strong>
                            <span className="cell-sub">
                              {r.originalFilename}
                              {r.version > 1 ? ` · v${r.version}` : ''}
                              {r.isOfficial ? ' · Official' : ' · SE-INTELLECT original'}
                            </span>
                            {r.description && <span className="cell-sub res-desc-clamp">{r.description}</span>}
                          </div>
                        </td>
                        <td>
                          {r.subject ? (
                            <>
                              <span className="badge badge-outline">{r.subject.name}</span>
                              {r.topic && <span className="cell-sub">{r.topic.title}</span>}
                            </>
                          ) : (
                            <span className="muted">Not set</span>
                          )}
                        </td>
                        <td>
                          {r.curriculum ? (
                            <>
                              <strong>{r.curriculum.shortName}</strong>
                              {r.qualification && <span className="cell-sub">{r.qualification.name}</span>}
                            </>
                          ) : (
                            <span className="muted">—</span>
                          )}
                        </td>
                        <td>
                          <span className="badge badge-soft">{r.category.name}</span>
                        </td>
                        <td>
                          {r.year ? <span>{r.year}</span> : <span className="muted">—</span>}
                          {(r.session || r.paperNumber) && <span className="cell-sub">{[r.session, r.paperNumber].filter(Boolean).join(' · ')}</span>}
                        </td>
                        <td>
                          <span>{formatDate(r.uploadDate)}</span>
                          <span className="cell-sub">{formatRelative(r.uploadDate)}</span>
                        </td>
                        <td className="nowrap">{formatBytes(r.fileSize)}</td>
                        <td>
                          <span className={`badge ${visibilityBadge(r.visibility)}`} title={visibilityLabel(r.visibility)}>
                            {visibilityShort(r.visibility)}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${r.status === 'published' ? 'badge-green' : 'badge-muted'}`}>{r.status === 'published' ? 'Published' : 'Draft'}</span>
                          {r.downloads > 0 && <span className="cell-sub">{pluralize(r.downloads, 'download')}</span>}
                        </td>
                        <td>
                          <div className="admin-actions">
                            <button type="button" className="btn btn-icon btn-xs btn-secondary" title="Preview" aria-label={`Preview ${r.title}`} onClick={() => setPreviewId(r.id)}>
                              <Eye size={15} />
                            </button>
                            <a className="btn btn-icon btn-xs btn-secondary" title="Download" aria-label={`Download ${r.title}`} href={r.downloadUrl} target="_blank" rel="noreferrer">
                              <Download size={15} />
                            </a>
                            <button type="button" className="btn btn-icon btn-xs btn-secondary" title="Edit metadata" aria-label={`Edit ${r.title}`} onClick={() => setFormModal({ mode: 'edit', resource: r })}>
                              <Pencil size={15} />
                            </button>
                            <button type="button" className="btn btn-icon btn-xs btn-secondary" title="Replace file" aria-label={`Replace file for ${r.title}`} onClick={() => setReplaceTarget(r)}>
                              <RefreshCw size={15} />
                            </button>
                            {r.status === 'published' ? (
                              <button
                                type="button"
                                className="btn btn-icon btn-xs btn-secondary"
                                title="Unpublish (move to drafts)"
                                aria-label={`Unpublish ${r.title}`}
                                onClick={() => togglePublish(r)}
                                disabled={busyId === r.id}
                              >
                                <EyeOff size={15} />
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-icon btn-xs btn-primary"
                                title="Publish to the student site"
                                aria-label={`Publish ${r.title}`}
                                onClick={() => togglePublish(r)}
                                disabled={busyId === r.id}
                              >
                                <Globe size={15} />
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-icon btn-xs btn-danger-soft"
                              title="Delete resource"
                              aria-label={`Delete ${r.title}`}
                              onClick={() => setDeleteTarget(r)}
                              disabled={busyId === r.id}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination pagination={list.pagination} onChange={setPage} />
          </>
        )}
      </div>

      <p className="admin-footnote">
        <Clock size={14} /> Files are stored in the secure <code>educational-resources</code> storage area and served only to users whose permissions allow it. Drafts are never visible to
        students.
      </p>

      <ResourceFormModal
        open={!!formModal}
        mode={formModal?.mode || 'create'}
        resource={formModal?.resource || null}
        taxonomy={taxonomy}
        onClose={() => setFormModal(null)}
        onSaved={(saved) => {
          refreshAll();
          if (formModal?.mode === 'create' && saved) {
            // Jump to the first page so the newly uploaded resource is visible at the top.
            setPage(1);
          }
        }}
      />

      <BulkUploadModal
        open={bulkOpen}
        taxonomy={taxonomy}
        onClose={() => setBulkOpen(false)}
        onUploaded={() => {
          refreshAll();
          setPage(1);
        }}
      />

      <ReplaceFileModal open={!!replaceTarget} resource={replaceTarget} onClose={() => setReplaceTarget(null)} onReplaced={() => refreshAll()} />

      <ResourceViewer open={!!previewId} resourceId={previewId} onClose={() => setPreviewId(null)} />

      <ConfirmDialog
        open={!!deleteTarget}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this resource?"
        confirmLabel="Delete permanently"
        message={
          deleteTarget
            ? `“${deleteTarget.title}” (${deleteTarget.originalFilename}) and its stored file will be permanently removed. Students will no longer be able to open or download it.`
            : ''
        }
      >
        {deleteTarget && (
          <div className="alert alert-error">
            <AlertTriangle size={17} />
            <span>
              This cannot be undone. To hide a resource temporarily without deleting it, use <strong>Unpublish</strong> instead.
            </span>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
