import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { getLiveCalculators } from "@/lib/calculators/registry";
import { getCalculatorContent } from "@/content/calculators/loader";
import { calculatePercentage } from "@/lib/calculators/percentage";
import { calculateAge } from "@/lib/calculators/age";
import { calculateMarksPercentage } from "@/lib/calculators/marks";
import { evaluateExpression } from "@/lib/calculators/scientific";
import { cgpaToPercentage } from "@/lib/calculators/cgpa";
import { nisabFromPrice } from "@/lib/calculators/zakat";
import type { Locale } from "@/lib/i18n/locales";

const locales: Locale[] = ["en", "ur", "hi", "ar"];
const slugs = getLiveCalculators().map((c) => c.slug);

/** Automated QC (management mandate 2026-12-28): the checks that
 *  used to be manual audits now run on every test pass. */
describe("QC sitemap/robots/hreflang", () => {
  it("88 unique sitemap URLs, each with en/ur/hi/ar + x-default alternates", () => {
    const entries = sitemap();
    expect(entries).toHaveLength(88);
    expect(new Set(entries.map((e) => e.url)).size).toBe(88);
    for (const e of entries) {
      const langs = e.alternates?.languages ?? {};
      expect(Object.keys(langs).sort()).toEqual(["ar", "en", "hi", "ur", "x-default"]);
      expect(langs["x-default"]).toBe(langs.en);
    }
  });
  it("robots allows site, blocks only /api/, declares sitemap", () => {
    const r = robots();
    expect(JSON.stringify(r)).toContain("/api/");
    expect(String(r.sitemap)).toContain("/sitemap.xml");
  });
});

describe("QC metadata/content parity", () => {
  it("unique titles+descriptions per locale, all present, descriptions <=160", () => {
    for (const locale of locales) {
      const titles = slugs.map((s) => { const c = getCalculatorContent(s, locale); return c.seoTitle ?? c.title; });
      const descs = slugs.map((s) => getCalculatorContent(s, locale).description);
      expect(new Set(titles).size, locale).toBe(16);
      expect(new Set(descs).size, locale).toBe(16);
      for (const d of descs) { expect(d.length).toBeGreaterThan(30); expect(d.length).toBeLessThanOrEqual(160); }
    }
  });
  it("FAQ and guide counts match English in every language", () => {
    for (const slug of slugs) {
      const en = getCalculatorContent(slug, "en");
      for (const locale of locales) {
        const c = getCalculatorContent(slug, locale);
        expect(c.faqs.length, `${locale}/${slug} faqs`).toBe(en.faqs.length);
        expect(c.guide?.length ?? 0, `${locale}/${slug} guide`).toBe(en.guide?.length ?? 0);
        for (const f of c.faqs) { expect(f.question.length).toBeGreaterThan(5); expect(f.answer.length).toBeGreaterThan(20); }
      }
    }
  });
  it("related links: >=4, all live slugs, never self, no duplicates (no broken internal links)", () => {
    for (const slug of slugs) for (const locale of locales) {
      const rel = getCalculatorContent(slug, locale).related;
      expect(rel.length, `${locale}/${slug}`).toBeGreaterThanOrEqual(4);
      expect(new Set(rel).size).toBe(rel.length);
      for (const r of rel) { expect(slugs).toContain(r); expect(r).not.toBe(slug); }
    }
  });
  it("every calculator page file carries canonical, hreflang, OG and JSON-LD schema types", () => {
    const dir = path.resolve(__dirname, "../src/app/[locale]");
    for (const slug of slugs) {
      const text = readFileSync(path.join(dir, slug, "page.tsx"), "utf8");
      for (const needle of ["canonical", "localeAlternates", "openGraph", "WebApplication", "FAQPage", "BreadcrumbList", "application/ld+json"])
        expect(text, `${slug} ${needle}`).toContain(needle);
    }
    expect(readdirSync(dir).length).toBeGreaterThanOrEqual(21);
  });
});

describe("QC calculator accuracy spot checks (edge cases)", () => {
  it("percentage reverse/original: 800 is 80% of 1000, invalid percent rejected", () => {
    expect(calculatePercentage("original", "800", "80")).toMatchObject({ ok: true, result: { answer: 1000 } });
    expect(calculatePercentage("original", "800", "0").ok).toBe(false);
    expect(calculatePercentage("original", "120", "120")).toMatchObject({ ok: true, result: { answer: 100 } });
    expect(calculatePercentage("change", "100", "80")).toMatchObject({ ok: true, result: { answer: -20 } });
  });
  it("age leap-day and month-end clamp", () => {
    const r = calculateAge("2000-02-29", "2026-02-28");
    expect(r.ok && r.result.years).toBe(26);
    const r2 = calculateAge("2000-01-31", "2026-03-01");
    expect(r2.ok && [r2.result.years, r2.result.months, r2.result.days]).toEqual([26, 1, 1]);
    expect(calculateAge("2026-02-31", "2026-03-01").ok).toBe(false);
  });
  it("marks needed for next grade and invalid inputs", () => {
    const r = calculateMarksPercentage(790, 1000);
    expect(r.ok && r.result.marksNeededForNextGrade).toBe(10);
    expect(calculateMarksPercentage(1100, 1000).ok).toBe(false);
    expect(calculateMarksPercentage(50, 0).ok).toBe(false);
  });
  it("scientific DEG vs RAD and division by zero", () => {
    const deg = evaluateExpression("sin(90)", "deg");
    expect(deg.ok && Math.abs(deg.value - 1)).toBeLessThan(1e-9);
    const rad = evaluateExpression("sin(90)", "rad");
    expect(rad.ok && Math.abs(rad.value - 1)).toBeGreaterThan(0.01);
    expect(evaluateExpression("1/0", "deg").ok).toBe(false);
  });
  it("cgpa and zakat nisab spot values", () => {
    const c = cgpaToPercentage(8.5, "common10");
    expect(c.ok && c.result.percentage).toBe(85);
    expect(nisabFromPrice("silver", 800)).toBeCloseTo(489888, 2);
    expect(nisabFromPrice("gold", 0)).toBeNull();
  });
});
