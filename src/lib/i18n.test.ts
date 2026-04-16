import { describe, expect, it } from "vitest";

import { supportedLocales, toSupportedLocale } from "@/lib/i18n";
import settings from "../../project.inlang/settings.json";
import enMessages from "../../messages/en.json";
import plMessages from "../../messages/pl.json";

describe("i18n configuration", () => {
  it("keeps generated supported locales aligned with inlang settings", () => {
    expect([...supportedLocales]).toEqual(settings.locales);
  });

  it("keeps message catalogs aligned across all supported locales", () => {
    expect(Object.keys(plMessages).sort()).toEqual(Object.keys(enMessages).sort());
  });

  it("accepts only locales supported by Paraglide", () => {
    expect(toSupportedLocale("en")).toBe("en");
    expect(toSupportedLocale("pl")).toBe("pl");
    expect(toSupportedLocale("de")).toBeNull();
  });
});
