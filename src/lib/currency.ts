/**
 * Currencies — the ONE money formatter every calculator uses.
 *
 * The currency only ever changes the symbol and the digit grouping
 * shown; it never changes the maths. Amounts are formatted with
 * Intl.NumberFormat so each currency gets its local grouping:
 * - PKR, INR, BDT, NPR, LKR use "en-IN" grouping — lakh/crore
 *   style (1,00,000 instead of 100,000), which is how people in
 *   Pakistan, India, Bangladesh, Nepal and Sri Lanka write numbers.
 * - Every other currency uses standard "en-US" grouping.
 * - JPY has no minor unit, so it is shown with 0 decimal places.
 *
 * Default: detected from the visitor's country (browser language
 * region, then timezone); unknown visitors get USD. A currency the
 * visitor picks themselves is remembered and always wins.
 */

export type CurrencyCode =
  | "PKR"
  | "INR"
  | "BDT"
  | "USD"
  | "GBP"
  | "EUR"
  | "AED"
  | "SAR"
  | "CNY"
  | "JPY"
  | "MYR"
  | "IDR"
  | "AUD"
  | "CAD"
  | "CHF"
  | "SGD"
  | "NPR"
  | "LKR"
  | "THB"
  | "QAR"
  | "KWD"
  | "OMR"
  | "BHD"
  | "NGN"
  | "EGP"
  | "TRY"
  | "ZAR";

export const currencyCodes: CurrencyCode[] = [
  "PKR",
  "INR",
  "BDT",
  "USD",
  "GBP",
  "EUR",
  "AED",
  "SAR",
  "CNY",
  "JPY",
  "MYR",
  "IDR",
  "AUD",
  "CAD",
  "CHF",
  "SGD",
  "NPR",
  "LKR",
  "THB",
  "QAR",
  "KWD",
  "OMR",
  "BHD",
  "NGN",
  "EGP",
  "TRY",
  "ZAR",
];

export const defaultCurrency: CurrencyCode = "USD";

export const currencySymbols: Record<CurrencyCode, string> = {
  PKR: "Rs. ",
  INR: "₹",
  BDT: "৳",
  USD: "$",
  GBP: "£",
  EUR: "€",
  AED: "AED ",
  SAR: "SR ",
  CNY: "¥",
  JPY: "¥",
  MYR: "RM ",
  IDR: "Rp ",
  AUD: "A$",
  CAD: "C$",
  CHF: "CHF ",
  SGD: "S$",
  NPR: "Rs. ",
  LKR: "Rs. ",
  THB: "฿",
  QAR: "QR ",
  KWD: "KD ",
  OMR: "OMR ",
  BHD: "BD ",
  NGN: "\u20a6",
  EGP: "E\u00a3 ",
  TRY: "\u20ba",
  ZAR: "R ",
};

/** Currencies that group digits lakh/crore style (South Asia). */
const lakhGrouping: CurrencyCode[] = ["PKR", "INR", "BDT", "NPR", "LKR"];

/** Currencies with no minor unit (shown without decimals). */
const zeroDecimal: CurrencyCode[] = ["JPY"];

/** Currencies with 3 minor units (shown with 3 decimal places). */
const threeDecimal: CurrencyCode[] = ["KWD", "OMR", "BHD"];

export function isCurrencyCode(value: string): value is CurrencyCode {
  return (currencyCodes as string[]).includes(value);
}

/**
 * Format money with the currency symbol, in that currency's local
 * digit grouping. Always safe: non-finite amounts render as 0.00
 * (or 0 for zero-decimal currencies) instead of NaN/Infinity.
 */
export function formatMoney(amount: number, currency: CurrencyCode): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const fractionDigits = zeroDecimal.includes(currency) ? 0 : threeDecimal.includes(currency) ? 3 : 2;
  const locale = lakhGrouping.includes(currency) ? "en-IN" : "en-US";
  const grouped = safe.toLocaleString(locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  return currencySymbols[currency] + grouped;
}

/** localStorage key for the visitor's own currency choice. */
export const currencyStorageKey = "allcalchub-currency";

