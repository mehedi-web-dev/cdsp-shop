import { AuthServiceError, type AuthErrorKind } from "@/services/authService";
import type {
  AdminCategory,
  AdminCategoryPayload,
  AdminCustomer,
  AdminCustomersQuery,
  AdminDashboardStats,
  AdminOrdersQuery,
  AdminPagination,
  AdminProduct,
  AdminProductPayload,
  AdminProductsQuery,
} from "@/types/admin";
import type { BackendValidationIssue } from "@/types/auth";
import { getApiBaseUrl } from "@/lib/apiConfig";
import type { Order, OrderStatus, PaymentStatus } from "@/types/order";

async function requestAdmin<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${getApiBaseUrl()}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new AuthServiceError(
      "Unable to reach the admin API server. Please check your connection.",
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

    const fieldErrors: Record<string, string> = {};
    if (Array.isArray(data?.errors)) {
      for (const issue of data.errors as BackendValidationIssue[]) {
        if (issue?.path && issue?.message) {
          fieldErrors[issue.path] = issue.message;
        }
      }
    }

    const kind: AuthErrorKind =
      response.status === 401 || response.status === 403
        ? "AUTH_ERROR"
        : response.status === 400
          ? "VALIDATION_ERROR"
          : "API_ERROR";

    throw new AuthServiceError(
      message,
      kind,
      response.status,
      Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined
    );
  }

  return data as T;
}

// Products (Admin listing includes active & inactive)
export async function listAdminProducts(
  query: AdminProductsQuery = {}
): Promise<{ products: AdminProduct[]; pagination: AdminPagination }> {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.category) params.set("category", query.category);
  if (query.isActive !== undefined) {
    params.set("isActive", String(query.isActive));
  }
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  if (query.sort) params.set("sort", query.sort);

  const qs = params.toString();
  const res = await requestAdmin<{
    success: boolean;
    data: { products: AdminProduct[]; pagination: AdminPagination };
  }>(`/admin/products${qs ? `?${qs}` : ""}`);
  return res.data;
}

export async function getAdminProductById(
  productId: string
): Promise<AdminProduct | null> {
  try {
    const res = await requestAdmin<{
      success: boolean;
      data: { product: AdminProduct | null };
    }>(`/admin/products/${encodeURIComponent(productId)}`);
    return res.data.product ?? null;
  } catch (error) {
    if (error instanceof AuthServiceError && error.statusCode === 404) {
      return null;
    }
    throw error;
  }
}

