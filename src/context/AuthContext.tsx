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
  const userRef = useRef<User | null>(null);
  const inFlightRefreshRef = useRef<Promise<User | null> | null>(null);

  const updateUser = useCallback((nextUser: User | null) => {
    userRef.current = nextUser;
    setUser(nextUser);
  }, []);

  const refreshUser = useCallback(async () => {
    if (inFlightRefreshRef.current) {
      return inFlightRefreshRef.current;
    }

    setIsLoading(true);

    const request = fetchCurrentUser()
      .then((currentUser) => {
        updateUser(currentUser);
        setNetworkError(null);
        return currentUser;
      })
      .catch((error) => {
        if (
          error instanceof AuthServiceError &&
          error.kind === "NETWORK_ERROR"
        ) {
          setNetworkError(error.message);
          return userRef.current;
        }
        if (error instanceof AuthServiceError && error.statusCode === 401) {
          updateUser(null);
          setNetworkError(null);
          return null;
        }
        setNetworkError(
          error instanceof Error
            ? error.message
            : "Unable to verify authentication status."
        );
        return userRef.current;
      })
      .finally(() => {
        inFlightRefreshRef.current = null;
        setIsLoading(false);
      });

    inFlightRefreshRef.current = request;
    return request;
  }, [updateUser]);

  useEffect(() => {
    let active = true;

    const loadInitialUser = async () => {
      try {
        const currentUser = await fetchCurrentUser();
        if (!active) return;
        updateUser(currentUser);
        setNetworkError(null);
      } catch (error) {
        if (!active) return;
        if (
          error instanceof AuthServiceError &&
          error.kind === "NETWORK_ERROR"
        ) {
          setNetworkError(error.message);
        } else if (
          error instanceof AuthServiceError &&
          error.statusCode === 401
        ) {
          updateUser(null);
          setNetworkError(null);
        } else {
          setNetworkError(
            error instanceof Error
              ? error.message
              : "Unable to verify authentication status."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void loadInitialUser();

    return () => {
      active = false;
    };
  }, [updateUser]);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const response = await loginUser(payload);
      updateUser(response.data.user);
      setNetworkError(null);
      setIsLoading(false);
      return response.data.user;
    },
    [updateUser]
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const response = await registerUser(payload);
      updateUser(response.data.user);
      setNetworkError(null);
      setIsLoading(false);
      return response;
    },
    [updateUser]
  );

  const logout = useCallback(async () => {
    await logoutUser();
    updateUser(null);
    setNetworkError(null);
    setIsLoading(false);
  }, [updateUser]);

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
