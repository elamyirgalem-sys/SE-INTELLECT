import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search, ArrowRight, NotebookPen, FileText, ListChecks, Timer, TrendingUp, Library, CheckCircle2, GraduationCap, Sparkles, BookOpen, Video, Play,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, usePageTitle } from '../lib/hooks.js';
import { useAuth } from '../context/AuthContext.jsx';
import { MathFormula } from '../components/MathText.jsx';
import SubjectCard from '../components/SubjectCard.jsx';
import ResourceCard from '../components/ResourceCard.jsx';
import ResourceViewer from '../components/ResourceViewer.jsx';
import { LoadingBlock, ErrorBlock } from '../components/Ui.jsx';

const FEATURES = [
  { icon: NotebookPen, title: 'Revision notes that explain the why', text: 'Every topic opens with clear definitions, step-by-step explanations, worked examples and formula sheets — written to be understood, not just memorised.' },
  { icon: FileText, title: 'Past papers with mark schemes', text: 'Original SE-INTELLECT practice papers with full mark schemes, plus official papers when they are uploaded by your school or administrator.' },
  { icon: ListChecks, title: 'Practice questions with instant marking', text: 'Multiple choice, short answer and structured questions. Get marks, model answers and explanations the moment you check your work.' },
  { icon: Timer, title: 'Timed exam mode', text: 'Sit a paper under exam conditions. The timer runs, you review at the end, and every question is marked against the mark scheme.' },
  { icon: TrendingUp, title: 'Progress you can actually see', text: 'Track topics completed, scores over time, study activity and the topics that need another look — all from your dashboard.' },
  { icon: Library, title: 'One searchable study library', text: 'Worksheets, study guides, formula sheets, notes and diagrams organised by curriculum, qualification, subject and year.' },
  { icon: Video, title: 'Video studies you can watch anytime', text: 'Teacher-uploaded video lessons explain tricky topics step by step. Watch, pause and rewind at your own pace.' },
];

const STEPS = [
  { n: '01', title: 'Choose your curriculum and subjects', text: 'Tell us whether you are studying Cambridge International or the Uganda National Curriculum, pick your qualification, and select your subjects.' },
  { n: '02', title: 'Revise, practise and sit papers', text: 'Read structured notes, test yourself with instant-marked questions, and download or view papers and mark schemes in the built-in reader.' },
  { n: '03', title: 'Review your progress and close the gaps', text: 'Your dashboard shows scores, activity and weak topics so every study session starts with the right next step.' },
];

