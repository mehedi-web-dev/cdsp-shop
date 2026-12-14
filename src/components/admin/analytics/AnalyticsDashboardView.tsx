"use client";

import { Calendar, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  getAnalyticsOverview,
  getLowStockProducts,
  getSalesAnalytics,
  getTopCategories,
  getTopProducts,
} from "@/services/analyticsService";
import { AuthServiceError } from "@/services/authService";
import type {
  AnalyticsOverview,
  AnalyticsPagination,
  LowStockProductItem,
  SalesAnalyticsData,
  SalesPeriod,
  TopCategoryItem,
  TopProductItem,
} from "@/types/analytics";
import { AnalyticsKpiGrid } from "./AnalyticsKpiGrid";
import { LowStockSection } from "./LowStockSection";
import { SalesChartCard } from "./SalesChartCard";
import { TopPerformersSection } from "./TopPerformersSection";

export function AnalyticsDashboardView() {
  const router = useRouter();

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [appliedStartDate, setAppliedStartDate] = useState("");
  const [appliedEndDate, setAppliedEndDate] = useState("");
  const [dateValidationError, setDateValidationError] = useState<string | null>(
    null
  );

  const [period, setPeriod] = useState<SalesPeriod>("daily");
  const [productsPage, setProductsPage] = useState(1);
  const [categoriesPage, setCategoriesPage] = useState(1);
  const [lowStockThreshold, setLowStockThreshold] = useState(5);
  const [includeInactive, setIncludeInactive] = useState(false);
  const [lowStockPage, setLowStockPage] = useState(1);

  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState<string | null>(null);
  const [overviewTick, setOverviewTick] = useState(0);

  const [sales, setSales] = useState<SalesAnalyticsData | null>(null);
  const [salesLoading, setSalesLoading] = useState(true);
  const [salesError, setSalesError] = useState<string | null>(null);
  const [salesTick, setSalesTick] = useState(0);

  const [topProducts, setTopProducts] = useState<TopProductItem[]>([]);
  const [productsPagination, setProductsPagination] =
    useState<AnalyticsPagination | null>(null);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [productsTick, setProductsTick] = useState(0);

  const [topCategories, setTopCategories] = useState<TopCategoryItem[]>([]);
  const [categoriesPagination, setCategoriesPagination] =
    useState<AnalyticsPagination | null>(null);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [categoriesTick, setCategoriesTick] = useState(0);

  const [lowStockProducts, setLowStockProducts] = useState<
    LowStockProductItem[]
  >([]);
  const [lowStockPagination, setLowStockPagination] =
    useState<AnalyticsPagination | null>(null);
  const [lowStockLoading, setLowStockLoading] = useState(true);
  const [lowStockError, setLowStockError] = useState<string | null>(null);
  const [lowStockTick, setLowStockTick] = useState(0);

  const handleApiError = useCallback(
    (err: unknown, fallback: string): string => {
      if (err instanceof AuthServiceError) {
        if (err.statusCode === 401) {
          router.replace("/login?redirect=/admin/analytics");
          return "Session expired. Redirecting to login...";
        }
        if (err.statusCode === 403) {
          return "Access denied: admin privileges are required.";
        }
        return err.message;
      }
      return err instanceof Error ? err.message : fallback;
    },
    [router]
  );

  useEffect(() => {
    let active = true;

    getAnalyticsOverview({
      startDate: appliedStartDate || undefined,
      endDate: appliedEndDate || undefined,
      lowStockThreshold,
    })
      .then((data) => {
        if (!active) return;
        setOverview(data);
        setOverviewError(null);
      })
      .catch((err) => {
        if (active) {
          setOverviewError(
            handleApiError(err, "Unable to load overview analytics.")
          );
        }
      })
      .finally(() => {
        if (active) setOverviewLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    appliedStartDate,
    appliedEndDate,
    lowStockThreshold,
    overviewTick,
    handleApiError,
  ]);

  useEffect(() => {
    let active = true;

    getSalesAnalytics({
      startDate: appliedStartDate || undefined,
      endDate: appliedEndDate || undefined,
      period,
    })
      .then((data) => {
        if (!active) return;
        setSales(data);
        setSalesError(null);
      })
      .catch((err) => {
        if (active) {
          setSalesError(handleApiError(err, "Unable to load sales analytics."));
        }
      })
      .finally(() => {
        if (active) setSalesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [appliedStartDate, appliedEndDate, period, salesTick, handleApiError]);

  useEffect(() => {
    let active = true;

    getTopProducts({
      startDate: appliedStartDate || undefined,
      endDate: appliedEndDate || undefined,
      page: productsPage,
      limit: 5,
    })
      .then((data) => {
        if (!active) return;
        setTopProducts(data.products);
        setProductsPagination(data.pagination);
        setProductsError(null);
      })
      .catch((err) => {
        if (active) {
          setProductsError(
            handleApiError(err, "Unable to load top products.")
          );
        }
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    appliedStartDate,
    appliedEndDate,
    productsPage,
    productsTick,
    handleApiError,
  ]);

  useEffect(() => {
    let active = true;

    getTopCategories({
      startDate: appliedStartDate || undefined,
      endDate: appliedEndDate || undefined,
      page: categoriesPage,
      limit: 5,
    })
      .then((data) => {
        if (!active) return;
        setTopCategories(data.categories);
        setCategoriesPagination(data.pagination);
        setCategoriesError(null);
      })
      .catch((err) => {
        if (active) {
          setCategoriesError(
            handleApiError(err, "Unable to load top categories.")
          );
        }
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    appliedStartDate,
    appliedEndDate,
    categoriesPage,
    categoriesTick,
    handleApiError,
  ]);

  useEffect(() => {
    let active = true;

    getLowStockProducts({
      threshold: lowStockThreshold,
      includeInactive,
      page: lowStockPage,
      limit: 5,
    })
      .then((data) => {
        if (!active) return;
        setLowStockProducts(data.products);
        setLowStockPagination(data.pagination);
        setLowStockError(null);
      })
      .catch((err) => {
        if (active) {
          setLowStockError(
            handleApiError(err, "Unable to load low-stock products.")
          );
        }
      })
      .finally(() => {
        if (active) setLowStockLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    lowStockThreshold,
    includeInactive,
    lowStockPage,
    lowStockTick,
    handleApiError,
  ]);

  const markRangeLoading = () => {
    setOverviewLoading(true);
    setOverviewError(null);
    setSalesLoading(true);
    setSalesError(null);
    setProductsLoading(true);
    setProductsError(null);
    setCategoriesLoading(true);
    setCategoriesError(null);
  };

  const handleApplyDateFilter = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      setDateValidationError("Start date cannot be after end date.");
      return;
    }
    setDateValidationError(null);
    if (startDate !== appliedStartDate || endDate !== appliedEndDate) {
      markRangeLoading();
    }
    setAppliedStartDate(startDate);
    setAppliedEndDate(endDate);
    setProductsPage(1);
    setCategoriesPage(1);
  };

  const handleResetDateFilter = () => {
    setDateValidationError(null);
    setStartDate("");
    setEndDate("");
    if (appliedStartDate || appliedEndDate) {
      markRangeLoading();
    }
    setAppliedStartDate("");
    setAppliedEndDate("");
    setProductsPage(1);
    setCategoriesPage(1);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
            Store Analytics
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Real-time MongoDB aggregations for orders, collected COD revenue, and inventory.
          </p>
        </div>

        <form
          onSubmit={handleApplyDateFilter}
          className="flex flex-wrap items-end gap-2.5 rounded-2xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div>
            <label
              htmlFor="analytics-start-date"
              className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
            >
              Start Date
            </label>
            <input
              id="analytics-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 h-9 rounded-xl border border-zinc-200 bg-stone-50 px-2.5 text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="analytics-end-date"
              className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
            >
              End Date
            </label>
            <input
              id="analytics-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 h-9 rounded-xl border border-zinc-200 bg-stone-50 px-2.5 text-xs text-zinc-950 focus:border-zinc-950 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-zinc-950 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Apply</span>
          </button>

          {(appliedStartDate || appliedEndDate || startDate || endDate) && (
            <button
              type="button"
              onClick={handleResetDateFilter}
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-zinc-200 px-3 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </form>
      </div>

      {dateValidationError && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200"
        >
          {dateValidationError}
        </div>
      )}

      <AnalyticsKpiGrid
        overview={overview}
        isLoading={overviewLoading}
        error={overviewError}
        onRetry={() => {
          setOverviewLoading(true);
          setOverviewError(null);
          setOverviewTick((t) => t + 1);
        }}
      />

      <SalesChartCard
        sales={sales}
        period={period}
        onPeriodChange={(next) => {
          if (next === period) return;
          setSalesLoading(true);
          setSalesError(null);
          setPeriod(next);
        }}
        isLoading={salesLoading}
        error={salesError}
        onRetry={() => {
          setSalesLoading(true);
          setSalesError(null);
          setSalesTick((t) => t + 1);
        }}
      />

      <TopPerformersSection
        products={topProducts}
        productsPagination={productsPagination}
        productsLoading={productsLoading}
        productsError={productsError}
        onProductsPageChange={(nextPage) => {
          setProductsLoading(true);
          setProductsError(null);
          setProductsPage(nextPage);
        }}
        onRetryProducts={() => {
          setProductsLoading(true);
          setProductsError(null);
          setProductsTick((t) => t + 1);
        }}
        categories={topCategories}
        categoriesPagination={categoriesPagination}
        categoriesLoading={categoriesLoading}
        categoriesError={categoriesError}
        onCategoriesPageChange={(nextPage) => {
          setCategoriesLoading(true);
          setCategoriesError(null);
          setCategoriesPage(nextPage);
        }}
        onRetryCategories={() => {
          setCategoriesLoading(true);
          setCategoriesError(null);
          setCategoriesTick((t) => t + 1);
        }}
      />

      <LowStockSection
        products={lowStockProducts}
        pagination={lowStockPagination}
        threshold={lowStockThreshold}
        includeInactive={includeInactive}
        onThresholdChange={(next) => {
          setLowStockLoading(true);
          setLowStockError(null);
          setLowStockThreshold(next);
          setLowStockPage(1);
        }}
        onIncludeInactiveChange={(next) => {
          setLowStockLoading(true);
          setLowStockError(null);
          setIncludeInactive(next);
          setLowStockPage(1);
        }}
        onPageChange={(nextPage) => {
          setLowStockLoading(true);
          setLowStockError(null);
          setLowStockPage(nextPage);
        }}
        isLoading={lowStockLoading}
        error={lowStockError}
        onRetry={() => {
          setLowStockLoading(true);
          setLowStockError(null);
          setLowStockTick((t) => t + 1);
        }}
      />
    </div>
  );
}
