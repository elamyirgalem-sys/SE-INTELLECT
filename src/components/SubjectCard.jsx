import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Icon } from '../lib/icons.js';

export default function SubjectCard({ subject, showCurricula = true }) {
  return (
    <Link to={`/subjects/${subject.slug}`} className="subject-card card card-hover" style={{ '--sc': subject.color || '#286b4b' }}>
      <div className="subject-card-top">
        <span className="subject-icon">
          <Icon name={subject.icon} size={25} />
        </span>
        <span className="subject-arrow">
          <ArrowUpRight size={18} />
        </span>
      </div>
      <h3>{subject.name}</h3>
      <p className="subject-tagline">{subject.tagline}</p>
      {showCurricula && subject.curricula?.length > 0 && (
        <div className="row wrap" style={{ '--gap': '6px' }}>
          {subject.curricula.map((c) => (
            <span key={c.code} className="badge badge-soft">
              {c.shortName || c.name}
            </span>
          ))}
        </div>
      )}
      <div className="subject-meta">
        <span>{subject.topicCount} topics</span>
        <i />
        <span>{subject.questionCount} questions</span>
        {subject.resourceCount > 0 && (
          <>
            <i />
            <span>{subject.resourceCount} resources</span>
          </>
        )}
      </div>
    </Link>
  );
}
