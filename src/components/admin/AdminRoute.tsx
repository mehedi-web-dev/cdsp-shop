"use client";

import {
  Loader2,
  LogIn,
  RefreshCw,
  ShieldAlert,
  WifiOff,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

export function AdminRoute({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading, networkError, refreshUser } =
    useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-4 text-center dark:bg-zinc-950">
        <Loader2
          className="h-7 w-7 animate-spin text-zinc-500"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Verifying administrator access...
        </p>
      </div>
    );
  }

  if (networkError && !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4 dark:bg-zinc-950">
        <div className="w-full max-w-md rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm dark:border-amber-900 dark:bg-zinc-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-400">
            <WifiOff className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-zinc-950 dark:text-white">
            Unable to reach server
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {networkError}
          </p>
          <button
            type="button"
            onClick={() => void refreshUser()}
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white dark:bg-white dark:text-zinc-950"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4 dark:bg-zinc-950">
        <div className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
            <LogIn className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-zinc-950 dark:text-white">
            Admin Sign-In Required
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Sign in with an administrator account to access the CDSP Shop Admin
            Portal.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/login?redirect=/admin"
              className="inline-flex h-10 items-center rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white dark:bg-white dark:text-zinc-950"
            >
              Sign In
            </Link>
            <Link
              href="/"
              className="inline-flex h-10 items-center rounded-full border border-zinc-300 px-5 text-sm font-semibold text-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
            >
              Back to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50 px-4 dark:bg-zinc-950">
        <div className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm dark:border-rose-900 dark:bg-zinc-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-zinc-950 dark:text-white">
            403 — Access Forbidden
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Your account ({user?.email}) does not have administrator
            permissions.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/account"
              className="inline-flex h-10 items-center rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white dark:bg-white dark:text-zinc-950"
            >
              My Account
            </Link>
            <Link
              href="/"
              className="inline-flex h-10 items-center rounded-full border border-zinc-300 px-5 text-sm font-semibold text-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
            >
              Return to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
