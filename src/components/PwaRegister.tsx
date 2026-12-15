"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    let isMounted = true;

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });

        if (!isMounted) return;
        await registration.update().catch(() => undefined);

        registration.addEventListener("updatefound", () => {
          const nextWorker = registration.installing;
          if (!nextWorker) return;
          nextWorker.addEventListener("statechange", () => {
            if (
              nextWorker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              nextWorker.postMessage({ type: "SKIP_WAITING" });
            }
          });
        });
      } catch {
        // Service worker registration should fail silently without breaking storefront
      }
    };

    void register();

    return () => {
      isMounted = false;
    };
  }, []);

  return null;
}