export default function Home() {
  usePageTitle(null);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [viewer, setViewer] = useState({ open: false, id: null, initial: null });
  const { data: meta } = useApi('/meta');
  const { data: subjectsData } = useApi('/subjects');
  const { data: site } = useApi('/site-settings');
  const { data: papersData } = useApi('/resources?category=past-paper');
  const { data: videosData } = useApi('/videos');

  const subjects = subjectsData?.subjects || [];
  const stats = meta?.stats || {};
  const featured = (papersData?.items || []).slice(0, 3);
  const featuredVideos = (videosData?.items || []).slice(0, 3);

  const submitSearch = (e) => {
    e.preventDefault();
    const term = q.trim();
    if (term.length >= 2) navigate(`/search?q=${encodeURIComponent(term)}`);
  };

  return (
    <div className="home">
      {site?.announcement ? (
        <div className="announce-bar">
          <div className="container row center" style={{ '--gap': '8px' }}>
            <Sparkles size={15} /> <span>{site.announcement}</span>
          </div>
        </div>
      ) : null}

      {/* ---------- Hero ---------- */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy animate-in">
            <span className="eyebrow">Cambridge International &amp; UNEB Uganda</span>
            <h1>
              Your Journey to <span className="hl">Academic Excellence</span> Starts Here.
            </h1>
            <p className="lead">
              Access expertly organised revision notes, examination questions, past papers and learning resources designed to help you achieve your
              academic goals.
            </p>

            <form className="hero-search" onSubmit={submitSearch} role="search">
              <Search size={19} className="hero-search-icon" />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search a topic, formula, past paper or question…"
                aria-label="Search revision notes, past papers and questions"
              />
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </form>

            <div className="hero-actions">
              <Link to="/subjects" className="btn btn-primary btn-lg">
                Browse Subjects <ArrowRight size={18} />
              </Link>
              <Link to="/past-papers" className="btn btn-secondary btn-lg">
                Explore Past Papers
              </Link>
            </div>

            <div className="hero-trust">
              <div>
                <strong>{stats.subjects ?? '—'}</strong>
                <span>Subjects</span>
              </div>
              <div>
                <strong>{stats.topics ?? '—'}</strong>
                <span>Topic notes</span>
              </div>
              <div>
                <strong>{stats.questions ?? '—'}</strong>
                <span>Exam-style questions</span>
              </div>
              <div>
                <strong>{stats.resources ?? '—'}</strong>
                <span>Resources &amp; papers</span>
              </div>
            </div>
          </div>

          {/* Hero illustration built from real interface pieces */}
          <div className="hero-art animate-in delay-2" aria-hidden="true">
            <div className="hero-board">
              <div className="hb-card hb-note">
                <div className="hb-head">
                  <span className="hb-ico">
                    <NotebookPen size={15} />
                  </span>
                  <span>Revision note</span>
                  <span className="badge badge-soft">Mathematics</span>
                </div>
                <p className="hb-title">Quadratic Equations</p>
                <div className="hb-lines">
                  <i style={{ width: '92%' }} />
                  <i style={{ width: '78%' }} />
                </div>
                <div className="hb-formula">
                  <MathFormula latex="x = \frac{-b \pm \sqrt{b^{2}-4ac}}{2a}" display />
                </div>
              </div>

              <div className="hb-card hb-quiz">
                <div className="hb-head">
                  <span className="hb-ico hb-ico-alt">
                    <ListChecks size={15} />
                  </span>
                  <span>Practice question</span>
                  <span className="badge badge-outline">3 marks</span>
                </div>
                <p className="hb-q">Solve x² − 5x + 6 = 0.</p>
                <div className="hb-options">
                  <span>A · x = 1 or 6</span>
                  <span className="is-correct">
                    B · x = 2 or 3 <CheckCircle2 size={14} />
                  </span>
                  <span>C · x = −2 or −3</span>
                </div>
              </div>

              <div className="hb-card hb-progress">
                <div className="hb-ring">
                  <svg viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="26" fill="none" stroke="#E8F3EB" strokeWidth="7" />
                    <circle cx="32" cy="32" r="26" fill="none" stroke="#286B4B" strokeWidth="7" strokeLinecap="round" strokeDasharray="163.4" strokeDashoffset="29.4" transform="rotate(-90 32 32)" />
                  </svg>
                  <strong>82%</strong>
                </div>
                <div>
                  <p className="hb-title" style={{ fontSize: '0.95rem' }}>Average score</p>
                  <p className="hb-sub">Up 12% this month</p>
                </div>
              </div>

              <div className="hb-pill hb-pill-a">
                <FileText size={14} /> IGCSE Mathematics · Paper 2 · 2025
              </div>
              <div className="hb-pill hb-pill-b">
                <GraduationCap size={14} /> Topic mastered
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Curricula ---------- */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Choose your path</span>
              <h2>Two curricula. One clear route to top grades.</h2>
              <p>Pick the system you study, choose your qualification, and every note, question and paper is organised around it.</p>
            </div>
            <Link to="/subjects" className="link-arrow">
              View all subjects <ArrowRight size={16} />
            </Link>
          </div>

          <div className="curr-grid">
            {(meta?.curricula || []).map((c) => (
              <article key={c.code} className={`curr-card curr-${c.code}`}>
                <div className="curr-card-head">
                  <span className="curr-system">{c.system}</span>
                  <span className="badge badge-soft">{c.qualifications.length} qualifications</span>
                </div>
                <h3>{c.name}</h3>
                <p>{c.description}</p>
                <div className="row wrap" style={{ '--gap': '8px' }}>
                  {c.qualifications.map((qual) => (
                    <span key={qual.code} className="chip curr-chip">
                      {qual.name}
                    </span>
                  ))}
                </div>
                <Link to={`/subjects?curriculum=${c.code}`} className="link-arrow curr-link">
                  Explore {c.shortName} subjects <ArrowRight size={16} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Subjects ---------- */}
      <section className="section section-tight-top">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Explore subjects</span>
              <h2>Every subject, mapped topic by topic.</h2>
              <p>From Algebra to Vectors, from Cells to Supply and Demand — open a subject to see its topics, notes, questions and resources.</p>
            </div>
            <Link to="/subjects" className="link-arrow">
              Browse all {subjects.length || 12} subjects <ArrowRight size={16} />
            </Link>
          </div>

          {subjects.length === 0 ? (
            <LoadingBlock label="Loading subjects…" />
          ) : (
            <div className="subject-grid">
              {subjects.map((s) => (
                <SubjectCard key={s.slug} subject={s} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Built for real revision</span>
              <h2>Everything you need to revise with confidence.</h2>
              <p>SE-INTELLECT brings notes, practice, papers and progress together — so you spend your time learning, not searching.</p>
            </div>
          </div>
          <div className="feature-grid">
            {FEATURES.map((f) => (
              <article key={f.title} className="feature-card card">
                <span className="feature-icon">
                  <f.icon size={22} />
                </span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="section section-tight-top">
        <div className="container">
          <div className="how-panel soft-panel">
            <div className="how-intro">
              <span className="eyebrow">How SE-INTELLECT works</span>
              <h2>Three steps from revision to results.</h2>
              <p>Create a free account to save notes, track progress and sit timed papers. Browsing is open to everyone.</p>
              <div className="row wrap" style={{ '--gap': '10px' }}>
                {user ? (
                  <Link to="/dashboard" className="btn btn-primary">
                    Open my dashboard <ArrowRight size={16} />
                  </Link>
                ) : (
                  <Link to="/register" className="btn btn-primary">
                    Create free account <ArrowRight size={16} />
                  </Link>
                )}
                <Link to="/revision-notes" className="btn btn-secondary">
                  <BookOpen size={16} /> Browse revision notes
                </Link>
              </div>
            </div>
            <ol className="how-steps">
              {STEPS.map((s) => (
                <li key={s.n}>
                  <span className="how-num">{s.n}</span>
                  <div>
                    <h4>{s.title}</h4>
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---------- Featured practice papers ---------- */}
      {featured.length > 0 && (
        <section className="section section-tight-top">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Practice papers</span>
                <h2>Start with a paper today.</h2>
                <p>Original SE-INTELLECT practice papers, written for this syllabus and paired with full mark schemes.</p>
              </div>
              <Link to="/past-papers" className="link-arrow">
                Explore past papers <ArrowRight size={16} />
              </Link>
            </div>
            <div className="res-grid">
              {featured.map((r) => (
                <ResourceCard
                  key={r.id}
                  resource={r}
                  showSubject
                  onOpen={(res) => setViewer({ open: true, id: res.id, initial: res })}
                  onOpenMarkScheme={(ms) => setViewer({ open: true, id: ms.id, initial: ms })}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Featured video lessons ---------- */}
      {featuredVideos.length > 0 && (
        <section className="section section-tight-top">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Video studies</span>
                <h2>Watch your way through a topic.</h2>
                <p>Short, focused video lessons uploaded by your teachers — start watching in one click.</p>
              </div>
              <Link to="/videos" className="link-arrow">
                Open Video Studies <ArrowRight size={16} />
              </Link>
            </div>
            <div className="video-grid">
              {featuredVideos.map((v) => (
                <Link key={v.id} to={`/videos?v=${v.id}`} className="video-card">
                  <div className="video-thumb">
                    <span className="video-thumb-play"><Play size={20} /></span>
                    <span className="video-thumb-dur">{v.subject?.name || 'Video lesson'}</span>
                  </div>
                  <div className="video-card-body">
                    <strong>{v.title}</strong>
                    <span className="video-card-date">{v.description || 'Watch lesson'}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- CTA ---------- */}
      <section className="section">
        <div className="container">
          <div className="cta-band">
            <div>
              <span className="eyebrow no-line" style={{ color: 'var(--green-700)' }}>
                Free to start
              </span>
              <h2>Ready to make every revision hour count?</h2>
              <p>Join SE-INTELLECT, choose your curriculum and subjects, and pick up exactly where you left off — on any device.</p>
            </div>
            <div className="row wrap" style={{ '--gap': '10px' }}>
              <Link to={user ? '/dashboard' : '/register'} className="btn btn-primary btn-lg">
                {user ? 'Go to my dashboard' : 'Sign Up — it’s free'} <ArrowRight size={18} />
              </Link>
              <Link to="/subjects" className="btn btn-secondary btn-lg">
                Browse subjects
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ResourceViewer
        open={viewer.open}
        resourceId={viewer.id}
        initialResource={viewer.initial}
        onClose={() => setViewer({ open: false, id: null, initial: null })}
      />
    </div>
  );
}
