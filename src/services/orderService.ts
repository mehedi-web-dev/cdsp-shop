import { AuthServiceError, type AuthErrorKind } from "@/services/authService";
import type { BackendValidationIssue } from "@/types/auth";
import type {
  CreateOrderPayload,
  MyOrdersResponse,
  Order,
  OrderResponse,
} from "@/types/order";

function getApiBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) {
    throw new AuthServiceError(
      "NEXT_PUBLIC_API_URL is not configured in .env.local.",
      "CONFIG_ERROR"
    );
  }
  return baseUrl.replace(/\/+$/, "");
}

async function requestOrder<T>(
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
      "Unable to reach the order service. Please check your connection.",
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
      `Order request failed with status ${response.status}`;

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

export async function createOrder(
  payload: CreateOrderPayload
): Promise<Order> {
  const res = await requestOrder<OrderResponse>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data.order;
}

export async function getMyOrders(
  page = 1,
  limit = 10
): Promise<MyOrdersResponse["data"]> {
  const res = await requestOrder<MyOrdersResponse>(
    `/orders/my-orders?page=${page}&limit=${limit}`,
    { method: "GET" }
  );
  return res.data;
}

export async function getOrderById(orderId: string): Promise<Order> {
  const res = await requestOrder<OrderResponse>(
    `/orders/${encodeURIComponent(orderId)}`,
    { method: "GET" }
  );
  return res.data.order;
}

export async function cancelOrder(orderId: string): Promise<Order> {
  const res = await requestOrder<OrderResponse>(
    `/orders/${encodeURIComponent(orderId)}/cancel`,
    { method: "POST" }
  );
  return res.data.order;
}