export async function createAdminProduct(
  payload: AdminProductPayload
): Promise<AdminProduct> {
  const res = await requestAdmin<{
    success: boolean;
    data: { product: AdminProduct };
  }>("/products", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data.product;
}

export async function updateAdminProduct(
  id: string,
  payload: Partial<AdminProductPayload>
): Promise<AdminProduct> {
  const res = await requestAdmin<{
    success: boolean;
    data: { product: AdminProduct };
  }>(`/products/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data.product;
}

export async function deleteAdminProduct(id: string): Promise<void> {
  await requestAdmin<{ success: boolean }>(`/products/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

// Categories (Admin listing includes active & inactive)
export async function listAdminCategories(): Promise<AdminCategory[]> {
  const res = await requestAdmin<{
    success: boolean;
    data: { categories: AdminCategory[]; pagination?: AdminPagination };
  }>("/admin/categories?limit=100");
  return res.data.categories;
}

export async function createAdminCategory(
  payload: AdminCategoryPayload
): Promise<AdminCategory> {
  const res = await requestAdmin<{
    success: boolean;
    data: { category: AdminCategory };
  }>("/categories", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data.category;
}

export async function updateAdminCategory(
  id: string,
  payload: Partial<AdminCategoryPayload>
): Promise<AdminCategory> {
  const res = await requestAdmin<{
    success: boolean;
    data: { category: AdminCategory };
  }>(`/categories/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return res.data.category;
}

export async function deleteAdminCategory(id: string): Promise<void> {
  await requestAdmin<{ success: boolean }>(
    `/categories/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
}

// Orders
export async function listAdminOrders(
  query: AdminOrdersQuery = {}
): Promise<{ orders: Order[]; pagination: AdminPagination }> {
  const params = new URLSearchParams();
  if (query.orderStatus) params.set("orderStatus", query.orderStatus);
  if (query.paymentStatus) params.set("paymentStatus", query.paymentStatus);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));

  const qs = params.toString();
  const res = await requestAdmin<{
    success: boolean;
    data: { orders: Order[]; pagination: AdminPagination };
  }>(`/orders${qs ? `?${qs}` : ""}`);
  return res.data;
}

export async function getAdminOrderById(id: string): Promise<Order> {
  const res = await requestAdmin<{
    success: boolean;
    data: { order: Order };
  }>(`/orders/${encodeURIComponent(id)}`);
  return res.data.order;
}

export async function updateAdminOrderStatus(
  id: string,
  orderStatus: OrderStatus
): Promise<Order> {
  const res = await requestAdmin<{
    success: boolean;
    data: { order: Order };
  }>(`/orders/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ orderStatus }),
  });
  return res.data.order;
}

export async function updateAdminOrderPaymentStatus(
  id: string,
  paymentStatus: PaymentStatus
): Promise<Order> {
  const res = await requestAdmin<{
    success: boolean;
    data: { order: Order };
  }>(`/orders/${encodeURIComponent(id)}/payment-status`, {
    method: "PATCH",
    body: JSON.stringify({ paymentStatus }),
  });
  return res.data.order;
}

// Customers
export async function listAdminCustomers(
  query: AdminCustomersQuery = {}
): Promise<{ customers: AdminCustomer[]; pagination: AdminPagination }> {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.isActive !== undefined) {
    params.set("isActive", String(query.isActive));
  }
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  if (query.sort) params.set("sort", query.sort);

  const qs = params.toString();
  const res = await requestAdmin<{
    success: boolean;
    data: { customers: AdminCustomer[]; pagination: AdminPagination };
  }>(`/admin/customers${qs ? `?${qs}` : ""}`);
  return res.data;
}

export async function getAdminCustomerById(
  id: string
): Promise<AdminCustomer> {
  const res = await requestAdmin<{
    success: boolean;
    data: { customer: AdminCustomer };
  }>(`/admin/customers/${encodeURIComponent(id)}`);
  return res.data.customer;
}

export async function updateAdminCustomerStatus(
  id: string,
  isActive: boolean
): Promise<AdminCustomer> {
  const res = await requestAdmin<{
    success: boolean;
    data: { customer: AdminCustomer };
  }>(`/admin/customers/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
  return res.data.customer;
}

// Dashboard Statistics
export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  const [
    allProductsRes,
    activeProductsRes,
    categories,
    allOrdersRes,
    pendingOrdersRes,
    deliveredOrdersRes,
  ] = await Promise.all([
    listAdminProducts({ limit: 1, page: 1 }),
    listAdminProducts({ isActive: true, limit: 1, page: 1 }),
    listAdminCategories(),
    listAdminOrders({ limit: 5, page: 1 }),
    listAdminOrders({ orderStatus: "pending", limit: 1, page: 1 }),
    listAdminOrders({ orderStatus: "delivered", limit: 100, page: 1 }),
  ]);

  const deliveredSalesTotal =
    deliveredOrdersRes.pagination.total <= 100
      ? Math.round(
          deliveredOrdersRes.orders.reduce(
            (sum, order) => sum + order.totalAmount,
            0
          ) * 100
        ) / 100
      : null;

  return {
    totalProducts: allProductsRes.pagination.total,
    activeProducts: activeProductsRes.pagination.total,
    totalCategories: categories.length,
    totalOrders: allOrdersRes.pagination.total,
    pendingOrders: pendingOrdersRes.pagination.total,
    deliveredOrders: deliveredOrdersRes.pagination.total,
    deliveredSalesTotal,
    recentOrders: allOrdersRes.orders,
  };
}
