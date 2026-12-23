import { Link } from 'react-router-dom';
import {
  ArrowRight, BarChart3, BookOpen, Bookmark, BookmarkCheck, CalendarDays, CheckCircle2, Clock, Flame, LineChart as LineIcon, Play, Target, Trophy,
  TrendingUp, Activity, NotebookText, FileText, ChevronRight, Sparkles, AlertTriangle,
} from 'lucide-react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { useApi, usePageTitle } from '../lib/hooks.js';
import { useAuth } from '../context/AuthContext.jsx';
import { registerCharts, chartPalette, baseTooltip, baseScales } from '../lib/charts.js';
import { Icon } from '../lib/icons.js';
import { formatDate, formatDateTime, formatDuration, formatRelative, firstName, greeting, pluralize } from '../lib/format.js';
import { LoadingBlock, ErrorBlock, StatCard, EmptyState } from '../components/Ui.jsx';

registerCharts();

function scoreClass(p) {
  if (p >= 70) return 'badge-green';
  if (p >= 50) return 'badge-warning';
  return 'badge-danger';
}

const ACTIVITY_LABELS = {
  complete_test: 'Completed a test',
  complete_topic: 'Completed a topic',
  view_note: 'Viewed revision notes',
  view_paper: 'Opened a paper',
  view_resource: 'Opened a resource',
  search: 'Searched',
};

