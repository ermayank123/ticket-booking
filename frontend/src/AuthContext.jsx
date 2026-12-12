import { createContext, useContext, useState, useCallback } from 'react';
import { api, tokenStore } from './api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
  });

  const persist = ({ user, token }) => {
    tokenStore.set(token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  };
  const login = useCallback(async (b) => persist(await api.login(b)), []);
  const register = useCallback(async (b) => persist(await api.register(b)), []);
  const logout = useCallback(() => {
    tokenStore.clear();
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>;
}
