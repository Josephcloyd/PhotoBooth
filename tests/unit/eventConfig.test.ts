import { describe, expect, test } from "vitest";
import {
  DEFAULT_IDLE_SECONDS,
  eventCaption,
  eventDateLine,
  normalizeHashtag,
  parseEventParams,
  toEventQuery,
  type EventConfig,
} from "@/lib/event/config";

const params = (q: string) => new URLSearchParams(q);

describe("event config from the URL", () => {
  test("returns null when event mode is off", () => {
    expect(parseEventParams(params("template=harana"))).toBeNull();
  });

  test("parses a full event link", () => {
    const cfg = parseEventParams(params("event=1&name=Maria%27s%2018th&tag=MariaAt18&credit=BY%3A%20GETLAUNCH.PH&idle=120"));
    expect(cfg).toEqual({ name: "Maria's 18th", hashtag: "#MariaAt18", topLine: "BY: GETLAUNCH.PH", idleSeconds: 120 });
  });

  test("template and layout in old links are ignored: guests choose their own", () => {
    const cfg = parseEventParams(params("event=1&template=harana&layout=4-portrait&idle=5"));
    expect(cfg).toEqual({ name: "", hashtag: "", topLine: "", idleSeconds: DEFAULT_IDLE_SECONDS });
  });

  test("credit line strips markup and is length-capped", () => {
    expect(parseEventParams(params("event=1&credit=<b>BY: GETLAUNCH.PH</b>"))?.topLine).toBe("bBY: GETLAUNCH.PH/b");
    expect(parseEventParams(params(`event=1&credit=${"x".repeat(80)}`))?.topLine.length).toBeLessThanOrEqual(32);
  });

  test("trims and caps the event name", () => {
    const cfg = parseEventParams(params(`event=1&name=${"  x".repeat(40)}`));
    expect(cfg?.name.length).toBeLessThanOrEqual(40);
    expect(cfg?.name.startsWith(" ")).toBe(false);
  });

  test("round-trips through toEventQuery", () => {
    const cfg: EventConfig = { name: "Ana & Ben", hashtag: "#AnaBen2026", topLine: "BY: GETLAUNCH.PH", idleSeconds: 60 };
    expect(parseEventParams(new URLSearchParams(toEventQuery(cfg)))).toEqual(cfg);
  });
});

describe("hashtags", () => {
  test.each([
    ["MariaAt18", "#MariaAt18"],
    ["#Maria At 18!", "#MariaAt18"],
    ["##double", "#double"],
    ["", ""],
    ["!!!", ""],
    ["Kasal_ni_Ana", "#Kasal_ni_Ana"],
  ])("%s → %s", (input, out) => {
    expect(normalizeHashtag(input)).toBe(out);
  });

  test("caps length", () => {
    expect(normalizeHashtag("a".repeat(80)).length).toBeLessThanOrEqual(31);
  });
});

describe("strip text", () => {
  const cfg: EventConfig = { name: "Maria's 18th", hashtag: "#MariaAt18", topLine: "", idleSeconds: 60 };

  test("caption: guest text wins, then event name, then template default", () => {
    expect(eventCaption(cfg, "Barkada!")).toBe("Barkada!");
    expect(eventCaption(cfg, "  ")).toBe("Maria's 18th");
    expect(eventCaption(null, "")).toBe("");
  });

  test("date line combines hashtag and date", () => {
    expect(eventDateLine(cfg, "Nov 2026")).toBe("#MariaAt18 · Nov 2026");
    expect(eventDateLine(cfg, null)).toBe("#MariaAt18");
    expect(eventDateLine(null, "Nov 2026")).toBe("Nov 2026");
    expect(eventDateLine({ ...cfg, hashtag: "" }, null)).toBeNull();
  });
});

import { gifFrameSize, GIF_MAX_SIDE } from "@/lib/ecopy/gif";

describe("GIF frame size", () => {
  test("landscape slots use the full width and keep the slot aspect", () => {
    const f = gifFrameSize(510, 327);
    expect(f.w).toBe(GIF_MAX_SIDE);
    expect(f.w / f.photoH).toBeCloseTo(510 / 327, 1);
    expect(f.h).toBeGreaterThan(f.photoH);
  });
  test("portrait slots are capped by height side", () => {
    const f = gifFrameSize(400, 600);
    expect(f.w).toBeLessThan(GIF_MAX_SIDE);
    expect(f.photoH).toBeLessThanOrEqual(GIF_MAX_SIDE + 1);
  });
});
