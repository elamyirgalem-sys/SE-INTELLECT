import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, AlertTriangle, ArrowRight, BookOpenCheck, CheckCircle2, Clock, FileStack, FolderKanban, HardDrive, LogIn, ShieldCheck,
  TrendingUp, UserPlus, Users, XCircle,
} from 'lucide-react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { useApi, useInterval, usePageTitle } from '../../lib/hooks.js';
import { registerCharts, chartPalette, baseTooltip, baseScales } from '../../lib/charts.js';
import { formatBytes, formatDateTime, formatRelative, failureReasonLabel, pluralize } from '../../lib/format.js';
import { LoadingBlock, ErrorBlock, EmptyState, Avatar } from '../../components/Ui.jsx';
import { AdminHead, LiveDot } from './AdminUi.jsx';

registerCharts();

function AdminStat({ icon: IconCmp, label, value, hint, tone = 'green' }) {
  return (
    <div className="admin-stat">
      <div className="admin-stat-top">
        <span className={`admin-stat-icon tone-${tone}`}>
          <IconCmp size={19} />
        </span>
        <span className="admin-stat-label">{label}</span>
      </div>
      <div className="admin-stat-value">{value}</div>
      {hint && <div className="admin-stat-hint">{hint}</div>}
    </div>
  );
}

