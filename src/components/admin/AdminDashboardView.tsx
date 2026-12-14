"use client";

import {
  AlertCircle,
  ArrowRight,
  Banknote,
  CheckCircle2,
  Clock,
  FolderTree,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getAdminDashboardStats } from "@/services/adminService";
import type { AdminDashboardStats } from "@/types/admin";
import { formatCurrency } from "@/utils/currency";

export function AdminDashboardView() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;

    getAdminDashboardStats()
      .then((data) => {
        if (!active) return;
        setStats(data);
        setErrorMessage(null);
      })
      .catch((error) => {
        if (!active) return;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Unable to load dashboard statistics."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Loader2
          className="h-7 w-7 animate-spin text-zinc-500"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-medium text-zinc-600 dark:text-zinc-400">
          Loading dashboard metrics...
        </p>
      </div>
    );
  }

  if (errorMessage || !stats) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900 dark:bg-rose-950/30">
        <AlertCircle
          className="mx-auto h-8 w-8 text-rose-600 dark:text-rose-400"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-semibold text-zinc-950 dark:text-white">
          {errorMessage ?? "Failed to load dashboard."}
        </p>
        <button
          type="button"
          onClick={reload}
          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Products",
      value: stats.totalProducts,
      sub: `${stats.activeProducts} active`,
      icon: Package,
      href: "/admin/products",
    },
    {
      label: "Categories",
      value: stats.totalCategories,
      sub: "Active departments",
      icon: FolderTree,
      href: "/admin/categories",
    },
    {
      label: "Total Orders",
      value: stats.totalOrders,
      sub: `${stats.pendingOrders} pending`,
      icon: ShoppingBag,
      href: "/admin/orders",
    },
    {
      label: "Pending Orders",
      value: stats.pendingOrders,
      sub: "Awaiting confirmation",
      icon: Clock,
      href: "/admin/orders",
    },
    {
      label: "Delivered Orders",
      value: stats.deliveredOrders,
      sub: "Completed deliveries",
      icon: CheckCircle2,
      href: "/admin/orders",
    },
    {
      label: "Delivered Sales",
      value:
        stats.deliveredSalesTotal !== null
          ? formatCurrency(stats.deliveredSalesTotal)
          : "N/A (>100 orders)",
      sub: "From delivered COD orders",
      icon: Banknote,
      href: "/admin/orders",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Live store metrics from the CDSP Shop backend.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/analytics"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800"
          >
            <span>Analytics</span>
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <span>+ New Product</span>
          </Link>
          <Link
            href="/admin/orders"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-4 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <span>Manage Orders</span>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-2xl border border-zinc-200 bg-white p-5 transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {card.label}
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-zinc-950 dark:text-white">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {card.sub}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-zinc-950 dark:text-white">
            Recent Customer Orders
          </h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {stats.recentOrders.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
            No customer orders have been placed yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  <th className="py-2.5 pr-4">Order</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Payment</th>
                  <th className="py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {stats.recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold">
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="text-emerald-600 hover:underline dark:text-emerald-400"
                      >
                        #{order._id.slice(-8).toUpperCase()}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-xs text-zinc-700 dark:text-zinc-300">
                      {order.shippingAddress.fullName}
                    </td>
                    <td className="py-3 pr-4 text-xs capitalize text-zinc-700 dark:text-zinc-300">
                      {order.orderStatus}
                    </td>
                    <td className="py-3 pr-4 text-xs capitalize text-zinc-500 dark:text-zinc-400">
                      {order.paymentMethod} • {order.paymentStatus}
                    </td>
                    <td className="py-3 text-right text-xs font-bold text-zinc-950 dark:text-white">
                      {formatCurrency(order.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
