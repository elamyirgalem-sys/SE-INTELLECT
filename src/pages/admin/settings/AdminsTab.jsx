import { useState } from 'react';
import { AlertTriangle, KeyRound, ShieldCheck, ShieldPlus, UserCheck, UserX } from 'lucide-react';
import { api } from '../../../lib/api.js';
import { useApi } from '../../../lib/hooks.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { formatDateTime, formatRelative, titleCase } from '../../../lib/format.js';
import Modal, { ConfirmDialog } from '../../../components/Modal.jsx';
import { Avatar, EmptyState, ErrorBlock, LoadingBlock, Spinner } from '../../../components/Ui.jsx';

const emptyInvite = { fullName: '', email: '', password: '', confirmPassword: '', currentPassword: '' };

export default function AdminsTab() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi('/admin/admins');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState(emptyInvite);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const admins = data?.admins || [];

  const openInvite = () => {
    setForm(emptyInvite);
    setFormError('');
    setFieldErrors({});
    setInviteOpen(true);
  };

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  const submitInvite = async (e) => {
    e?.preventDefault();
    if (saving) return;
    const errs = {};
    if (form.fullName.trim().length < 2) errs.fullName = 'Enter the administrator’s full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    if (form.password.length < 10 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      errs.password = 'Use at least 10 characters, including a letter and a number.';
    }
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'The passwords do not match.';
    if (!form.currentPassword) errs.currentPassword = 'Enter your own administrator password to authorise this action.';
    setFieldErrors(errs);
    if (Object.keys(errs).length) {
      setFormError('Please fix the highlighted fields.');
      return;
    }
    setFormError('');
    setSaving(true);
    try {
      const res = await api.post('/admin/admins', {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        currentPassword: form.currentPassword,
      });
      toast.success(`${res.admin.fullName} can now sign in to the Administrator Portal.`);
      setInviteOpen(false);
      reload();
    } catch (err) {
      setFormError(err?.message || 'The administrator could not be created.');
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async () => {
    if (!confirm) return;
    setBusy(true);
    try {
      await api.patch(`/admin/admins/${confirm.id}/status`, { status: confirm.next });
      toast.success(confirm.next === 'suspended' ? `${confirm.fullName} has been suspended.` : `${confirm.fullName} has been reactivated.`);
      setConfirm(null);
      reload();
    } catch (err) {
      toast.error(err.message || 'The administrator account could not be updated.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>Administrator accounts</h2>
            <p>Only these accounts can open the Administrator Portal. New accounts can also be created from the server with <code>npm run admin:create</code>.</p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={openInvite}>
            <ShieldPlus size={15} /> Invite administrator
          </button>
        </div>

        {loading && !data && <LoadingBlock label="Loading administrators…" />}
        {error && <ErrorBlock error={error} onRetry={reload} title="We could not load administrator accounts" />}

        {data && admins.length === 0 && <EmptyState icon={ShieldCheck} title="No administrator accounts found" />}

        {data && admins.length > 0 && (
          <div className="table-wrap">
            <table className="data admin-table">
              <thead>
                <tr>
                  <th>Administrator</th>
                  <th>Email</th>
                  <th>Admin ID</th>
                  <th>Status</th>
                  <th>Last login</th>
                  <th>Created</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {admins.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div className="admin-person-cell">
                        <Avatar name={a.fullName} size="sm" />
                        <div>
                          <strong>
                            {a.fullName} {a.isSelf && <span className="badge badge-soft">You</span>}
                          </strong>
                          {a.online && (
                            <span className="cell-sub online-sub">
                              <span className="live-dot live-dot-green" /> Online now
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>{a.email}</td>
                    <td>
                      <span className="mono-id">{a.adminCode || `#${a.id}`}</span>
                    </td>
                    <td>
                      <span className={`badge ${a.status === 'active' ? 'badge-green' : 'badge-danger'}`}>{a.status === 'active' ? 'Active' : 'Suspended'}</span>
                    </td>
                    <td>{a.lastLoginAt ? formatRelative(a.lastLoginAt) : <span className="muted">Never</span>}</td>
                    <td title={formatDateTime(a.createdAt)}>{formatRelative(a.createdAt)}</td>
                    <td>
                      <div className="table-actions">
                        {a.isSelf ? (
                          <span className="tiny muted">Manage via Logout</span>
                        ) : a.status === 'active' ? (
                          <button type="button" className="btn btn-danger-soft btn-xs" onClick={() => setConfirm({ id: a.id, fullName: a.fullName, next: 'suspended' })}>
                            <UserX size={14} /> Suspend
                          </button>
                        ) : (
                          <button type="button" className="btn btn-secondary btn-xs" onClick={() => setConfirm({ id: a.id, fullName: a.fullName, next: 'active' })}>
                            <UserCheck size={14} /> Reactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={inviteOpen}
        onClose={saving ? undefined : () => setInviteOpen(false)}
        title="Invite administrator"
        subtitle="Create a new administrator account. The new administrator can sign in at /admin/login immediately."
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setInviteOpen(false)} disabled={saving}>
              Cancel
            </button>
            <button type="submit" form="invite-admin-form" className="btn btn-primary" disabled={saving}>
              {saving ? <Spinner /> : <ShieldPlus size={15} />} {saving ? 'Creating…' : 'Create administrator'}
            </button>
          </>
        }
      >
        <form id="invite-admin-form" className="stack" style={{ '--gap': '14px' }} onSubmit={submitInvite} noValidate>
          {formError && (
            <div className="alert alert-error" role="alert">
              <AlertTriangle size={17} />
              <span>{formError}</span>
            </div>
          )}

          <div className="form-grid">
            <div className="field">
              <label className="label" htmlFor="inv-name">
                Full name <span className="req">*</span>
              </label>
              <input id="inv-name" className={`input${fieldErrors.fullName ? ' has-error' : ''}`} type="text" maxLength={100} value={form.fullName} onChange={(e) => update({ fullName: e.target.value })} />
              {fieldErrors.fullName && <span className="error-text">{fieldErrors.fullName}</span>}
            </div>
            <div className="field">
              <label className="label" htmlFor="inv-email">
                Email address <span className="req">*</span>
              </label>
              <input
                id="inv-email"
                className={`input${fieldErrors.email ? ' has-error' : ''}`}
                type="email"
                maxLength={160}
                value={form.email}
                onChange={(e) => update({ email: e.target.value })}
                autoComplete="off"
              />
              {fieldErrors.email && <span className="error-text">{fieldErrors.email}</span>}
            </div>
          </div>

          <div className="form-grid">
            <div className="field">
              <label className="label" htmlFor="inv-password">
                Temporary password <span className="req">*</span>
              </label>
              <input
                id="inv-password"
                className={`input${fieldErrors.password ? ' has-error' : ''}`}
                type="password"
                value={form.password}
                onChange={(e) => update({ password: e.target.value })}
                autoComplete="new-password"
              />
              {fieldErrors.password ? <span className="error-text">{fieldErrors.password}</span> : <span className="hint">At least 10 characters with a letter and a number.</span>}
            </div>
            <div className="field">
              <label className="label" htmlFor="inv-confirm">
                Confirm password <span className="req">*</span>
              </label>
              <input
                id="inv-confirm"
                className={`input${fieldErrors.confirmPassword ? ' has-error' : ''}`}
                type="password"
                value={form.confirmPassword}
                onChange={(e) => update({ confirmPassword: e.target.value })}
                autoComplete="new-password"
              />
              {fieldErrors.confirmPassword && <span className="error-text">{fieldErrors.confirmPassword}</span>}
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="inv-current">
              <KeyRound size={14} /> Your administrator password <span className="req">*</span>
            </label>
            <input
              id="inv-current"
              className={`input${fieldErrors.currentPassword ? ' has-error' : ''}`}
              type="password"
              value={form.currentPassword}
              onChange={(e) => update({ currentPassword: e.target.value })}
              autoComplete="current-password"
              placeholder="Confirm this change with your own password"
            />
            {fieldErrors.currentPassword ? (
              <span className="error-text">{fieldErrors.currentPassword}</span>
            ) : (
              <span className="hint">Required so that an unattended admin session cannot silently create new administrators.</span>
            )}
          </div>

          <div className="detect-banner">
            <ShieldCheck size={16} />
            <span>
              The new account gets the <strong>admin</strong> role only. It cannot be used on the student site, and the invitation is recorded in the audit log as{' '}
              <code>admin.create</code>.
            </span>
          </div>

          <button type="submit" className="sr-only" tabIndex={-1} aria-hidden="true">
            Submit
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onCancel={() => {
          if (!busy) setConfirm(null);
        }}
        onConfirm={changeStatus}
        loading={busy}
        tone={confirm?.next === 'suspended' ? 'danger' : 'primary'}
        title={confirm?.next === 'suspended' ? 'Suspend this administrator?' : 'Reactivate this administrator?'}
        confirmLabel={confirm?.next === 'suspended' ? 'Suspend administrator' : 'Reactivate administrator'}
        message={
          confirm?.next === 'suspended'
            ? `${confirm?.fullName || 'This administrator'} will be signed out of the Administrator Portal immediately and will not be able to sign in again until reactivated.`
            : `${confirm?.fullName || 'This administrator'} will be able to sign in to the Administrator Portal again.`
        }
      />
    </>
  );
}
