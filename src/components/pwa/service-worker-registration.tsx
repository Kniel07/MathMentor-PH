"use client";

import { useEffect } from "react";

/**
 * Registers the offline service worker (production only, so development
 * always serves fresh code) and asks the browser to keep this site's
 * storage persistent, protecting on-device progress from eviction.
 */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch((err) => {
      console.warn("Offline support unavailable:", err);
    });
    void navigator.storage?.persist?.();
  }, []);
  return null;
}
