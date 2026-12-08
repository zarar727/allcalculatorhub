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
 * Default currency everywhere is PKR.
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
  | "QAR";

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
];

export const defaultCurrency: CurrencyCode = "PKR";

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
};

/** Currencies that group digits lakh/crore style (South Asia). */
const lakhGrouping: CurrencyCode[] = ["PKR", "INR", "BDT", "NPR", "LKR"];

/** Currencies with no minor unit (shown without decimals). */
const zeroDecimal: CurrencyCode[] = ["JPY"];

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
  const fractionDigits = zeroDecimal.includes(currency) ? 0 : 2;
  const locale = lakhGrouping.includes(currency) ? "en-IN" : "en-US";
  const grouped = safe.toLocaleString(locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
  return currencySymbols[currency] + grouped;
}
