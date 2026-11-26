"use client";

import { useEffect } from "react";

/** Minimum time the splash stays up (from navigation start) so it doesn't just flash. */
const MIN_VISIBLE_MS = 1800;
const FADE_MS = 500;

/** Fades the loading screen out once the page has loaded, then removes it. */
export function SplashController() {
  useEffect(() => {
    const root = document.documentElement;
    if (root.getAttribute("data-splash") === "skip") return;
    let fadeTimer = 0;
    let hideTimer = 0;

    const finish = () => {
      const wait = Math.max(0, MIN_VISIBLE_MS - performance.now());
      fadeTimer = window.setTimeout(() => {
        root.setAttribute("data-splash", "done");
        hideTimer = window.setTimeout(() => root.setAttribute("data-splash", "skip"), FADE_MS);
      }, wait);
    };

    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    return () => {
      window.removeEventListener("load", finish);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);
  return null;
}
