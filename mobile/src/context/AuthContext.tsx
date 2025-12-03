import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { AuthAPI } from '@/lib/api';
import { initSocket, disconnectSocket } from '@/lib/socket';
import { showSuccess } from '@/ui/Toast';

export type User = { _id: string; name: string; email: string; role: 'admin'|'organizer'|'attendee' } | null;

type AuthContextType = {
  user: User;
  token: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signUp: (payload: { name: string; email: string; password: string; role?: 'organizer'|'attendee'|'admin' }) => Promise<void>;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User>(null);
  const [token, setToken] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        const t = await AsyncStorage.getItem('token');
        if (t) {
          setToken(t);
          try {
            const me = await AuthAPI.me();
            setUser(me);
            if (me?._id) initSocket(me._id);
          } catch (err) {
            console.warn('Failed to fetch user:', err);
            try {
              await AsyncStorage.removeItem('token');
            } catch {}
            setToken(null);
            setUser(null);
            disconnectSocket();
          }
        }
      } catch (err) {
        console.warn('Failed to read token from storage:', err);
      }
    })();
    return () => {
      disconnectSocket();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const data = await AuthAPI.login({ email, password });
    if (!data?.token) throw new Error('No token returned from server');
    await AsyncStorage.setItem('token', data.token);
    setToken(data.token);
    const me = await AuthAPI.me();
    setUser(me);
    if (me?._id) initSocket(me._id);
  };

  const signUp = async (payload: { name: string; email: string; password: string; role?: 'organizer'|'attendee'|'admin' }) => {
    await AuthAPI.register(payload);
    // Backend register returns only user, so perform login to obtain token
    const loginRes = await AuthAPI.login({ email: payload.email, password: payload.password });
    if (!loginRes?.token) throw new Error('No token returned after registration');
    await AsyncStorage.setItem('token', loginRes.token);
    setToken(loginRes.token);
    const me = await AuthAPI.me();
    setUser(me);
    if (me?._id) initSocket(me._id);
  };

  const signOut = async () => {
    try {
      await AsyncStorage.removeItem('token');
    } catch {}
    setToken(null);
    setUser(null);
    try { disconnectSocket(); } catch {}
    // navigate to login without keeping history
    try { router.replace('/login'); } catch {}
    try { showSuccess('Logged out', 'You have been signed out.'); } catch {}
  };

  const refresh = async () => {
    if (!token) return;
    const me = await AuthAPI.me();
    setUser(me);
  };

  return (
    <AuthContext.Provider value={{ user, token, signIn, signOut, signUp, refresh }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
};

