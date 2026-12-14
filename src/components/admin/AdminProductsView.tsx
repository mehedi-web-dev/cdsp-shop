"use client";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Loader2,
  Package,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  deleteAdminProduct,
  listAdminCategories,
  listAdminProducts,
  updateAdminProduct,
} from "@/services/adminService";
import type {
  AdminCategory,
  AdminPagination,
  AdminProduct,
  AdminProductsQuery,
} from "@/types/admin";
import { formatCurrency } from "@/utils/currency";

export function AdminProductsView() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [pagination, setPagination] = useState<AdminPagination>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [sort, setSort] = useState<AdminProductsQuery["sort"]>("newest");
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    listAdminCategories()
      .then(setCategories)
      .catch(() => {
        // Handled cleanly if categories fail
      });
  }, []);

  useEffect(() => {
    let active = true;

    listAdminProducts({
      search: search.trim() || undefined,
      category: categoryFilter || undefined,
      isActive:
        statusFilter === "active"
          ? true
          : statusFilter === "inactive"
            ? false
            : undefined,
      sort,
      page,
      limit: 10,
    })
      .then((res) => {
        if (!active) return;
        setProducts(res.products);
        setPagination(res.pagination);
        setErrorMessage(null);
      })
      .catch((error) => {
        if (!active) return;
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load products."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, categoryFilter, statusFilter, sort, page, reloadKey]);

  const handleToggleActive = async (product: AdminProduct) => {
    setActionError(null);
    setPendingId(product._id);
    try {
      await updateAdminProduct(product._id, { isActive: !product.isActive });
      reload();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to update product."
      );
    } finally {
      setPendingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    setPendingId(id);
    try {
      await deleteAdminProduct(id);
      setConfirmDeleteId(null);
      reload();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Unable to delete product."
      );
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
            Products
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Manage catalog items, pricing, stock levels, and visibility.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Product</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-zinc-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setIsLoading(true);
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by product name..."
            aria-label="Search products"
            className="h-10 w-full rounded-xl border border-zinc-200 bg-stone-50 pl-9 pr-3 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setIsLoading(true);
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
          className="h-10 rounded-xl border border-zinc-200 bg-stone-50 px-3 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setIsLoading(true);
            setStatusFilter(
              e.target.value as "all" | "active" | "inactive"
            );
            setPage(1);
          }}
          aria-label="Filter by status"
          className="h-10 rounded-xl border border-zinc-200 bg-stone-50 px-3 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
        >
          <option value="all">All Statuses</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive Only</option>
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setIsLoading(true);
            setSort(e.target.value as AdminProductsQuery["sort"]);
            setPage(1);
          }}
          aria-label="Sort products"
          className="h-10 rounded-xl border border-zinc-200 bg-stone-50 px-3 text-sm text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
        >
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name_asc">Name: A to Z</option>
        </select>
      </div>

      {(errorMessage || actionError) && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{actionError ?? errorMessage}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-white py-16 dark:border-zinc-800 dark:bg-zinc-900">
          <Loader2
            className="h-6 w-6 animate-spin text-zinc-500"
            aria-hidden="true"
          />
          <p className="mt-2 text-xs text-zinc-500">Loading products...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <Package
            className="mx-auto h-10 w-10 text-zinc-400"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-base font-semibold text-zinc-950 dark:text-white">
            No products found
          </h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Create your first product or adjust your search/category filters.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-stone-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {products.map((product) => {
                  const categoryName =
                    typeof product.category === "object"
                      ? product.category?.name
                      : product.category;
                  const isBusy = pendingId === product._id;

                  return (
                    <tr key={product._id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-stone-100 dark:border-zinc-700 dark:bg-zinc-800">
                            {product.images?.[0] ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.images[0]}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Package
                                className="h-4 w-4 text-zinc-400"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-zinc-950 dark:text-white">
                              {product.name}
                            </p>
                            {product.isFeatured && (
                              <span className="text-[10px] font-semibold uppercase text-emerald-600 dark:text-emerald-400">
                                Featured
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                        {product.sku}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600 dark:text-zinc-400">
                        {categoryName || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-zinc-950 dark:text-white">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span
                          className={
                            product.stock <= 0
                              ? "font-semibold text-rose-600 dark:text-rose-400"
                              : "text-zinc-700 dark:text-zinc-300"
                          }
                        >
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleActive(product)}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                            product.isActive
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                              : "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                          }`}
                        >
                          {product.isActive ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {confirmDeleteId === product._id ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleDelete(product._id)}
                              className="rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={`/admin/products/${product._id}/edit`}
                              aria-label={`Edit ${product.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product._id)}
                              aria-label={`Delete ${product.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-rose-950/40"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3 text-xs dark:border-zinc-800">
              <span className="text-zinc-500">
                Page {pagination.page} of {pagination.totalPages} (
                {pagination.total} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => {
                    setIsLoading(true);
                    setPage((p) => Math.max(1, p - 1));
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-zinc-200 px-3 font-semibold disabled:opacity-40 dark:border-zinc-700"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={page >= pagination.totalPages}
                  onClick={() => {
                    setIsLoading(true);
                    setPage((p) => p + 1);
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-full border border-zinc-200 px-3 font-semibold disabled:opacity-40 dark:border-zinc-700"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
