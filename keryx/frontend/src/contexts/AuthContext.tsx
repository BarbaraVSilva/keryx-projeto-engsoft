import React, { createContext, useContext, useState } from 'react';
import { api } from '../services/api';
import { Loja, Usuario } from '../types';

interface AuthContextValue {
  token: string | null;
  usuario: Usuario | null;
  loja: Loja | null;
  login: (email: string, senha: string) => Promise<void>;
  register: (dados: {
    nome_responsavel: string;
    nome_fantasia: string;
    email: string;
    senha: string;
    whatsapp?: string;
  }) => Promise<void>;
  atualizarLojaLocal: (loja: Loja) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function lerStorage<T>(key: string): T | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('keryx_token'));
  const [usuario, setUsuario] = useState<Usuario | null>(() => lerStorage<Usuario>('keryx_user'));
  const [loja, setLoja] = useState<Loja | null>(() => lerStorage<Loja>('keryx_loja'));

  const salvarSessao = (data: { token: string; usuario: Usuario; loja: Loja }) => {
    localStorage.setItem('keryx_token', data.token);
    localStorage.setItem('keryx_user', JSON.stringify(data.usuario));
    localStorage.setItem('keryx_loja', JSON.stringify(data.loja));
    setToken(data.token);
    setUsuario(data.usuario);
    setLoja(data.loja);
  };

  const login = async (email: string, senha: string) => {
    const { data } = await api.post('/auth/login', { email, senha });
    salvarSessao(data);
  };

  const register = async (dados: {
    nome_responsavel: string;
    nome_fantasia: string;
    email: string;
    senha: string;
    whatsapp?: string;
  }) => {
    const { data } = await api.post('/auth/register', dados);
    salvarSessao(data);
  };

  const atualizarLojaLocal = (novaLoja: Loja) => {
    localStorage.setItem('keryx_loja', JSON.stringify(novaLoja));
    setLoja(novaLoja);
  };

  const logout = () => {
    localStorage.removeItem('keryx_token');
    localStorage.removeItem('keryx_user');
    localStorage.removeItem('keryx_loja');
    setToken(null);
    setUsuario(null);
    setLoja(null);
  };

  return (
    <AuthContext.Provider
      value={{ token, usuario, loja, login, register, atualizarLojaLocal, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
