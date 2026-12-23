import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api.js';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · SE-INTELLECT` : 'SE-INTELLECT — Your Journey to Academic Excellence Starts Here';
  }, [title]);
}

/** Fetch JSON from the API with loading/error/reload helpers. Pass a falsy path to skip. */
export function useApi(path, deps = []) {
  const [state, setState] = useState({ data: null, loading: !!path, error: null, path });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!path) {
      setState({ data: null, loading: false, error: null, path: null });
      return undefined;
    }
    const controller = new AbortController();
    setState((s) => ({ data: s.path === path ? s.data : null, loading: true, error: null, path }));
    api
      .get(path, { signal: controller.signal })
      .then((data) => setState({ data, loading: false, error: null, path }))
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setState({ data: null, loading: false, error: err, path });
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, tick, ...deps]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const setData = useCallback(
    (updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })),
    []
  );
  return { ...state, reload, setData };
}

export function useDebounced(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export function useBodyLock(locked) {
  useEffect(() => {
    if (!locked) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [locked]);
}

export function useOnEscape(handler, active = true) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!active) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') ref.current?.(e);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);
}

export function useInterval(callback, delay) {
  const saved = useRef(callback);
  saved.current = callback;
  useEffect(() => {
    if (!delay) return undefined;
    const id = setInterval(() => saved.current?.(), delay);
    return () => clearInterval(id);
  }, [delay]);
}

export function useClickOutside(handler, active = true) {
  const ref = useRef(null);
  const saved = useRef(handler);
  saved.current = handler;
  useEffect(() => {
    if (!active) return undefined;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) saved.current?.(e);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [active]);
  return ref;
}
