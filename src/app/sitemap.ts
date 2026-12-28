import type { MetadataRoute } from "next";
import { getLiveCalculators } from "@/lib/calculators/registry";
import { localeAlternates } from "@/lib/i18n/alternates";
import { locales } from "@/lib/i18n/locales";
import { getSiteUrl } from "@/lib/site";

/**
 * Sitemap: one entry per live page, per locale.
 * Coming-soon calculators have no page, so they are NOT listed —
 * a sitemap must never advertise URLs that do not exist.
 * Info pages (about, contact, privacy, terms, disclaimer) are
 * included too — they are real pages with their own URLs.
 */
const infoPages = ["about", "contact", "privacy", "terms", "disclaimer"];

/**
 * Honest lastmod dates: when each page's content last really changed.
 * Never fake-fresh — update the date here only when that page changes.
 * Default: 2026-12-21 ("| AllCalcHub" titles went live site-wide).
 * Money calculators: 2026-12-22 currency auto-detect. Marks: added
 * 2026-12-22. CGPA + homepage listing + GPA/Percentage internal links
 * + trimmed meta descriptions: 2026-12-25. Percentage fix +
 * Global Zakat: 2026-12-27. Deep guides (Age/Date/Scientific/
 * Unit/Bill/Percentage) + expanded related links on every
 * calculator page: 2026-12-28.
 */
const DEFAULT_LAST_MOD = "2026-12-21";
const lastModBySlug: Record<string, string> = {
  "age-calculator": "2026-12-28",
  "percentage-calculator": "2026-12-28",
  "bmi-calculator": "2026-12-28",
  "loan-calculator": "2026-12-28",
  "compound-interest-calculator": "2026-12-28",
  "discount-calculator": "2026-12-28",
  "gpa-calculator": "2026-12-28",
  "date-calculator": "2026-12-28",
  "salary-calculator": "2026-12-28",
  "scientific-calculator": "2026-12-28",
  "unit-converter": "2026-12-28",
  "vat-gst-calculator": "2026-12-28",
  "zakat-calculator": "2026-12-28",
  "bill-split-calculator": "2026-12-28",
  "marks-percentage-calculator": "2026-12-28",
  "cgpa-calculator": "2026-12-28",
};

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    entries.push({
      url: `${base}/${locale}`,
      lastModified: "2026-12-25",
      changeFrequency: "weekly",
      priority: 1,
      alternates: { languages: localeAlternates(base, "") },
    });
    for (const calc of getLiveCalculators()) {
      entries.push({
        url: `${base}/${locale}/${calc.slug}`,
        lastModified: lastModBySlug[calc.slug] ?? DEFAULT_LAST_MOD,
        changeFrequency: "monthly",
        priority: 0.9,
        alternates: {
          languages: localeAlternates(base, `/${calc.slug}`),
        },
      });
    }
    for (const page of infoPages) {
      entries.push({
        url: `${base}/${locale}/${page}`,
        lastModified: page === "about" ? "2026-12-28" : "2026-12-25",
        changeFrequency: "monthly",
        priority: 0.5,
        alternates: {
          languages: localeAlternates(base, `/${page}`),
        },
      });
    }
  }
  return entries;
}
