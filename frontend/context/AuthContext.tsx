'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AuthResponse, UserProfile } from '@/types/auth';
import { API_URL, request } from '@/services/api';
import { useRouter } from 'next/navigation';

type RegisterPayload = { email: string; password: string; name: string };

type AuthContextShape = {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  fetchProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextShape | undefined>(undefined);

const storage = {
  get tokens() {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem('tokens');
    return raw ? (JSON.parse(raw) as { accessToken: string; refreshToken: string }) : null;
  },
  set(accessToken: string, refreshToken: string) {
    if (typeof window === 'undefined') return;
    localStorage.setItem('tokens', JSON.stringify({ accessToken, refreshToken }));
  },
  clear() {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('tokens');
  }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const stored = storage.tokens;
    if (stored) {
      setAccessToken(stored.accessToken);
      setRefreshToken(stored.refreshToken);
    }
  }, []);

  const handleAuthResponse = useCallback((data: AuthResponse) => {
    setUser(data.user);
    setAccessToken(data.accessToken);
    setRefreshToken(data.refreshToken);
    storage.set(data.accessToken, data.refreshToken);
  }, []);

  const fetchProfile = useCallback(async () => {
    if (!accessToken) return;
    try {
      setLoading(true);
      const profile = await request<UserProfile>('/auth/profile', { token: accessToken });
      setUser(profile);
      setError(null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  const refreshTokens = useCallback(async () => {
    if (!refreshToken) return null;
    try {
      const data = await request<AuthResponse>('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken })
      });
      handleAuthResponse(data);
      return data.accessToken;
    } catch (err) {
      console.error('Yenileme başarısız', err);
      logout();
      return null;
    }
  }, [refreshToken, handleAuthResponse]);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        setLoading(true);
        setError(null);
        const data = await request<AuthResponse>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });
        handleAuthResponse(data);
        router.push('/dashboard');
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [handleAuthResponse, router]
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      try {
        setLoading(true);
        setError(null);
        const data = await request<AuthResponse>('/auth/register', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        handleAuthResponse(data);
        router.push('/dashboard');
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [handleAuthResponse, router]
  );

  const logout = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    storage.clear();
    router.push('/auth/login');
  }, [router]);

  const value = useMemo(
    () => ({ user, loading, error, login, register, logout, fetchProfile }),
    [user, loading, error, login, register, logout, fetchProfile]
  );

  useEffect(() => {
    if (!user && accessToken) {
      fetchProfile();
    }
  }, [accessToken, user, fetchProfile]);

  useEffect(() => {
    const interceptor = async () => {
      if (!accessToken || !refreshToken) return;
      const res = await fetch(`${API_URL}/auth/profile`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (res.status === 401) {
        await refreshTokens();
      }
    };
    interceptor();
  }, [accessToken, refreshToken, refreshTokens]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('Auth context yok');
  return ctx;
}
