import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    api
      .get('/auth/me')
      .then((d) => {
        if (alive) setUser(d.user || null);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });

    // Revalidate when the user returns to the tab/window after a while so a
    // revoked or expired session is picked up without requiring a full reload.
    const revalidate = () => {
      if (document.visibilityState === 'visible') {
        api.get('/auth/me').then((d) => { if (alive) setUser(d.user || null); }).catch(() => {});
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
    const d = await api.post('/auth/login', { email, password, remember });
    setUser(d.user);
    return d.user;
  }, []);

  const register = useCallback(async (payload) => {
    const d = await api.post('/auth/register', payload);
    setUser(d.user);
    return d.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      /* session already gone */
    }
    setUser(null);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const d = await api.get('/auth/me');
      setUser(d.user || null);
      return d.user || null;
    } catch {
      return null;
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, isAuthenticated: !!user, login, register, logout, refresh, setUser }),
    [user, loading, login, register, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
