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

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];
  for (const locale of locales) {
    entries.push({
      url: `${base}/${locale}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
      alternates: { languages: localeAlternates(base, "") },
    });
    for (const calc of getLiveCalculators()) {
      entries.push({
        url: `${base}/${locale}/${calc.slug}`,
        lastModified: now,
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
        lastModified: now,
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
