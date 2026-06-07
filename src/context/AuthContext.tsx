import React, { createContext, useState, useContext } from 'react';
import type { ReactNode } from 'react';
import axios from 'axios';
import type { User } from '../types';
import settings from '../../settings.json';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = async (email: string, password: string) => {
    const { token_url, client_id, client_secret } = settings.oauth2;

    const resp = await axios.post<{ access_token: string; scope: string }>(
      token_url,
      {
        grant_type: 'password',
        client_id,
        client_secret,
        username: email,
        password,
        scope: 'api:read api:write profile:read',
      },
    );

    const loggedInUser: User = {
      id: email,
      email,
      name: email,
      token: resp.data.access_token,
    };
    setUser(loggedInUser);
    localStorage.setItem('user', JSON.stringify(loggedInUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
