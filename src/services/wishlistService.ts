import { AuthServiceError } from "@/services/authService";
import type { BackendValidationIssue } from "@/types/auth";
import type { WishlistData, WishlistResponse } from "@/types/cart";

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

async function requestWishlist(
  endpoint: string,
  options: RequestInit = {}
): Promise<WishlistData> {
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
      "Unable to reach the wishlist service. Please check your connection.",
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
      `Wishlist request failed with status ${response.status}`;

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

  return (data as unknown as WishlistResponse).data.wishlist;
}

export function getWishlist(): Promise<WishlistData> {
  return requestWishlist("/wishlist", { method: "GET" });
}

export function addToWishlistApi(productId: string): Promise<WishlistData> {
  return requestWishlist(`/wishlist/${encodeURIComponent(productId)}`, {
    method: "POST",
  });
}

export function removeFromWishlistApi(productId: string): Promise<WishlistData> {
  return requestWishlist(`/wishlist/${encodeURIComponent(productId)}`, {
    method: "DELETE",
  });
}

export function clearWishlistApi(): Promise<WishlistData> {
  return requestWishlist("/wishlist", { method: "DELETE" });
}
