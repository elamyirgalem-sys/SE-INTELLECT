import { useMemo } from 'react';
import katex from 'katex';

// Splits text into plain text and $...$ / $$...$$ math segments. Escaped \$ inside math is supported.
const SPLIT_RE = /(\$\$[\s\S]+?\$\$|\$(?:\\[\s\S]|[^$\\])+?\$)/g;

function renderPart(part, key) {
  if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
    const html = katex.renderToString(part.slice(2, -2).trim(), { displayMode: true, throwOnError: false, strict: 'ignore' });
    return <span key={key} className="math-block" dangerouslySetInnerHTML={{ __html: html }} />;
  }
  if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
    const html = katex.renderToString(part.slice(1, -1).trim(), { throwOnError: false, strict: 'ignore' });
    return <span key={key} dangerouslySetInnerHTML={{ __html: html }} />;
  }
  return <span key={key}>{part}</span>;
}

/** Renders a string that may contain inline ($...$) or display ($$...$$) LaTeX. */
export default function MathText({ text, as: Tag = 'span', className = '' }) {
  const nodes = useMemo(() => {
    const value = text === null || text === undefined ? '' : String(text);
    return value
      .split(SPLIT_RE)
      .filter((p) => p !== '')
      .map((p, i) => renderPart(p, i));
  }, [text]);
  return <Tag className={`math-text ${className}`.trim()}>{nodes}</Tag>;
}

/** Renders a standalone LaTeX expression (no delimiters needed). */
export function MathFormula({ latex, display = false, className = '' }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(String(latex || ''), { displayMode: display, throwOnError: false, strict: 'ignore' });
    } catch {
      return String(latex || '');
    }
  }, [latex, display]);
  return <span className={`math-text ${className}`.trim()} dangerouslySetInnerHTML={{ __html: html }} />;
}