export default function AdminOverview() {
  usePageTitle('Admin Overview');
  const { data, loading, error, reload } = useApi('/admin/overview');
  const [loadedAt, setLoadedAt] = useState(() => new Date().toISOString());

  useEffect(() => {
    if (data) setLoadedAt(new Date().toISOString());
  }, [data]);

  // Silent refresh so the overview stays close to real time.
  useInterval(() => {
    if (document.visibilityState === 'visible') reload();
  }, 30000);

  if (loading && !data) return <LoadingBlock label="Loading platform overview…" />;
  if (error) return <ErrorBlock error={error} onRetry={reload} title="We could not load the overview" />;
  if (!data) return null;

  const { stats, charts, recent } = data;
  const hasRegs = charts.registrationTrend.some((d) => d.count > 0);
  const hasLogins = charts.loginTrend.some((d) => d.success > 0 || d.failed > 0);
  const curriculumTotal = charts.curriculumDistribution.reduce((sum, c) => sum + c.count, 0);
  const maxSubject = Math.max(1, ...charts.subjectPopularity.map((s) => s.count));

  const regData = {
    labels: charts.registrationTrend.map((d) => d.label),
    datasets: [
      {
        label: 'New students',
        data: charts.registrationTrend.map((d) => d.count),
        borderColor: chartPalette.green,
        backgroundColor: 'rgba(168, 213, 181, 0.35)',
        fill: true,
        tension: 0.35,
        borderWidth: 2.5,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: chartPalette.green,
        pointBorderWidth: 2,
      },
    ],
  };
  const regOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { ...baseTooltip, callbacks: { label: (ctx) => ` ${pluralize(ctx.parsed.y, 'registration')}` } },
    },
    scales: baseScales,
  };

  const loginData = {
    labels: charts.loginTrend.map((d) => d.label),
    datasets: [
      {
        label: 'Successful',
        data: charts.loginTrend.map((d) => d.success),
        backgroundColor: 'rgba(40, 107, 75, 0.85)',
        hoverBackgroundColor: chartPalette.green,
        borderRadius: 5,
        stack: 'logins',
        maxBarThickness: 18,
      },
      {
        label: 'Failed',
        data: charts.loginTrend.map((d) => d.failed),
        backgroundColor: 'rgba(176, 70, 60, 0.72)',
        hoverBackgroundColor: chartPalette.danger,
        borderRadius: 5,
        stack: 'logins',
        maxBarThickness: 18,
      },
    ],
  };
  const loginOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: true, position: 'bottom', labels: { boxWidth: 9, boxHeight: 9, usePointStyle: true, pointStyle: 'circle', padding: 16 } },
      tooltip: {
        ...baseTooltip,
        callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}` },
      },
    },
    scales: { ...baseScales, x: { ...baseScales.x, stacked: true }, y: { ...baseScales.y, stacked: true } },
  };

  const curriculumColors = ['#286B4B', '#3C8C67', '#6FB58D', '#A8D5B5', '#DCEFE2', '#2F6070'];
  const curriculumData = {
    labels: charts.curriculumDistribution.map((c) => c.name),
    datasets: [
      {
        data: charts.curriculumDistribution.map((c) => c.count),
        backgroundColor: charts.curriculumDistribution.map((_, i) => curriculumColors[i % curriculumColors.length]),
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };
  const curriculumOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: {
      legend: { position: 'bottom', labels: { boxWidth: 9, boxHeight: 9, usePointStyle: true, pointStyle: 'circle', padding: 14 } },
      tooltip: { ...baseTooltip, callbacks: { label: (ctx) => ` ${ctx.label}: ${pluralize(ctx.parsed, 'student')}` } },
    },
  };

  const subjectData = {
    labels: charts.subjectPopularity.slice(0, 8).map((s) => s.name),
    datasets: [
      {
        label: 'Students',
        data: charts.subjectPopularity.slice(0, 8).map((s) => s.count),
        backgroundColor: 'rgba(60, 140, 103, 0.8)',
        hoverBackgroundColor: chartPalette.green,
        borderRadius: 6,
        maxBarThickness: 16,
      },
    ],
  };
  const subjectOptions = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { ...baseTooltip, callbacks: { label: (ctx) => ` ${pluralize(ctx.parsed.x, 'student')}` } },
    },
    scales: {
      x: { beginAtZero: true, grid: { color: '#e8f3eb' }, border: { display: false }, ticks: { precision: 0, color: '#68796e', font: { size: 11 } }, suggestedMax: Math.max(4, maxSubject) },
      y: { grid: { display: false }, border: { display: false }, ticks: { color: '#3c4a41', font: { size: 11.5 } } },
    },
  };

  return (
    <div className="admin-page">
      <AdminHead
        title="Overview"
        subtitle="A live picture of students, sign-in activity, learning progress and published content."
      >
        <span className="admin-updated">
          <LiveDot /> Updated {formatRelative(loadedAt)}
        </span>
        <button type="button" className="btn btn-secondary btn-sm" onClick={reload} disabled={loading}>
          Refresh
        </button>
      </AdminHead>

      <section className="admin-stats" aria-label="Key statistics">
        <AdminStat icon={Users} label="Registered students" value={stats.registeredStudents} hint={`${stats.suspendedStudents} suspended`} />
        <AdminStat icon={Activity} label="Active users right now" value={stats.activeUsers} hint={`Inactive after ${stats.timeoutMinutes} min`} tone="soft" />
        <AdminStat icon={LogIn} label="Total login sessions" value={stats.totalLoginSessions} hint={`${stats.loginsToday} successful today`} />
        <AdminStat icon={UserPlus} label="New registrations (7 days)" value={stats.newRegistrations} hint={`${stats.weekRegistrations} this week · ${stats.todayRegistrations} today`} tone="soft" />
        <AdminStat icon={TrendingUp} label="Practice exams completed" value={stats.attemptsTotal} hint={stats.avgScore !== null ? `Average score ${stats.avgScore}%` : 'No attempts yet'} />
        <AdminStat icon={FolderKanban} label="Published resources" value={stats.resourcesPublished} hint={`${stats.resourcesDraft} draft${stats.resourcesDraft === 1 ? '' : 's'} · ${formatBytes(stats.storageBytes)} stored`} tone="soft" />
        <AdminStat icon={AlertTriangle} label="Failed logins today" value={stats.failedToday} hint="Shown separately in Login Activity" tone={stats.failedToday > 0 ? 'warn' : 'green'} />
        <AdminStat icon={ShieldCheck} label="Active administrators" value={stats.activeAdmins} hint="Admin sessions active now" tone="soft" />
      </section>

      <section className="admin-chart-grid">
        <div className="admin-panel admin-span-2">
          <div className="admin-panel-head">
            <div>
              <h2>Student registrations</h2>
              <p>New accounts created over the last 14 days</p>
            </div>
          </div>
          <div className="admin-chart-box">
            {hasRegs ? <Line data={regData} options={regOptions} /> : <div className="chart-empty">No registrations in the last 14 days yet.</div>}
          </div>
        </div>

        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>Students by curriculum</h2>
              <p>{curriculumTotal ? pluralize(curriculumTotal, 'student') : 'No students yet'}</p>
            </div>
          </div>
          <div className="admin-chart-box admin-chart-doughnut">
            {curriculumTotal ? (
              <div className="doughnut-wrap">
                <Doughnut data={curriculumData} options={curriculumOptions} />
                <div className="doughnut-center">
                  <strong>{curriculumTotal}</strong>
                  <span>students</span>
                </div>
              </div>
            ) : (
              <div className="chart-empty">Curriculum choices will appear here as students register.</div>
            )}
          </div>
        </div>

        <div className="admin-panel admin-span-2">
          <div className="admin-panel-head">
            <div>
              <h2>Sign-in activity</h2>
              <p>Successful and failed sign-in attempts over the last 14 days</p>
            </div>
          </div>
          <div className="admin-chart-box">
            {hasLogins ? <Bar data={loginData} options={loginOptions} /> : <div className="chart-empty">No sign-in attempts recorded in the last 14 days.</div>}
          </div>
        </div>

        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>Most popular subjects</h2>
              <p>Subjects chosen by registered students</p>
            </div>
          </div>
          <div className="admin-chart-box">
            {maxSubject > 1 || charts.subjectPopularity.some((s) => s.count > 0) ? (
              <Bar data={subjectData} options={subjectOptions} />
            ) : (
              <div className="chart-empty">Subject selections will appear here.</div>
            )}
          </div>
        </div>
      </section>

      <section className="admin-three-grid">
        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>Recent registrations</h2>
              <p>Newest student accounts</p>
            </div>
            <Link to="/admin/students" className="link-arrow">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {recent.registrations.length === 0 ? (
            <EmptyState icon={UserPlus} title="No students yet">
              New registrations will appear here the moment a student creates an account.
            </EmptyState>
          ) : (
            <ul className="admin-people">
              {recent.registrations.map((r) => (
                <li key={r.id}>
                  <Avatar name={r.fullName} size="sm" />
                  <div className="grow">
                    <strong>{r.fullName}</strong>
                    <span>{r.email}</span>
                  </div>
                  <div className="admin-people-meta">
                    <span className="badge badge-soft">{r.curriculum || 'No curriculum'}</span>
                    <span className="tiny muted">{formatRelative(r.createdAt)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>Recent sign-in attempts</h2>
              <p>Students and administrators</p>
            </div>
            <Link to="/admin/login-activity" className="link-arrow">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          {recent.logins.length === 0 ? (
            <EmptyState icon={LogIn} title="No sign-in activity yet" />
          ) : (
            <ul className="admin-activity-list">
              {recent.logins.map((l) => (
                <li key={l.id}>
                  <span className={`admin-act-icon ${l.status === 'success' ? 'ok' : 'bad'}`}>
                    {l.status === 'success' ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                  </span>
                  <div className="grow">
                    <strong>
                      {l.fullName || l.email} <span className={`badge ${l.portal === 'admin' ? 'badge-premium' : 'badge-outline'}`}>{l.portal === 'admin' ? 'Admin' : 'Student'}</span>
                    </strong>
                    <span>
                      {l.status === 'success' ? 'Signed in successfully' : `Failed — ${failureReasonLabel(l.failureReason) || 'unsuccessful'}`}
                      {l.device ? ` · ${l.device}` : ''}
                    </span>
                  </div>
                  <span className="tiny muted nowrap">{formatRelative(l.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="admin-panel">
          <div className="admin-panel-head">
            <div>
              <h2>Recent admin actions</h2>
              <p>Everything administrators change is audited</p>
            </div>
            <Link to="/admin/audit-logs" className="link-arrow">
              Audit log <ArrowRight size={14} />
            </Link>
          </div>
          {recent.audit.length === 0 ? (
            <EmptyState icon={ShieldCheck} title="No admin actions recorded yet" />
          ) : (
            <ul className="admin-activity-list">
              {recent.audit.map((a) => (
                <li key={a.id}>
                  <span className="admin-act-icon neutral">
                    <Clock size={15} />
                  </span>
                  <div className="grow">
                    <strong>{a.action}</strong>
                    <span>
                      {a.admin_name || a.admin_email || 'System'} · {a.entity_type || 'platform'}
                      {a.entity_id ? ` #${a.entity_id}` : ''}
                    </span>
                  </div>
                  <span className="tiny muted nowrap" title={formatDateTime(a.created_at)}>
                    {formatRelative(a.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="admin-quick-links">
        <Link to="/admin/content" className="admin-quick-card">
          <span className="admin-stat-icon tone-green">
            <FileStack size={19} />
          </span>
          <div>
            <strong>Content Management</strong>
            <span>Upload past papers, notes and mark schemes — publish straight to the student site.</span>
          </div>
          <ArrowRight size={17} />
        </Link>
        <Link to="/admin/live-activity" className="admin-quick-card">
          <span className="admin-stat-icon tone-soft">
            <Activity size={19} />
          </span>
          <div>
            <strong>Live Activity</strong>
            <span>See who is signed in right now and end sessions if needed.</span>
          </div>
          <ArrowRight size={17} />
        </Link>
        <Link to="/admin/examinations" className="admin-quick-card">
          <span className="admin-stat-icon tone-green">
            <BookOpenCheck size={19} />
          </span>
          <div>
            <strong>Examination Management</strong>
            <span>Create, edit and organise practice questions and marking schemes.</span>
          </div>
          <ArrowRight size={17} />
        </Link>
        <Link to="/admin/settings" className="admin-quick-card">
          <span className="admin-stat-icon tone-soft">
            <HardDrive size={19} />
          </span>
          <div>
            <strong>Admin Settings</strong>
            <span>Registration availability, session timeout, administrators and curricula.</span>
          </div>
          <ArrowRight size={17} />
        </Link>
      </section>
    </div>
  );
}
