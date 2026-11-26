"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { playBeep, playShutter, primeAudio } from "./sound";

export const COUNTDOWN_OPTIONS = [3, 5, 10] as const;
export type CountdownSeconds = (typeof COUNTDOWN_OPTIONS)[number];

const PAUSE_BETWEEN_SHOTS_MS = 900;
const FLASH_MS = 380;

class Cancelled extends Error {}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new Cancelled());
    const t = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new Cancelled());
    }, { once: true });
  });
}

interface SequenceOptions {
  seconds: CountdownSeconds;
  sound: boolean;
  /** Takes the shot for slot `index`. Throwing stops the sequence. */
  capture: (index: number) => void;
  onDone: () => void;
  onError: (message: string) => void;
}

/** Countdown → flash → shutter → capture, repeated for each target slot. */
export function useCaptureSequence({ seconds, sound, capture, onDone, onError }: SequenceOptions) {
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [flash, setFlash] = useState(0);
  const [current, setCurrent] = useState<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const latest = useRef({ capture, onDone, onError, sound });

  useEffect(() => {
    latest.current = { capture, onDone, onError, sound };
  });

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  useEffect(() => () => abortRef.current?.abort(), []);

  const start = useCallback(
    async (targets: readonly number[]) => {
      if (!targets.length || abortRef.current) return;
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      if (latest.current.sound) primeAudio();
      setRunning(true);
      try {
        for (let k = 0; k < targets.length; k++) {
          setCurrent(targets[k]);
          for (let n: number = seconds; n >= 1; n--) {
            setCount(n);
            if (latest.current.sound) playBeep(n === 1);
            await wait(1000, ctrl.signal);
          }
          setCount(null);
          setFlash((f) => f + 1);
          if (latest.current.sound) playShutter();
          latest.current.capture(targets[k]);
          await wait(k < targets.length - 1 ? PAUSE_BETWEEN_SHOTS_MS : FLASH_MS, ctrl.signal);
        }
        latest.current.onDone();
      } catch (err: unknown) {
        if (!(err instanceof Cancelled)) {
          latest.current.onError(err instanceof Error ? err.message : "Something went wrong while taking the photo.");
        }
      } finally {
        abortRef.current = null;
        setRunning(false);
        setCount(null);
        setCurrent(null);
      }
    },
    [seconds],
  );

  return { running, count, flash, current, start, cancel };
}
