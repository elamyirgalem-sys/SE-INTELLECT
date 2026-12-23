import { useState } from 'react';
import {
  BookOpenCheck, CheckCircle2, Eye, FileQuestion, ListChecks, Pencil, Plus, Search, Trash2, X,
} from 'lucide-react';
import { api, buildQuery } from '../../lib/api.js';
import { useApi, useDebounced, usePageTitle } from '../../lib/hooks.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatRelative, pluralize, titleCase } from '../../lib/format.js';
import Modal, { ConfirmDialog } from '../../components/Modal.jsx';
import MathText from '../../components/MathText.jsx';
import { EmptyState, ErrorBlock, LoadingBlock, Pagination } from '../../components/Ui.jsx';
import { AdminHead } from './AdminUi.jsx';
import QuestionFormModal from './QuestionFormModal.jsx';

const TYPE_LABELS = { mcq: 'Multiple choice', short: 'Short answer', structured: 'Structured' };
const TYPE_BADGES = { mcq: 'badge-info', short: 'badge-soft', structured: 'badge-premium' };
const DIFF_BADGES = { easy: 'badge-green', medium: 'badge-warning', hard: 'badge-danger' };
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function QuestionPreview({ question, onClose, onEdit }) {
  if (!question) return null;
  return (
    <Modal
      open={!!question}
      onClose={onClose}
      size="lg"
      title={`Question #${question.id}`}
      subtitle={`${question.subjectName} · ${question.topicTitle}`}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onEdit(question)}>
            <Pencil size={15} /> Edit question
          </button>
        </>
      }
    >
      <div className="qpreview">
        <div className="row wrap" style={{ '--gap': '6px' }}>
          <span className={`badge ${TYPE_BADGES[question.type]}`}>{TYPE_LABELS[question.type]}</span>
          <span className={`badge ${DIFF_BADGES[question.difficulty]}`}>{titleCase(question.difficulty)}</span>
          <span className="badge badge-outline">{pluralize(question.marks, 'mark')}</span>
          <span className="badge badge-muted">Updated {formatRelative(question.updatedAt)}</span>
        </div>
        <div className="qpreview-prompt">
          <MathText text={question.prompt} />
        </div>
        {question.type === 'mcq' ? (
          <ul className="qpreview-options">
            {question.options.map((opt, i) => (
              <li key={i} className={i === question.correctIndex ? 'is-correct' : ''}>
                <span className="opt-letter">{LETTERS[i]}</span>
                <span className="grow">
                  <MathText text={opt} />
                </span>
                {i === question.correctIndex && (
                  <span className="badge badge-green">
                    <CheckCircle2 size={12} /> Correct
                  </span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="qpreview-block">
            <h4>
              <ListChecks size={16} /> Mark scheme ({pluralize(question.marks, 'mark')})
            </h4>
            <ol className="ms-preview">
              {question.markScheme.map((p, i) => (
                <li key={i}>
                  <strong>{p.text}</strong>
                  {p.keywords?.length > 0 && <span className="cell-sub">Keywords: {p.keywords.join(', ')}</span>}
                </li>
              ))}
            </ol>
          </div>
        )}
        {question.modelAnswer && (
          <div className="qpreview-block">
            <h4>Model answer</h4>
            <div className="qpreview-text">
              <MathText text={question.modelAnswer} />
            </div>
          </div>
        )}
        {question.explanation && (
          <div className="qpreview-block">
            <h4>Explanation / examiner note</h4>
            <div className="qpreview-text">
              <MathText text={question.explanation} />
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default function AdminExaminations() {
  usePageTitle('Examination Management');
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [topicId, setTopicId] = useState('');
  const [type, setType] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [preview, setPreview] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const debouncedSearch = useDebounced(search, 300);

  const query = buildQuery({ search: debouncedSearch, subjectId, topicId, type, difficulty, page, pageSize: 10 });
  const { data, loading, error, reload } = useApi(`/admin/questions${query}`, [query]);
  const { data: taxonomy } = useApi('/admin/taxonomy');
  const { data: topicsData } = useApi(subjectId ? `/admin/topics?subjectId=${subjectId}` : null, [subjectId]);

  const items = data?.items || [];
  const counts = data?.counts;
  const hasFilters = !!(search || subjectId || topicId || type || difficulty);

  const clearFilters = () => {
    setSearch('');
    setSubjectId('');
    setTopicId('');
    setType('');
    setDifficulty('');
    setPage(1);
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (q) => {
    setPreview(null);
    setEditing(q);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.del(`/admin/questions/${deleteTarget.id}`);
      toast.success('Question deleted from the question bank.');
      setDeleteTarget(null);
      if (items.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      toast.error(err.message || 'The question could not be deleted.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-page">
      <AdminHead title="Examination Management" subtitle="Manage the practice question bank: multiple-choice, short-answer and structured questions with marking schemes and model answers.">
        <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
          <Plus size={16} /> New question
        </button>
      </AdminHead>

      <div className="admin-stats admin-stats-4">
        <div className="admin-stat">
          <div className="admin-stat-top">
            <span className="admin-stat-icon tone-green">
              <FileQuestion size={19} />
            </span>
            <span className="admin-stat-label">Questions {hasFilters ? 'matching filters' : 'in the bank'}</span>
          </div>
          <div className="admin-stat-value">{counts ? counts.total : '—'}</div>
          <div className="admin-stat-hint">Used across practice and topic tests</div>
        </div>
        <div className="admin-stat">
          <div className="admin-stat-top">
            <span className="admin-stat-icon tone-soft">
              <CheckCircle2 size={19} />
            </span>
            <span className="admin-stat-label">Multiple choice</span>
          </div>
          <div className="admin-stat-value">{counts ? counts.mcq : '—'}</div>
          <div className="admin-stat-hint">Marked instantly · 1 mark each</div>
        </div>
        <div className="admin-stat">
          <div className="admin-stat-top">
            <span className="admin-stat-icon tone-green">
              <Pencil size={19} />
            </span>
            <span className="admin-stat-label">Short answer</span>
          </div>
          <div className="admin-stat-value">{counts ? counts.short : '—'}</div>
          <div className="admin-stat-hint">Auto-marked with keywords</div>
        </div>
        <div className="admin-stat">
          <div className="admin-stat-top">
            <span className="admin-stat-icon tone-soft">
              <BookOpenCheck size={19} />
            </span>
            <span className="admin-stat-label">Structured</span>
          </div>
          <div className="admin-stat-value">{counts ? counts.structured : '—'}</div>
          <div className="admin-stat-hint">Multi-step answers with mark schemes</div>
        </div>
      </div>

      <div className="admin-panel">
        <div className="admin-toolbar admin-toolbar-wrap">
          <div className="input-wrap admin-search">
            <Search size={16} className="input-icon" />
            <input
              className="input input-sm"
              type="search"
              placeholder="Search question text or explanation…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Search questions"
            />
          </div>
          <select
            className="select select-sm"
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setTopicId('');
              setPage(1);
            }}
            aria-label="Filter by subject"
          >
            <option value="">All subjects</option>
            {(taxonomy?.subjects || []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            className="select select-sm"
            value={topicId}
            onChange={(e) => {
              setTopicId(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by topic"
            disabled={!subjectId}
          >
            <option value="">{subjectId ? 'All topics' : 'Choose a subject for topics'}</option>
            {(topicsData?.topics || []).map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
          <select
            className="select select-sm"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by question type"
          >
            <option value="">All types</option>
            <option value="mcq">Multiple choice</option>
            <option value="short">Short answer</option>
            <option value="structured">Structured</option>
          </select>
          <select
            className="select select-sm"
            value={difficulty}
            onChange={(e) => {
              setDifficulty(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by difficulty"
          >
            <option value="">All difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
          {hasFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              <X size={15} /> Clear
            </button>
          )}
        </div>

        {loading && !data && <LoadingBlock label="Loading question bank…" />}
        {error && <ErrorBlock error={error} onRetry={reload} title="We could not load the question bank" />}

        {data && (
          <>
            {items.length === 0 ? (
              <EmptyState
                icon={FileQuestion}
                title={hasFilters ? 'No questions match these filters' : 'No questions yet'}
                action={
                  hasFilters ? (
                    <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
                      Clear filters
                    </button>
                  ) : (
                    <button type="button" className="btn btn-primary btn-sm" onClick={openCreate}>
                      <Plus size={15} /> Add the first question
                    </button>
                  )
                }
              >
                {hasFilters ? 'Try a different search term or clear the filters.' : 'Create multiple-choice, short-answer and structured questions for students to practise.'}
              </EmptyState>
            ) : (
              <div className="table-wrap">
                <table className="data admin-table admin-table-questions">
                  <thead>
                    <tr>
                      <th style={{ width: 56 }}>#</th>
                      <th>Question</th>
                      <th>Subject / topic</th>
                      <th>Type</th>
                      <th>Difficulty</th>
                      <th>Marks</th>
                      <th>Updated</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((q) => (
                      <tr key={q.id}>
                        <td>
                          <span className="mono-id">{q.id}</span>
                        </td>
                        <td className="q-cell">
                          <strong className="clamp-2">{q.prompt}</strong>
                          {q.type === 'mcq' ? (
                            <span className="cell-sub">
                              {q.options.length} options · correct answer {LETTERS[q.correctIndex] || '—'}: {q.options[q.correctIndex]?.slice(0, 60)}
                            </span>
                          ) : (
                            <span className="cell-sub">{pluralize(q.markScheme.length, 'marking point')}</span>
                          )}
                        </td>
                        <td>
                          <span className="badge badge-outline">{q.subjectName}</span>
                          <span className="cell-sub">{q.topicTitle}</span>
                        </td>
                        <td>
                          <span className={`badge ${TYPE_BADGES[q.type]}`}>{TYPE_LABELS[q.type]}</span>
                        </td>
                        <td>
                          <span className={`badge ${DIFF_BADGES[q.difficulty]}`}>{titleCase(q.difficulty)}</span>
                        </td>
                        <td>{q.marks}</td>
                        <td>
                          <span>{formatRelative(q.updatedAt)}</span>
                        </td>
                        <td>
                          <div className="admin-actions">
                            <button type="button" className="btn btn-icon btn-xs btn-secondary" title="Preview question" aria-label={`Preview question ${q.id}`} onClick={() => setPreview(q)}>
                              <Eye size={15} />
                            </button>
                            <button type="button" className="btn btn-icon btn-xs btn-secondary" title="Edit question" aria-label={`Edit question ${q.id}`} onClick={() => openEdit(q)}>
                              <Pencil size={15} />
                            </button>
                            <button type="button" className="btn btn-icon btn-xs btn-danger-soft" title="Delete question" aria-label={`Delete question ${q.id}`} onClick={() => setDeleteTarget(q)}>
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
            <Pagination pagination={data.pagination} onChange={setPage} />
          </>
        )}
      </div>

      <p className="admin-footnote">
        <BookOpenCheck size={14} /> Questions saved here are available to students immediately in Practice Questions and on the matching topic page.
      </p>

      <QuestionFormModal
        open={formOpen}
        question={editing}
        taxonomy={taxonomy}
        onClose={() => setFormOpen(false)}
        onSaved={reload}
      />

      <QuestionPreview question={preview} onClose={() => setPreview(null)} onEdit={openEdit} />

      <ConfirmDialog
        open={!!deleteTarget}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete this question?"
        confirmLabel="Delete question"
        message={deleteTarget ? `Question #${deleteTarget.id} will be permanently removed from the question bank. Students will no longer see it in practice sessions.` : ''}
      >
        {deleteTarget && (
          <div className="soft-panel">
            <span className="small clamp-2">{deleteTarget.prompt}</span>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
