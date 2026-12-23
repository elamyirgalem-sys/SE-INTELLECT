import { CheckCircle2 } from 'lucide-react';
import { LogoMark, Wordmark } from './Logo.jsx';

export default function AuthShell({ title, subtitle, children, points = [], footer, wide = false, asideTitle, asideText }) {
  return (
    <div className="auth-page">
      <div className={`container auth-grid${wide ? ' auth-grid-wide' : ''}`}>
        <aside className="auth-aside">
          <div className="auth-aside-inner">
            <LogoMark size={74} />
            <Wordmark size={74} className="auth-aside-word" />
            <h2>{asideTitle || 'Revision that feels clear, calm and doable.'}</h2>
            <p>{asideText || 'Join students preparing for Cambridge International and UNEB exams with notes, practice and papers in one place.'}</p>
            {points.length > 0 && (
              <ul className="auth-points">
                {points.map((p) => (
                  <li key={p}>
                    <CheckCircle2 size={18} /> <span>{p}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        <div className={`auth-card card${wide ? ' auth-card-wide' : ''}`}>
          <div className="auth-card-head">
            <h1>{title}</h1>
            {subtitle && <p className="muted">{subtitle}</p>}
          </div>
          {children}
          {footer && <div className="auth-foot">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
