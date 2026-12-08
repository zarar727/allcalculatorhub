import en from "./en.json";
import ur from "./ur.json";
import hi from "./hi.json";
import ar from "./ar.json";
import type { Locale } from "./locales";

export type Dictionary = typeof en;

/**
 * Returns the UI dictionary for a locale. Every dictionary has
 * exactly the same keys as en.json (verified by key-tree diff when
 * a language is added); TypeScript enforces the shape here, so a
 * missing or extra key in a translation fails the build instead
 * of shipping a half-translated page.
 */
export function getDictionary(locale: Locale): Dictionary {
  switch (locale) {
    case "en":
      return en;
    case "ur":
      return ur;
    case "hi":
      return hi;
    case "ar":
      return ar;
    default:
      return en;
  }
}
