import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { DARK_COLORS, LIGHT_COLORS, type ThemeColors } from '@/constants/theme';
import { apiRequest, clearToken, getToken, saveToken, setOnUnauthorizedHandler } from '@/services/api';
import type { ActivityLevel, Gender, User, UserPreferences } from '@/types';

const ONBOARDING_KEY = 'mashle_onboarding_done';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  weightKg: number;
  heightCm: number;
  age: number;
  gender: Gender;
  activityLevel: ActivityLevel;
}

interface AuthContextValue {
  user: User | null;
  isBootstrapping: boolean;
  isLoading: boolean;
  error: string | null;
  hasSeenOnboarding: boolean;
  colors: ThemeColors;
  isDark: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUserDirectly: (user: User) => void;
  updatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
  markOnboardingDone: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  const logout = useCallback(async () => {
    await clearToken();
    setUser(null);
    setError(null);
  }, []);

  useEffect(() => {
    setOnUnauthorizedHandler(() => {
      setUser(null);
      setError('Sesi login berakhir. Silakan masuk kembali.');
    });
    return () => setOnUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [token, onboarded] = await Promise.all([
          getToken(),
          SecureStore.getItemAsync(ONBOARDING_KEY).catch(() => null),
        ]);
        if (mounted && onboarded === '1') {
          setHasSeenOnboarding(true);
        }
        if (token) {
          const res = await apiRequest<{ user: User }>('/auth/me');
          if (mounted) setUser(res.user);
        }
      } catch {
        await clearToken();
      } finally {
        if (mounted) setIsBootstrapping(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ token: string; user: User }>(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        },
        false
      );
      await saveToken(res.token);
      setUser(res.user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal login.';
      setError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{ token: string; user: User }>(
        '/auth/register',
        {
          method: 'POST',
          body: JSON.stringify(input),
        },
        false
      );
      await saveToken(res.token);
      setUser(res.user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mendaftar.';
      setError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiRequest<{ user: User }>('/auth/me');
      setUser(res.user);
    } catch (err) {
      if (err instanceof Error) setError(err.message);
    }
  }, []);

  const updatePreferences = useCallback(async (patch: Partial<UserPreferences>) => {
    setIsLoading(true);
    try {
      const res = await apiRequest<{ user: User }>('/auth/preferences', {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      setUser(res.user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.';
      setError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markOnboardingDone = useCallback(async () => {
    await SecureStore.setItemAsync(ONBOARDING_KEY, '1').catch(() => undefined);
    setHasSeenOnboarding(true);
  }, []);

  const isDark = Boolean(user?.preferences?.darkMode);
  const colors = isDark ? DARK_COLORS : LIGHT_COLORS;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isBootstrapping,
      isLoading,
      error,
      hasSeenOnboarding,
      colors,
      isDark,
      login,
      register,
      logout,
      refreshUser,
      setUserDirectly: setUser,
      updatePreferences,
      markOnboardingDone,
      clearError: () => setError(null),
    }),
    [
      user,
      isBootstrapping,
      isLoading,
      error,
      hasSeenOnboarding,
      colors,
      isDark,
      login,
      register,
      logout,
      refreshUser,
      updatePreferences,
      markOnboardingDone,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
