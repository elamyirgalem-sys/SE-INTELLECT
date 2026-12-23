import { useState } from 'react';
import { Activity, Clock, Info, LogOut, Monitor, RefreshCw, ShieldCheck, User, Users } from 'lucide-react';
import { api } from '../../lib/api.js';
import { useApi, useInterval, usePageTitle } from '../../lib/hooks.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatDateTime, formatRelative, formatTime, pluralize } from '../../lib/format.js';
import { ConfirmDialog } from '../../components/Modal.jsx';
import { EmptyState, ErrorBlock, LoadingBlock } from '../../components/Ui.jsx';
import { AdminHead, LiveDot } from './AdminUi.jsx';

export default function AdminLiveActivity() {
  usePageTitle('Live Activity');
  const toast = useToast();
  const { data, loading, error, reload } = useApi('/admin/live-activity');
  const [tick, setTick] = useState(0);
  const [target, setTarget] = useState(null);
  const [ending, setEnding] = useState(false);

  // Refresh from the server every 10 seconds and keep relative times ticking locally.
  useInterval(() => {
    if (document.visibilityState === 'visible') reload();
  }, 10000);
  useInterval(() => setTick((t) => t + 1), 5000);

  const items = data?.items || [];
  const summary = data?.summary;

  const endSession = async () => {
    if (!target) return;
    setEnding(true);
    try {
      await api.post(`/admin/live-activity/${target.sessionId}/revoke`);
      toast.success(`${target.fullName}'s session has been ended.`);
      setTarget(null);
      reload();
    } catch (err) {
      toast.error(err.message || 'We could not end this session.');
    } finally {
      setEnding(false);
    }
  };

  return (
    <div className="admin-page" data-tick={tick}>
      <AdminHead title="Live Activity" subtitle="Authenticated sessions that are active right now. A session is counted as live while the user has been active within the inactivity timeout.">
        <span className="admin-updated">
          <LiveDot /> Auto-refreshes every 10 seconds
        </span>
        <button type="button" className="btn btn-secondary btn-sm" onClick={reload} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'spin' : ''} /> Refresh
        </button>
      </AdminHead>

      {summary && (
        <div className="admin-stats admin-stats-4">
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-green">
                <Activity size={19} />
              </span>
              <span className="admin-stat-label">Live sessions</span>
            </div>
            <div className="admin-stat-value">{summary.activeSessions}</div>
            <div className="admin-stat-hint">Signed in within the last {data.timeoutMinutes} minutes</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-soft">
                <Users size={19} />
              </span>
              <span className="admin-stat-label">Students online</span>
            </div>
            <div className="admin-stat-value">{summary.activeStudents}</div>
            <div className="admin-stat-hint">Student sessions currently live</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-green">
                <ShieldCheck size={19} />
              </span>
              <span className="admin-stat-label">Administrators online</span>
            </div>
            <div className="admin-stat-value">{summary.activeAdmins}</div>
            <div className="admin-stat-hint">Including your own session</div>
          </div>
          <div className="admin-stat">
            <div className="admin-stat-top">
              <span className="admin-stat-icon tone-soft">
                <Monitor size={19} />
              </span>
              <span className="admin-stat-label">Actively using the site</span>
            </div>
            <div className="admin-stat-value">{summary.activeNow}</div>
            <div className="admin-stat-hint">Activity within the last 2 minutes</div>
          </div>
        </div>
      )}

      <div className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>Active sessions</h2>
            <p>
              {data ? `Last checked ${formatTime(data.generatedAt)} · inactivity timeout ${data.timeoutMinutes} minutes` : 'Loading…'}
            </p>
          </div>
        </div>

        {loading && !data && <LoadingBlock label="Checking who is online…" />}
        {error && <ErrorBlock error={error} onRetry={reload} title="We could not load live activity" />}

        {data && items.length === 0 && (
          <EmptyState icon={Activity} title="No active sessions right now">
            When a student or administrator signs in and uses the site, their session appears here within seconds. Sessions expire automatically after{' '}
            {data.timeoutMinutes} minutes of inactivity.
          </EmptyState>
        )}

        {data && items.length > 0 && (
          <div className="table-wrap">
            <table className="data admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Session start</th>
                  <th>Last activity</th>
                  <th>Status</th>
                  <th>Device / IP</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((s) => (
                  <tr key={s.sessionId}>
                    <td>
                      <div className="admin-person-cell">
                        <span className={`admin-person-icon ${s.portal === 'admin' ? 'is-admin' : ''}`}>
                          {s.portal === 'admin' ? <ShieldCheck size={15} /> : <User size={15} />}
                        </span>
                        <div>
                          <strong>{s.fullName}</strong>
                          <span className="cell-sub">
                            {s.portal === 'admin' ? 'Administrator' : 'Student'}
                            {s.studentCode ? ` · ${s.studentCode}` : ''}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>{s.email}</td>
                    <td>
                      <span>{formatTime(s.sessionStart)}</span>
                      <span className="cell-sub">{formatDateTime(s.sessionStart)}</span>
                    </td>
                    <td>
                      <span>{formatRelative(s.lastActivity)}</span>
                      <span className="cell-sub">
                        {s.idleSeconds < 60 ? `${s.idleSeconds}s ago` : `${Math.floor(s.idleSeconds / 60)} min ago`}
                        {s.remember ? ' · remembered device' : ''}
                      </span>
                    </td>
                    <td>
                      {s.status === 'active' ? (
                        <span className="badge badge-green">
                          <LiveDot /> Active
                        </span>
                      ) : (
                        <span className="badge badge-warning">
                          <span className="live-dot live-dot-amber" /> Idle
                        </span>
                      )}
                    </td>
                    <td>
                      <span>{s.device || 'Unknown device'}</span>
                      <span className="cell-sub">{s.ip || 'IP unavailable'}</span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button type="button" className="btn btn-secondary btn-xs" onClick={() => setTarget(s)}>
                          <LogOut size={14} /> End session
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-info-grid">
        <div className="admin-info-card">
          <span className="admin-mini-icon tone-soft">
            <Clock size={17} />
          </span>
          <div>
            <strong>How “live” is decided</strong>
            <p>
              A session counts as live when it has not been signed out, has not expired, and the user made a request within the last{' '}
              {data?.timeoutMinutes ?? 15} minutes. “Idle” sessions are still valid but have had no activity for over two minutes.
            </p>
          </div>
        </div>
        <div className="admin-info-card">
          <span className="admin-mini-icon tone-green">
            <Info size={17} />
          </span>
          <div>
            <strong>Ending a session</strong>
            <p>
              Ending a session signs that user out immediately on their next request. The action is recorded in the audit log. Your own administrator session is signed out from the sidebar
              Logout button.
            </p>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={!!target}
        onCancel={() => {
          if (!ending) setTarget(null);
        }}
        onConfirm={endSession}
        loading={ending}
        title="End this session?"
        confirmLabel="End session"
        message={
          target
            ? `${target.fullName} (${target.email}) will be signed out of their ${target.portal === 'admin' ? 'administrator' : 'student'} session. They can sign in again unless their account is suspended.`
            : ''
        }
      />
      {data && items.length > 0 && (
        <p className="admin-footnote">
          <Activity size={14} /> {pluralize(items.length, 'live session')} shown. Session tokens are never displayed.
        </p>
      )}
    </div>
  );
}
