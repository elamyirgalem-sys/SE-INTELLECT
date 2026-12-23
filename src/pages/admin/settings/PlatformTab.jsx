import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import { api } from '../../../lib/api.js';
import { useApi } from '../../../lib/hooks.js';
import { useToast } from '../../../context/ToastContext.jsx';
import { ErrorBlock, LoadingBlock, Spinner } from '../../../components/Ui.jsx';

const SECURITY_POINTS = [
  'Administrator accounts are created only with the secure server command (npm run admin:create) or invited by an existing administrator who must re-enter their own password.',
  'No administrator passwords or service keys exist in frontend code or configuration files.',
  'Every /api/admin/* endpoint verifies the administrator role on the server before returning any data.',
  'Students cannot promote themselves: roles are stored in the user_roles table and are never writable from the student site or profile.',
  'Passwords are hashed with scrypt and a unique salt; session tokens are stored only as SHA-256 hashes, never in plain text.',
  'Students and administrators use separate httpOnly session cookies, so signing out of one portal never affects the other.',
  'Repeated failed sign-in attempts are rate limited and recorded with the reason, IP address and device.',
  'Every administrative change is written to the audit log with the administrator’s identity, IP address and time.',
  'Uploaded files are validated by type and size and served only through permission-checked endpoints.',
  'Live sessions stop counting as active after the inactivity timeout set below.',
];

export default function PlatformTab() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi('/admin/settings');
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (data?.settings) setForm({ ...data.settings, inactivityTimeoutMinutes: String(data.settings.inactivityTimeoutMinutes) });
  }, [data]);

  if (loading && !data) return <LoadingBlock label="Loading platform settings…" />;
  if (error) return <ErrorBlock error={error} onRetry={reload} title="We could not load settings" />;
  if (!form) return null;

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  const submit = async (e) => {
    e.preventDefault();
    const minutes = Number(form.inactivityTimeoutMinutes);
    if (form.platformName.trim().length < 2) {
      setFormError('Platform name must be at least 2 characters.');
      return;
    }
    if (!Number.isInteger(minutes) || minutes < 5 || minutes > 240) {
      setFormError('Inactivity timeout must be a whole number between 5 and 240 minutes.');
      return;
    }
    setFormError('');
    setSaving(true);
    try {
      await api.patch('/admin/settings', {
        platformName: form.platformName.trim(),
        supportEmail: form.supportEmail.trim(),
        inactivityTimeoutMinutes: minutes,
        allowRegistrations: !!form.allowRegistrations,
        announcement: form.announcement.trim(),
        donationNumber: (form.donationNumber || '').trim(),
      });
      toast.success('Platform settings saved.');
      reload();
    } catch (err) {
      setFormError(err.message || 'Settings could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="settings-grid">
      <form className="admin-panel" onSubmit={submit} noValidate>
        <div className="admin-panel-head">
          <div>
            <h2>Platform settings</h2>
            <p>General configuration for the student site and activity monitoring.</p>
          </div>
        </div>

        <div className="stack" style={{ '--gap': '16px' }}>
          {formError && (
            <div className="alert alert-error" role="alert">
              <AlertTriangle size={17} />
              <span>{formError}</span>
            </div>
          )}

          <div className="form-grid">
            <div className="field">
              <label className="label" htmlFor="set-name">
                Platform name
              </label>
              <input id="set-name" className="input" type="text" maxLength={60} value={form.platformName} onChange={(e) => update({ platformName: e.target.value })} />
              <span className="hint">Shown in the site header, emails and page titles.</span>
            </div>
            <div className="field">
              <label className="label" htmlFor="set-email">
                Support email
              </label>
              <input id="set-email" className="input" type="email" maxLength={160} value={form.supportEmail} onChange={(e) => update({ supportEmail: e.target.value })} placeholder="support@example.com" />
              <span className="hint">Displayed to students who need help with their account.</span>
            </div>
          </div>

          <div className="form-grid">
            <div className="field">
              <label className="label" htmlFor="set-timeout">
                Inactivity timeout (minutes)
              </label>
              <input
                id="set-timeout"
                className="input"
                type="number"
                min="5"
                max="240"
                step="1"
                value={form.inactivityTimeoutMinutes}
                onChange={(e) => update({ inactivityTimeoutMinutes: e.target.value })}
              />
              <span className="hint">A signed-in user counts as “active” in Live Activity only if they made a request within this many minutes (5–240).</span>
            </div>
            <div className="field">
              <span className="label">Student registration</span>
              <label className="checkbox-row settings-switch">
                <input type="checkbox" checked={!!form.allowRegistrations} onChange={(e) => update({ allowRegistrations: e.target.checked })} />
                <span>
                  Allow new students to create accounts
                  <span className="hint">When switched off, the Create account page explains that registration is temporarily closed.</span>
                </span>
              </label>
            </div>
          </div>

          <div className="field">
            <label className="label" htmlFor="set-donation-number">
              Donation number (Airtel Mobile Money &amp; Mastercard line)
            </label>
            <input
              id="set-donation-number"
              className="input"
              type="tel"
              maxLength={24}
              value={form.donationNumber || ''}
              onChange={(e) => update({ donationNumber: e.target.value })}
              placeholder="0701160820"
            />
            <span className="hint">Shown on the Donate page and in donation instructions. Default: 0701160820.</span>
          </div>

          <div className="field">
            <label className="label" htmlFor="set-announcement">
              Site announcement <span className="muted">(optional)</span>
            </label>
            <textarea
              id="set-announcement"
              className="textarea"
              rows={2}
              maxLength={300}
              value={form.announcement}
              onChange={(e) => update({ announcement: e.target.value })}
              placeholder="e.g. New UNEB past papers have been added to the library."
            />
            <span className="hint">Shown as a notice on the student home page. Leave empty to hide it.</span>
          </div>

          <div className="row wrap" style={{ '--gap': '10px' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <Spinner /> : <Save size={16} />} {saving ? 'Saving…' : 'Save settings'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={reload} disabled={saving}>
              <RotateCcw size={15} /> Reset to saved values
            </button>
          </div>
        </div>
      </form>

      <aside className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>Admin security</h2>
            <p>How the Administrator Portal is protected</p>
          </div>
        </div>
        <ul className="security-list">
          {SECURITY_POINTS.map((p) => (
            <li key={p}>
              <CheckCircle2 size={16} /> <span>{p}</span>
            </li>
          ))}
        </ul>
        <div className="security-foot">
          <ShieldCheck size={16} />
          <span>Administrator access is private and completely separate from the student experience.</span>
        </div>
      </aside>
    </div>
  );
}
