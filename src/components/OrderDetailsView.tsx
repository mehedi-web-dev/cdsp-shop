"use client";

import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useShop } from "@/context/ShopContext";
import { AuthServiceError } from "@/services/authService";
import { cancelOrder, getOrderById } from "@/services/orderService";
import type { Order, OrderStatus } from "@/types/order";
import { formatCurrency } from "@/utils/currency";

interface OrderDetailsViewProps {
  orderId: string;
  justPlaced?: boolean;
}

const CANCELLABLE_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
];

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  confirmed: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
  processing: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400",
  shipped: "bg-purple-500/15 text-purple-700 dark:text-purple-400",
  delivered: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  cancelled: "bg-rose-500/15 text-rose-700 dark:text-rose-400",
};

export function OrderDetailsView({
  orderId,
  justPlaced = false,
}: OrderDetailsViewProps) {
  const { refreshCart } = useShop();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [cancelSuccess, setCancelSuccess] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const loadOrder = useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);
    setErrorStatus(null);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;

    getOrderById(orderId)
      .then((fetched) => {
        if (!active) return;
        setOrder(fetched);
        setErrorMessage(null);
        setErrorStatus(null);
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof AuthServiceError) {
          setErrorStatus(error.statusCode ?? null);
          setErrorMessage(error.message);
        } else {
          setErrorMessage("Unable to load order details.");
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId, reloadKey]);

  const handleCancel = async () => {
    if (!order || isCancelling) return;
    setCancelError(null);
    setCancelSuccess(null);
    setIsCancelling(true);

    try {
      const updated = await cancelOrder(order._id);
      setOrder(updated);
      setCancelSuccess("Order cancelled successfully.");
      await refreshCart();
    } catch (error) {
      setCancelError(
        error instanceof Error ? error.message : "Unable to cancel this order."
      );
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 lg:px-8">
        <Loader2
          className="h-7 w-7 animate-spin text-zinc-500"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Loading order details...
        </p>
      </div>
    );
  }

  if (errorMessage || !order) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-rose-200 bg-rose-50/70 p-8 text-center dark:border-rose-900 dark:bg-rose-950/30">
          <AlertCircle
            className="mx-auto h-10 w-10 text-rose-600 dark:text-rose-400"
            aria-hidden="true"
          />
          <h1 className="mt-4 text-xl font-bold text-zinc-950 dark:text-white">
            {errorStatus === 403
              ? "Access Denied"
              : errorStatus === 404
                ? "Order Not Found"
                : "Unable to Load Order"}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
            {errorMessage ?? "The requested order could not be retrieved."}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {errorStatus !== 403 && errorStatus !== 404 && (
              <button
                type="button"
                onClick={() => void loadOrder()}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-5 text-sm font-semibold text-white dark:bg-white dark:text-zinc-950"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
            )}
            <Link
              href="/account/orders"
              className="inline-flex h-10 items-center rounded-full border border-zinc-300 bg-white px-5 text-sm font-semibold text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
            >
              Back to My Orders
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const canCancel = CANCELLABLE_STATUSES.includes(order.orderStatus);

  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {justPlaced && (
        <div
          role="status"
          className="mb-8 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900 dark:bg-emerald-950/40"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-lg font-bold text-emerald-950 dark:text-emerald-200">
                  Order placed successfully!
                </h2>
                <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-300">
                  Order{" "}
                  <span className="font-mono font-semibold">
                    #{order._id.slice(-8).toUpperCase()}
                  </span>{" "}
                  • Total{" "}
                  <span className="font-bold">
                    {formatCurrency(order.totalAmount)}
                  </span>{" "}
                  • Cash on Delivery (COD)
                </p>
              </div>
            </div>

            <Link
              href="/products"
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 px-5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end dark:border-zinc-800">
        <div>
          <Link
            href="/account/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to My Orders</span>
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
              Order #{order._id.slice(-8).toUpperCase()}
            </h1>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_BADGE[order.orderStatus]}`}
            >
              {order.orderStatus}
            </span>
          </div>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Order ID: <span className="font-mono">{order._id}</span> • Placed{" "}
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>

        {canCancel && (
          <button
            type="button"
            disabled={isCancelling}
            onClick={() => void handleCancel()}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-rose-300 bg-rose-50 px-5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
          >
            {isCancelling ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <XCircle className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{isCancelling ? "Cancelling..." : "Cancel Order"}</span>
          </button>
        )}
      </div>

      {cancelError && (
        <div
          role="alert"
          className="mt-6 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{cancelError}</span>
        </div>
      )}

      {cancelSuccess && (
        <div
          role="status"
          className="mt-6 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{cancelSuccess}</span>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Ordered Items */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
            <h2 className="text-base font-bold text-zinc-950 dark:text-white">
              Ordered Items
            </h2>

            <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
              {order.orderItems.map((item, idx) => (
                <li
                  key={`${item.product}-${idx}`}
                  className="flex items-center justify-between gap-4 py-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package
                          className="h-5 w-5 text-zinc-400"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                        {item.name}
                      </p>
                      {(item.selectedSize || item.selectedColor) && (
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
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
                      <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                        {formatCurrency(item.price)} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-zinc-950 dark:text-white">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Shipping, Payment & Totals */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
            <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950 dark:text-white">
              <MapPin
                className="h-4 w-4 text-emerald-600"
                aria-hidden="true"
              />
              <span>Shipping Address</span>
            </h2>
            <address className="mt-3 space-y-1 text-sm not-italic text-zinc-600 dark:text-zinc-400">
              <p className="font-semibold text-zinc-950 dark:text-white">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.address}</p>
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
              <p className="pt-1 text-xs">
                Phone: {order.shippingAddress.phone} •{" "}
                {order.shippingAddress.email}
              </p>
            </address>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-stone-50/70 p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950 dark:text-white">
              <Banknote
                className="h-4 w-4 text-emerald-600"
                aria-hidden="true"
              />
              <span>Payment &amp; Totals</span>
            </h2>

            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="text-zinc-500 dark:text-zinc-400">
                Payment Method
              </span>
              <span className="font-semibold text-zinc-950 dark:text-white">
                Cash on Delivery ({order.paymentMethod})
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span className="text-zinc-500 dark:text-zinc-400">
                Payment Status
              </span>
              <span className="font-semibold capitalize text-zinc-950 dark:text-white">
                {order.paymentStatus}
              </span>
            </div>

            <dl className="mt-4 space-y-2 border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <dt className="text-zinc-600 dark:text-zinc-400">Subtotal</dt>
                <dd className="font-medium text-zinc-950 dark:text-white">
                  {formatCurrency(order.subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-600 dark:text-zinc-400">Shipping</dt>
                <dd className="font-medium text-zinc-950 dark:text-white">
                  {formatCurrency(order.shippingCost)}
                </dd>
              </div>
              {order.discount > 0 && (
                <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                  <dt>Discount</dt>
                  <dd>-{formatCurrency(order.discount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-zinc-200 pt-2.5 text-base font-bold text-zinc-950 dark:border-zinc-800 dark:text-white">
                <dt>Total</dt>
                <dd>{formatCurrency(order.totalAmount)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
