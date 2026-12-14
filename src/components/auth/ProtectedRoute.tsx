"use client";

import {
  Loader2,
  LogIn,
  RefreshCw,
  ShieldAlert,
  User as UserIcon,
  UserPlus,
  WifiOff,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
  forbiddenRedirect?: string;
}

export function ProtectedRoute({
  children,
  allowedRoles,
  forbiddenRedirect,
}: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, networkError, refreshUser } =
    useAuth();

  const loginHref = pathname
    ? `/login?redirect=${encodeURIComponent(pathname)}`
    : "/login";

  const isRoleForbidden = Boolean(
    isAuthenticated &&
      user &&
      allowedRoles &&
      !allowedRoles.includes(user.role)
  );

  useEffect(() => {
    if (isLoading || networkError) return;

    if (!isAuthenticated) {
      router.replace(loginHref);
      return;
    }

    if (isRoleForbidden && forbiddenRedirect) {
      router.replace(forbiddenRedirect);
    }
  }, [
    isLoading,
    networkError,
    isAuthenticated,
    isRoleForbidden,
    forbiddenRedirect,
    loginHref,
    router,
  ]);

  if (isLoading) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
        <Loader2
          className="h-7 w-7 animate-spin text-zinc-500"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Verifying your session...
        </p>
      </div>
    );
  }

  if (networkError && !isAuthenticated) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-amber-200 bg-amber-50/70 p-8 text-center dark:border-amber-900 dark:bg-amber-950/30">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-700 dark:text-amber-400">
            <WifiOff className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-zinc-950 dark:text-white">
            Unable to reach authentication server
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
            {networkError}
          </p>
          <button
            type="button"
            onClick={() => void refreshUser()}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Retry Connection</span>
          </button>
        </div>
      </section>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-zinc-200 bg-stone-50/70 p-8 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
            <UserIcon className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-zinc-950 dark:text-white">
            Authentication required
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
            Redirecting you to sign in...
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={loginHref}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Sign In</span>
            </Link>
            <Link
              href="/register"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-zinc-300 bg-white px-6 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Create Account</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (isRoleForbidden) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-rose-200 bg-rose-50/70 p-8 text-center dark:border-rose-900 dark:bg-rose-950/30">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-600 dark:text-rose-400">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-zinc-950 dark:text-white">
            Customer Account Required
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
            Administrator accounts cannot access customer purchasing or checkout
            pages.
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              href={forbiddenRedirect ?? "/admin"}
              className="inline-flex h-11 items-center rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white dark:bg-white dark:text-zinc-950"
            >
              Go to Admin Dashboard
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
