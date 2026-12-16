"use client";

import { Check, Heart, Loader2, ShoppingBag, Star } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AuthServiceError } from "@/services/authService";
import type { CartVariantSelection } from "@/types/cart";
import type { Product } from "@/types/shop";
import { formatCurrency } from "@/utils/currency";
import { ProductVisual } from "./ProductVisual";

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => Promise<void> | void;
  onAddToCart: (
    productId: string,
    quantity?: number,
    variant?: CartVariantSelection
  ) => Promise<void> | void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
}: ProductCardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading: isAuthLoading, refreshUser } =
    useAuth();
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [justAdded, setJustAdded] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);

  const hasSizes = (product.sizes?.length ?? 0) > 0;
  const hasColors = product.colors.length > 0;
  const loginRedirect = `/login?redirect=${encodeURIComponent(pathname || "/products")}`;

  const handleAdd = async () => {
    if (!product.inStock || isAdding || isAuthLoading) return;
    if (hasSizes) {
      router.push(`/products/${product.slug}`);
      return;
    }
    if (!isAuthenticated) {
      router.push(loginRedirect);
      return;
    }
    if (user?.role === "admin") {
      setFeedbackError("Admin accounts cannot add items to a customer cart.");
      return;
    }
    setFeedbackError(null);
    setNeedsAuth(false);
    setIsAdding(true);

    try {
      await onAddToCart(
        product.id,
        1,
        hasColors ? { selectedColor: selectedColor ?? product.colors[0] } : undefined
      );
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1200);
    } catch (error) {
      if (error instanceof AuthServiceError && error.statusCode === 401) {
        await refreshUser();
        setNeedsAuth(true);
        setFeedbackError(
          "Session expired or blocked by browser cookie settings. Please sign in again."
        );
        return;
      }
      setFeedbackError(
        error instanceof Error ? error.message : "Unable to add to cart."
      );
    } finally {
      setIsAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (isTogglingWishlist || isAuthLoading) return;
    if (!isAuthenticated) {
      router.push(loginRedirect);
      return;
    }
    if (user?.role === "admin") {
      setFeedbackError("Admin accounts cannot manage a customer wishlist.");
      return;
    }
    setFeedbackError(null);
    setNeedsAuth(false);
    setIsTogglingWishlist(true);

    try {
      await onToggleWishlist(product.id);
    } catch (error) {
      if (error instanceof AuthServiceError && error.statusCode === 401) {
        await refreshUser();
        setNeedsAuth(true);
        setFeedbackError(
          "Session expired or blocked by browser cookie settings. Please sign in again."
        );
        return;
      }
      setFeedbackError(
        error instanceof Error ? error.message : "Unable to update wishlist."
      );
    } finally {
      setIsTogglingWishlist(false);
    }
  };

  const badgeStyles: Record<NonNullable<Product["badge"]>, string> = {
    New: "bg-emerald-600 text-white",
    "Best Seller": "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950",
    Sale: "bg-rose-600 text-white",
    Limited: "bg-amber-600 text-white",
  };

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100
        )
      : null;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700">
      {/* Studio visual container */}
      <div
        className={`relative flex h-56 items-center justify-center overflow-hidden bg-gradient-to-br from-stone-100 to-zinc-100 text-zinc-800 dark:from-zinc-900 dark:to-zinc-800/80 dark:text-zinc-200 ${
          product.images?.[0] ? "" : "p-6"
        }`}
      >
        {product.badge && (
          <span
            className={`absolute left-3.5 top-3.5 z-10 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide shadow-xs ${badgeStyles[product.badge]}`}
          >
            {product.badge === "Sale" && discountPercent
              ? `-${discountPercent}%`
              : product.badge}
          </span>
        )}

        <button
          type="button"
          disabled={isTogglingWishlist}
          onClick={() => void handleWishlist()}
          aria-pressed={isWishlisted}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className="absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-zinc-600 shadow-xs backdrop-blur-sm transition-all hover:scale-105 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:opacity-50 dark:bg-zinc-950/80 dark:text-zinc-300 dark:hover:text-rose-400"
        >
          <Heart
            className={`h-4 w-4 ${isWishlisted ? "fill-rose-600 text-rose-600" : ""}`}
          />
        </button>

        <Link
          href={`/products/${product.slug}`}
          aria-label={`View ${product.name}`}
          className="flex h-full w-full items-center justify-center overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
        >
          {product.images?.[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <ProductVisual
              type={product.visualType}
              accentColor={selectedColor}
            />
          )}
        </Link>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="truncate">
              {product.category}
              {product.brand ? ` · ${product.brand}` : ""}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-zinc-700 dark:text-zinc-300">
              <Star
                className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                aria-hidden="true"
              />
              {product.rating.toFixed(1)}
              <span className="text-zinc-400">({product.reviewCount})</span>
            </span>
          </div>

          <h3 className="mt-1.5 text-base font-semibold text-zinc-950 dark:text-white">
            <Link
              href={`/products/${product.slug}`}
              className="transition-colors hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {product.description}
          </p>
        </div>

        <div className="mt-4 space-y-3.5 pt-2">
          {/* Availability indicator */}
          <div className="flex items-center gap-1.5 text-[11px] font-medium">
            <span
              className={`h-2 w-2 rounded-full ${
                product.inStock ? "bg-emerald-500" : "bg-zinc-400"
              }`}
              aria-hidden="true"
            />
            <span
              className={
                product.inStock
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-zinc-500 dark:text-zinc-400"
              }
            >
              {product.inStock ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          {/* Swatches + Price */}
          <div className="flex items-center justify-between">
            <div
              className="flex items-center gap-1.5"
              role="group"
              aria-label="Color options"
            >
              {product.colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  aria-label={`Select color ${color}`}
                  aria-pressed={selectedColor === color}
                  style={{ backgroundColor: color }}
                  className={`h-4 w-4 rounded-full border border-black/15 transition-transform ${
                    selectedColor === color
                      ? "scale-110 ring-2 ring-zinc-950 ring-offset-2 dark:ring-white dark:ring-offset-zinc-900"
                      : "hover:scale-105"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-zinc-950 dark:text-white">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-xs text-zinc-400 line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>
          </div>

          {/* Add to cart */}
          <button
            type="button"
            disabled={!product.inStock || isAdding}
            onClick={() => void handleAdd()}
            className={`inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
              !product.inStock
                ? "cursor-not-allowed bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500"
                : justAdded
                  ? "bg-emerald-600 text-white"
                  : "bg-zinc-950 text-white hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            }`}
          >
            {!product.inStock ? (
              <span>Out of Stock</span>
            ) : isAdding ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Adding...</span>
              </>
            ) : justAdded ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Added to Cart</span>
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>{hasSizes ? "Select Options" : "Add to Cart"}</span>
              </>
            )}
          </button>

          {feedbackError && (
            <p
              role="alert"
              className="text-[11px] font-medium text-rose-600 dark:text-rose-400"
            >
              {feedbackError}{" "}
              {needsAuth && (
                <Link href="/login" className="underline">
                  Sign in
                </Link>
              )}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
