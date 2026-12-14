"use client";

import { ChevronLeft, ChevronRight, FolderTree, Package, RefreshCw } from "lucide-react";
import type {
  AnalyticsPagination,
  TopCategoryItem,
  TopProductItem,
} from "@/types/analytics";
import { formatCurrency } from "@/utils/currency";

interface TopPerformersSectionProps {
  products: TopProductItem[];
  productsPagination: AnalyticsPagination | null;
  productsLoading: boolean;
  productsError: string | null;
  onProductsPageChange: (page: number) => void;
  onRetryProducts: () => void;
  categories: TopCategoryItem[];
  categoriesPagination: AnalyticsPagination | null;
  categoriesLoading: boolean;
  categoriesError: string | null;
  onCategoriesPageChange: (page: number) => void;
  onRetryCategories: () => void;
}

function PaginationBar({
  pagination,
  onPageChange,
}: {
  pagination: AnalyticsPagination | null;
  onPageChange: (page: number) => void;
}) {
  if (!pagination || pagination.totalPages <= 1) return null;

  return (
    <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 text-xs dark:border-zinc-800">
      <span className="text-zinc-500 dark:text-zinc-400">
        Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={pagination.page <= 1}
          onClick={() => onPageChange(pagination.page - 1)}
          aria-label="Previous page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={pagination.page >= pagination.totalPages}
          onClick={() => onPageChange(pagination.page + 1)}
          aria-label="Next page"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function TopPerformersSection({
  products,
  productsPagination,
  productsLoading,
  productsError,
  onProductsPageChange,
  onRetryProducts,
  categories,
  categoriesPagination,
  categoriesLoading,
  categoriesError,
  onCategoriesPageChange,
  onRetryCategories,
}: TopPerformersSectionProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Top-Selling Products */}
      <section
        aria-labelledby="top-products-heading"
        className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <h2
              id="top-products-heading"
              className="text-lg font-bold text-zinc-950 dark:text-white"
            >
              Top-Selling Products
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Ranked by units sold from paid & delivered orders.
            </p>
          </div>
          <Package className="h-5 w-5 text-zinc-400" aria-hidden="true" />
        </div>

        {productsError ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs dark:border-rose-900 dark:bg-rose-950/30">
            <span className="font-medium text-rose-800 dark:text-rose-200">
              {productsError}
            </span>
            <button
              type="button"
              onClick={onRetryProducts}
              className="inline-flex h-8 items-center gap-1 rounded-full bg-zinc-950 px-3 font-semibold text-white dark:bg-white dark:text-zinc-950"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Retry</span>
            </button>
          </div>
        ) : productsLoading ? (
          <div className="mt-4 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-12 animate-pulse rounded-xl bg-stone-100 dark:bg-zinc-800"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No product sales data found for this range.
          </p>
        ) : (
          <>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-200 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  <tr>
                    <th className="pb-2.5 font-semibold">Product</th>
                    <th className="pb-2.5 text-right font-semibold">Units</th>
                    <th className="pb-2.5 text-right font-semibold">Orders</th>
                    <th className="pb-2.5 text-right font-semibold">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {products.map((prod) => (
                    <tr key={prod.productId}>
                      <td className="py-3 pr-3">
                        <div className="flex items-center gap-2.5">
                          <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-stone-50 dark:border-zinc-700 dark:bg-zinc-800">
                            {prod.image ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-zinc-400">
                                <Package className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-zinc-950 dark:text-white">
                              {prod.name}
                            </p>
                            {prod.sku && (
                              <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                                {prod.sku}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 text-right font-semibold text-zinc-900 dark:text-zinc-100">
                        {prod.unitsSold}
                      </td>
                      <td className="py-3 text-right text-zinc-600 dark:text-zinc-400">
                        {prod.ordersCount}
                      </td>
                      <td className="py-3 text-right font-semibold text-zinc-950 dark:text-white">
                        {formatCurrency(prod.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationBar
              pagination={productsPagination}
              onPageChange={onProductsPageChange}
            />
          </>
        )}
      </section>

      {/* Top-Performing Categories */}
      <section
        aria-labelledby="top-categories-heading"
        className="rounded-3xl border border-zinc-200 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
          <div>
            <h2
              id="top-categories-heading"
              className="text-lg font-bold text-zinc-950 dark:text-white"
            >
              Top-Performing Categories
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Ranked by revenue from paid & delivered orders.
            </p>
          </div>
          <FolderTree className="h-5 w-5 text-zinc-400" aria-hidden="true" />
        </div>

        {categoriesError ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs dark:border-rose-900 dark:bg-rose-950/30">
            <span className="font-medium text-rose-800 dark:text-rose-200">
              {categoriesError}
            </span>
            <button
              type="button"
              onClick={onRetryCategories}
              className="inline-flex h-8 items-center gap-1 rounded-full bg-zinc-950 px-3 font-semibold text-white dark:bg-white dark:text-zinc-950"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Retry</span>
            </button>
          </div>
        ) : categoriesLoading ? (
          <div className="mt-4 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-12 animate-pulse rounded-xl bg-stone-100 dark:bg-zinc-800"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No category sales data found for this range.
          </p>
        ) : (
          <>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-200 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
                  <tr>
                    <th className="pb-2.5 font-semibold">Category</th>
                    <th className="pb-2.5 text-right font-semibold">Units</th>
                    <th className="pb-2.5 text-right font-semibold">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {categories.map((cat) => (
                    <tr key={cat.categoryId}>
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-zinc-950 dark:text-white">
                          {cat.name}
                        </p>
                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          /{cat.slug}
                        </p>
                      </td>
                      <td className="py-3 text-right font-semibold text-zinc-900 dark:text-zinc-100">
                        {cat.unitsSold}
                      </td>
                      <td className="py-3 text-right font-semibold text-zinc-950 dark:text-white">
                        {formatCurrency(cat.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationBar
              pagination={categoriesPagination}
              onPageChange={onCategoriesPageChange}
            />
          </>
        )}
      </section>
    </div>
  );
}
