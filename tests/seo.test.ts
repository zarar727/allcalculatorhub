import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import nextConfig from "../next.config";
import sitemap from "@/app/sitemap";
import { getLiveCalculators } from "@/lib/calculators/registry";

/**
 * SEO regression guards (audit 2026-12-25): Google indexed the legacy
 * /calculators/<slug>/ pattern, which 404'd while Search Console
 * showed it as top pages. These tests keep the permanent redirects,
 * sitemap lastmod dates and meta-description lengths from regressing.
 */

describe("legacy /calculators/ redirects", () => {
  it("permanent-redirects every live slug, plain and per-locale", async () => {
    const redirects = await nextConfig.redirects!();
    const plain = redirects.find((r) => r.source.startsWith("/calculators/:slug"));
    const localised = redirects.find((r) =>
      r.source.startsWith("/:locale(en|ur|hi|ar)/calculators/:slug"),
    );
    expect(plain?.destination).toBe("/en/:slug");
    expect(plain?.permanent).toBe(true);
    expect(localised?.destination).toBe("/:locale/:slug");
    expect(localised?.permanent).toBe(true);
    for (const calc of getLiveCalculators()) {
      expect(plain?.source).toContain(calc.slug);
      expect(localised?.source).toContain(calc.slug);
    }
    // No catch-all: unknown slugs must still 404.
    expect(plain?.source).not.toContain(":slug*");
    expect(plain?.source).not.toContain(":path");
  });
});

describe("sitemap", () => {
  it("lists 88 URLs, every one with an honest lastmod date", () => {
    const entries = sitemap();
    expect(entries.length).toBe(88);
    for (const entry of entries) {
      expect(entry.lastModified).toBeTruthy();
      expect(String(entry.lastModified)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});

describe("meta descriptions", () => {
  it("calculator content descriptions fit 160 characters", () => {
    const dir = path.resolve(__dirname, "../src/content/calculators");
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts"))) {
      const text = readFileSync(path.join(dir, file), "utf8");
      const match = text.match(/description:\s*"([^"]*)"/);
      if (match) expect(match[1].length, file).toBeLessThanOrEqual(160);
    }
  });

  it("homepage and info-page descriptions fit 160 characters", () => {
    for (const locale of ["en", "ur", "hi", "ar"]) {
      const dict = JSON.parse(
        readFileSync(
          path.resolve(__dirname, `../src/lib/i18n/${locale}.json`),
          "utf8",
        ),
      );
      expect(dict.site.description.length, locale).toBeLessThanOrEqual(160);
      for (const page of ["about", "contact", "privacy", "terms", "disclaimer"]) {
        expect(dict[page].description.length, `${locale}/${page}`).toBeLessThanOrEqual(160);
      }
    }
  });
});
