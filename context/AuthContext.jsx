import { createContext, useCallback, useMemo, useState } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext(null);

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('conta') || 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [status, setStatus] = useState(() => localStorage.getItem('id_conta') ? 'authenticated' : 'anonymous');

  const saveUser = useCallback((account) => {
    if (!account?._id) throw new Error('O servidor não retornou o ID da conta.');
    localStorage.setItem('id_conta', account._id);
    localStorage.setItem('conta', JSON.stringify(account));
    setUser(account);
    setStatus('authenticated');
    return account;
  }, []);

  const login = useCallback(async (email, senha) => {
    const account = await authService.login(email, senha);
    return saveUser(account);
  }, [saveUser]);

  const register = useCallback(async (payload) => {
    const account = await authService.register(payload);
    return saveUser(account);
  }, [saveUser]);

  const logout = useCallback(() => {
    localStorage.removeItem('id_conta');
    localStorage.removeItem('conta');
    setUser(null);
    setStatus('anonymous');
  }, []);

  const value = useMemo(() => ({
    user,
    status,
    isAuthenticated: status === 'authenticated' && Boolean(localStorage.getItem('id_conta')),
    login,
    register,
    logout,
    updateUser: saveUser,
  }), [user, status, login, register, logout, saveUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
