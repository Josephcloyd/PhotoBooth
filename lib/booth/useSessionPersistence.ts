"use client";

import { useEffect, useRef, useState, type Dispatch } from "react";
import type { BoothAction, BoothState } from "./reducer";
import { clearSession, loadSession, saveSession } from "./sessionStore";

const SAVE_DEBOUNCE_MS = 600;

/**
 * Offers to resume a saved strip, then keeps the current one saved.
 * Nothing is written or cleared until the resume question is answered,
 * so a page load can never wipe a session the guest wanted back.
 */
export function useSessionPersistence(state: BoothState, dispatch: Dispatch<BoothAction>, enabled: boolean) {
  const [resumable, setResumable] = useState<BoothState | null>(null);
  const [decided, setDecided] = useState(false);
  const checked = useRef(false);

  useEffect(() => {
    if (checked.current) return;
    checked.current = true;
    if (!enabled) {
      void clearSession().finally(() => setDecided(true));
      return;
    }
    let alive = true;
    loadSession()
      .then((saved) => {
        if (!alive) return;
        if (saved) setResumable(saved);
        else setDecided(true);
      })
      .catch(() => alive && setDecided(true));
    return () => {
      alive = false;
    };
  }, [enabled]);

  const hasPhotos = state.photos.some((p) => p !== null);
  useEffect(() => {
    if (!decided || !enabled) return;
    const t = setTimeout(() => {
      // Storage can fail (private browsing, quota). The booth still works without it.
      void (hasPhotos ? saveSession(state) : clearSession()).catch(() => undefined);
    }, SAVE_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [state, hasPhotos, decided, enabled]);

  return {
    resumable,
    resume: () => {
      if (resumable) dispatch({ type: "restore", state: resumable });
      setResumable(null);
      setDecided(true);
    },
    discard: () => {
      setResumable(null);
      setDecided(true);
      void clearSession();
    },
  };
}
