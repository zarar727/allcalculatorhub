/**
 * Shared number helpers — one parsing rule for every calculator.
 *
 * Users type numbers the way they write them: with commas
 * ("1,00,000", "1,000,000", "2,500.50") and stray spaces. Every
 * calculator must accept that input instead of rejecting it or
 * silently turning it into NaN.
 *
 * Rules:
 * - Strip commas, spaces and underscores, then parse.
 * - Empty input is null (missing), never 0 and never NaN.
 * - Anything that is not a finite number is null.
 * - Results are always checked with Number.isFinite before display,
 *   so the UI can never show NaN, Infinity or undefined.
 */

/**
 * Parse a raw input string into a finite number, or null.
 * Accepts: thousands commas ("1,00,000", "1,000,000"), decimal
 * comma ("1,5" = 1.5, "1.234,56" = 1234.56), Arabic-Indic digits
 * (٠١٢٣ and ۰۱۲۳), Arabic decimal/thousands separators (٫ ٬),
 * spaces and underscores. Anything else (letters, exponents,
 * malformed separators) is null — callers must treat a non-empty
 * null as an error, never silently as 0.
 */
export function parseNumber(value: string): number | null {
  if (typeof value !== "string") return null;
  let s = value
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".")
    .replace(/٬/g, ",")
    .replace(/−/g, "-")
    .replace(/[\s_']/g, "")
    .trim();
  if (s === "") return null;
  const hasDot = s.includes("."), hasComma = s.includes(",");
  if (hasDot && hasComma) {
    // The last separator is the decimal point.
    if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
      s = s.replace(/\./g, "").replace(",", ".");
      if (s.includes(",")) return null;
    } else {
      s = s.replace(/,/g, "");
    }
  } else if (hasComma) {
    const thousands = /^[+-]?\d{1,3}(,\d{3})+$/.test(s) || /^[+-]?\d{1,2}(,\d{2})*,\d{3}$/.test(s);
    if (thousands) s = s.replace(/,/g, "");
    else if (/^[+-]?\d+,\d+$/.test(s)) s = s.replace(",", "."); // decimal comma
    else return null;
  } else if (hasDot && s.indexOf(".") !== s.lastIndexOf(".")) {
    // European thousands dots only when grouping is exact.
    if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    else return null;
  }
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Round to 1 decimal place (also normalises -0 to 0). */
export function round1(value: number): number {
  const rounded = Math.round((value + Number.EPSILON) * 10) / 10;
  return rounded === 0 ? 0 : rounded;
}

/** Round to 2 decimal places (also normalises -0 to 0). */
export function round2(value: number): number {
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return rounded === 0 ? 0 : rounded;
}

/** Round money to 2 decimal places (also normalises -0 to 0). */
export function roundMoney(value: number): number {
  return round2(value);
}

/** Format a plain number with up to 2 decimal places, e.g. 50 or 33.33. */
export function formatPlainNumber(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

/**
 * Guard for anything that reaches the screen: only finite numbers
 * are displayable. Components use this before rendering a computed
 * value, so a bug upstream can never leak NaN/Infinity/undefined
 * into the UI.
 */
export function isDisplayable(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}
