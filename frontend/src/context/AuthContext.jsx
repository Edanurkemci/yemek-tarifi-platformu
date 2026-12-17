import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest, setUnauthorizedHandler } from '../api/client';

const AuthContext = createContext(null);
const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [sessionMessage, setSessionMessage] = useState('');

  const persistSession = useCallback((nextToken, nextUser) => {
    if (nextToken) {
      localStorage.setItem(TOKEN_KEY, nextToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    if (nextUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(USER_KEY);
    }
    setToken(nextToken || null);
    setUser(nextUser || null);
  }, []);

  const clearSessionMessage = useCallback(() => {
    setSessionMessage('');
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      persistSession(null, null);
      setSessionMessage('Oturum sureniz doldu. Lutfen tekrar giris yapin.');
    });
    return () => setUnauthorizedHandler(null);
  }, [persistSession]);

  useEffect(() => {
    function handleStorage(e) {
      if (e.key !== TOKEN_KEY && e.key !== USER_KEY) return;
      const nextToken = localStorage.getItem(TOKEN_KEY);
      let nextUser = null;
      try {
        const saved = localStorage.getItem(USER_KEY);
        nextUser = saved ? JSON.parse(saved) : null;
      } catch {
        nextUser = null;
      }
      setToken(nextToken || null);
      setUser(nextUser);
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      if (!token) {
        if (active) setLoading(false);
        return;
      }
      try {
        const res = await apiRequest('/auth/profile', { token, skipAuthHandler: true });
        if (active && res?.user) {
          persistSession(token, res.user);
        }
      } catch {
        if (active) {
          persistSession(null, null);
          setSessionMessage('Oturum sureniz doldu veya gecersiz. Lutfen tekrar giris yapin.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, [token, persistSession]);

  const login = useCallback(async ({ email, password }) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
      skipAuthHandler: true,
    });
    setSessionMessage('');
    persistSession(res.token, res.user);
    return res.user;
  }, [persistSession]);

  const register = useCallback(async ({ name, email, password }) => {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: { name, email, password },
      skipAuthHandler: true,
    });
    setSessionMessage('');
    persistSession(res.token, res.user);
    return res.user;
  }, [persistSession]);

  const logout = useCallback(() => {
    setSessionMessage('');
    persistSession(null, null);
  }, [persistSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      sessionMessage,
      clearSessionMessage,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
    }),
    [user, token, loading, sessionMessage, clearSessionMessage, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
