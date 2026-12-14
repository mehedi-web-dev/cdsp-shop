"use client";

import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useShop } from "@/context/ShopContext";
import type { CartItem, CartVariantSelection } from "@/types/cart";
import { formatCurrency } from "@/utils/currency";

function getCartItemKey(item: CartItem): string {
  return `${item.product._id}::${item.selectedSize ?? ""}::${item.selectedColor ?? ""}`;
}

export function CartView() {
  const {
    cartItems,
    cartCount,
    subtotal,
    isCartLoading,
    cartError,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    refreshCart,
  } = useShop();

  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [isClearing, setIsClearing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleQuantityChange = async (
    itemKey: string,
    productId: string,
    nextQty: number,
    variant: CartVariantSelection
  ) => {
    if (nextQty < 1) return;
    setActionError(null);
    setPendingKey(itemKey);
    try {
      await updateCartQuantity(productId, nextQty, variant);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to update quantity."
      );
    } finally {
      setPendingKey(null);
    }
  };

  const handleRemove = async (
    itemKey: string,
    productId: string,
    variant: CartVariantSelection
  ) => {
    setActionError(null);
    setPendingKey(itemKey);
    try {
      await removeFromCart(productId, variant);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to remove item."
      );
    } finally {
      setPendingKey(null);
    }
  };

  const handleClear = async () => {
    setActionError(null);
    setIsClearing(true);
    try {
      await clearCart();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to clear cart."
      );
    } finally {
      setIsClearing(false);
    }
  };

  if (isCartLoading && cartItems.length === 0) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
        <Loader2
          className="h-7 w-7 animate-spin text-zinc-500"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Loading your shopping cart...
        </p>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
            Shopping Bag
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Your Cart
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {cartCount} {cartCount === 1 ? "item" : "items"} ready for checkout.
          </p>
        </div>

        {cartItems.length > 0 && (
          <button
            type="button"
            disabled={isClearing}
            onClick={handleClear}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isClearing ? "Clearing..." : "Clear Cart"}</span>
          </button>
        )}
      </div>

      {(cartError || actionError) && (
        <div
          role="alert"
          className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{actionError ?? cartError}</span>
          </div>
          {cartError && (
            <button
              type="button"
              onClick={() => void refreshCart()}
              className="font-semibold underline"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-stone-50/50 px-6 py-16 text-center dark:border-zinc-800 dark:bg-zinc-900/30">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            <ShoppingBag className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-zinc-950 dark:text-white">
            Your cart is empty
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-zinc-500 dark:text-zinc-400">
            Add products from our catalog to see them synchronized with your
            account.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Items list */}
          <div className="space-y-4 lg:col-span-8">
            {cartItems.map((item) => {
              const product = item.product;
              const itemKey = getCartItemKey(item);
              const variant: CartVariantSelection = {
                selectedSize: item.selectedSize ?? "",
                selectedColor: item.selectedColor ?? "",
              };
              const isBusy = pendingKey === itemKey;
              const unavailable = !product.isActive || product.stock <= 0;

              return (
                <article
                  key={itemKey}
                  className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900/60"
                >
                  <div className="flex items-center gap-4">
                    <Link
                      href={`/products/${product.slug}`}
                      className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-stone-100 dark:border-zinc-800 dark:bg-zinc-800"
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
                          className="h-7 w-7 text-zinc-400"
                          aria-hidden="true"
                        />
                      )}
                    </Link>

                    <div className="space-y-1">
                      <Link
                        href={`/products/${product.slug}`}
                        className="text-sm font-semibold text-zinc-950 hover:text-emerald-600 dark:text-white dark:hover:text-emerald-400"
                      >
                        {product.name}
                      </Link>
                      {(item.selectedSize || item.selectedColor) && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                          {item.selectedSize && (
                            <span className="rounded-md border border-zinc-200 bg-stone-50 px-2 py-0.5 dark:border-zinc-700 dark:bg-zinc-800">
                              Size: {item.selectedSize}
                            </span>
                          )}
                          {item.selectedColor && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-stone-50 px-2 py-0.5 dark:border-zinc-700 dark:bg-zinc-800">
                              <span
                                aria-hidden="true"
                                style={{ backgroundColor: item.selectedColor }}
                                className="h-2.5 w-2.5 rounded-full border border-black/15"
                              />
                              Color: {item.selectedColor}
                            </span>
                          )}
                        </div>
                      )}
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-bold text-zinc-950 dark:text-white">
                          {formatCurrency(product.price)}
                        </span>
                        {product.compareAtPrice &&
                          product.compareAtPrice > product.price && (
                            <span className="text-xs text-zinc-400 line-through">
                              {formatCurrency(product.compareAtPrice)}
                            </span>
                          )}
                      </div>
                      {unavailable ? (
                        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                          {!product.isActive
                            ? "Product is no longer active"
                            : "Out of stock"}
                        </p>
                      ) : (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {product.stock} in stock
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    {/* Quantity controls */}
                    <div className="inline-flex h-9 items-center rounded-full border border-zinc-200 bg-stone-50 px-1.5 dark:border-zinc-700 dark:bg-zinc-950">
                      <button
                        type="button"
                        disabled={isBusy || item.quantity <= 1}
                        onClick={() =>
                          void handleQuantityChange(
                            itemKey,
                            product._id,
                            item.quantity - 1,
                            variant
                          )
                        }
                        aria-label={`Decrease quantity of ${product.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-200 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-semibold text-zinc-950 dark:text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={
                          isBusy ||
                          unavailable ||
                          item.quantity >= product.stock
                        }
                        onClick={() =>
                          void handleQuantityChange(
                            itemKey,
                            product._id,
                            item.quantity + 1,
                            variant
                          )
                        }
                        aria-label={`Increase quantity of ${product.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full text-zinc-700 transition-colors hover:bg-zinc-200 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <p className="w-24 text-right text-sm font-bold text-zinc-950 dark:text-white">
                      {formatCurrency(item.lineTotal)}
                    </p>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        void handleRemove(itemKey, product._id, variant)
                      }
                      aria-label={`Remove ${product.name} from cart`}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Summary */}
          <aside className="h-fit rounded-3xl border border-zinc-200 bg-stone-50/70 p-6 lg:col-span-4 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h2 className="text-lg font-bold text-zinc-950 dark:text-white">
              Order Summary
            </h2>

            <dl className="mt-5 space-y-3 border-b border-zinc-200 pb-5 text-sm dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <dt className="text-zinc-600 dark:text-zinc-400">
                  Items ({cartCount})
                </dt>
                <dd className="font-semibold text-zinc-950 dark:text-white">
                  {formatCurrency(subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-600 dark:text-zinc-400">Shipping</dt>
                <dd className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  Calculated at checkout
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-base font-bold text-zinc-950 dark:text-white">
                Subtotal
              </span>
              <span className="text-xl font-bold text-zinc-950 dark:text-white">
                {formatCurrency(subtotal)}
              </span>
            </div>

            <div className="mt-6 space-y-3">
              <Link
                href="/checkout"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/products"
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-zinc-300 bg-white px-6 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
