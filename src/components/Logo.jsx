import { Link } from 'react-router-dom';

/**
 * The SE-INTELLECT emblem — a deep forest-green rounded tile holding a cream disc with the
 * serif "SE" monogram and the signature orange spark. Rendered on every face of the 3D cube.
 */
function Emblem() {
  return (
    <span className="emblem">
      <span className="emblem-disc">
        <span className="emblem-mono">SE</span>
      </span>
      <svg className="emblem-spark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          d="M12 0c1.15 7.15 4.85 10.85 12 12-7.15 1.15-10.85 4.85-12 12-1.15-7.15-4.85-10.85-12-12C7.15 10.85 10.85 7.15 12 0Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

/** 3D animated cube mark — spins slowly in perspective, with the emblem on all six faces. */
export function LogoMark({ size = 40, animated = true }) {
  return (
    <span className={`logo3d${animated ? '' : ' is-static'}`} style={{ '--size': `${size}px` }} aria-hidden="true">
      <span className="logo3d-ring" />
      <span className="logo3d-stage">
        <span className="logo3d-cube">
          <span className="logo3d-face logo3d-front">
            <Emblem />
          </span>
          <span className="logo3d-face logo3d-back">
            <Emblem />
          </span>
          <span className="logo3d-face logo3d-right">
            <Emblem />
          </span>
          <span className="logo3d-face logo3d-left">
            <Emblem />
          </span>
          <span className="logo3d-face logo3d-top">
            <Emblem />
          </span>
          <span className="logo3d-face logo3d-bottom">
            <Emblem />
          </span>
        </span>
      </span>
    </span>
  );
}

/** Heavy serif uppercase wordmark with the signature orange accent dash: SE-INTELLECT. */
export function Wordmark({ size = 40, className = '' }) {
  return (
    <span className={`brand-word ${className}`.trim()} style={{ '--brand-size': `${size}px` }}>
      <span className="bw-se">SE</span>
      <span className="bw-dash" aria-hidden="true" />
      <span className="bw-intellect">INTELLECT</span>
    </span>
  );
}

export default function Logo({ size = 40, to = '/', wordmark = true, tagline = null, animated = true, className = '' }) {
  const style = { '--brand-size': `${size}px` };
  const inner = (
    <>
      <LogoMark size={size} animated={animated} />
      {wordmark && (
        <span className="brand-text">
          <Wordmark size={size} />
          {tagline && <span className="brand-tag">{tagline}</span>}
        </span>
      )}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={`brand ${className}`.trim()} style={style} aria-label="SE-INTELLECT — home">
        {inner}
      </Link>
    );
  }
  return (
    <span className={`brand ${className}`.trim()} style={style}>
      {inner}
    </span>
  );
}
