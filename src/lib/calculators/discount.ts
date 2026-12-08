/**
 * Discount calculation — pure functions, no DOM, no React.
 * Two modes:
 *  (a) "discount" — original price + discount % → amount saved + final price
 *  (b) "reverse"  — final (sale) price + discount % → original price + amount saved
 *
 * Second discount: applied SEQUENTIALLY after the first (not added
 * to it) — e.g. 20% then 10% off Rs. 1,000 is 1,000 → 800 → 720,
 * not 30% off. This is how shops apply "extra 10% off" on sale items.
 *
 * VAT/GST: the user enters the rate. "Add" adds VAT to the price
 * (final × (1 + rate)); "remove" extracts VAT already included in
 * the price (VAT = price − price / (1 + rate)). VAT is applied to
 * the price AFTER all discounts.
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

export type VatMode = "none" | "add" | "remove";

export interface DiscountResult {
  mode: DiscountMode;
  /** Discount percentage entered (0–100). */
  discountPercent: number;
  /** Second discount percentage (0 when none), applied after the first. */
  secondDiscountPercent: number;
  /** Original (pre-discount) price. */
  originalPrice: number;
  /** Amount saved by the first discount. */
  amountSaved: number;
  /** Amount saved by the second discount (0 when none). */
  secondAmountSaved: number;
  /** Price actually paid after the discount(s), before VAT. */
  finalPrice: number;
  /** VAT/GST rate the user entered (0 when none). */
  vatRate: number;
  vatMode: VatMode;
  /** VAT/GST amount (0 when none). */
  vatAmount: number;
  /** Final price including VAT (or excluding it when removed). */
  priceWithVat: number;
}

export type DiscountCalculation =
  | { ok: true; result: DiscountResult }
  | { ok: false; error: string };

import { parseNumber, roundMoney } from "@/lib/numbers";

export { roundMoney } from "@/lib/numbers";

/**
 * Money is formatted by the ONE shared formatter in lib/currency.ts
 * (with the currency symbol). This module no longer has its own
 * symbol-less formatMoney — see A#11.
 */

/** Validate raw form values. Returns an error message key, or null. */
export function validateDiscountInputs(
  price: string,
  percent: string,
  secondPercent: string = "",
  vatRate: string = "",
  vatMode: VatMode = "none",
): string | null {
  if (price.trim() === "" || percent.trim() === "") return "required";
  const p = parseNumber(price);
  const d = parseNumber(percent);
  if (p === null || d === null) return "notANumber";
  if (p < 0) return "priceNegative";
  if (d < 0 || d > 100) return "percentOutOfRange";
  if (secondPercent.trim() !== "") {
    const d2 = parseNumber(secondPercent);
    if (d2 === null) return "notANumber";
    if (d2 < 0 || d2 > 100) return "secondPercentOutOfRange";
  }
  if (vatMode !== "none") {
    if (vatRate.trim() === "") return "vatRateRequired";
    const v = parseNumber(vatRate);
    if (v === null) return "notANumber";
    if (v < 0 || v > 100) return "vatRateOutOfRange";
  }
  return null;
}

export interface DiscountOptions {
  secondPercent?: string;
  vatRate?: string;
  vatMode?: VatMode;
}

export function calculateDiscount(
  mode: DiscountMode,
  price: string,
  percent: string,
  options: DiscountOptions = {},
): DiscountCalculation {
  const secondPercent = options.secondPercent ?? "";
  const vatRate = options.vatRate ?? "";
  const vatMode: VatMode = options.vatMode ?? "none";
  const err = validateDiscountInputs(price, percent, secondPercent, vatRate, vatMode);
  if (err) return { ok: false, error: err };
  const priceValue = parseNumber(price) as number;
  const discountPercent = parseNumber(percent) as number;
  const secondDiscountPercent = secondPercent.trim() === "" ? 0 : (parseNumber(secondPercent) as number);
  const vatRateValue = vatMode === "none" || vatRate.trim() === "" ? 0 : (parseNumber(vatRate) as number);

  // Apply the discounts sequentially, then VAT on the discounted price.
  const applyDiscounts = (base: number): { afterFirst: number; savedFirst: number; savedSecond: number } => {
    const savedFirst = roundMoney((base * discountPercent) / 100);
    const afterFirst = roundMoney(base - savedFirst);
    const savedSecond = roundMoney((afterFirst * secondDiscountPercent) / 100);
    return { afterFirst: roundMoney(afterFirst - savedSecond), savedFirst, savedSecond };
  };

  const applyVat = (priceAfterDiscounts: number): { vatAmount: number; priceWithVat: number } => {
    if (vatMode === "add") {
      const vatAmount = roundMoney((priceAfterDiscounts * vatRateValue) / 100);
      return { vatAmount, priceWithVat: roundMoney(priceAfterDiscounts + vatAmount) };
    }
    if (vatMode === "remove") {
      const vatAmount = roundMoney(priceAfterDiscounts - priceAfterDiscounts / (1 + vatRateValue / 100));
      return { vatAmount, priceWithVat: roundMoney(priceAfterDiscounts - vatAmount) };
    }
    return { vatAmount: 0, priceWithVat: roundMoney(priceAfterDiscounts) };
  };

  if (mode === "discount") {
    const { afterFirst, savedFirst, savedSecond } = applyDiscounts(priceValue);
    const { vatAmount, priceWithVat } = applyVat(afterFirst);
    return {
      ok: true,
      result: {
        mode,
        discountPercent,
        secondDiscountPercent,
        originalPrice: roundMoney(priceValue),
        amountSaved: savedFirst,
        secondAmountSaved: savedSecond,
        finalPrice: afterFirst,
        vatRate: vatRateValue,
        vatMode,
        vatAmount,
        priceWithVat,
      },
    };
  }
  // Reverse: final price is what was paid after the discount, so the
  // original price is final / (1 − discount/100). A 100% discount has
  // no meaningful original price (anything × 0 = final), so reject it.
  // The second discount is undone the same way, in reverse order.
  if (discountPercent === 100 || secondDiscountPercent === 100) {
    return { ok: false, error: "cannotReverseHundred" };
  }
  const afterFirst = roundMoney(priceValue / (1 - secondDiscountPercent / 100));
  const originalPrice = roundMoney(afterFirst / (1 - discountPercent / 100));
  // afterFirst is the price after the FIRST discount only, so the
  // first discount saved original − afterFirst and the second saved
  // afterFirst − final price.
  const savedFirst = roundMoney(originalPrice - afterFirst);
  const savedSecond = roundMoney(afterFirst - priceValue);
  const { vatAmount, priceWithVat } = applyVat(priceValue);
  return {
    ok: true,
    result: {
      mode,
      discountPercent,
      secondDiscountPercent,
      originalPrice,
      amountSaved: savedFirst,
      secondAmountSaved: savedSecond,
      finalPrice: roundMoney(priceValue),
      vatRate: vatRateValue,
      vatMode,
      vatAmount,
      priceWithVat,
    },
  };
}
