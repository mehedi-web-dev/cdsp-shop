import { AuthServiceError } from "@/services/authService";
import type { BackendValidationIssue } from "@/types/auth";
import type { CartData, CartResponse } from "@/types/cart";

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

async function requestCart(
  endpoint: string,
  options: RequestInit = {}
): Promise<CartData> {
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
      "Unable to reach the cart service. Please check your connection.",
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
    const fieldErrors: Record<string, string> = {};
    const detailMessages: string[] = [];

    if (Array.isArray(data?.errors)) {
      for (const issue of data.errors as BackendValidationIssue[]) {
        if (issue?.path && issue?.message) {
          fieldErrors[issue.path] = issue.message;
          detailMessages.push(`${issue.path}: ${issue.message}`);
        }
      }
    }

    const baseMessage =
      (typeof data?.message === "string" && data.message) ||
      `Cart request failed with status ${response.status}`;

    const message =
      detailMessages.length > 0
        ? detailMessages.join(" • ")
        : baseMessage;

    const kind =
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

  return (data as unknown as CartResponse).data.cart;
}

export function getCart(): Promise<CartData> {
  return requestCart("/cart", { method: "GET" });
}

export function addToCartApi(
  productId: string,
  quantity = 1
): Promise<CartData> {
  return requestCart("/cart", {
    method: "POST",
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItemApi(
  productId: string,
  quantity: number
): Promise<CartData> {
  return requestCart(`/cart/${encodeURIComponent(productId)}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItemApi(productId: string): Promise<CartData> {
  return requestCart(`/cart/${encodeURIComponent(productId)}`, {
    method: "DELETE",
  });
}

export function clearCartApi(): Promise<CartData> {
  return requestCart("/cart", { method: "DELETE" });
}
