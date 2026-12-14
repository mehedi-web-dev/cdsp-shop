"use client";

import {
  AlertCircle,
  ArrowRight,
  Heart,
  Loader2,
  Package,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useShop } from "@/context/ShopContext";
import { formatCurrency } from "@/utils/currency";

export function WishlistView() {
  const {
    wishlistItems,
    wishlistCount,
    isWishlistLoading,
    wishlistError,
    addToCart,
    removeFromWishlist,
    refreshWishlist,
  } = useShop();

  const [pendingId, setPendingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleAddToCart = async (productId: string, name: string) => {
    setActionError(null);
    setActionMessage(null);
    setPendingId(productId);
    try {
      await addToCart(productId, 1);
      setActionMessage(`Added "${name}" to your cart.`);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to add item to cart."
      );
    } finally {
      setPendingId(null);
    }
  };

  const handleRemove = async (productId: string) => {
    setActionError(null);
    setActionMessage(null);
    setPendingId(productId);
    try {
      await removeFromWishlist(productId);
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to remove item from wishlist."
      );
    } finally {
      setPendingId(null);
    }
  };

  if (isWishlistLoading && wishlistItems.length === 0) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
        <Loader2
          className="h-7 w-7 animate-spin text-zinc-500"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Loading your wishlist...
        </p>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
          Saved Items
        </p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
          Your Wishlist
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {wishlistCount} {wishlistCount === 1 ? "product" : "products"} saved
          for later.
        </p>
      </div>

      {(wishlistError || actionError) && (
        <div
          role="alert"
          className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{actionError ?? wishlistError}</span>
          </div>
          {wishlistError && (
            <button
              type="button"
              onClick={() => void refreshWishlist()}
              className="font-semibold underline"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {actionMessage && (
        <div
          role="status"
          className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          {actionMessage}
        </div>
      )}

      {wishlistItems.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-stone-50/50 px-6 py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/30">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            <Heart className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-zinc-950 dark:text-white">
            Your wishlist is empty
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-zinc-500 dark:text-zinc-400">
            Save your favorite items while browsing and access them anytime
            across devices.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <span>Browse Products</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {wishlistItems.map((product) => {
            const isBusy = pendingId === product._id;
            const unavailable = !product.isActive || product.stock <= 0;

            return (
              <article
                key={product._id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <Link
                  href={`/products/${product.slug}`}
                  className="flex h-48 items-center justify-center bg-stone-100 dark:bg-zinc-800"
                >
                  {product.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Package
                      className="h-10 w-10 text-zinc-400"
                      aria-hidden="true"
                    />
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <Link
                      href={`/products/${product.slug}`}
                      className="text-base font-semibold text-zinc-950 hover:text-emerald-600 dark:text-white dark:hover:text-emerald-400"
                    >
                      {product.name}
                    </Link>

                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-lg font-bold text-zinc-950 dark:text-white">
                        {formatCurrency(product.price)}
                      </span>
                      {product.compareAtPrice &&
                        product.compareAtPrice > product.price && (
                          <span className="text-xs text-zinc-400 line-through">
                            {formatCurrency(product.compareAtPrice)}
                          </span>
                        )}
                    </div>

                    <p
                      className={`mt-1.5 text-xs font-medium ${
                        unavailable
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-emerald-700 dark:text-emerald-400"
                      }`}
                    >
                      {!product.isActive
                        ? "Unavailable"
                        : product.stock <= 0
                          ? "Out of Stock"
                          : `In Stock (${product.stock})`}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2">
                    {(product.sizes?.length ?? 0) > 0 ||
                    (product.colors?.length ?? 0) > 0 ? (
                      <Link
                        href={`/products/${product.slug}`}
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                      >
                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {unavailable ? "Unavailable" : "Select Options"}
                        </span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy || unavailable}
                        onClick={() =>
                          void handleAddToCart(product._id, product.name)
                        }
                        className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                      >
                        <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        <span>{unavailable ? "Unavailable" : "Add to Cart"}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleRemove(product._id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 text-zinc-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
