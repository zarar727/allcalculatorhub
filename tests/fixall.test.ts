import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import sitemap from "@/app/sitemap";
import { getLiveCalculators } from "@/lib/calculators/registry";
import { getCalculatorContent } from "@/content/calculators/loader";
import type { Locale } from "@/lib/i18n/locales";

/**
 * Fix-all cycle 2026-12-28 guards: deep guides on the six thin pages,
 * expanded internal linking (incl. the five discovered-not-indexed
 * pages), and honest sitemap lastmod for Percentage/Zakat.
 */
const GUIDED = [
  "age-calculator",
  "date-calculator",
  "scientific-calculator",
  "unit-converter",
  "bill-split-calculator",
  "percentage-calculator",
];
const LOCALES: Locale[] = ["en", "ur", "hi", "ar"];

describe("deep guides (fix-all 2026-12-28)", () => {
  it("every guided calculator has a real guide in all 4 languages", () => {
    for (const slug of GUIDED) {
      for (const locale of LOCALES) {
        const content = getCalculatorContent(slug, locale);
        expect(content, `${slug}/${locale}`).toBeTruthy();
        expect(content!.guide?.length, `${slug}/${locale} sections`).toBeGreaterThanOrEqual(3);
        const words = content!.guide!
          .flatMap((s) => [s.heading, ...s.paragraphs])
          .join(" ")
          .split(/\s+/).length;
        expect(words, `${slug}/${locale} guide words`).toBeGreaterThanOrEqual(300);
      }
    }
  });

  it("guides use no algebra-letter formulas", () => {
    for (const slug of GUIDED) {
      for (const locale of LOCALES) {
        const text = getCalculatorContent(slug, locale)!
          .guide!.flatMap((s) => s.paragraphs)
          .join(" ");
        expect(text, `${slug}/${locale}`).not.toMatch(/\b[XYZ]\s*[%×x=]/);
      }
    }
  });
});

describe("internal linking (fix-all 2026-12-28)", () => {
  it("every calculator links to 6 related calculators that exist", () => {
    const live = new Set(getLiveCalculators().map((c) => c.slug));
    for (const calc of getLiveCalculators()) {
      for (const locale of LOCALES) {
        const related = getCalculatorContent(calc.slug, locale)!.related;
        expect(related.length, `${calc.slug}/${locale}`).toBeGreaterThanOrEqual(6);
        for (const slug of related) {
          expect(live.has(slug), `${calc.slug} -> ${slug}`).toBe(true);
          expect(slug).not.toBe(calc.slug);
        }
      }
    }
  });

  it("the five discovered-not-indexed pages each get inbound related links", () => {
    // ar/hi Marks, en GPA, hi Discount, hi Salary (weekly report 2026-12-28)
    const targets = [
      "marks-percentage-calculator",
      "gpa-calculator",
      "discount-calculator",
      "salary-calculator",
    ];
    for (const target of targets) {
      for (const locale of LOCALES) {
        const inbound = getLiveCalculators().filter(
          (c) =>
            c.slug !== target &&
            getCalculatorContent(c.slug, locale)!.related.includes(target),
        ).length;
        expect(inbound, `${target}/${locale} inbound`).toBeGreaterThanOrEqual(5);
      }
    }
  });
});

describe("sitemap lastmod honesty (fix-all 2026-12-28)", () => {
  it("Percentage and Zakat lastmod are not older than their 2026-12-27 changes", () => {
    for (const entry of sitemap()) {
      if (entry.url.includes("percentage-calculator") || entry.url.includes("zakat-calculator")) {
        expect(String(entry.lastModified) >= "2026-12-27", entry.url).toBe(true);
      }
    }
  });

  it("guideTitle exists in every dictionary section that renders a guide", () => {
    for (const locale of LOCALES) {
      const dict = JSON.parse(
        readFileSync(path.resolve(__dirname, `../src/lib/i18n/${locale}.json`), "utf8"),
      );
      for (const section of ["age", "date", "scientific", "units", "bill", "percentage"]) {
        expect(dict[section].guideTitle, `${locale}/${section}`).toBeTruthy();
      }
    }
  });
});
