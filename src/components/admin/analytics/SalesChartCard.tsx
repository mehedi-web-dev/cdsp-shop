"use client";

import { BarChart3, RefreshCw } from "lucide-react";
import type { SalesAnalyticsData, SalesPeriod } from "@/types/analytics";
import { formatCurrency } from "@/utils/currency";

interface SalesChartCardProps {
  sales: SalesAnalyticsData | null;
  period: SalesPeriod;
  onPeriodChange: (period: SalesPeriod) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

const PERIOD_OPTIONS: { value: SalesPeriod; label: string }[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

export function SalesChartCard({
  sales,
  period,
  onPeriodChange,
  isLoading,
  error,
  onRetry,
}: SalesChartCardProps) {
  const maxRevenue = sales?.series.length
    ? Math.max(...sales.series.map((s) => s.revenue), 1)
    : 1;

  return (
    <section
      aria-labelledby="sales-analytics-heading"
      className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-4 sm:flex-row sm:items-center dark:border-zinc-800">
        <div>
          <h2
            id="sales-analytics-heading"
            className="text-lg font-bold text-zinc-950 dark:text-white"
          >
            Collected Sales Trend
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Paid & delivered COD orders grouped in UTC ({period}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {sales && !isLoading && !error && (
            <div className="text-right">
              <p className="text-sm font-bold text-zinc-950 dark:text-white">
                {formatCurrency(sales.summary.totalRevenue)}
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {sales.summary.totalOrders} paid orders
              </p>
            </div>
          )}

          <div
            role="group"
            aria-label="Sales period"
            className="inline-flex rounded-xl border border-zinc-200 bg-stone-50 p-1 dark:border-zinc-700 dark:bg-zinc-950"
          >
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onPeriodChange(opt.value)}
                aria-pressed={period === opt.value}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  period === opt.value
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm dark:border-rose-900 dark:bg-rose-950/30">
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
      ) : isLoading || !sales ? (
        <div className="mt-6 grid h-52 grid-cols-6 items-end gap-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse rounded-t-xl bg-zinc-200 dark:bg-zinc-800"
              style={{ height: `${35 + ((idx * 13) % 55)}%` }}
            />
          ))}
        </div>
      ) : sales.series.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <BarChart3
            className="h-8 w-8 text-zinc-400"
            aria-hidden="true"
          />
          <p className="mt-2.5 text-sm font-semibold text-zinc-900 dark:text-white">
            No collected sales in this period
          </p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Only orders marked both delivered and paid appear here.
          </p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto pb-2">
          <div className="flex min-w-[480px] items-end gap-3 pt-6">
            {sales.series.map((point) => {
              const heightPercent = Math.max(
                8,
                Math.round((point.revenue / maxRevenue) * 100)
              );
              return (
                <div
                  key={point.period}
                  className="flex min-w-[68px] flex-1 flex-col items-center gap-2"
                >
                  <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
                    {formatCurrency(point.revenue)}
                  </span>
                  <div className="flex h-40 w-full items-end justify-center rounded-xl bg-stone-100 p-1.5 dark:bg-zinc-950">
                    <div
                      className="w-full max-w-[44px] rounded-lg bg-emerald-600 transition-all dark:bg-emerald-500"
                      style={{ height: `${heightPercent}%` }}
                      title={`${point.period}: ${formatCurrency(point.revenue)} (${point.ordersCount} orders)`}
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-semibold text-zinc-900 dark:text-white">
                      {point.period}
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      {point.ordersCount}{" "}
                      {point.ordersCount === 1 ? "order" : "orders"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
