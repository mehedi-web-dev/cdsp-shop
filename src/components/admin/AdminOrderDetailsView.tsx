"use client";

import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Loader2,
  MapPin,
  Package,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  getAdminOrderById,
  updateAdminOrderPaymentStatus,
  updateAdminOrderStatus,
} from "@/services/adminService";
import type { Order, OrderStatus, PaymentStatus } from "@/types/order";
import { formatCurrency } from "@/utils/currency";

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "processing", "cancelled"],
  confirmed: ["processing", "shipped", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

const PAYMENT_STATUSES: PaymentStatus[] = [
  "pending",
  "paid",
  "failed",
  "refunded",
];

export function AdminOrderDetailsView({ orderId }: { orderId: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null);
  const [selectedPayment, setSelectedPayment] =
    useState<PaymentStatus>("pending");
  const [isUpdating, setIsUpdating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getAdminOrderById(orderId)
      .then((fetched) => {
        if (!active) return;
        setOrder(fetched);
        setSelectedPayment(fetched.paymentStatus);
        setErrorMessage(null);
      })
      .catch((error) => {
        if (!active) return;
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load order."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  const confirmOrderStatusChange = async () => {
    if (!order || !pendingStatus || isUpdating) return;
    setActionError(null);
    setActionSuccess(null);
    setIsUpdating(true);

    try {
      const updated = await updateAdminOrderStatus(order._id, pendingStatus);
      setOrder(updated);
      setPendingStatus(null);
      setActionSuccess(
        `Order status updated to "${updated.orderStatus}".`
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to update order status."
      );
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePaymentStatusUpdate = async () => {
    if (!order || isUpdating) return;
    setActionError(null);
    setActionSuccess(null);
    setIsUpdating(true);

    try {
      const updated = await updateAdminOrderPaymentStatus(
        order._id,
        selectedPayment
      );
      setOrder(updated);
      setActionSuccess(
        `COD payment status updated to "${updated.paymentStatus}".`
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to update payment status."
      );
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
        <p className="mt-2 text-xs text-zinc-500">Loading order details...</p>
      </div>
    );
  }

  if (errorMessage || !order) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-900 dark:bg-rose-950/30">
        <AlertCircle className="mx-auto h-8 w-8 text-rose-600" />
        <p className="mt-3 text-sm font-semibold text-zinc-950 dark:text-white">
          {errorMessage ?? "Order not found."}
        </p>
        <Link
          href="/admin/orders"
          className="mt-4 inline-flex h-9 items-center rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  const allowedNext = ALLOWED_TRANSITIONS[order.orderStatus] ?? [];

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Orders</span>
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-zinc-950 sm:text-3xl dark:text-white">
          Order #{order._id.slice(-8).toUpperCase()}
        </h1>
        <p className="mt-1 text-xs text-zinc-500">
          ID: <span className="font-mono">{order._id}</span> • Placed{" "}
          {new Date(order.createdAt).toLocaleString()}
        </p>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {actionSuccess && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Items & Shipping */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-base font-bold text-zinc-950 dark:text-white">
              Ordered Product Snapshots
            </h2>
            <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
              {order.orderItems.map((item, idx) => (
                <li
                  key={`${item.product}-${idx}`}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Package className="h-4 w-4 text-zinc-400" />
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
                      <p className="mt-0.5 text-xs text-zinc-500">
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

          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950 dark:text-white">
              <MapPin className="h-4 w-4 text-emerald-600" />
              <span>Shipping Details</span>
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
                {order.shippingAddress.phone} • {order.shippingAddress.email}
              </p>
            </address>
          </div>
        </div>

        {/* Right: Status & Payment Controls */}
        <div className="space-y-6 lg:col-span-5">
          {/* Order Status Transitions */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-base font-bold text-zinc-950 dark:text-white">
              Order Status
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Current status:{" "}
              <span className="font-semibold capitalize text-zinc-950 dark:text-white">
                {order.orderStatus}
              </span>
            </p>

            {allowedNext.length > 0 ? (
              <div className="mt-4 space-y-3">
                <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Transition to:
                </p>
                <div className="flex flex-wrap gap-2">
                  {allowedNext.map((nextStatus) => (
                    <button
                      key={nextStatus}
                      type="button"
                      disabled={isUpdating}
                      onClick={() => setPendingStatus(nextStatus)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                        pendingStatus === nextStatus
                          ? "border-zinc-950 bg-zinc-950 text-white dark:border-white dark:bg-white dark:text-zinc-950"
                          : "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                      }`}
                    >
                      {nextStatus}
                    </button>
                  ))}
                </div>

                {pendingStatus && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs dark:border-amber-900 dark:bg-amber-950/30">
                    <p className="font-medium text-amber-900 dark:text-amber-200">
                      Confirm changing order status from{" "}
                      <strong>{order.orderStatus}</strong> to{" "}
                      <strong>{pendingStatus}</strong>?
                    </p>
                    <div className="mt-2.5 flex gap-2">
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => void confirmOrderStatusChange()}
                        className="rounded-lg bg-zinc-950 px-3 py-1.5 font-semibold text-white dark:bg-white dark:text-zinc-950"
                      >
                        Confirm Update
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingStatus(null)}
                        className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-3 text-xs text-zinc-500">
                This order is in a terminal state and cannot transition further.
              </p>
            )}
          </div>

          {/* COD Payment Status */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="flex items-center gap-2 text-base font-bold text-zinc-950 dark:text-white">
              <Banknote className="h-4 w-4 text-emerald-600" />
              <span>COD Payment Status</span>
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Method: <strong>Cash on Delivery (COD)</strong> • Current:{" "}
              <strong className="capitalize">{order.paymentStatus}</strong>
            </p>

            <div className="mt-4 flex gap-2">
              <select
                value={selectedPayment}
                onChange={(e) =>
                  setSelectedPayment(e.target.value as PaymentStatus)
                }
                aria-label="Select COD payment status"
                className="h-10 flex-1 rounded-xl border border-zinc-300 bg-white px-3 text-sm capitalize dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
              >
                {PAYMENT_STATUSES.map((status) => (
                  <option
                    key={status}
                    value={status}
                    disabled={
                      status === "paid" && order.orderStatus !== "delivered"
                    }
                  >
                    {status}
                    {status === "paid" && order.orderStatus !== "delivered"
                      ? " (requires delivered)"
                      : ""}
                  </option>
                ))}
              </select>

              <button
                type="button"
                disabled={
                  isUpdating || selectedPayment === order.paymentStatus
                }
                onClick={() => void handlePaymentStatusUpdate()}
                className="h-10 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white disabled:opacity-40 dark:bg-white dark:text-zinc-950"
              >
                Update
              </button>
            </div>

            {order.orderStatus !== "delivered" && (
              <p className="mt-2 text-[11px] text-zinc-500">
                COD payment can only be marked as <strong>paid</strong> after
                the order is <strong>delivered</strong>.
              </p>
            )}

            <dl className="mt-5 space-y-2 border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
              <div className="flex justify-between">
                <dt className="text-zinc-500">Subtotal</dt>
                <dd className="font-medium">
                  {formatCurrency(order.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-zinc-500">Shipping</dt>
                <dd className="font-medium">
                  {formatCurrency(order.shippingCost)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-zinc-200 pt-2 font-bold dark:border-zinc-800">
                <dt>Total</dt>
                <dd>{formatCurrency(order.totalAmount)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
