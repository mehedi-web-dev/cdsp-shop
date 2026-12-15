const PRODUCTION_API_URL = "https://cdsp-shop-server.vercel.app/api";
const DEVELOPMENT_API_URL = "http://localhost:5000/api";

/**
 * Resolves the backend API base URL:
 * - Browser in production: relative same-origin "/api" (proxied via Next.js rewrite)
 * - Browser in development: NEXT_PUBLIC_API_URL or local backend
 * - Server (SSR): direct backend URL (relative "/api" cannot resolve on server)
 */
export function getApiBaseUrl(): string {
  if (typeof window !== "undefined") {
    if (process.env.NODE_ENV === "production") {
      return "/api";
    }

    const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
    return (configured || DEVELOPMENT_API_URL).replace(/\/+$/, "");
  }

  const serverConfigured =
    process.env.BACKEND_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim();
  if (serverConfigured) {
    return serverConfigured.replace(/\/+$/, "");
  }

  return process.env.NODE_ENV === "production"
    ? PRODUCTION_API_URL
    : DEVELOPMENT_API_URL;
}
