import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Inicialização: recupera usuário e token persistidos
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem('edutrack_token');
      const savedUser = localStorage.getItem('edutrack_user');
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      }
    } catch (e) {
      console.error('Erro ao restaurar sessão:', e);
      localStorage.removeItem('edutrack_token');
      localStorage.removeItem('edutrack_user');
    } finally {
      setLoading(false);
    }
  }, []);

  // Login
  const login = async (email, password) => {
    const res = await api.auth.login({ email, password });
    if (res.success && res.token && res.user) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('edutrack_token', res.token);
      localStorage.setItem('edutrack_user', JSON.stringify(res.user));
      return res.user;
    }
    throw new Error(res.error || 'Falha ao autenticar.');
  };

  // Cadastro (Signup)
  const signup = async (name, email, password) => {
    const res = await api.auth.signup({ name, email, password });
    if (res.success && res.token && res.user) {
      setToken(res.token);
      setUser(res.user);
      localStorage.setItem('edutrack_token', res.token);
      localStorage.setItem('edutrack_user', JSON.stringify(res.user));
      return res.user;
    }
    throw new Error(res.error || 'Falha no cadastro.');
  };

  // Logout
  const logout = async () => {
    try {
      await api.auth.logout();
    } catch {}
    setToken(null);
    setUser(null);
    localStorage.removeItem('edutrack_token');
    localStorage.removeItem('edutrack_user');
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login,
    signup,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider.');
  }
  return context;
}
