"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/** Wake Lock + fullscreen + idle detection for event (kiosk) mode. */

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}
interface WakeLockNavigator {
  wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> };
}

/** Keeps the screen on while `active` (re-acquired when the tab becomes visible again). */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const nav = navigator as Navigator & WakeLockNavigator;
    if (!nav.wakeLock) return;
    let sentinel: WakeLockSentinelLike | null = null;
    let cancelled = false;
    const acquire = async () => {
      try {
        sentinel = (await nav.wakeLock?.request("screen")) ?? null;
        if (cancelled) void sentinel?.release();
      } catch {
        // Denied (battery saver, etc.). The booth still works; the screen may dim.
      }
    };
    const onVisible = () => document.visibilityState === "visible" && void acquire();
    void acquire();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void sentinel?.release().catch(() => undefined);
    };
  }, [active]);
}

const subscribeFullscreen = (cb: () => void) => {
  document.addEventListener("fullscreenchange", cb);
  return () => document.removeEventListener("fullscreenchange", cb);
};

export function useFullscreen() {
  const isFullscreen = useSyncExternalStore(subscribeFullscreen, () => Boolean(document.fullscreenElement), () => false);
  const supported = useSyncExternalStore(
    () => () => undefined,
    () => typeof document.documentElement.requestFullscreen === "function",
    () => false,
  );
  const toggle = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    } catch {
      // Some browsers (iPhone Safari) don't allow page fullscreen; ignore.
    }
  }, []);
  return { isFullscreen, supported, toggle };
}

const ACTIVITY_EVENTS = ["pointerdown", "keydown", "touchstart", "wheel"] as const;
export const IDLE_WARNING_SECONDS = 10;

/**
 * Calls `onIdle` after `seconds` without interaction, showing a countdown
 * warning for the last IDLE_WARNING_SECONDS. Paused while `paused` is true
 * (e.g. during a capture countdown).
 */
export function useIdleReset(opts: { enabled: boolean; seconds: number; paused: boolean; onIdle: () => void }) {
  const { enabled, seconds, paused, onIdle } = opts;
  const [remaining, setRemaining] = useState<number | null>(null);
  const lastActive = useRef(0);
  const onIdleRef = useRef(onIdle);
  useEffect(() => {
    onIdleRef.current = onIdle;
  });

  const poke = useCallback(() => {
    lastActive.current = Date.now();
    setRemaining(null);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    lastActive.current = Date.now();
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, poke, { passive: true }));
    const tick = setInterval(() => {
      if (paused) {
        lastActive.current = Date.now();
        return;
      }
      const left = seconds - Math.floor((Date.now() - lastActive.current) / 1000);
      if (left <= 0) {
        lastActive.current = Date.now();
        setRemaining(null);
        onIdleRef.current();
      } else {
        setRemaining(left <= IDLE_WARNING_SECONDS ? left : null);
      }
    }, 500);
    return () => {
      clearInterval(tick);
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, poke));
    };
  }, [enabled, seconds, paused, poke]);

  return { remaining, poke };
}
