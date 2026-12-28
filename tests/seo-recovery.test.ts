import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { categories, getCalculatorsByCategory, getLiveCalculators } from "@/lib/calculators/registry";
import { getLocalizedCalculators } from "@/content/calculators/loader";
import { getCalculatorContent } from "@/content/calculators/loader";
import type { Locale } from "@/lib/i18n/locales";

const locales: Locale[] = ["en", "ur", "hi", "ar"];
const priority = [
  "percentage-calculator",
  "scientific-calculator",
  "age-calculator",
  "cgpa-calculator",
  "marks-percentage-calculator",
  "zakat-calculator",
];

describe("SEO recovery — one registry count everywhere", () => {
  it("16 live calculators; categories sum to the same total in every locale", () => {
    expect(getLiveCalculators()).toHaveLength(16);
    const categoryTotal = categories.reduce(
      (sum, cat) => sum + getCalculatorsByCategory(cat.id).filter((c) => c.status === "live").length,
      0,
    );
    expect(categoryTotal).toBe(16);
    for (const locale of locales) {
      const live = getLocalizedCalculators(locale).filter((c) => c.status === "live");
      expect(live, locale).toHaveLength(16);
      expect(live.map((c) => c.slug), locale).toContain("cgpa-calculator");
      expect(live.map((c) => c.slug), locale).toContain("marks-percentage-calculator");
    }
  });

  it("About page uses registry placeholders, never a hardcoded count/list", () => {
    for (const locale of locales) {
      const dict = JSON.parse(
        readFileSync(path.resolve(__dirname, `../src/lib/i18n/${locale}.json`), "utf8"),
      );
      const text = JSON.stringify(dict.about);
      expect(text, locale).toContain("{count}");
      expect(text, locale).toContain("{names}");
      expect(text.toLowerCase(), locale).not.toContain("fourteen");
    }
  });

  it("priority pages have a search-result seoTitle in all 4 languages", () => {
    for (const slug of priority) {
      for (const locale of locales) {
        const content = getCalculatorContent(slug, locale);
        expect(content.seoTitle, `${locale}/${slug}`).toBeTruthy();
        // Layout appends " | AllCalcHub" (13 chars).
        expect((content.seoTitle ?? "").length, `${locale}/${slug}`).toBeLessThanOrEqual(48);
        expect(content.description.length, `${locale}/${slug}`).toBeLessThanOrEqual(160);
      }
    }
  });
});
