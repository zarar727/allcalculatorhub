/**
 * Multilingual foundation.
 * Launched languages: English, Urdu, Hindi, Arabic.
 * Adding a language means:
 *  1. add its code to `locales`,
 *  2. add `src/lib/i18n/<code>.json` (same keys as en.json),
 *  3. extend `getDictionary`,
 *  4. add `src/content/calculators/*.<code>.ts` for every calculator
 *     and register them in `src/content/calculators/loader.ts`.
 * Do NOT publish a language whose dictionary is incomplete.
 * Urdu and Arabic are right-to-left: the [locale] layout sets
 * dir="rtl" on <html> for them (see src/app/[locale]/layout.tsx).
 */

export const locales = ["en", "ur", "hi", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const rtlLocales: readonly string[] = ["ur", "ar"];

export function isRtlLocale(locale: string): boolean {
  return rtlLocales.includes(locale);
}

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Each language's own name (autonym), shown in the switcher. */
export const localeNames: Record<string, string> = {
  en: "English",
  ur: "اردو",
  hi: "हिन्दी",
  ar: "العربية",
};

/** Open Graph locale tag per language. */
export const openGraphLocales: Record<string, string> = {
  en: "en_US",
  ur: "ur_PK",
  hi: "hi_IN",
  ar: "ar_SA",
};
