/**
 * Event (kiosk) mode settings. Everything except the logo travels in the
 * URL, so a host can set up once and share/bookmark the link. Template and
 * layout are deliberately NOT part of it: each guest picks their own after
 * the host starts event mode.
 */
export interface EventConfig {
  name: string;
  hashtag: string;
  /** Small credit line at the top of every strip, e.g. "BY: GETLAUNCH.PH". */
  topLine: string;
  idleSeconds: number;
}

export const IDLE_OPTIONS = [30, 60, 120, 300] as const;
export const DEFAULT_IDLE_SECONDS = 60;
export const MAX_EVENT_NAME = 40;
export const MAX_HASHTAG = 30;
export const MAX_TOP_LINE = 32;

/** Keeps the credit line to plain printable text. */
export function cleanTopLine(input: string): string {
  return input
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N} .:,&@'\-/]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TOP_LINE)
    .trim();
}

/** "#Maria At 18!" → "#MariaAt18". Letters, digits and underscores only. */
export function normalizeHashtag(input: string): string {
  const body = input.normalize("NFKC").replace(/[^\p{L}\p{N}_]/gu, "").slice(0, MAX_HASHTAG);
  return body ? `#${body}` : "";
}

export function cleanEventName(input: string): string {
  return input.replace(/\s+/g, " ").trim().slice(0, MAX_EVENT_NAME).trim();
}

type ParamSource = Pick<URLSearchParams, "get">;

export function parseEventParams(params: ParamSource): EventConfig | null {
  if (params.get("event") !== "1") return null;
  const idle = Number(params.get("idle"));
  return {
    name: cleanEventName(params.get("name") ?? ""),
    hashtag: normalizeHashtag(params.get("tag") ?? ""),
    topLine: cleanTopLine(params.get("credit") ?? ""),
    idleSeconds: (IDLE_OPTIONS as readonly number[]).includes(idle) ? idle : DEFAULT_IDLE_SECONDS,
  };
}

export function toEventQuery(cfg: EventConfig): string {
  const q = new URLSearchParams({ event: "1" });
  if (cfg.name) q.set("name", cfg.name);
  if (cfg.hashtag) q.set("tag", cfg.hashtag.replace(/^#/, ""));
  if (cfg.topLine) q.set("credit", cfg.topLine);
  q.set("idle", String(cfg.idleSeconds));
  return q.toString();
}

/** Caption on the strip: guest's own text, else the event name. Empty = template default. */
export function eventCaption(cfg: EventConfig | null, guestCaption: string): string {
  if (guestCaption.trim()) return guestCaption;
  return cfg?.name ?? "";
}

/** Small line under the caption: "#Hashtag · Nov 2026". */
export function eventDateLine(cfg: EventConfig | null, date: string | null): string | null {
  const parts = [cfg?.hashtag, date].filter((s): s is string => Boolean(s));
  return parts.length ? parts.join(" · ") : null;
}
