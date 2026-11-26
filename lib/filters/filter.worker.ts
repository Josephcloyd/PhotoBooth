/// Runs the pure pixel filters off the main thread so the page stays responsive.
import { getFilter } from "./index";

interface FilterRequest {
  id: number;
  filterId: string;
  width: number;
  height: number;
  seed: number;
  buffer: ArrayBuffer;
}

interface WorkerScope {
  onmessage: ((e: MessageEvent<FilterRequest>) => void) | null;
  postMessage: (message: unknown, transfer: Transferable[]) => void;
}

const scope = self as unknown as WorkerScope;

scope.onmessage = (e) => {
  const { id, filterId, width, height, seed, buffer } = e.data;
  try {
    const out = getFilter(filterId).apply({ data: new Uint8ClampedArray(buffer), width, height }, { seed });
    const result = out.data.buffer as ArrayBuffer;
    scope.postMessage({ id, ok: true, buffer: result }, [result]);
  } catch (err: unknown) {
    scope.postMessage({ id, ok: false, error: err instanceof Error ? err.message : "filter failed" }, []);
  }
};
