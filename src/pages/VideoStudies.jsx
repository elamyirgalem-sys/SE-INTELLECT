import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Film, Lock, Play, Search, Video, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { useApi, useDebounced, usePageTitle } from '../lib/hooks.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatBytes, formatDate, pluralize } from '../lib/format.js';
import { EmptyState, ErrorBlock, LoadingBlock } from '../components/Ui.jsx';

export default function VideoStudies() {
  usePageTitle('Video Studies');
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('');
  const debouncedSearch = useDebounced(search, 300);

  const query = new URLSearchParams();
  if (debouncedSearch) query.set('q', debouncedSearch);
  if (subject) query.set('subject', subject);
  const qs = query.toString();
  const { data, loading, error, reload } = useApi(`/videos${qs ? `?${qs}` : ''}`, [qs, user?.id]);

  const items = data?.items || [];
  const subjects = data?.subjects || [];
  const requestedId = Number(params.get('v')) || null;
  const [selectedId, setSelectedId] = useState(requestedId);
  const [viewed, setViewed] = useState({});

  useEffect(() => {
    if (requestedId) setSelectedId(requestedId);
  }, [requestedId]);

  const active = useMemo(() => {
    return items.find((v) => v.id === selectedId) || items[0] || null;
  }, [items, selectedId]);

  const choose = (video) => {
    setSelectedId(video.id);
    setParams({ v: String(video.id) }, { replace: true });
  };

  const onPlay = (video) => {
    if (viewed[video.id] || !video.canWatch) return;
    setViewed((v) => ({ ...v, [video.id]: true }));
    api.post(`/videos/${video.id}/view`).catch(() => {});
  };

  return (
    <div className="videos-page">
      <section className="videos-hero">
        <div className="container">
          <span className="eyebrow">Learn at your own pace</span>
          <h1>Video Studies</h1>
          <p className="lead">
            Clear, focused video lessons to help you understand the topics that matter most — uploaded by your SE-INTELLECT teachers and ready to watch any time.
          </p>
        </div>
      </section>

      <section className="section section-tight-top">
        <div className="container">
          {loading && !data && <LoadingBlock label="Loading video lessons…" />}
          {error && <ErrorBlock error={error} onRetry={reload} title="We could not load the video lessons" />}

          {data && items.length === 0 && (
            <EmptyState icon={Video} title={debouncedSearch || subject ? 'No video lessons match' : 'Video lessons are on the way'}>
              {debouncedSearch || subject
                ? 'Try a different search term or choose another subject.'
                : 'Your teachers have not published any video lessons yet. Check back soon — new lessons appear here the moment they are uploaded.'}
            </EmptyState>
          )}

          {active && (
            <>
              <div className="video-stage card">
                <div className="video-stage-media">
                  {active.canWatch ? (
                    <video
                      key={active.id}
                      src={active.streamUrl}
                      controls
                      playsInline
                      preload="metadata"
                      onPlay={() => onPlay(active)}
                    >
                      Your browser does not support embedded video. <a href={active.streamUrl}>Open the video file</a>.
                    </video>
                  ) : (
                    <div className="video-locked">
                      <span className="video-locked-icon"><Lock size={30} /></span>
                      <h3>{active.lockReason || 'Sign in to watch this lesson'}</h3>
                      <p>Create a free account to unlock all registered-student video lessons.</p>
                      <div className="row wrap" style={{ '--gap': '10px', justifyContent: 'center' }}>
                        <Link to="/login" className="btn btn-primary">Sign in <ArrowRight size={16} /></Link>
                        <Link to="/register" className="btn btn-secondary">Create free account</Link>
                      </div>
                    </div>
                  )}
                </div>
                <div className="video-stage-info">
                  <div className="row wrap" style={{ '--gap': '8px' }}>
                    {active.subject && <span className="badge badge-soft">{active.subject.name}</span>}
                    {active.level && <span className="badge badge-outline">{active.level}</span>}
                    {active.curriculum && <span className="badge badge-outline">{active.curriculum.shortName || active.curriculum.name}</span>}
                  </div>
                  <h2>{active.title}</h2>
                  {active.description && <p>{active.description}</p>}
                  <div className="video-stage-meta">
                    <span><Film size={14} /> {formatBytes(active.fileSize)}</span>
                    <span>{formatDate(active.uploadDate)}</span>
                    {active.views > 0 && <span>{pluralize(active.views, 'view')}</span>}
                  </div>
                </div>
              </div>

              {items.length > 1 && (
                <>
                  <div className="section-head" style={{ marginTop: '48px' }}>
                    <div>
                      <span className="eyebrow">More lessons</span>
                      <h2>All video lessons</h2>
                      <p>{pluralize(items.length, 'video')} available{subject ? ` in ${subjects.find((s) => s.slug === subject)?.name || subject}` : ''}.</p>
                    </div>
                  </div>

                  <div className="admin-toolbar admin-toolbar-wrap" style={{ marginBottom: '20px' }}>
                    <div className="input-wrap admin-search">
                      <Search size={16} className="input-icon" />
                      <input className="input input-sm" type="search" placeholder="Search video lessons…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search video lessons" />
                    </div>
                    {search && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSearch('')}><X size={14} /> Clear</button>}
                    <div className="video-chips">
                      <button type="button" className={`chip${subject === '' ? ' active' : ''}`} onClick={() => setSubject('')}>All subjects</button>
                      {subjects.map((s) => (
                        <button key={s.id} type="button" className={`chip${subject === s.slug ? ' active' : ''}`} onClick={() => setSubject(s.slug)}>{s.name}</button>
                      ))}
                    </div>
                  </div>

                  <div className="video-grid">
                    {items.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        className={`video-card${active.id === v.id ? ' is-active' : ''}`}
                        onClick={() => choose(v)}
                      >
                        <div className="video-thumb">
                          <span className="video-thumb-play">{v.canWatch ? <Play size={20} /> : <Lock size={18} />}</span>
                          <span className="video-thumb-dur">{formatBytes(v.fileSize)}</span>
                        </div>
                        <div className="video-card-body">
                          <div className="row wrap" style={{ '--gap': '6px' }}>
                            {v.subject && <span className="badge badge-soft">{v.subject.name}</span>}
                            {v.level && <span className="badge badge-outline">{v.level}</span>}
                          </div>
                          <strong>{v.title}</strong>
                          <span className="video-card-date">{formatDate(v.uploadDate)}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
