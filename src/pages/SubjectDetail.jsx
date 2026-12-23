import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight, CheckCircle2, Circle, Clock, Download, FileText, Play, ChevronRight, Lock, FolderOpen, ListChecks,
} from 'lucide-react';
import { useApi, usePageTitle } from '../lib/hooks.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Icon } from '../lib/icons.js';
import ResourceCard from '../components/ResourceCard.jsx';
import ResourceViewer from '../components/ResourceViewer.jsx';
import { LoadingBlock, ErrorBlock } from '../components/Ui.jsx';

const GROUP_LABELS = [
  ['past-paper', 'Past Papers'],
  ['revision-notes', 'Revision Notes'],
  ['worksheet', 'Worksheets'],
  ['formula-sheet', 'Formula Sheets'],
  ['study-guide', 'Study Guides'],
  ['practice-questions', 'Practice Questions'],
  ['mark-scheme', 'Mark Schemes'],
];

export default function SubjectDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const { data, loading, error, reload } = useApi(`/subjects/${slug}`, [user?.id]);
  const [viewer, setViewer] = useState({ open: false, id: null, initial: null });
  usePageTitle(data ? data.subject.name : 'Subject');

  if (loading && !data) return <LoadingBlock label="Loading subject…" />;
  if (error) {
    return (
      <div className="container page">
        <ErrorBlock error={error} onRetry={reload} />
      </div>
    );
  }
  if (!data) return null;

  const { subject, topics, resources, progress, bookletUrl } = data;
  const groups = GROUP_LABELS.map(([code, label]) => ({ code, label, items: resources.filter((r) => r.category.code === code) })).filter((g) => g.items.length);
  const openViewer = (res) => setViewer({ open: true, id: res.id, initial: res });

  return (
    <div className="page subject-page" style={{ '--sc': subject.color }}>
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <Link to="/subjects">Subjects</Link>
          <ChevronRight size={14} />
          <span>{subject.name}</span>
        </nav>

        <header className="subject-hero">
          <div className="subject-hero-main">
            <span className="subject-icon subject-icon-lg">
              <Icon name={subject.icon} size={34} />
            </span>
            <div className="grow">
              <div className="row wrap" style={{ '--gap': '6px' }}>
                {subject.curricula.map((c) => (
                  <span key={c.code} className="badge badge-soft">
                    {c.name}
                  </span>
                ))}
              </div>
              <h1>{subject.name}</h1>
              <p className="subject-hero-tagline">{subject.tagline}</p>
              <p className="lead">{subject.description}</p>
            </div>
          </div>

          <div className="subject-hero-side">
            <div className="card card-pad subject-progress-card">
              {user ? (
                <>
                  <div className="row between">
                    <span className="tiny strong muted" style={{ letterSpacing: '0.08em', textTransform: 'uppercase' }}>Your progress</span>
                    <span className="badge badge-green">{progress.percent}%</span>
                  </div>
                  <p className="subject-progress-num">
                    {progress.completed} <span>of {progress.total} topics completed</span>
                  </p>
                  <div className="progress">
                    <span style={{ width: `${progress.percent}%` }} />
                  </div>
                </>
              ) : (
                <>
                  <span className="tiny strong muted" style={{ letterSpacing: '0.08em', textTransform: 'uppercase' }}>Track your progress</span>
                  <p className="subject-progress-num" style={{ fontSize: '1rem' }}>
                    Sign in to mark topics complete and see your progress here.
                  </p>
                  <div className="row wrap" style={{ '--gap': '8px' }}>
                    <Link to="/login" state={{ from: `/subjects/${slug}` }} className="btn btn-primary btn-sm">
                      Sign in
                    </Link>
                    <Link to="/register" className="btn btn-secondary btn-sm">
                      Create account
                    </Link>
                  </div>
                </>
              )}
              <div className="subject-hero-actions">
                <Link to={`/practice?subject=${subject.slug}`} className="btn btn-primary btn-block">
                  <Play size={16} /> Practise {subject.name}
                </Link>
                <a href={`${bookletUrl}?download=1`} className="btn btn-secondary btn-block" target="_blank" rel="noreferrer">
                  <Download size={16} /> Formula booklet (PDF)
                </a>
              </div>
            </div>
          </div>
        </header>

        <div className="subject-layout">
          <section className="subject-topics" aria-labelledby="topics-heading">
            <div className="row between wrap mb-2">
              <div>
                <h2 id="topics-heading" className="h-md">Topics in {subject.name}</h2>
                <p className="muted small">{topics.length} topics · work through them in order or jump to what you need.</p>
              </div>
            </div>

            <ol className="topic-list">
              {topics.map((t, i) => (
                <li key={t.id}>
                  <Link to={`/subjects/${subject.slug}/topics/${t.slug}`} className={`topic-row card card-hover${t.completed ? ' is-complete' : ''}`}>
                    <span className="topic-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="grow">
                      <span className="topic-row-title">{t.title}</span>
                      <span className="topic-row-summary">{t.summary}</span>
                      <span className="topic-row-meta">
                        <span className="row" style={{ '--gap': '5px' }}>
                          <Clock size={13} /> {t.estMinutes} min read
                        </span>
                        <span className="badge badge-outline">{t.difficulty}</span>
                        <span className="row" style={{ '--gap': '5px' }}>
                          <ListChecks size={13} /> {t.questionCount} questions
                        </span>
                        {t.completed && (
                          <span className="badge badge-green">
                            <CheckCircle2 size={12} /> Completed
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="topic-row-go">{t.completed ? <CheckCircle2 size={20} /> : <ArrowRight size={19} />}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          <aside className="subject-side" aria-label="Subject resources">
            <div className="card card-pad">
              <div className="row between">
                <h3 className="h-sm">
                  <FolderOpen size={17} style={{ verticalAlign: '-3px', marginRight: 6 }} />
                  Subject resources
                </h3>
                <span className="badge badge-soft">{resources.length}</span>
              </div>
              <p className="hint mt-1">Notes, papers, worksheets and guides attached to {subject.name}. Resources are organised by category.</p>

              {groups.length === 0 ? (
                <div className="side-empty">
                  <FileText size={22} />
                  <p>No resources have been added for this subject yet. Check back soon.</p>
                </div>
              ) : (
                <div className="side-groups">
                  {groups.map((g) => (
                    <div key={g.code} className="side-group">
                      <h4 className="side-group-title">
                        {g.label} <span>{g.items.length}</span>
                      </h4>
                      <div className="stack" style={{ '--gap': '10px' }}>
                        {g.items.map((r) => (
                          <ResourceCard key={r.id} resource={r} compact onOpen={openViewer} onOpenMarkScheme={openViewer} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      <ResourceViewer
        open={viewer.open}
        resourceId={viewer.id}
        initialResource={viewer.initial}
        onClose={() => setViewer({ open: false, id: null, initial: null })}
      />
    </div>
  );
}
