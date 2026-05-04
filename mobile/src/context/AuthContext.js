import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    restoreSession();
  }, []);

  async function restoreSession() {
    try {
      const stored = await AsyncStorage.getItem('djako_token');
      if (stored) {
        setToken(stored);
        const { user } = await authAPI.getMe();
        setUser(user);
      }
    } catch {
      await AsyncStorage.removeItem('djako_token');
    } finally {
      setLoading(false);
    }
  }

  async function login(phone, code, name) {
    const data = await authAPI.verifyOTP(phone, code, name);
    await AsyncStorage.setItem('djako_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data;
  }

  async function logout() {
    await AsyncStorage.removeItem('djako_token');
    setToken(null);
    setUser(null);
  }

  async function updateUser(updates) {
    setUser((prev) => ({ ...prev, ...updates }));
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider');
  return ctx;
}