/** Country (ISO 3166-1 alpha-2) -> currency we offer for it. */
const countryCurrency: Record<string, CurrencyCode> = {
  PK: "PKR", IN: "INR", BD: "BDT", NP: "NPR", LK: "LKR",
  US: "USD", GB: "GBP", AE: "AED", SA: "SAR", QA: "QAR",
  CN: "CNY", JP: "JPY", MY: "MYR", ID: "IDR", AU: "AUD",
  KW: "KWD", OM: "OMR", BH: "BHD", NG: "NGN", EG: "EGP", TR: "TRY",
  CA: "CAD", CH: "CHF", SG: "SGD", TH: "THB", ZA: "ZAR",
  // Eurozone
  AT: "EUR", BE: "EUR", HR: "EUR", CY: "EUR", EE: "EUR",
  FI: "EUR", FR: "EUR", DE: "EUR", GR: "EUR", IE: "EUR",
  IT: "EUR", LV: "EUR", LT: "EUR", LU: "EUR", MT: "EUR",
  NL: "EUR", PT: "EUR", SK: "EUR", SI: "EUR", ES: "EUR",
};

export function currencyForCountry(country: string | null | undefined): CurrencyCode | null {
  if (!country) return null;
  return countryCurrency[country.toUpperCase()] ?? null;
}

/** "en-PK" / "ur_PK" -> PKR; a language with no region gives null. */
export function currencyForLocale(locale: string | null | undefined): CurrencyCode | null {
  if (!locale) return null;
  const parts = locale.replace("_", "-").split("-");
  // Region is a 2-letter part after the language (skip script codes).
  for (const part of parts.slice(1)) {
    if (/^[A-Za-z]{2}$/.test(part)) return currencyForCountry(part);
  }
  return null;
}

/** Common IANA timezones -> currency, as a fallback signal. */
const timeZoneCurrency: Record<string, CurrencyCode> = {
  "Asia/Karachi": "PKR", "Asia/Kolkata": "INR", "Asia/Calcutta": "INR",
  "Asia/Dhaka": "BDT", "Asia/Kathmandu": "NPR", "Asia/Colombo": "LKR",
  "Asia/Dubai": "AED", "Asia/Riyadh": "SAR", "Asia/Qatar": "QAR",
  "Asia/Kuwait": "KWD", "Asia/Muscat": "OMR", "Asia/Bahrain": "BHD",
  "Africa/Lagos": "NGN", "Africa/Cairo": "EGP", "Africa/Johannesburg": "ZAR", "Europe/Istanbul": "TRY",
  "Asia/Shanghai": "CNY", "Asia/Tokyo": "JPY", "Asia/Kuala_Lumpur": "MYR",
  "Asia/Jakarta": "IDR", "Asia/Singapore": "SGD", "Asia/Bangkok": "THB",
  "Europe/London": "GBP", "Europe/Zurich": "CHF",
  "Australia/Sydney": "AUD", "Australia/Melbourne": "AUD",
  "Australia/Perth": "AUD", "Australia/Brisbane": "AUD",
};

export function currencyForTimeZone(timeZone: string | null | undefined): CurrencyCode | null {
  if (!timeZone) return null;
  if (timeZoneCurrency[timeZone]) return timeZoneCurrency[timeZone];
  if (timeZone.startsWith("America/")) {
    return timeZone.startsWith("America/Toronto") ||
      timeZone.startsWith("America/Vancouver") ||
      timeZone.startsWith("America/Winnipeg") ||
      timeZone.startsWith("America/Halifax")
      ? "CAD"
      : "USD";
  }
  if (timeZone.startsWith("Europe/")) return "EUR";
  if (timeZone.startsWith("Australia/")) return "AUD";
  return null;
}

export interface CurrencySignals {
  stored?: string | null;
  languages?: readonly string[];
  timeZone?: string | null;
}

/**
 * Pick the starting currency: the visitor's own remembered choice
 * first, then browser language region, then timezone, else USD.
 */
export function detectCurrency(signals: CurrencySignals): CurrencyCode {
  if (signals.stored && isCurrencyCode(signals.stored)) return signals.stored;
  for (const language of signals.languages ?? []) {
    const found = currencyForLocale(language);
    if (found) return found;
  }
  return currencyForTimeZone(signals.timeZone) ?? defaultCurrency;
}

/** Browser-side detection; safe to call only after mount. */
export function detectBrowserCurrency(): CurrencyCode {
  try {
    return detectCurrency({
      stored: window.localStorage.getItem(currencyStorageKey),
      languages: navigator.languages?.length ? navigator.languages : [navigator.language],
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
  } catch {
    return defaultCurrency;
  }
}

/** Remember a currency the visitor picked themselves. */
export function rememberCurrency(currency: CurrencyCode): void {
  try {
    window.localStorage.setItem(currencyStorageKey, currency);
  } catch {
    // Private mode etc. — the choice simply will not persist.
  }
}
