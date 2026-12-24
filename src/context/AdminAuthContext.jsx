import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';

const AdminAuthContext = createContext(null);

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}

/** Completely separate authentication state for the private administrator portal. */
export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api
      .get('/admin/auth/me')
      .then((d) => {
        if (alive) setAdmin(d.admin || null);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });

    const revalidate = () => {
      if (document.visibilityState === 'visible') {
        api.get('/admin/auth/me').then((d) => { if (alive) setAdmin(d.admin || null); }).catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', revalidate);
    window.addEventListener('focus', revalidate);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', revalidate);
      window.removeEventListener('focus', revalidate);
    };
  }, []);

  const login = useCallback(async (email, password, remember = false) => {
    const d = await api.post('/admin/auth/login', { email, password, remember });
    setAdmin(d.admin);
    return d.admin;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/admin/auth/logout');
    } catch {
      /* session already gone */
    }
    setAdmin(null);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const d = await api.get('/admin/auth/me');
      setAdmin(d.admin || null);
      return d.admin || null;
    } catch {
      return null;
    }
  }, []);

  const value = useMemo(
    () => ({ admin, loading, isAdmin: !!admin, login, logout, refresh, setAdmin }),
    [admin, loading, login, logout, refresh]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}
