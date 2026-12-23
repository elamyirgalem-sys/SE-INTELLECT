import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, RotateCcw, Send, X } from 'lucide-react';
import { api } from '../lib/api.js';
import MathText from './MathText.jsx';

const STORAGE_KEY = 'elam.chat.v2';

const GREETING = {
  id: 'elam-greeting',
  role: 'elam',
  text: "Hello! I'm ELAM, your SE-INTELLECT study assistant. Ask me about any school subject — Mathematics, Biology, Chemistry, Physics, English, Business Studies, Economics, Computer Science, ICT, Geography, History or Additional Mathematics — or just say hello!",
  links: [],
  suggestions: ['What can you do?', 'Explain photosynthesis', 'What is the quadratic formula?', 'How do I revise for exams?'],
};

function loadMessages() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.every((m) => m && typeof m.text === 'string' && (m.role === 'user' || m.role === 'elam'))) {
      return parsed.slice(-40);
    }
  } catch { /* ignore corrupted storage */ }
  return null;
}

function MessageText({ text }) {
  const lines = useMemo(() => String(text || '').split('\n'), [text]);
  return (
    <>
      {lines.map((line, i) => {
        if (line.trim() === '') return <span key={i} className="elam-gap" aria-hidden="true" />;
        const bullet = /^[•\-]\s+/.test(line);
        return (
          <p key={i} className={bullet ? 'elam-line elam-line-bullet' : 'elam-line'}>
            <MathText text={line} />
          </p>
        );
      })}
    </>
  );
}

export default function ElamAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => loadMessages() || [GREETING]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bodyRef = useRef(null);
  const endRef = useRef(null);
  const inputRef = useRef(null);
  const fabRef = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch { /* storage full or blocked — chat still works for this visit */ }
  }, [messages]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        fabRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages, sending, open]);

  const send = useCallback(async (raw) => {
    const text = String(raw ?? '').trim();
    if (!text || sending) return;
    const history = messages.filter((m) => m.id !== GREETING.id).slice(-6).map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
    setInput('');
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text }]);
    setSending(true);
    try {
      const data = await api.post('/ai/chat', { message: text, history });
      setMessages((prev) => [...prev, {
        id: `e-${Date.now()}`,
        role: 'elam',
        text: data.text,
        links: Array.isArray(data.links) ? data.links : [],
        suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
      }]);
    } catch (err) {
      const notice = err?.status === 429
        ? 'I need a short break — please try me again in a few minutes.'
        : "Sorry, I couldn't reach my study notes just now. Please check your connection and try again.";
      setMessages((prev) => [...prev, { id: `e-${Date.now()}`, role: 'elam', text: notice, links: [], suggestions: [] }]);
    } finally {
      setSending(false);
    }
  }, [messages, sending]);

  const submit = (e) => {
    e.preventDefault();
    send(input);
  };

  const reset = () => {
    setMessages([GREETING]);
    setInput('');
    setSending(false);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  };

  const lastElamIndex = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) if (messages[i].role === 'elam') return i;
    return -1;
  }, [messages]);

  return (
    <>
      <button
        ref={fabRef}
        type="button"
        className={`elam-fab${open ? ' is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="elam-panel"
        aria-label={open ? 'Close ELAM study assistant' : 'Ask ELAM, your study assistant'}
      >
        <span className="elam-fab-face" aria-hidden="true"><img src="/elam-avatar.webp" alt="" width="42" height="42" /></span>
        <span className="elam-fab-text">
          <strong>Ask ELAM</strong>
          <small>AI study assistant</small>
        </span>
      </button>

      {open && (
        <section id="elam-panel" className="elam-panel" role="dialog" aria-label="Chat with ELAM, the SE-INTELLECT study assistant">
          <header className="elam-head">
            <span className="elam-avatar" aria-hidden="true"><img src="/elam-avatar.webp" alt="" width="38" height="38" /></span>
            <span className="elam-head-text">
              <strong>ELAM</strong>
              <small><span className="elam-dot" aria-hidden="true" /> SE-INTELLECT study assistant</small>
            </span>
            <button type="button" className="elam-head-btn" onClick={reset} title="Start a new chat" aria-label="Start a new chat">
              <RotateCcw size={16} aria-hidden="true" />
            </button>
            <button type="button" className="elam-head-btn" onClick={() => { setOpen(false); fabRef.current?.focus(); }} title="Close" aria-label="Close chat">
              <X size={18} aria-hidden="true" />
            </button>
          </header>

          <div className="elam-body" ref={bodyRef} aria-live="polite">
            {messages.map((m, idx) => {
              const isLastElam = idx === lastElamIndex;
              return (
                <div key={m.id} className={`elam-msg is-${m.role}`}>
                  {m.role === 'elam' && <span className="elam-msg-avatar" aria-hidden="true"><img src="/elam-avatar.webp" alt="" width="28" height="28" /></span>}
                  <div className="elam-msg-col">
                    <div className="elam-bubble">
                      <MessageText text={m.text} />
                    </div>
                    {m.links?.length > 0 && (
                      <div className="elam-links">
                        {m.links.map((l) => (
                          <Link key={`${l.to}-${l.label}`} to={l.to} className="elam-link" onClick={() => setOpen(false)}>
                            <span>{l.label}</span>
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </Link>
                        ))}
                      </div>
                    )}
                    {m.role === 'elam' && isLastElam && !sending && m.suggestions?.length > 0 && (
                      <div className="elam-chips">
                        {m.suggestions.map((s) => (
                          <button key={s} type="button" className="elam-chip" onClick={() => send(s)}>{s}</button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="elam-msg is-elam">
                <span className="elam-msg-avatar" aria-hidden="true"><img src="/elam-avatar.webp" alt="" width="28" height="28" /></span>
                <div className="elam-bubble elam-typing" role="status" aria-label="ELAM is typing">
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form className="elam-form" onSubmit={submit}>
            <label className="sr-only" htmlFor="elam-input">Message ELAM</label>
            <input
              id="elam-input"
              ref={inputRef}
              className="elam-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask ELAM anything about your subjects…"
              maxLength={1000}
              autoComplete="off"
              enterKeyHint="send"
            />
            <button type="submit" className="elam-send" disabled={!input.trim() || sending} aria-label="Send message">
              <Send size={18} aria-hidden="true" />
            </button>
          </form>
          <p className="elam-note">ELAM can make mistakes — always double-check with your notes or teacher.</p>
        </section>
      )}
    </>
  );
}
