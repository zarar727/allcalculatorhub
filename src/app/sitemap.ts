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
 * calculator page: 2026-12-28. Guides for the remaining 7
 * calculators (BMI/Compound/Discount/GPA/Loan/Salary/VAT),
 * percentage sentence frame in ur/hi/ar, section labels in all
 * languages, seoTitles and GA4 interaction events: 2027-01-01.
 * NOTE: if this build is deployed after 2027-01-01, bump the
 * 2027-01-01 dates below to the real deploy date — lastmod must
 * stay honest.
 */
const DEFAULT_LAST_MOD = "2026-12-21";
const lastModBySlug: Record<string, string> = {
  "age-calculator": "2027-01-01",
  "percentage-calculator": "2027-01-01",
  "bmi-calculator": "2027-01-01",
  "loan-calculator": "2027-01-01",
  "compound-interest-calculator": "2027-01-01",
  "discount-calculator": "2027-01-01",
  "gpa-calculator": "2027-01-01",
  "date-calculator": "2027-01-01",
  "salary-calculator": "2027-01-01",
  "scientific-calculator": "2027-01-01",
  "unit-converter": "2027-01-01",
  "vat-gst-calculator": "2027-01-01",
  "zakat-calculator": "2027-01-01",
  "bill-split-calculator": "2027-01-01",
  "marks-percentage-calculator": "2027-01-01",
  "cgpa-calculator": "2027-01-01",
};

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    entries.push({
      url: `${base}/${locale}`,
      lastModified: "2027-01-01",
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
        lastModified: page === "about" ? "2026-12-28" : page === "contact" || page === "privacy" ? "2027-01-01" : "2026-12-25",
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
