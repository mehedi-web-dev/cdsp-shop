const STATIC_CACHE = "cdsp-static-v1";
const PUBLIC_CATALOG_CACHE = "cdsp-public-catalog-v1";
const OFFLINE_URL = "/offline";

const PRECACHE_URLS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/icons/icon-maskable-512x512.png",
];

const PRIVATE_API_PREFIXES = [
  "/api/auth",
  "/api/cart",
  "/api/wishlist",
  "/api/orders",
  "/api/admin",
  "/api/account",
];

const PRIVATE_PAGE_PREFIXES = [
  "/account",
  "/cart",
  "/wishlist",
  "/checkout",
  "/admin",
  "/login",
  "/register",
];

function isPrivateApiPath(pathname) {
  return PRIVATE_API_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isPublicCatalogApiPath(pathname) {
  return (
    pathname.startsWith("/api/products") ||
    pathname.startsWith("/api/categories")
  );
}

function isPrivatePagePath(pathname) {
  return PRIVATE_PAGE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isCacheableStaticAsset(url) {
  if (url.origin !== self.location.origin) return false;
  if (url.pathname.startsWith("/_next/static/")) return true;
  if (url.pathname.startsWith("/icons/")) return true;
  return (
    url.pathname === "/manifest.webmanifest" ||
    url.pathname === "/favicon.ico" ||
    url.pathname === "/apple-icon.png" ||
    url.pathname === "/icon.svg"
  );
}

function hasPrivateResponseHeaders(response) {
  const cacheControl = (response.headers.get("cache-control") || "").toLowerCase();
  return (
    cacheControl.includes("no-store") ||
    cacheControl.includes("private") ||
    response.headers.has("set-cookie")
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  const validCaches = new Set([STATIC_CACHE, PUBLIC_CATALOG_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !validCaches.has(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return;
  }

  // Never intercept or cache private/authenticated API requests
  if (isPrivateApiPath(url.pathname) || request.headers.has("authorization")) {
    return;
  }

  // Network-first for public catalog API GETs (only falls back if offline)
  if (isPublicCatalogApiPath(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && !hasPrivateResponseHeaders(response)) {
            const copy = response.clone();
            caches
              .open(PUBLIC_CATALOG_CACHE)
              .then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          return new Response(
            JSON.stringify({
              success: false,
              message: "You are offline. Catalog data could not be loaded.",
            }),
            {
              status: 503,
              headers: { "Content-Type": "application/json" },
            }
          );
        })
    );
    return;
  }

  // Navigation requests: network-first, never cache private pages, fallback to /offline
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (
            response.ok &&
            url.origin === self.location.origin &&
            !isPrivatePagePath(url.pathname) &&
            !hasPrivateResponseHeaders(response)
          ) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          if (!isPrivatePagePath(url.pathname)) {
            const cachedPage = await caches.match(request);
            if (cachedPage) return cachedPage;
          }
          const offlineFallback = await caches.match(OFFLINE_URL);
          return (
            offlineFallback ||
            new Response("Offline — CDSP Shop", {
              status: 503,
              headers: { "Content-Type": "text/plain" },
            })
          );
        })
    );
    return;
  }

  // Cache-first for immutable Next.js static assets & PWA icons
  if (isCacheableStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.ok && !hasPrivateResponseHeaders(response)) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
  }
});
