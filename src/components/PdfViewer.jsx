import { useCallback, useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist/build/pdf.mjs';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Download, ExternalLink, Maximize2, AlertCircle } from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

const MIN_SCALE = 0.45;
const MAX_SCALE = 3;

/** Clean in-page PDF reader: page navigation, zoom, fit-to-width and mobile scrolling. */
export default function PdfViewer({ url, title = 'Document', downloadUrl = null, onMeta }) {
  const scrollRef = useRef(null);
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);
  const [doc, setDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [scale, setScale] = useState(1);
  const [fitMode, setFitMode] = useState(true);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [rendering, setRendering] = useState(false);

  // Load the PDF document
  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    setError('');
    setDoc(null);
    setNumPages(0);
    setPageNum(1);
    setFitMode(true);
    const task = pdfjsLib.getDocument({ url, withCredentials: true });
    task.promise
      .then((pdf) => {
        if (cancelled) {
          pdf.destroy();
          return;
        }
        setDoc(pdf);
        setNumPages(pdf.numPages);
        setStatus('ready');
        onMeta?.({ numPages: pdf.numPages });
      })
      .catch((err) => {
        if (cancelled || err?.name === 'AbortException') return;
        setError(err?.message || 'The document could not be loaded. It may have been moved or you may not have permission to view it.');
        setStatus('error');
      });
    return () => {
      cancelled = true;
      try {
        task.destroy();
      } catch {
        /* ignore */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  // Fit-to-width calculation
  const computeFitScale = useCallback(async () => {
    if (!doc || !scrollRef.current) return null;
    try {
      const page = await doc.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1 });
      const available = Math.max(240, scrollRef.current.clientWidth - 28);
      return Math.min(2.2, Math.max(MIN_SCALE, available / viewport.width));
    } catch {
      return null;
    }
  }, [doc, pageNum]);

  useEffect(() => {
    if (!doc || !fitMode) return undefined;
    let alive = true;
    computeFitScale().then((s) => {
      if (alive && s) setScale(s);
    });
    return () => {
      alive = false;
    };
  }, [doc, fitMode, computeFitScale, numPages]);

  useEffect(() => {
    if (!doc || !fitMode || !scrollRef.current) return undefined;
    let timer;
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        computeFitScale().then((s) => {
          if (s) setScale(s);
        });
      }, 140);
    });
    observer.observe(scrollRef.current);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [doc, fitMode, computeFitScale]);

  // Render the active page onto the canvas
  useEffect(() => {
    if (!doc || !canvasRef.current) return undefined;
    let cancelled = false;
    setRendering(true);
    (async () => {
      try {
        if (renderTaskRef.current) {
          try {
            renderTaskRef.current.cancel();
          } catch {
            /* ignore */
          }
        }
        const page = await doc.getPage(pageNum);
        if (cancelled) return;
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        if (!canvas) return;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;
        const ctx = canvas.getContext('2d', { alpha: false });
        const task = page.render({ canvasContext: ctx, viewport, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : null });
        renderTaskRef.current = task;
        await task.promise;
        if (!cancelled) setRendering(false);
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException' && !cancelled) {
          console.error('PDF render error:', err);
          setRendering(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [doc, pageNum, scale]);

  useEffect(() => {
    setPageInput(String(pageNum));
  }, [pageNum]);

  useEffect(() => {
    return () => {
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          /* ignore */
        }
      }
    };
  }, []);

  const goToPage = (n) => {
    const next = Math.min(numPages, Math.max(1, Number(n) || 1));
    setPageNum(next);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  const zoom = (delta) => {
    setFitMode(false);
    setScale((s) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round((s + delta) * 100) / 100)));
  };

  if (status === 'loading') {
    return (
      <div className="pdf-state">
        <span className="spinner spinner-lg" />
        <p className="strong">Opening document…</p>
        <p className="hint">Preparing the pages for reading.</p>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="pdf-state">
        <span className="empty-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger-dark)', borderColor: '#f1cfcb' }}>
          <AlertCircle size={26} />
        </span>
        <p className="strong">We could not open this document</p>
        <p className="hint" style={{ maxWidth: 420 }}>{error}</p>
        {downloadUrl && (
          <a href={downloadUrl} className="btn btn-secondary btn-sm mt-1">
            <Download size={15} /> Try downloading instead
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="pdf-viewer">
      <div className="pdf-toolbar" role="toolbar" aria-label="Document controls">
        <div className="pdf-tool-group">
          <button type="button" className="pdf-btn" onClick={() => goToPage(pageNum - 1)} disabled={pageNum <= 1} aria-label="Previous page" title="Previous page">
            <ChevronLeft size={18} />
          </button>
          <form
            className="pdf-page-form"
            onSubmit={(e) => {
              e.preventDefault();
              goToPage(pageInput);
            }}
          >
            <input
              className="pdf-page-input"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value.replace(/[^0-9]/g, ''))}
              onBlur={() => goToPage(pageInput)}
              inputMode="numeric"
              aria-label="Page number"
            />
            <span className="pdf-page-total">/ {numPages}</span>
          </form>
          <button type="button" className="pdf-btn" onClick={() => goToPage(pageNum + 1)} disabled={pageNum >= numPages} aria-label="Next page" title="Next page">
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="pdf-tool-group">
          <button type="button" className="pdf-btn" onClick={() => zoom(-0.2)} disabled={scale <= MIN_SCALE + 0.01} aria-label="Zoom out" title="Zoom out">
            <ZoomOut size={17} />
          </button>
          <span className="pdf-zoom-label" aria-live="polite">{Math.round(scale * 100)}%</span>
          <button type="button" className="pdf-btn" onClick={() => zoom(0.2)} disabled={scale >= MAX_SCALE - 0.01} aria-label="Zoom in" title="Zoom in">
            <ZoomIn size={17} />
          </button>
          <button
            type="button"
            className={`pdf-btn pdf-btn-text${fitMode ? ' is-active' : ''}`}
            onClick={() => setFitMode(true)}
            title="Fit page width to the viewer"
            aria-pressed={fitMode}
          >
            <Maximize2 size={15} /> Fit width
          </button>
        </div>

        <div className="pdf-tool-group pdf-tool-right">
          <a className="pdf-btn" href={url} target="_blank" rel="noreferrer" title="Open in a new tab" aria-label="Open in a new tab">
            <ExternalLink size={16} />
          </a>
          {downloadUrl && (
            <a className="btn btn-primary btn-xs pdf-download" href={downloadUrl} title="Download this document">
              <Download size={14} /> Download
            </a>
          )}
        </div>
      </div>

      <div className="pdf-scroll" ref={scrollRef}>
        <div className={`pdf-canvas-wrap${rendering ? ' is-rendering' : ''}`}>
          <canvas ref={canvasRef} aria-label={`${title} — page ${pageNum} of ${numPages}`} />
        </div>
        <p className="pdf-footnote">
          Page {pageNum} of {numPages} · {title}
        </p>
      </div>
    </div>
  );
}
