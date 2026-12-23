import { useEffect, useState } from 'react';
import {
  Activity, AlertTriangle, BookOpen, Bookmark, CheckCircle2, Clock, FileText, LogIn, Mail, Monitor, ShieldAlert, ShieldCheck, UserCheck, UserX, XCircle,
} from 'lucide-react';
import { api } from '../../lib/api.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatDate, formatDateTime, formatDuration, formatRelative, failureReasonLabel, pluralize, titleCase } from '../../lib/format.js';
import Modal, { ConfirmDialog } from '../../components/Modal.jsx';
import { Avatar, ErrorBlock, LoadingBlock } from '../../components/Ui.jsx';
import { Icon } from '../../lib/icons.js';

const ACTIVITY_LABELS = {
  complete_test: 'Completed a practice test',
  complete_topic: 'Completed a revision topic',
  view_note: 'Studied revision notes',
  view_paper: 'Opened a past paper',
  view_resource: 'Opened a resource',
  search: 'Searched the library',
  login: 'Signed in',
};

function activityText(a) {
  const label = ACTIVITY_LABELS[a.type] || titleCase(a.type || 'activity');
  const meta = a.meta || {};
  if (meta.title) return `${label} — ${meta.title}`;
  if (meta.query) return `${label} — “${meta.query}”`;
  return label;
}

