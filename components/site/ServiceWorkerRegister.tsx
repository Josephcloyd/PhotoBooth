"use client";

import { useEffect } from "react";

/** Registers /sw.js in production so the booth works offline after the first visit. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
        // Offline support is a bonus; the site works the same without it.
      });
    };
    // Wait until the page is loaded and idle so caching for offline use
    // never competes with the first visit.
    const whenIdle = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      setTimeout(() => (ric ? ric(register, { timeout: 10_000 }) : register()), 4000);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
  }, []);
  return null;
}
