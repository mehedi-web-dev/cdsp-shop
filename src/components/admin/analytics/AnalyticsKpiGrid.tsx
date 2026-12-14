"use client";

import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Clock,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
  Truck,
  UserPlus,
  XCircle,
} from "lucide-react";
import type { AnalyticsOverview } from "@/types/analytics";
import { formatCurrency } from "@/utils/currency";

interface AnalyticsKpiGridProps {
  overview: AnalyticsOverview | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function AnalyticsKpiGrid({
  overview,
  isLoading,
  error,
  onRetry,
}: AnalyticsKpiGridProps) {
  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm dark:border-rose-900 dark:bg-rose-950/30">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-medium text-rose-800 dark:text-rose-200">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-zinc-950 px-3.5 text-xs font-semibold text-white dark:bg-white dark:text-zinc-950"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  if (isLoading || !overview) {
    return (
      <div
        aria-label="Loading KPI cards"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {Array.from({ length: 11 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
          />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: "Collected COD Revenue",
      value: formatCurrency(overview.collectedRevenue),
      sub: "Paid & delivered COD orders only",
      icon: Banknote,
      highlight: true,
    },
    {
      label: "Paid Delivered Orders",
      value: overview.paidDeliveredOrders,
      sub: "Confirmed cash collection",
      icon: CheckCircle2,
    },
    {
      label: "Total Orders",
      value: overview.totalOrders,
      sub: "All statuses in selected range",
      icon: ShoppingBag,
    },
    {
      label: "Pending Orders",
      value: overview.pendingOrders,
      sub: "Awaiting confirmation",
      icon: Clock,
    },
    {
      label: "Confirmed Orders",
      value: overview.confirmedOrders,
      sub: "Ready for processing",
      icon: PackageCheck,
    },
    {
      label: "Processing Orders",
      value: overview.processingOrders,
      sub: "Being prepared",
      icon: RefreshCw,
    },
    {
      label: "Shipped Orders",
      value: overview.shippedOrders,
      sub: "In transit",
      icon: Truck,
    },
    {
      label: "Delivered Orders",
      value: overview.deliveredOrders,
      sub: "Includes paid & unpaid COD",
      icon: CheckCircle2,
    },
    {
      label: "Cancelled Orders",
      value: overview.cancelledOrders,
      sub: "Excluded from revenue",
      icon: XCircle,
    },
    {
      label: "New Customers",
      value: overview.newCustomers,
      sub: "Customer registrations",
      icon: UserPlus,
    },
    {
      label: "Low-Stock Products",
      value: overview.lowStockProducts,
      sub: `Active products ≤ ${overview.lowStockThreshold} stock`,
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`rounded-2xl border p-5 ${
              card.highlight
                ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/70 dark:bg-emerald-950/20"
                : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                {card.label}
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-2.5 text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {card.sub}
            </p>
          </div>
        );
      })}
    </div>
  );
}
