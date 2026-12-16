"use client";

import {
  Check,
  ChevronRight,
  Heart,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useShop } from "@/context/ShopContext";
import { CATEGORIES } from "@/data/shop";
import { AuthServiceError } from "@/services/authService";
import { getRelatedProducts } from "@/services/catalogService";
import type { Product } from "@/types/shop";
import { formatCurrency } from "@/utils/currency";
import { ProductCard } from "./ProductCard";
import { ProductVisual } from "./ProductVisual";

interface ProductDetailsViewProps {
  product: Product;
  relatedProducts?: Product[];
}

const GALLERY_VIEWS = [
  { id: "studio", label: "Studio Front", bgClass: "from-stone-100 to-zinc-100 dark:from-zinc-900 dark:to-zinc-800/80" },
  { id: "angled", label: "Detail View", bgClass: "from-emerald-500/10 to-teal-500/10 dark:from-emerald-950/40 dark:to-zinc-900" },
  { id: "edition", label: "Edition Preview", bgClass: "from-indigo-500/10 to-sky-500/10 dark:from-indigo-950/40 dark:to-zinc-900" },
];

export function ProductDetailsView({
  product,
  relatedProducts: initialRelatedProducts,
}: ProductDetailsViewProps) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: isAuthLoading, refreshUser } =
    useAuth();
  const { wishlistIds, toggleWishlist, addToCart } = useShop();
  const hasColors = product.colors.length > 0;
  const hasSizes = (product.sizes?.length ?? 0) > 0;
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const missingVariantSelection =
    (hasSizes && !selectedSize) || (hasColors && !selectedColor);
  const [activeView, setActiveView] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isTogglingWishlist, setIsTogglingWishlist] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(false);

  const [relatedProducts, setRelatedProducts] = useState<Product[]>(
    initialRelatedProducts ?? []
  );
  const [isRelatedLoading, setIsRelatedLoading] = useState(
    !initialRelatedProducts
  );
  const [relatedError, setRelatedError] = useState<string | null>(null);
  const [relatedReloadKey, setRelatedReloadKey] = useState(0);

  const retryRelated = useCallback(() => {
    setIsRelatedLoading(true);
    setRelatedError(null);
    setRelatedReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (initialRelatedProducts) return;
    let active = true;

    getRelatedProducts(product.id, 8)
      .then((items) => {
        if (!active) return;
        setRelatedProducts(items);
        setRelatedError(null);
      })
      .catch((error) => {
        if (!active) return;
        setRelatedError(
          error instanceof Error
            ? error.message
            : "Unable to load related products."
        );
      })
      .finally(() => {
        if (active) setIsRelatedLoading(false);
      });

    return () => {
      active = false;
    };
  }, [product.id, initialRelatedProducts, relatedReloadKey]);

  const wishlisted = wishlistIds.includes(product.id);
  const categoryObj = CATEGORIES.find((c) => c.name === product.category);

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100
        )
      : null;

  const handleAddToCart = async () => {
    if (!product.inStock || isAdding || isAuthLoading) return;
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    if (user?.role === "admin") {
      setActionError("Admin accounts cannot add items to a customer cart.");
      return;
    }
    if (hasSizes && !selectedSize) {
      setActionError("Please select a size before adding to cart.");
      return;
    }
    if (hasColors && !selectedColor) {
      setActionError("Please select a color before adding to cart.");
      return;
    }
    setActionError(null);
    setNeedsAuth(false);
    setIsAdding(true);

    try {
      await addToCart(product.id, quantity, {
        ...(hasSizes ? { selectedSize } : {}),
        ...(hasColors ? { selectedColor } : {}),
      });
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1400);
    } catch (error) {
      if (error instanceof AuthServiceError && error.statusCode === 401) {
        await refreshUser();
        setNeedsAuth(true);
        setActionError(
          "Session expired or blocked by browser cookie settings. Please sign in again."
        );
        return;
      }
      setActionError(
        error instanceof Error ? error.message : "Unable to add to cart."
      );
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (isTogglingWishlist || isAuthLoading) return;
    if (!isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(`/products/${product.slug}`)}`);
      return;
    }
    if (user?.role === "admin") {
      setActionError("Admin accounts cannot manage a customer wishlist.");
      return;
    }
    setActionError(null);
    setNeedsAuth(false);
    setIsTogglingWishlist(true);

    try {
      await toggleWishlist(product.id);
    } catch (error) {
      if (error instanceof AuthServiceError && error.statusCode === 401) {
        await refreshUser();
        setNeedsAuth(true);
        setActionError(
          "Session expired or blocked by browser cookie settings. Please sign in again."
        );
        return;
      }
      setActionError(
        error instanceof Error ? error.message : "Unable to update wishlist."
      );
    } finally {
      setIsTogglingWishlist(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400"
      >
        <Link href="/" className="hover:text-zinc-950 dark:hover:text-white">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link
          href="/products"
          className="hover:text-zinc-950 dark:hover:text-white"
        >
          Products
        </Link>
        {categoryObj && (
          <>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link
              href={`/categories/${categoryObj.slug}`}
              className="hover:text-zinc-950 dark:hover:text-white"
            >
              {categoryObj.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-zinc-900 dark:text-zinc-200">
          {product.name}
        </span>
      </nav>

      {/* Main product layout */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Product Image Gallery */}
        <div className="space-y-4 lg:col-span-6">
          <div
            className={`relative flex aspect-4/3 items-center justify-center overflow-hidden rounded-3xl border border-zinc-200 bg-gradient-to-br p-8 text-zinc-900 dark:border-zinc-800 dark:text-zinc-100 ${GALLERY_VIEWS[activeView].bgClass}`}
          >
            {discountPercent !== null && (
              <span className="absolute left-5 top-5 rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white">
                Save {discountPercent}%
              </span>
            )}
            {product.badge && discountPercent === null && (
              <span className="absolute left-5 top-5 rounded-full bg-zinc-950 px-3 py-1 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950">
                {product.badge}
              </span>
            )}

            {product.images?.[activeView] || product.images?.[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.images[activeView] ?? product.images[0]}
                alt={product.name}
                className="h-full w-full rounded-2xl object-cover"
              />
            ) : (
              <div
                className={`transition-transform duration-300 ${
                  activeView === 1
                    ? "scale-110 -rotate-3"
                    : activeView === 2
                      ? "scale-95 rotate-3"
                      : "scale-100"
                }`}
              >
                <ProductVisual
                  type={product.visualType}
                  accentColor={selectedColor}
                  className="h-56 w-72 sm:h-64 sm:w-80"
                />
              </div>
            )}

            <span className="absolute bottom-4 right-5 rounded-full bg-white/85 px-3 py-1 text-[11px] font-medium text-zinc-600 backdrop-blur-sm dark:bg-zinc-950/80 dark:text-zinc-300">
              {GALLERY_VIEWS[activeView].label}
            </span>
          </div>

          {/* Thumbnails */}
          <div
            className="grid grid-cols-3 gap-3"
            role="group"
            aria-label="Product gallery views"
          >
            {GALLERY_VIEWS.map((view, idx) => (
              <button
                key={view.id}
                type="button"
                onClick={() => setActiveView(idx)}
                aria-pressed={activeView === idx}
                className={`flex flex-col items-center justify-center rounded-2xl border bg-gradient-to-br p-3 transition-all ${view.bgClass} ${
                  activeView === idx
                    ? "border-zinc-950 ring-2 ring-zinc-950/15 dark:border-white dark:ring-white/20"
                    : "border-zinc-200 opacity-75 hover:opacity-100 dark:border-zinc-800"
                }`}
              >
                <div
                  className={
                    idx === 1
                      ? "scale-105 -rotate-3"
                      : idx === 2
                        ? "scale-95 rotate-3"
                        : ""
                  }
                >
                  <ProductVisual
                    type={product.visualType}
                    accentColor={selectedColor}
                    className="h-14 w-20 text-zinc-800 dark:text-zinc-200"
                  />
                </div>
                <span className="mt-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                  {view.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Product Info & Actions */}
        <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {categoryObj ? (
                <Link
                  href={`/categories/${categoryObj.slug}`}
                  className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  {product.category}
                </Link>
              ) : (
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
                  {product.category}
                </span>
              )}

              <div className="flex items-center gap-1.5 text-sm">
                <Star
                  className="h-4 w-4 fill-amber-400 text-amber-400"
                  aria-hidden="true"
                />
                <span className="font-semibold text-zinc-950 dark:text-white">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-zinc-500 dark:text-zinc-400">
                  ({product.reviewCount} reviews)
                </span>
              </div>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl dark:text-white">
              {product.name}
            </h1>

            {/* Pricing + Discount badge */}
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-zinc-950 dark:text-white">
                {formatCurrency(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-lg text-zinc-400 line-through">
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
              {discountPercent !== null && (
                <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                  {discountPercent}% OFF
                </span>
              )}
            </div>

            {/* Stock availability */}
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-stone-50 px-3.5 py-1.5 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-900">
              <span
                className={`h-2 w-2 rounded-full ${
                  product.inStock ? "bg-emerald-500" : "bg-rose-500"
                }`}
                aria-hidden="true"
              />
              <span
                className={
                  product.inStock
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-rose-700 dark:text-rose-400"
                }
              >
                {product.inStock
                  ? "In Stock — Ships within 24 hours"
                  : "Currently Out of Stock"}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              {product.description} Engineered with durable, everyday materials
              and backed by CDSP Shop&apos;s 2-year quality guarantee.
            </p>

            {/* Color selector (when colors exist) */}
            {hasColors && (
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Color
                  </span>
                  <span
                    className={`font-medium ${
                      selectedColor
                        ? "text-zinc-950 dark:text-white"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {selectedColor || "Select a color"}
                  </span>
                </div>
                <div
                  className="flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label="Select product color"
                >
                  {product.colors.map((color) => {
                    const isSelected = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => {
                          setSelectedColor(color);
                          setActionError(null);
                        }}
                        aria-label={`Select color ${color}`}
                        aria-pressed={isSelected}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          !product.inStock
                            ? "cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400 line-through opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500"
                            : isSelected
                              ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                              : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          style={{ backgroundColor: color }}
                          className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                        />
                        <span>{color}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size selector (when sizes exist) */}
            {hasSizes && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Size
                  </span>
                  <span
                    className={`font-medium ${
                      selectedSize
                        ? "text-zinc-950 dark:text-white"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {selectedSize || "Select a size"}
                  </span>
                </div>
                <div
                  className="flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label="Select product size"
                >
                  {(product.sizes ?? []).map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={!product.inStock}
                        onClick={() => {
                          setSelectedSize(size);
                          setActionError(null);
                        }}
                        aria-pressed={isSelected}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          !product.inStock
                            ? "cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400 line-through opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500"
                            : isSelected
                              ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                              : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Product attributes */}
            {(product.brand ||
              product.productType ||
              product.gender ||
              product.material) && (
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-2xl border border-zinc-200 bg-stone-50 p-4 text-xs dark:border-zinc-800 dark:bg-zinc-900/50">
                {product.brand && (
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">Brand</dt>
                    <dd className="font-semibold text-zinc-950 dark:text-white">
                      {product.brand}
                    </dd>
                  </div>
                )}
                {product.productType && (
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">Type</dt>
                    <dd className="font-semibold text-zinc-950 dark:text-white">
                      {product.productType}
                    </dd>
                  </div>
                )}
                {product.gender && (
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">Gender</dt>
                    <dd className="font-semibold capitalize text-zinc-950 dark:text-white">
                      {product.gender}
                    </dd>
                  </div>
                )}
                {product.material && (
                  <div>
                    <dt className="text-zinc-500 dark:text-zinc-400">Material</dt>
                    <dd className="font-semibold text-zinc-950 dark:text-white">
                      {product.material}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            {/* Quantity + Action Buttons */}
            <div className="space-y-3 pt-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* Quantity selector */}
                <div className="inline-flex h-12 items-center rounded-full border border-zinc-300 bg-white px-2 dark:border-zinc-700 dark:bg-zinc-900">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={!product.inStock || quantity <= 1}
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span
                    aria-live="polite"
                    className="w-10 text-center text-sm font-semibold text-zinc-950 dark:text-white"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    disabled={!product.inStock || quantity >= 10}
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  type="button"
                  disabled={!product.inStock || isAdding || missingVariantSelection}
                  onClick={() => void handleAddToCart()}
                  className={`inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 sm:px-7 sm:text-sm ${
                    !product.inStock || missingVariantSelection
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
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Adding...</span>
                    </>
                  ) : justAdded ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Added {quantity} to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      <span>
                        Add to Cart — {formatCurrency(product.price * quantity)}
                      </span>
                    </>
                  )}
                </button>

                {/* Wishlist */}
                <button
                  type="button"
                  disabled={isTogglingWishlist}
                  onClick={() => void handleToggleWishlist()}
                  aria-pressed={wishlisted}
                  aria-label={
                    wishlisted ? "Remove from wishlist" : "Add to wishlist"
                  }
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:opacity-50 ${
                    wishlisted
                      ? "border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-400"
                      : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  }`}
                >
                  <Heart
                    className={`h-5 w-5 ${wishlisted ? "fill-rose-600" : ""}`}
                  />
                </button>
              </div>

              {actionError && (
                <p
                  role="alert"
                  className="text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  {actionError}{" "}
                  {needsAuth && (
                    <Link href="/login" className="underline">
                      Sign in
                    </Link>
                  )}
                </p>
              )}
            </div>
          </div>

          {/* Assurance perks */}
          <div className="grid grid-cols-1 gap-3 border-t border-zinc-200 pt-6 sm:grid-cols-3 dark:border-zinc-800">
            <div className="flex items-center gap-2.5 text-xs text-zinc-600 dark:text-zinc-400">
              <Truck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>Free shipping ৳2,000+</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-zinc-600 dark:text-zinc-400">
              <RotateCcw className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>30-day easy returns</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-zinc-600 dark:text-zinc-400">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>2-year CDSP warranty</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {(isRelatedLoading || relatedProducts.length > 0 || relatedError) && (
        <section
          aria-labelledby="related-heading"
          className="mt-16 border-t border-zinc-200 pt-12 dark:border-zinc-800"
        >
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                Recommended For You
              </p>
              <h2
                id="related-heading"
                className="mt-1.5 text-2xl font-bold tracking-tight text-zinc-950 dark:text-white"
              >
                You May Also Like
              </h2>
            </div>
            <Link
              href="/products"
              className="text-sm font-semibold text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
            >
              View all →
            </Link>
          </div>

          {isRelatedLoading ? (
            <div
              aria-label="Loading related products"
              className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/60"
                >
                  <div className="h-56 animate-pulse bg-zinc-100 dark:bg-zinc-800" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-20 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
                    <div className="h-3 w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
                    <div className="h-10 w-full animate-pulse rounded-xl bg-zinc-200 dark:bg-zinc-800" />
                  </div>
                </div>
              ))}
            </div>
          ) : relatedError ? (
            <div
              role="alert"
              className="mt-8 flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-stone-50 px-5 py-4 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400"
            >
              <span>{relatedError}</span>
              <button
                type="button"
                onClick={retryRelated}
                className="font-semibold text-zinc-950 underline dark:text-white"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  isWishlisted={wishlistIds.includes(item.id)}
                  onToggleWishlist={toggleWishlist}
                  onAddToCart={(id, qty, variant) =>
                    addToCart(id, qty ?? 1, variant)
                  }
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