export default function StudentDetailsModal({ studentId, open, onClose, onChanged }) {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [confirm, setConfirm] = useState(null); // { status, reason }
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !studentId) {
      setData(null);
      setError(null);
      return undefined;
    }
    let alive = true;
    setLoading(true);
    setError(null);
    api
      .get(`/admin/students/${studentId}`)
      .then((d) => {
        if (!alive) return;
        setData(d);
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
  }, [open, studentId]);

  const student = data?.student;

  const applyStatus = async () => {
    if (!confirm || !student) return;
    setSaving(true);
    try {
      await api.patch(`/admin/students/${student.id}/status`, { status: confirm.status, reason: reason.trim() });
      toast.success(confirm.status === 'suspended' ? `${student.fullName} has been suspended.` : `${student.fullName} has been reactivated.`);
      setConfirm(null);
      setReason('');
      const fresh = await api.get(`/admin/students/${student.id}`);
      setData(fresh);
      onChanged?.();
    } catch (err) {
      toast.error(err.message || 'We could not update this account.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        size="lg"
        title={student ? student.fullName : 'Student profile'}
        subtitle={student ? `${student.studentCode || 'No student ID'} · ${student.email}` : 'Loading profile…'}
        footer={
          student ? (
            <>
              <button type="button" className="btn btn-ghost" onClick={onClose}>
                Close
              </button>
              {student.status === 'active' ? (
                <button
                  type="button"
                  className="btn btn-danger-soft"
                  onClick={() => {
                    setReason('');
                    setConfirm({ status: 'suspended' });
                  }}
                >
                  <UserX size={16} /> Suspend account
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setReason('');
                    setConfirm({ status: 'active' });
                  }}
                >
                  <UserCheck size={16} /> Reactivate account
                </button>
              )}
            </>
          ) : null
        }
      >
        {loading && !data && <LoadingBlock label="Loading student profile…" />}
        {error && <ErrorBlock error={error} title="We could not load this student" />}
        {data && student && (
          <div className="student-detail">
            <div className="student-detail-top">
              <Avatar name={student.fullName} size="lg" />
              <div className="grow">
                <div className="row wrap" style={{ '--gap': '8px' }}>
                  <strong className="student-detail-name">{student.fullName}</strong>
                  <span className={`badge ${student.status === 'active' ? 'badge-green' : 'badge-danger'}`}>{student.status === 'active' ? 'Active' : 'Suspended'}</span>
                  {student.roles.includes('admin') && <span className="badge badge-premium">Administrator</span>}
                  <span className="badge badge-outline">{titleCase(student.plan || 'free')} plan</span>
                </div>
                <p className="student-detail-sub">
                  <Mail size={14} /> {student.email}
                </p>
              </div>
            </div>

            {student.status === 'suspended' && (
              <div className="alert alert-warning">
                <ShieldAlert size={17} />
                <span>This account is suspended. The student cannot sign in until an administrator reactivates it.</span>
              </div>
            )}

            <div className="student-facts">
              <div>
                <span>Student ID</span>
                <strong>{student.studentCode || '—'}</strong>
              </div>
              <div>
                <span>Curriculum</span>
                <strong>{student.curriculum ? student.curriculum.name : 'Not selected'}</strong>
              </div>
              <div>
                <span>Qualification</span>
                <strong>{student.qualification ? student.qualification.name : 'Not selected'}</strong>
              </div>
              <div>
                <span>Registered</span>
                <strong>{formatDate(student.registrationDate)}</strong>
              </div>
              <div>
                <span>Last login</span>
                <strong>{student.lastLoginAt ? formatRelative(student.lastLoginAt) : 'Never'}</strong>
              </div>
              <div>
                <span>Selected subjects</span>
                <strong>{pluralize(student.subjects.length, 'subject')}</strong>
              </div>
            </div>

            <div className="student-stats">
              <div>
                <span>Practice exams</span>
                <strong>{student.stats.attempts}</strong>
              </div>
              <div>
                <span>Average score</span>
                <strong>{student.stats.avgScore !== null ? `${student.stats.avgScore}%` : '—'}</strong>
              </div>
              <div>
                <span>Best score</span>
                <strong>{student.stats.bestScore !== null ? `${student.stats.bestScore}%` : '—'}</strong>
              </div>
              <div>
                <span>Topics completed</span>
                <strong>
                  {student.stats.completedTopics}/{student.stats.totalTopics}
                </strong>
              </div>
              <div>
                <span>Saved notes</span>
                <strong>{student.stats.savedNotes}</strong>
              </div>
              <div>
                <span>Saved resources</span>
                <strong>{student.stats.savedResources}</strong>
              </div>
              <div>
                <span>Bookmarked questions</span>
                <strong>{student.stats.bookmarkedQuestions}</strong>
              </div>
              <div>
                <span>Successful logins</span>
                <strong>{student.stats.successfulLogins}</strong>
              </div>
            </div>

            <section className="student-section">
              <h4>
                <BookOpen size={16} /> Learning progress by subject
              </h4>
              {data.progress.length === 0 ? (
                <p className="hint">This student has not selected any subjects yet.</p>
              ) : (
                <ul className="student-progress-list">
                  {data.progress.map((p) => (
                    <li key={p.subject.id}>
                      <span className="subject-icon subject-icon-xs" style={{ background: `${p.subject.color}1f`, color: p.subject.color }}>
                        <Icon name={p.subject.icon} size={15} />
                      </span>
                      <div className="grow">
                        <div className="row between">
                          <strong>{p.subject.name}</strong>
                          <span className="tiny muted">
                            {p.completedTopics}/{p.totalTopics} topics · {p.percent}%
                            {p.attempts ? ` · ${p.attempts} attempt${p.attempts === 1 ? '' : 's'} · avg ${p.avgScore}%` : ' · no attempts'}
                          </span>
                        </div>
                        <div className="progress thin">
                          <span style={{ width: `${p.percent}%` }} />
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="student-section">
              <h4>
                <FileText size={16} /> Recent practice & exams
              </h4>
              {data.attempts.length === 0 ? (
                <p className="hint">No practice exams have been completed yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="data compact">
                    <thead>
                      <tr>
                        <th>Assessment</th>
                        <th>Subject</th>
                        <th>Score</th>
                        <th>Time</th>
                        <th>Completed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.attempts.map((a) => (
                        <tr key={a.id}>
                          <td>
                            <strong>{a.title}</strong>
                            <span className="cell-sub">{titleCase(a.mode)}</span>
                          </td>
                          <td>{a.subjectName || '—'}</td>
                          <td>
                            <span className={`badge ${a.percentage >= 70 ? 'badge-green' : a.percentage >= 50 ? 'badge-warning' : 'badge-danger'}`}>
                              {a.percentage}%
                            </span>
                            <span className="cell-sub">
                              {a.awardedMarks}/{a.totalMarks} marks
                            </span>
                          </td>
                          <td>{formatDuration(a.durationSeconds)}</td>
                          <td>{formatDateTime(a.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <div className="student-two-col">
              <section className="student-section">
                <h4>
                  <Bookmark size={16} /> Saved revision notes
                </h4>
                {data.savedNotes.length === 0 ? (
                  <p className="hint">No saved notes.</p>
                ) : (
                  <ul className="student-mini-list">
                    {data.savedNotes.map((n) => (
                      <li key={`${n.topic_id}-${n.created_at}`}>
                        <strong>{n.title}</strong>
                        <span>{n.subject_name}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="student-section">
                <h4>
                  <FileText size={16} /> Saved resources
                </h4>
                {data.savedResources.length === 0 ? (
                  <p className="hint">No saved resources.</p>
                ) : (
                  <ul className="student-mini-list">
                    {data.savedResources.map((r) => (
                      <li key={`${r.id}-${r.savedAt}`}>
                        <strong>{r.title}</strong>
                        <span>
                          {r.categoryName} · {r.subjectName}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <div className="student-two-col">
              <section className="student-section">
                <h4>
                  <Activity size={16} /> Recent activity
                </h4>
                {data.activity.length === 0 ? (
                  <p className="hint">No learning activity recorded yet.</p>
                ) : (
                  <ul className="student-timeline">
                    {data.activity.map((a, i) => (
                      <li key={`${a.createdAt}-${i}`}>
                        <span className="student-timeline-dot" />
                        <div className="grow">
                          <strong>{activityText(a)}</strong>
                          <span>{formatRelative(a.createdAt)}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="student-section">
                <h4>
                  <LogIn size={16} /> Login history
                </h4>
                {data.loginHistory.length === 0 ? (
                  <p className="hint">No sign-in attempts recorded.</p>
                ) : (
                  <ul className="student-login-list">
                    {data.loginHistory.map((l) => (
                      <li key={l.id}>
                        <span className={`admin-act-icon ${l.status === 'success' ? 'ok' : 'bad'}`}>
                          {l.status === 'success' ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                        </span>
                        <div className="grow">
                          <strong>{l.status === 'success' ? 'Successful sign-in' : `Failed — ${failureReasonLabel(l.failureReason) || 'unsuccessful'}`}</strong>
                          <span>
                            {l.device || 'Unknown device'}
                            {l.ip ? ` · ${l.ip}` : ''}
                          </span>
                        </div>
                        <span className="tiny muted nowrap">{formatDateTime(l.createdAt)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <section className="student-section">
              <h4>
                <Monitor size={16} /> Recent sessions
              </h4>
              {data.sessions.length === 0 ? (
                <p className="hint">No sessions have been created for this account.</p>
              ) : (
                <div className="table-wrap">
                  <table className="data compact">
                    <thead>
                      <tr>
                        <th>Device</th>
                        <th>IP address</th>
                        <th>Started</th>
                        <th>Last activity</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.sessions.map((s) => (
                        <tr key={s.id}>
                          <td>
                            <strong>{s.device || 'Unknown device'}</strong>
                            {s.remember && <span className="cell-sub">Remembered for 30 days</span>}
                          </td>
                          <td>{s.ip || '—'}</td>
                          <td>{formatDateTime(s.createdAt)}</td>
                          <td>{formatRelative(s.lastActivityAt)}</td>
                          <td>
                            {s.active ? (
                              <span className="badge badge-green">Active</span>
                            ) : s.revokedAt ? (
                              <span className="badge badge-muted">Signed out</span>
                            ) : (
                              <span className="badge badge-outline">Expired</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <p className="hint student-detail-note">
              <ShieldCheck size={14} /> Only information needed for academic monitoring is shown. Passwords, session tokens and security answers are never exposed.
            </p>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onCancel={() => {
          if (!saving) setConfirm(null);
        }}
        onConfirm={applyStatus}
        loading={saving}
        tone={confirm?.status === 'suspended' ? 'danger' : 'primary'}
        title={confirm?.status === 'suspended' ? 'Suspend this student account?' : 'Reactivate this student account?'}
        confirmLabel={confirm?.status === 'suspended' ? 'Suspend account' : 'Reactivate account'}
        message={
          confirm?.status === 'suspended'
            ? `${student?.fullName || 'This student'} will be signed out immediately and will not be able to sign in again until reactivated.`
            : `${student?.fullName || 'This student'} will be able to sign in and continue learning straight away.`
        }
      >
        {confirm?.status === 'suspended' && (
          <div className="field">
            <label className="label" htmlFor="suspend-reason">
              Reason <span className="muted">(optional, stored in the audit log)</span>
            </label>
            <textarea
              id="suspend-reason"
              className="textarea"
              rows={2}
              maxLength={300}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Misuse of the platform reported by a teacher"
            />
          </div>
        )}
        {confirm?.status === 'active' && (
          <div className="alert alert-info">
            <AlertTriangle size={17} />
            <span>Reactivation is recorded in the audit log with your administrator account.</span>
          </div>
        )}
      </ConfirmDialog>
    </>
  );
}
