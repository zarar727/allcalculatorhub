/**
 * Discount calculation — pure functions, no DOM, no React.
 * Two modes:
 *  (a) "discount" — original price + discount % → amount saved + final price
 *  (b) "reverse"  — final (sale) price + discount % → original price + amount saved
 *
 * Conventions:
 * - Inputs arrive as raw strings (as typed) and are parsed here, so
 *   validation lives with the maths, not in the component.
 * - Prices are currency-neutral: the caller enters a price in their own
 *   currency and all results are in that same currency.
 * - Money is rounded to 2 decimal places (the smallest unit of most
 *   currencies) to avoid floating-point artefacts such as 499.9999.
 */

export type DiscountMode = "discount" | "reverse";

export interface DiscountResult {
  mode: DiscountMode;
  /** Discount percentage entered (0–100). */
  discountPercent: number;
  /** Original (pre-discount) price. */
  originalPrice: number;
  /** Amount saved by the discount. */
  amountSaved: number;
  /** Price actually paid after the discount. */
  finalPrice: number;
}

export type DiscountCalculation =
  | { ok: true; result: DiscountResult }
  | { ok: false; error: string };

/** Round money to 2 decimal places (also normalises -0 to 0). */
export function roundMoney(value: number): number {
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return rounded === 0 ? 0 : rounded;
}

/** Format money with commas and 2 decimals, no currency symbol (currency-neutral). */
export function formatMoney(value: number): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Parse a raw input string into a finite number, or null. */
export function parseNumber(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

/** Validate raw form values. Returns an error message key, or null. */
export function validateDiscountInputs(price: string, percent: string): string | null {
  if (price.trim() === "" || percent.trim() === "") return "required";
  const p = parseNumber(price);
  const d = parseNumber(percent);
  if (p === null || d === null) return "notANumber";
  if (p < 0) return "priceNegative";
  if (d < 0 || d > 100) return "percentOutOfRange";
  return null;
}

export function calculateDiscount(
  mode: DiscountMode,
  price: string,
  percent: string,
): DiscountCalculation {
  const err = validateDiscountInputs(price, percent);
  if (err) return { ok: false, error: err };
  const priceValue = parseNumber(price) as number;
  const discountPercent = parseNumber(percent) as number;

  if (mode === "discount") {
    const amountSaved = roundMoney((priceValue * discountPercent) / 100);
    const finalPrice = roundMoney(priceValue - amountSaved);
    return {
      ok: true,
      result: { mode, discountPercent, originalPrice: roundMoney(priceValue), amountSaved, finalPrice },
    };
  }
  // Reverse: final price is what was paid after the discount, so the
  // original price is final / (1 − discount/100). A 100% discount has
  // no meaningful original price (anything × 0 = final), so reject it.
  if (discountPercent === 100) return { ok: false, error: "cannotReverseHundred" };
  const originalPrice = roundMoney(priceValue / (1 - discountPercent / 100));
  const amountSaved = roundMoney(originalPrice - priceValue);
  return {
    ok: true,
    result: { mode, discountPercent, originalPrice, amountSaved, finalPrice: roundMoney(priceValue) },
  };
}
