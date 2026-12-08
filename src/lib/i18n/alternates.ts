import { locales } from "./locales";

/**
 * hreflang alternates for a page path (e.g. "/age-calculator" or "").
 * Built from `locales`, so adding a language updates every page's
 * hreflang automatically — no page file needs to change.
 * "x-default" always points at the English version.
 */
export function localeAlternates(base: string, path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const locale of locales) {
    out[locale] = `${base}/${locale}${path}`;
  }
  out["x-default"] = `${base}/en${path}`;
  return out;
}
