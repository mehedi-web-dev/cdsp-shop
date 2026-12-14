"use client";

import { AlertTriangle, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import Link from "next/link";
import type {
  AnalyticsPagination,
  LowStockProductItem,
} from "@/types/analytics";
import { formatCurrency } from "@/utils/currency";

interface LowStockSectionProps {
  products: LowStockProductItem[];
  pagination: AnalyticsPagination | null;
  threshold: number;
  includeInactive: boolean;
  onThresholdChange: (threshold: number) => void;
  onIncludeInactiveChange: (includeInactive: boolean) => void;
  onPageChange: (page: number) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function LowStockSection({
  products,
  pagination,
  threshold,
  includeInactive,
  onThresholdChange,
  onIncludeInactiveChange,
  onPageChange,
  isLoading,
  error,
  onRetry,
}: LowStockSectionProps) {
  return (
    <section
      aria-labelledby="low-stock-heading"
      className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-4 sm:flex-row sm:items-center dark:border-zinc-800">
        <div>
          <h2
            id="low-stock-heading"
            className="text-lg font-bold text-zinc-950 dark:text-white"
          >
            Low-Stock Inventory
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Tracks total product-level stock (variant-level stock is not tracked separately).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            <span>Threshold ≤</span>
            <input
              type="number"
              min={0}
              max={1000}
              value={threshold}
              onChange={(e) => {
                const parsed = Number(e.target.value);
                if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 1000) {
                  onThresholdChange(Math.floor(parsed));
                }
              }}
              aria-label="Low stock threshold"
              className="h-9 w-20 rounded-xl border border-zinc-200 bg-white px-2.5 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={includeInactive}
              onChange={(e) => onIncludeInactiveChange(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 accent-zinc-950"
            />
            <span>Include inactive</span>
          </label>
        </div>
      </div>

      {error ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs dark:border-rose-900 dark:bg-rose-950/30">
          <span className="font-medium text-rose-800 dark:text-rose-200">
            {error}
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-8 items-center gap-1 rounded-full bg-zinc-950 px-3 font-semibold text-white dark:bg-white dark:text-zinc-950"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Retry</span>
          </button>
        </div>
      ) : isLoading ? (
        <div className="mt-4 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-12 animate-pulse rounded-xl bg-stone-100 dark:bg-zinc-800"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <AlertTriangle className="h-7 w-7 text-emerald-500" aria-hidden="true" />
          <p className="mt-2 text-sm font-semibold text-zinc-950 dark:text-white">
            No products at or below {threshold} stock
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                <tr>
                  <th className="pb-2.5 font-semibold">Product</th>
                  <th className="pb-2.5 font-semibold">Category</th>
                  <th className="pb-2.5 font-semibold">Status</th>
                  <th className="pb-2.5 text-right font-semibold">Price</th>
                  <th className="pb-2.5 text-right font-semibold">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {products.map((prod) => {
                  const categoryName =
                    typeof prod.category === "object" && prod.category
                      ? prod.category.name
                      : "—";
                  return (
                    <tr key={prod._id}>
                      <td className="py-3 pr-3">
                        <Link
                          href={`/admin/products/${prod._id}/edit`}
                          className="font-semibold text-zinc-950 hover:underline dark:text-white"
                        >
                          {prod.name}
                        </Link>
                        <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                          {prod.sku}
                        </p>
                      </td>
                      <td className="py-3 text-zinc-600 dark:text-zinc-400">
                        {categoryName}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            prod.isActive
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                              : "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                          }`}
                        >
                          {prod.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-3 text-right font-medium text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(prod.price)}
                      </td>
                      <td className="py-3 text-right">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            prod.stock === 0
                              ? "bg-rose-500/15 text-rose-700 dark:text-rose-400"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                          }`}
                        >
                          {prod.stock} left
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 text-xs dark:border-zinc-800">
              <span className="text-zinc-500 dark:text-zinc-400">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} items)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => onPageChange(pagination.page - 1)}
                  aria-label="Previous low stock page"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => onPageChange(pagination.page + 1)}
                  aria-label="Next low stock page"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
