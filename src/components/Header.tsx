"use client";

import { Heart, Menu, ShoppingBag, User, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { BrandLogo } from "./BrandLogo";
import { Navigation } from "./Navigation";
import { SearchBar } from "./SearchBar";

interface HeaderProps {
  cartCount: number;
  wishlistCount: number;
}

function getUserInitials(name?: string, email?: string): string {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function Header({ cartCount, wishlistCount }: HeaderProps) {
  const { user, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  const profileImageUrl = user?.avatar || user?.image;
  const showProfileImage = Boolean(
    isAuthenticated && user && profileImageUrl && !avatarLoadError
  );
  const initials = user ? getUserInitials(user.name, user.email) : "";

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-4">
          {/* Left: Mobile menu button + Brand Logo */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 lg:hidden dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            <Link
              href="/"
              className="flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900"
            >
              <BrandLogo showTagline={true} />
            </Link>
          </div>

          {/* Center: Desktop Navigation */}
          <Navigation orientation="horizontal" />

          {/* Right: Search (desktop) + Action icons */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <div className="hidden w-44 lg:w-48 xl:w-52 2xl:w-64 md:block">
              <SearchBar />
            </div>

            <Link
              href="/account"
              aria-label={
                isAuthenticated && user
                  ? `Account (${user.name})`
                  : "Account"
              }
              title={isAuthenticated && user ? user.name : "Account"}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 sm:h-10 sm:w-10 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              {isAuthenticated && user ? (
                <>
                  {showProfileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profileImageUrl}
                      alt={user.name}
                      onError={() => setAvatarLoadError(true)}
                      className="h-8 w-8 rounded-full border border-zinc-200 object-cover sm:h-9 sm:w-9 dark:border-zinc-700"
                    />
                  ) : (
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950 text-xs font-bold tracking-tight text-white ring-2 ring-emerald-500/70 sm:h-9 sm:w-9 dark:bg-white dark:text-zinc-950">
                      {initials}
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0.5 right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 dark:border-zinc-950"
                  />
                </>
              ) : (
                <User className="h-5 w-5" />
              )}
            </Link>

            <Link
              href="/wishlist"
              aria-label={`Wishlist (${wishlistCount} items)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 sm:h-10 sm:w-10 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white sm:right-1 sm:top-1">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <Link
              href="/cart"
              aria-label={`Shopping cart (${cartCount} items)`}
              className="relative inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-3 text-sm font-medium text-white transition-all hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 sm:h-10 sm:gap-2 sm:px-3.5 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1.5 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>

        {/* Tablet/Mobile Search Row */}
        <div className="pb-3 md:hidden">
          <SearchBar />
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 py-4 lg:hidden dark:border-zinc-800 dark:bg-zinc-950">
          <Navigation
            orientation="vertical"
            onNavigate={() => setMobileMenuOpen(false)}
          />
        </div>
      )}
    </header>
  );
}
