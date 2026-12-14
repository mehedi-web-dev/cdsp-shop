const PRODUCTION_API_URL = "https://cdsp-shop-server.vercel.app/api";
const DEVELOPMENT_API_URL = "http://localhost:5000/api";

/**
 * Resolves the backend API base URL from NEXT_PUBLIC_API_URL, falling back
 * to the deployed backend in production or localhost in development.
 */
export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  return process.env.NODE_ENV === "production"
    ? PRODUCTION_API_URL
    : DEVELOPMENT_API_URL;
}
