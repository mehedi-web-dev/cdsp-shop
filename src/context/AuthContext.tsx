"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AuthServiceError,
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "@/services/authService";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from "@/types/auth";

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  networkError: string | null;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<AuthResponse>;
  refreshUser: () => Promise<User | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const initializedRef = useRef(false);

  const refreshUser = useCallback(async () => {
    setIsLoading(true);
    try {
      const currentUser = await fetchCurrentUser();
      setUser(currentUser);
      setNetworkError(null);
      return currentUser;
    } catch (error) {
      if (error instanceof AuthServiceError && error.kind === "NETWORK_ERROR") {
        setNetworkError(error.message);
        return user;
      }
      if (error instanceof AuthServiceError && error.statusCode === 401) {
        setUser(null);
        setNetworkError(null);
        return null;
      }
      setNetworkError(
        error instanceof Error
          ? error.message
          : "Unable to verify authentication status."
      );
      return user;
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    let active = true;

    fetchCurrentUser()
      .then((currentUser) => {
        if (!active) return;
        setUser(currentUser);
        setNetworkError(null);
      })
      .catch((error) => {
        if (!active) return;
        if (
          error instanceof AuthServiceError &&
          error.kind === "NETWORK_ERROR"
        ) {
          setNetworkError(error.message);
        } else {
          setNetworkError(
            error instanceof Error
              ? error.message
              : "Unable to verify authentication status."
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const response = await loginUser(payload);
    setUser(response.data.user);
    setNetworkError(null);
    return response.data.user;
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const response = await registerUser(payload);
    setUser(response.data.user);
    setNetworkError(null);
    return response;
  }, []);

  const logout = useCallback(async () => {
    await logoutUser();
    setUser(null);
    setNetworkError(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      networkError,
      login,
      register,
      refreshUser,
      logout,
    }),
    [user, isLoading, networkError, login, register, refreshUser, logout]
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
