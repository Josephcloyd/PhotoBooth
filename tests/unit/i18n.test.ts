import { describe, expect, test } from "vitest";
import { DICTIONARIES, format, isLang, translate } from "@/lib/i18n/booth";

describe("booth translations", () => {
  test("Taglish covers every English key with non-empty text", () => {
    for (const key of Object.keys(DICTIONARIES.en) as Array<keyof typeof DICTIONARIES.en>) {
      expect(DICTIONARIES.tl[key], key).toBeTruthy();
    }
  });

  test("placeholders match between languages", () => {
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");
    for (const key of Object.keys(DICTIONARIES.en) as Array<keyof typeof DICTIONARIES.en>) {
      expect(ph(DICTIONARIES.tl[key]), key).toBe(ph(DICTIONARIES.en[key]));
    }
  });

  test("format fills placeholders and leaves unknown ones visible", () => {
    expect(format("Shot {n} of {total}", { n: 2, total: 4 })).toBe("Shot 2 of 4");
    expect(format("Hi {name}")).toBe("Hi {name}");
  });

  test("translate picks the language", () => {
    expect(translate("tl", "cam.shotOf", { n: 1, total: 4 })).toBe("Kuha 1 sa 4");
    expect(translate("en", "cam.start")).toBe("Start");
  });

  test("isLang guards stored values", () => {
    expect(isLang("tl")).toBe(true);
    expect(isLang("fr")).toBe(false);
    expect(isLang(null)).toBe(false);
  });
});
