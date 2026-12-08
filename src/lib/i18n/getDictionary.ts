import en from "./en.json";
import type { Locale } from "./locales";

export type Dictionary = typeof en;

/**
 * Returns the UI dictionary for a locale.
 * Only "en" exists today; the layout rejects any other locale
 * before this is ever called, so an unknown locale is a bug, not
 * a user-facing state.
 */
export function getDictionary(locale: Locale): Dictionary {
  switch (locale) {
    case "en":
      return en;
    default:
      return en;
  }
}
