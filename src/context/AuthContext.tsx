import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import * as SecureStore from 'expo-secure-store';
import { apiMe, apiRefreshToken, apiLogout, PatientUser, AuthResponse } from '@/services/api';

const ACCESS_KEY = 'sehatlink_access_token';
const REFRESH_KEY = 'sehatlink_refresh_token';

interface AuthContextType {
  user: PatientUser | null;
  token: string | null;
  ready: boolean;
  signIn: (res: AuthResponse) => Promise<void>;
  signOut: () => Promise<void>;
  reload: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null, token: null, ready: false,
  signIn: async () => {}, signOut: async () => {}, reload: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<PatientUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const refreshingRef = useRef(false);

  const signIn = useCallback(async (res: AuthResponse) => {
    await SecureStore.setItemAsync(ACCESS_KEY, res.access_token);
    await SecureStore.setItemAsync(REFRESH_KEY, res.refresh_token);
    setToken(res.access_token);
    setUser(res.user);
  }, []);

  const signOut = useCallback(async () => {
    const t = await SecureStore.getItemAsync(ACCESS_KEY);
    if (t) { try { await apiLogout(t); } catch {} }
    await SecureStore.deleteItemAsync(ACCESS_KEY);
    await SecureStore.deleteItemAsync(REFRESH_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const reload = useCallback(async () => {
    try {
      const t = await SecureStore.getItemAsync(ACCESS_KEY);
      if (!t) { setReady(true); return; }
      try {
        const res = await apiMe(t);
        setToken(t);
        setUser(res.data);
      } catch (e: any) {
        // Try refresh
        if (!refreshingRef.current) {
          refreshingRef.current = true;
          try {
            const rt = await SecureStore.getItemAsync(REFRESH_KEY);
            if (!rt) throw new Error('No refresh token');
            const refreshed = await apiRefreshToken(rt);
            await SecureStore.setItemAsync(ACCESS_KEY, refreshed.access_token);
            await SecureStore.setItemAsync(REFRESH_KEY, refreshed.refresh_token);
            setToken(refreshed.access_token);
            setUser(refreshed.user);
          } catch {
            await SecureStore.deleteItemAsync(ACCESS_KEY);
            await SecureStore.deleteItemAsync(REFRESH_KEY);
            setToken(null);
            setUser(null);
          } finally {
            refreshingRef.current = false;
          }
        }
      }
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  return (
    <AuthContext.Provider value={{ user, token, ready, signIn, signOut, reload }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }
