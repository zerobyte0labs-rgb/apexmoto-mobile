import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as authApi from '../api/auth';
import { setAuthToken, setUnauthorizedHandler } from '../api/client';
import { isTokenExpired, tokenExpiresAt } from '../utils/jwt';
import { secureStorage } from '../utils/storage';

const SESSION_KEY = 'moto_session';
const MAX_TIMEOUT = 2147483647; // setTimeout limit (about 24 days)

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  // status: 'restoring' (reading the saved session) | 'signedOut' | 'signedIn'
  const [session, setSession] = useState({ status: 'restoring', user: null, token: null });
  const [notice, setNotice] = useState('');
  const timer = useRef(null);

  const clearSession = useCallback(async (message = '') => {
    clearTimeout(timer.current);
    setAuthToken(null);
    setSession({ status: 'signedOut', user: null, token: null });
    setNotice(message);
    try { await secureStorage.remove(SESSION_KEY); } catch { /* nothing to delete */ }
  }, []);

  const startSession = useCallback(async (token, user) => {
    setAuthToken(token);
    setNotice('');
    setSession({ status: 'signedIn', user, token });
    try { await secureStorage.set(SESSION_KEY, JSON.stringify({ token, user })); } catch { /* keep in memory only */ }
  }, []);

  // 1. Restore the saved session when the app starts (and drop it if the JWT already expired).
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const raw = await secureStorage.get(SESSION_KEY);
        const saved = raw ? JSON.parse(raw) : null;
        if (!alive) return;
        if (saved?.token && saved?.user && !isTokenExpired(saved.token)) {
          setAuthToken(saved.token);
          setSession({ status: 'signedIn', user: saved.user, token: saved.token });
          return;
        }
        if (saved?.token) {
          await clearSession('Your session expired. Please log in again.');
          return;
        }
      } catch { /* unreadable storage: start signed out */ }
      if (alive) setSession({ status: 'signedOut', user: null, token: null });
    })();
    return () => { alive = false; };
  }, [clearSession]);

  // 2. The backend answers 401 for an expired/invalid token on a protected request: sign out.
  useEffect(() => {
    setUnauthorizedHandler(() => clearSession('Your session expired. Please log in again.'));
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  // 3. Sign out automatically at the moment the JWT expires, and re-check when the app returns
  //    to the foreground (timers can be paused while the phone sleeps).
  useEffect(() => {
    clearTimeout(timer.current);
    if (session.status !== 'signedIn') return undefined;
    const exp = tokenExpiresAt(session.token);
    if (exp) {
      const wait = Math.min(Math.max(exp - Date.now(), 0), MAX_TIMEOUT);
      timer.current = setTimeout(() => clearSession('Your session expired. Please log in again.'), wait);
    }
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && isTokenExpired(session.token)) clearSession('Your session expired. Please log in again.');
    });
    return () => { clearTimeout(timer.current); sub.remove(); };
  }, [session.status, session.token, clearSession]);

  const login = useCallback(async (credentials) => {
    const { token, user } = await authApi.login(credentials);
    await startSession(token, user);
  }, [startSession]);

  const register = useCallback(async (data) => {
    const { token, user } = await authApi.register(data);
    await startSession(token, user);
  }, [startSession]);

  const logout = useCallback(() => clearSession(''), [clearSession]);

  const value = useMemo(
    () => ({ ...session, notice, expiresAt: session.token ? tokenExpiresAt(session.token) : null, login, register, logout }),
    [session, notice, login, register, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
