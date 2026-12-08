import { describe, expect, it } from "vitest";
import { getCalculatorContent, getLocalizedCalculators } from "@/content/calculators/loader";
import { searchItems } from "@/lib/calculators/registry";
import { localeAlternates } from "@/lib/i18n/alternates";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { isLocale, isRtlLocale, locales } from "@/lib/i18n/locales";

/**
 * Multilingual tests (Section G): four locales, RTL for Urdu and
 * Arabic, translated titles/content everywhere — no English
 * leftovers in the footer, category cards, search results, related
 * links or the homepage FAQ list.
 */
describe("locales", () => {
  it("has exactly the four launched locales", () => {
    expect([...locales]).toEqual(["en", "ur", "hi", "ar"]);
  });

  it("marks Urdu and Arabic as right-to-left only", () => {
    expect(isRtlLocale("ur")).toBe(true);
    expect(isRtlLocale("ar")).toBe(true);
    expect(isRtlLocale("en")).toBe(false);
    expect(isRtlLocale("hi")).toBe(false);
  });

  it("accepts all four locales and rejects the rest", () => {
    for (const l of ["en", "ur", "hi", "ar"]) expect(isLocale(l)).toBe(true);
    for (const l of ["fr", "de", "es", "EN", ""]) expect(isLocale(l)).toBe(false);
  });

  it("hreflang covers every locale plus x-default", () => {
    const alt = localeAlternates("https://example.com", "/age-calculator");
    expect(alt).toEqual({
      en: "https://example.com/en/age-calculator",
      ur: "https://example.com/ur/age-calculator",
      hi: "https://example.com/hi/age-calculator",
      ar: "https://example.com/ar/age-calculator",
      "x-default": "https://example.com/en/age-calculator",
    });
  });
});

describe("dictionaries", () => {
  it("every locale has the same keys as English", () => {
    const keys = (o: unknown, prefix = ""): string[] => {
      if (o && typeof o === "object" && !Array.isArray(o)) {
        return Object.entries(o).flatMap(([k, v]) => [
          prefix ? `${prefix}.${k}` : k,
          ...keys(v, prefix ? `${prefix}.${k}` : k),
        ]);
      }
      return [];
    };
    const enKeys = keys(getDictionary("en")).sort();
    for (const locale of ["ur", "hi", "ar"] as const) {
      expect(keys(getDictionary(locale)).sort()).toEqual(enKeys);
    }
  });

  it("keeps the {count}/{names} placeholders in every language", () => {
    for (const locale of ["en", "ur", "hi", "ar"] as const) {
      const d = getDictionary(locale);
      expect(d.home.faq3a).toContain("{count}");
      expect(d.home.faq3a).toContain("{names}");
      expect(d.home.calculatorsCount).toContain("{count}");
    }
  });

  it("has translated category names in every language", () => {
    expect(getDictionary("ur").categories["age-date"].title).toBe("عمر اور تاریخ");
    expect(getDictionary("hi").categories.finance.title).toBe("वित्त");
    expect(getDictionary("ar").categories.health.title).toBe("الصحة");
  });
});

describe("translated calculator content", () => {
  it("returns the translated title per locale", () => {
    expect(getCalculatorContent("age-calculator", "ur").title).toBe("عمر کیلکولیٹر");
    expect(getCalculatorContent("age-calculator", "hi").title).toBe("उम्र कैलकुलेटर");
    expect(getCalculatorContent("bmi-calculator", "ar").title).toBe("حاسبة مؤشر كتلة الجسم");
    expect(getCalculatorContent("age-calculator", "en").title).toBe("Age Calculator");
  });

  it("throws for an unknown slug instead of rendering nothing", () => {
    expect(() => getCalculatorContent("nope-calculator", "en")).toThrow("Unknown calculator slug");
  });

  it("localises all 14 calculators, with titles that differ from English", () => {
    for (const locale of ["ur", "hi", "ar"] as const) {
      const items = getLocalizedCalculators(locale);
      expect(items).toHaveLength(14);
      expect(items.every((c) => c.status === "live")).toBe(true);
      for (const item of items) {
        expect(item.title.length).toBeGreaterThan(0);
        expect(item.title).not.toBe(getCalculatorContent(item.slug, "en").title);
        // The translated title is itself a search keyword.
        expect(item.keywords).toContain(item.title);
      }
    }
  });
});

describe("localised search", () => {
  it("finds a calculator by its translated name", () => {
    const ur = getLocalizedCalculators("ur");
    expect(searchItems(ur, "عمر").map((c) => c.slug)).toContain("age-calculator");
    const hi = getLocalizedCalculators("hi");
    expect(searchItems(hi, "बीएमआई").map((c) => c.slug)).toContain("bmi-calculator");
    const ar = getLocalizedCalculators("ar");
    expect(searchItems(ar, "الزكاة").map((c) => c.slug)).toContain("zakat-calculator");
  });

  it("still finds a calculator by its English keyword on a translated page", () => {
    const ur = getLocalizedCalculators("ur");
    expect(searchItems(ur, "emi").map((c) => c.slug)).toContain("loan-calculator");
    expect(searchItems(ur, "zakat").map((c) => c.slug)).toContain("zakat-calculator");
  });

  it("empty query returns the whole localised list", () => {
    expect(searchItems(getLocalizedCalculators("ar"), "").length).toBe(14);
  });
});
