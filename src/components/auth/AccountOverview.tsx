"use client";

import {
  AlertCircle,
  Heart,
  Loader2,
  LogOut,
  Mail,
  Package,
  Phone,
  RefreshCw,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useShop } from "@/context/ShopContext";
import { AuthServiceError } from "@/services/authService";

export function AccountOverview() {
  const { user, networkError, refreshUser, logout } = useAuth();
  const { wishlistIds } = useShop();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  if (!user) {
    return null;
  }

  const handleLogout = async () => {
    setLogoutError(null);
    setIsLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      if (error instanceof AuthServiceError) {
        setLogoutError(error.message);
      } else {
        setLogoutError("Unable to complete sign out. Please try again.");
      }
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
            Customer Portal
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            My Account
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Manage your profile details, saved wishlist items, and orders.
          </p>
        </div>

        <button
          type="button"
          disabled={isLoggingOut}
          onClick={handleLogout}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-300 bg-white px-5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          {isLoggingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="h-4 w-4" aria-hidden="true" />
          )}
          <span>{isLoggingOut ? "Signing out..." : "Sign Out"}</span>
        </button>
      </div>

      {logoutError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{logoutError}</span>
        </div>
      )}

      {networkError && (
        <div
          role="status"
          className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
        >
          <span>{networkError}</span>
          <button
            type="button"
            onClick={() => void refreshUser()}
            className="inline-flex items-center gap-1 font-semibold underline"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-12">
        {/* Profile overview */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 md:col-span-7 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
              <UserIcon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-950 dark:text-white">
                {user.name}
              </h2>
              <p className="text-xs capitalize text-zinc-500 dark:text-zinc-400">
                {user.role} Account
              </p>
            </div>
          </div>

          <dl className="mt-6 space-y-4 border-t border-zinc-100 pt-5 text-sm dark:border-zinc-800">
            <div className="flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
                <UserIcon className="h-4 w-4" aria-hidden="true" />
                <span>Full Name</span>
              </dt>
              <dd className="font-medium text-zinc-950 dark:text-white">
                {user.name}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Email</span>
              </dt>
              <dd className="font-medium text-zinc-950 dark:text-white">
                {user.email}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Phone</span>
              </dt>
              <dd className="font-medium text-zinc-950 dark:text-white">
                {user.phone || "Not provided"}
              </dd>
            </div>
          </dl>
        </div>

        {/* Account information */}
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 md:col-span-5 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950 dark:text-white">
            <ShieldCheck
              className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>Account Information</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            Your session is secured via an <code className="font-mono">HttpOnly</code>{" "}
            authentication cookie managed by the CDSP Shop API.
          </p>
          <div className="mt-5 rounded-2xl border border-zinc-200 bg-stone-50 p-4 text-xs dark:border-zinc-800 dark:bg-zinc-950">
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
              Account ID
            </p>
            <p className="mt-0.5 break-all font-mono text-zinc-500 dark:text-zinc-400">
              {user._id}
            </p>
          </div>
        </div>
      </div>

      {/* Order History & Wishlist */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950 dark:text-white">
              <Package className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>Order History</span>
            </h2>
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              Placeholder
            </span>
          </div>
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
            No orders placed yet. Once checkout is enabled, your past orders and
            tracking links will appear here.
          </p>
          <Link
            href="/account/orders"
            className="mt-4 inline-flex text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            View order history →
          </Link>
        </div>

        <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950 dark:text-white">
              <Heart className="h-4 w-4 text-rose-600" aria-hidden="true" />
              <span>Saved Wishlist</span>
            </h2>
            <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-400">
              {wishlistIds.length} {wishlistIds.length === 1 ? "item" : "items"}
            </span>
          </div>
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
            You currently have {wishlistIds.length} saved{" "}
            {wishlistIds.length === 1 ? "product" : "products"} in your
            wishlist.
          </p>
          <Link
            href="/wishlist"
            className="mt-4 inline-flex text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            View wishlist →
          </Link>
        </div>
      </div>
    </section>
  );
}
