import type { MetadataRoute } from "next";
import { getLiveCalculators } from "@/lib/calculators/registry";
import { locales } from "@/lib/i18n/locales";
import { getSiteUrl } from "@/lib/site";

/**
 * Sitemap: one entry per live page, per locale.
 * Coming-soon calculators have no page, so they are NOT listed —
 * a sitemap must never advertise URLs that do not exist.
 */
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
      alternates: { languages: { en: `${base}/en`, "x-default": `${base}/en` } },
    });
    for (const calc of getLiveCalculators()) {
      entries.push({
        url: `${base}/${locale}/${calc.slug}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.9,
        alternates: {
          languages: { en: `${base}/en/${calc.slug}`, "x-default": `${base}/en/${calc.slug}` },
        },
      });
    }
  }
  return entries;
}
