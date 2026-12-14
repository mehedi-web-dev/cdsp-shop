"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  AuthServiceError,
  fetchCurrentUser,
  logoutUser,
} from "@/services/authService";
import type { User } from "@/types/auth";

interface AuthContextValue {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  setSession: (user: User, token: string) => void;
  refreshUser: () => Promise<User | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Holds authentication state strictly in React memory.
 * JWT tokens are never persisted to localStorage or sessionStorage.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  const setSession = useCallback((nextUser: User, token: string) => {
    setUser(nextUser);
    setAccessToken(token);
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
    setAccessToken(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!accessToken) {
      setUser(null);
      return null;
    }

    try {
      const freshUser = await fetchCurrentUser(accessToken);
      setUser(freshUser);
      return freshUser;
    } catch (error) {
      if (error instanceof AuthServiceError && error.statusCode === 401) {
        setUser(null);
        setAccessToken(null);
      }
      throw error;
    }
  }, [accessToken]);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(user && accessToken),
      setSession,
      refreshUser,
      logout,
    }),
    [user, accessToken, setSession, refreshUser, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
