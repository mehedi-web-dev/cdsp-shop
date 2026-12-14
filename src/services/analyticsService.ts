import { getApiBaseUrl } from "@/lib/apiConfig";
import { AuthServiceError, type AuthErrorKind } from "@/services/authService";
import type {
  AnalyticsDateRange,
  AnalyticsOverview,
  AnalyticsPagination,
  LowStockProductItem,
  SalesAnalyticsData,
  SalesPeriod,
  TopCategoryItem,
  TopProductItem,
} from "@/types/analytics";

async function requestAnalytics<T>(endpoint: string): Promise<T> {
  const url = `${getApiBaseUrl()}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "GET",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
  } catch {
    throw new AuthServiceError(
      "Unable to reach the analytics API server. Please check your connection.",
      "NETWORK_ERROR"
    );
  }

  let data: Record<string, unknown> | null = null;
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      (typeof data?.message === "string" && data.message) ||
      `Request failed with status ${response.status}`;

    const kind: AuthErrorKind =
      response.status === 401 || response.status === 403
        ? "AUTH_ERROR"
        : response.status === 400
          ? "VALIDATION_ERROR"
          : "API_ERROR";

    throw new AuthServiceError(message, kind, response.status);
  }

  return data as T;
}

function appendDateParams(
  params: URLSearchParams,
  range?: AnalyticsDateRange
) {
  if (range?.startDate) params.set("startDate", range.startDate);
  if (range?.endDate) params.set("endDate", range.endDate);
}

export async function getAnalyticsOverview(
  params?: AnalyticsDateRange & { lowStockThreshold?: number }
): Promise<AnalyticsOverview> {
  const sp = new URLSearchParams();
  appendDateParams(sp, params);
  if (params?.lowStockThreshold !== undefined) {
    sp.set("lowStockThreshold", String(params.lowStockThreshold));
  }
  const qs = sp.toString();
  const res = await requestAnalytics<{
    success: boolean;
    data: { overview: AnalyticsOverview };
  }>(`/admin/analytics/overview${qs ? `?${qs}` : ""}`);
  return res.data.overview;
}

export async function getSalesAnalytics(
  params?: AnalyticsDateRange & { period?: SalesPeriod }
): Promise<SalesAnalyticsData> {
  const sp = new URLSearchParams();
  appendDateParams(sp, params);
  if (params?.period) sp.set("period", params.period);
  const qs = sp.toString();
  const res = await requestAnalytics<{
    success: boolean;
    data: SalesAnalyticsData;
  }>(`/admin/analytics/sales${qs ? `?${qs}` : ""}`);
  return res.data;
}

export async function getTopProducts(
  params?: AnalyticsDateRange & { page?: number; limit?: number }
): Promise<{ products: TopProductItem[]; pagination: AnalyticsPagination }> {
  const sp = new URLSearchParams();
  appendDateParams(sp, params);
  if (params?.page) sp.set("page", String(params.page));
  if (params?.limit) sp.set("limit", String(params.limit));
  const qs = sp.toString();
  const res = await requestAnalytics<{
    success: boolean;
    data: { products: TopProductItem[]; pagination: AnalyticsPagination };
  }>(`/admin/analytics/top-products${qs ? `?${qs}` : ""}`);
  return res.data;
}

export async function getTopCategories(
  params?: AnalyticsDateRange & { page?: number; limit?: number }
): Promise<{ categories: TopCategoryItem[]; pagination: AnalyticsPagination }> {
  const sp = new URLSearchParams();
  appendDateParams(sp, params);
  if (params?.page) sp.set("page", String(params.page));
  if (params?.limit) sp.set("limit", String(params.limit));
  const qs = sp.toString();
  const res = await requestAnalytics<{
    success: boolean;
    data: { categories: TopCategoryItem[]; pagination: AnalyticsPagination };
  }>(`/admin/analytics/top-categories${qs ? `?${qs}` : ""}`);
  return res.data;
}

export async function getLowStockProducts(params?: {
  threshold?: number;
  includeInactive?: boolean;
  page?: number;
  limit?: number;
}): Promise<{
  products: LowStockProductItem[];
  threshold: number;
  pagination: AnalyticsPagination;
}> {
  const sp = new URLSearchParams();
  if (params?.threshold !== undefined) {
    sp.set("threshold", String(params.threshold));
  }
  if (params?.includeInactive !== undefined) {
    sp.set("includeInactive", String(params.includeInactive));
  }
  if (params?.page) sp.set("page", String(params.page));
  if (params?.limit) sp.set("limit", String(params.limit));
  const qs = sp.toString();
  const res = await requestAnalytics<{
    success: boolean;
    data: {
      products: LowStockProductItem[];
      threshold: number;
      pagination: AnalyticsPagination;
    };
  }>(`/admin/analytics/low-stock${qs ? `?${qs}` : ""}`);
  return res.data;
}
