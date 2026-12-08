/**
 * Multilingual foundation.
 * Only "en" is launched. Adding a language means:
 *  1. add its code to `locales`,
 *  2. add `src/lib/i18n/<code>.json`,
 *  3. extend `getDictionary` — no component changes are needed,
 *     because components never contain hardcoded user-facing text.
 * Do NOT publish a language whose dictionary is incomplete.
 */

export const locales = ["en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