export default function Dashboard() {
  usePageTitle('Student Dashboard');
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi('/dashboard', [user?.id]);

  if (loading && !data) return <LoadingBlock label="Loading your dashboard…" />;
  if (error) {
    return (
      <div className="container page">
        <ErrorBlock error={error} onRetry={reload} title="We could not load your dashboard" />
      </div>
    );
  }
  if (!data) return null;

  const { subjects, stats, recent, savedNotes, bookmarkedQuestions, recentAttempts, analytics, user: profile } = data;
  const trend = analytics.attemptsTrend || [];
  const activity = analytics.activityChart || [];
  const weakTopics = analytics.weakTopics || [];
  const remainingTopics = Math.max(0, stats.totalTopics - stats.completedTopics);
  const hasActivity = activity.some((a) => a.count > 0);

  const lineData = {
    labels: trend.map((t) => t.label),
    datasets: [
      {
        label: 'Score',
        data: trend.map((t) => t.percentage),
        borderColor: chartPalette.green,
        backgroundColor: 'rgba(168, 213, 181, 0.3)',
        fill: true,
        tension: 0.38,
        borderWidth: 2.5,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: chartPalette.green,
        pointBorderWidth: 2,
      },
    ],
  };
  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { ...baseTooltip, callbacks: { label: (ctx) => ` ${ctx.parsed.y}%` } },
    },
    scales: {
      ...baseScales,
      y: { ...baseScales.y, max: 100, ticks: { ...baseScales.y.ticks, callback: (v) => `${v}%` } },
    },
  };

  const barData = {
    labels: activity.map((a) => a.label),
    datasets: [
      {
        label: 'Study events',
        data: activity.map((a) => a.count),
        backgroundColor: 'rgba(60, 140, 103, 0.82)',
        hoverBackgroundColor: chartPalette.green,
        borderRadius: 6,
        maxBarThickness: 16,
      },
    ],
  };
  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { ...baseTooltip, callbacks: { label: (ctx) => ` ${ctx.parsed.y} ${ctx.parsed.y === 1 ? 'event' : 'events'}` } },
    },
    scales: baseScales,
  };

  const doughnutData = {
    labels: ['Completed', 'Remaining'],
    datasets: [
      {
        data: stats.totalTopics ? [stats.completedTopics, remainingTopics] : [0, 1],
        backgroundColor: stats.totalTopics ? [chartPalette.green, '#E8F3EB'] : ['#E8F3EB'],
        borderWidth: 0,
        hoverOffset: 4,
      },
    ],
  };
  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '70%',
    plugins: {
      legend: { position: 'bottom', labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 8, padding: 14 } },
      tooltip: { ...baseTooltip, callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.parsed} topics` } },
    },
  };

  return (
    <div className="page dashboard">
      <div className="container">
        <header className="dash-head">
          <div>
            <span className="eyebrow">Student dashboard</span>
            <h1>
              {greeting()}, {firstName(profile.fullName)}.
            </h1>
            <p className="lead">
              {stats.testsCompleted > 0
                ? `You have completed ${pluralize(stats.testsCompleted, 'test')} with an average of ${stats.avgScore}%. Keep the momentum going.`
                : 'Welcome to your learning space. Read a topic, try a practice test, and your progress will appear here.'}
            </p>
            <div className="row wrap mt-1" style={{ '--gap': '8px' }}>
              {profile.curriculum && (
                <span className="badge badge-soft">
                  {profile.curriculum.name}
                </span>
              )}
              {profile.qualification && <span className="badge badge-outline">{profile.qualification.name}</span>}
              {profile.studentCode && <span className="badge badge-outline">{profile.studentCode}</span>}
            </div>
          </div>
          <div className="row wrap" style={{ '--gap': '10px' }}>
            <Link to="/practice" className="btn btn-primary">
              <Play size={16} /> Take a practice test
            </Link>
            <Link to="/profile" className="btn btn-secondary">
              Edit profile
            </Link>
          </div>
        </header>

        {/* Stat cards */}
        <div className="stat-grid">
          <StatCard icon={TrendingUp} label="Overall progress" value={`${stats.progressPercent}%`} hint={`${stats.completedTopics} of ${stats.totalTopics} topics completed`} />
          <StatCard icon={CheckCircle2} label="Tests completed" value={stats.testsCompleted} hint="Practice and exam mode" tone="soft" />
          <StatCard icon={Target} label="Average score" value={stats.avgScore !== null ? `${stats.avgScore}%` : '—'} hint="Across all attempts" />
          <StatCard icon={Trophy} label="Best score" value={stats.bestScore !== null ? `${stats.bestScore}%` : '—'} hint="Your highest percentage" tone="soft" />
          <StatCard icon={Flame} label="Active days" value={`${stats.activeDays}/14`} hint="Study days in the last two weeks" />
          <StatCard icon={BookmarkCheck} label="Saved items" value={stats.savedNotes + stats.bookmarkedQuestions} hint={`${stats.savedNotes} notes · ${stats.bookmarkedQuestions} questions`} tone="soft" />
        </div>

        {/* Subjects */}
        <section className="dash-section">
          <div className="row between wrap mb-2">
            <div>
              <h2 className="h-md">Continue learning</h2>
              <p className="muted small">Your subjects, progress and recent scores at a glance.</p>
            </div>
            <Link to="/subjects" className="link-arrow">
              Browse all subjects <ArrowRight size={15} />
            </Link>
          </div>

          {subjects.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={BookOpen}
                title="No subjects selected yet"
                action={
                  <Link to="/profile" className="btn btn-primary btn-sm">
                    Choose your subjects
                  </Link>
                }
              >
                Add the subjects you are studying in your profile and they will appear here with progress tracking.
              </EmptyState>
            </div>
          ) : (
            <div className="dash-subject-grid">
              {subjects.map((s) => (
                <article key={s.slug} className="dash-subject card card-hover" style={{ '--sc': s.color }}>
                  <div className="row between">
                    <span className="subject-icon">
                      <Icon name={s.icon} size={22} />
                    </span>
                    <span className="badge badge-soft">{s.progressPercent}%</span>
                  </div>
                  <h3>{s.name}</h3>
                  <p className="muted small">
                    {s.completedTopics} of {s.totalTopics} topics completed
                  </p>
                  <div className="progress thin">
                    <span style={{ width: `${s.progressPercent}%` }} />
                  </div>
                  <div className="dash-subject-stats">
                    <div>
                      <strong>{s.attempts}</strong>
                      <span>Tests</span>
                    </div>
                    <div>
                      <strong>{s.avgScore !== null ? `${s.avgScore}%` : '—'}</strong>
                      <span>Average</span>
                    </div>
                    <div>
                      <strong>{s.bestScore !== null ? `${s.bestScore}%` : '—'}</strong>
                      <span>Best</span>
                    </div>
                  </div>
                  <div className="row" style={{ '--gap': '8px' }}>
                    <Link to={`/subjects/${s.slug}`} className="btn btn-secondary btn-sm grow">
                      Open subject
                    </Link>
                    <Link to={`/practice?subject=${s.slug}`} className="btn btn-primary btn-sm grow">
                      <Play size={14} /> Practise
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Analytics */}
        <section className="dash-section">
          <div className="row between wrap mb-2">
            <div>
              <h2 className="h-md">Your analytics</h2>
              <p className="muted small">Scores, study activity and the topics that deserve another look.</p>
            </div>
          </div>

          <div className="dash-chart-grid">
            <article className="card card-pad chart-card">
              <div className="chart-head">
                <h3>
                  <LineIcon size={17} /> Score trend
                </h3>
                <span className="hint">Last {trend.length || 0} attempts</span>
              </div>
              {trend.length === 0 ? (
                <div className="chart-empty">
                  <p className="strong">No attempts yet</p>
                  <p className="hint">Complete a practice test and your score trend will appear here.</p>
                  <Link to="/practice" className="btn btn-primary btn-sm mt-1">
                    <Play size={14} /> Start a practice test
                  </Link>
                </div>
              ) : (
                <div className="chart-box">
                  <Line data={lineData} options={lineOptions} />
                </div>
              )}
            </article>

            <article className="card card-pad chart-card">
              <div className="chart-head">
                <h3>
                  <BarChart3 size={17} /> Study activity
                </h3>
                <span className="hint">Last 14 days</span>
              </div>
              {!hasActivity ? (
                <div className="chart-empty">
                  <p className="strong">No study activity yet</p>
                  <p className="hint">Reading notes, opening papers and completing tests all count towards your activity.</p>
                </div>
              ) : (
                <div className="chart-box">
                  <Bar data={barData} options={barOptions} />
                </div>
              )}
            </article>

            <article className="card card-pad chart-card chart-card-sm">
              <div className="chart-head">
                <h3>
                  <BookOpen size={17} /> Topic progress
                </h3>
              </div>
              <div className="doughnut-wrap">
                <div className="chart-box chart-box-doughnut">
                  <Doughnut data={doughnutData} options={doughnutOptions} />
                  <div className="doughnut-center">
                    <strong>{stats.progressPercent}%</strong>
                    <span>complete</span>
                  </div>
                </div>
              </div>
            </article>
          </div>

          <div className="dash-two">
            <article className="card card-pad">
              <div className="chart-head">
                <h3>
                  <AlertTriangle size={17} /> Topics to revisit
                </h3>
                <Link to="/revision-notes" className="link-arrow tiny">
                  Revision notes <ArrowRight size={13} />
                </Link>
              </div>
              {weakTopics.length === 0 ? (
                <p className="hint mt-1">
                  {stats.testsCompleted === 0
                    ? 'Once you complete a test, any topic where you scored below 75% will be listed here.'
                    : 'No weak topics detected yet — every topic you have attempted is at 75% or above. Excellent work!'}
                </p>
              ) : (
                <ul className="weak-list">
                  {weakTopics.map((w) => (
                    <li key={w.topicId}>
                      <div className="grow">
                        <div className="row between">
                          <strong>{w.topicTitle}</strong>
                          <span className={`badge ${w.accuracy >= 50 ? 'badge-warning' : 'badge-danger'}`}>{w.accuracy}%</span>
                        </div>
                        <span className="cell-sub">
                          {w.subjectName} · {w.awarded}/{w.max} marks across {pluralize(w.attempts, 'question')}
                        </span>
                        <div className="progress thin mt-1">
                          <span style={{ width: `${w.accuracy}%`, background: w.accuracy >= 50 ? 'linear-gradient(90deg,#e2b765,#c08a2e)' : 'linear-gradient(90deg,#d98c83,#b0463c)' }} />
                        </div>
                      </div>
                      <Link to={w.url} className="btn btn-secondary btn-xs">
                        Revise
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="card card-pad">
              <div className="chart-head">
                <h3>
                  <Clock size={17} /> Recently viewed
                </h3>
              </div>
              {recent.length === 0 ? (
                <p className="hint mt-1">Notes, papers and resources you open will be listed here so you can jump back in quickly.</p>
              ) : (
                <ul className="recent-list">
                  {recent.map((r) => (
                    <li key={r.id}>
                      <Link to={r.url} className="recent-item">
                        <span className="recent-ico">
                          {r.type === 'view_note' ? <NotebookText size={16} /> : <FileText size={16} />}
                        </span>
                        <span className="grow">
                          <strong>{r.title}</strong>
                          <span className="cell-sub">{r.subtitle}</span>
                        </span>
                        <span className="tiny muted nowrap">{formatRelative(r.createdAt)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </div>
        </section>

        {/* Attempts & saved */}
        <section className="dash-section">
          <div className="dash-two dash-two-even">
            <article className="card card-pad">
              <div className="chart-head">
                <h3>
                  <Activity size={17} /> Recent attempts
                </h3>
                <Link to="/practice" className="link-arrow tiny">
                  New attempt <ArrowRight size={13} />
                </Link>
              </div>
              {recentAttempts.length === 0 ? (
                <EmptyState
                  icon={Play}
                  title="No attempts yet"
                  action={
                    <Link to="/practice" className="btn btn-primary btn-sm">
                      Start practising
                    </Link>
                  }
                >
                  Your practice and exam results will be listed here.
                </EmptyState>
              ) : (
                <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
                  <table className="data compact">
                    <thead>
                      <tr>
                        <th>Test</th>
                        <th>Mode</th>
                        <th>Score</th>
                        <th>Date</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {recentAttempts.map((a) => (
                        <tr key={a.id}>
                          <td>
                            <span className="cell-title">{a.title}</span>
                            <span className="cell-sub">
                              {a.subjectName} · {a.awardedMarks}/{a.totalMarks} marks
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${a.mode === 'exam' ? 'badge-info' : 'badge-soft'}`}>{a.mode === 'exam' ? 'Exam' : 'Practice'}</span>
                          </td>
                          <td>
                            <span className={`badge ${scoreClass(a.percentage)}`}>{a.percentage}%</span>
                          </td>
                          <td className="nowrap">
                            {formatDate(a.createdAt)}
                            <span className="cell-sub">{formatDuration(a.durationSeconds)}</span>
                          </td>
                          <td>
                            <Link to={`/results/${a.id}`} className="btn btn-secondary btn-xs">
                              View <ChevronRight size={13} />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>

            <div className="stack" style={{ '--gap': '18px' }}>
              <article className="card card-pad">
                <div className="chart-head">
                  <h3>
                    <Bookmark size={17} /> Saved notes
                  </h3>
                  <span className="badge badge-soft">{savedNotes.length}</span>
                </div>
                {savedNotes.length === 0 ? (
                  <p className="hint mt-1">Bookmark a revision note with “Save note” and it will appear here.</p>
                ) : (
                  <ul className="recent-list">
                    {savedNotes.map((n) => (
                      <li key={n.id}>
                        <Link to={n.url} className="recent-item">
                          <span className="subject-icon subject-icon-xs" style={{ '--sc': n.color }}>
                            <Icon name={n.icon} size={15} />
                          </span>
                          <span className="grow">
                            <strong>{n.title}</strong>
                            <span className="cell-sub">{n.subjectName}</span>
                          </span>
                          <ChevronRight size={16} className="muted" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </article>

              <article className="card card-pad">
                <div className="chart-head">
                  <h3>
                    <BookmarkCheck size={17} /> Bookmarked questions
                  </h3>
                  <span className="badge badge-soft">{bookmarkedQuestions.length}</span>
                </div>
                {bookmarkedQuestions.length === 0 ? (
                  <p className="hint mt-1">Bookmark tricky questions while reading notes to build a personal revision list.</p>
                ) : (
                  <ul className="recent-list">
                    {bookmarkedQuestions.map((b) => (
                      <li key={b.id}>
                        <Link to={b.url} className="recent-item">
                          <span className="recent-ico">
                            <BookmarkCheck size={16} />
                          </span>
                          <span className="grow">
                            <strong className="clamp-2">{b.prompt.replace(/\$[^$]*\$/g, '…')}</strong>
                            <span className="cell-sub">
                              {b.subjectName} · {b.topicTitle} · {b.marks} {b.marks === 1 ? 'mark' : 'marks'}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </div>
          </div>
        </section>

        <div className="dash-foot soft-panel">
          <div className="row" style={{ '--gap': '10px' }}>
            <span className="subject-icon subject-icon-sm">
              <Sparkles size={18} />
            </span>
            <div>
              <strong>Tip:</strong> little and often beats cramming. Aim for 25 focused minutes, then check a topic with a short practice test.
            </div>
          </div>
          <Link to="/practice" className="btn btn-primary btn-sm">
            <Play size={14} /> Practise now
          </Link>
        </div>
      </div>
    </div>
  );
}
