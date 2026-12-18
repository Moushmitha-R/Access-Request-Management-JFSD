import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { auth } from '../api/endpoints.js';
import { setUnauthorizedHandler } from '../api/client.js';

const AuthContext = createContext(null);

// Turns the GET /users/me answer into { id, name, email, role }.
// If your backend names the fields differently, this is the only function to adjust.
function toUser(res) {
  const d = res?.data ?? res ?? {};
  return {
    id: d.id ?? d._id,
    name: d.name ?? d.fullName ?? '',
    email: d.email ?? '',
    role: String(d.role ?? '').replace('ROLE_', '').toUpperCase(),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true while we find out if a session cookie exists
  const [notice, setNotice] = useState('');

  // Page load: get the CSRF cookie, then ask who is logged in
  useEffect(() => {
    setUnauthorizedHandler((message) => {
      setUser(null);
      setNotice(message);
    });
    let active = true;
    (async () => {
      try {
        await auth.csrf();
        const res = await auth.me();
        if (active) setUser(toUser(res));
      } catch {
        if (active) setUser(null); // 401 = not logged in, or the server is unreachable
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    await auth.login(email, password); // backend sets the JWT cookie
    const loggedIn = toUser(await auth.me());
    if (!loggedIn.role) throw new Error('Could not read the role from /users/me (check toUser in AuthContext.jsx).');
    setUser(loggedIn);
    setNotice('');
    return loggedIn;
  }, []);

  const register = useCallback((details) => auth.register(details), []);

  // Forget the user at once, then tell the backend to clear the cookie
  const logout = useCallback(() => {
    setUser(null);
    auth.logout().catch(() => {});
  }, []);

  const clearNotice = useCallback(() => setNotice(''), []);

  const value = useMemo(
    () => ({ user, loading, notice, login, register, logout, clearNotice }),
    [user, loading, notice, login, register, logout, clearNotice]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}