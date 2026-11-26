"use client";

import { getFilter, type FilterId } from "./index";

/**
 * Applies a filter to ImageData in a Web Worker, falling back to the main
 * thread if workers aren't available. Resolves with new ImageData.
 */

interface Pending {
  resolve: (buf: ArrayBuffer) => void;
  reject: (err: Error) => void;
}

let worker: Worker | null = null;
let workerBroken = false;
let nextId = 1;
const pending = new Map<number, Pending>();

function getWorker(): Worker | null {
  if (workerBroken || typeof Worker === "undefined") return null;
  if (worker) return worker;
  try {
    worker = new Worker(new URL("./filter.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (e: MessageEvent<{ id: number; ok: boolean; buffer?: ArrayBuffer; error?: string }>) => {
      const job = pending.get(e.data.id);
      if (!job) return;
      pending.delete(e.data.id);
      if (e.data.ok && e.data.buffer) job.resolve(e.data.buffer);
      else job.reject(new Error(e.data.error ?? "filter failed"));
    };
    worker.onerror = () => {
      // Worker failed to load or crashed: fail pending jobs and use the main thread from now on.
      workerBroken = true;
      worker?.terminate();
      worker = null;
      pending.forEach((job) => job.reject(new Error("worker unavailable")));
      pending.clear();
    };
    return worker;
  } catch {
    workerBroken = true;
    return null;
  }
}

function applyHere(filterId: FilterId, img: ImageData, seed: number): ImageData {
  const out = getFilter(filterId).apply(img, { seed });
  return new ImageData(new Uint8ClampedArray(out.data), img.width, img.height);
}

export async function runFilter(filterId: FilterId, img: ImageData, seed: number): Promise<ImageData> {
  if (filterId === "normal") return img;
  const w = getWorker();
  if (!w) return applyHere(filterId, img, seed);
  const id = nextId++;
  // Copy so a failed transfer never leaves the caller with a detached buffer.
  const copy = img.data.slice().buffer;
  try {
    const buffer = await new Promise<ArrayBuffer>((resolve, reject) => {
      pending.set(id, { resolve, reject });
      w.postMessage({ id, filterId, width: img.width, height: img.height, seed, buffer: copy }, [copy]);
    });
    return new ImageData(new Uint8ClampedArray(buffer), img.width, img.height);
  } catch {
    return applyHere(filterId, img, seed);
  }
}
