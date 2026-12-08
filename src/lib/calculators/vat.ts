/**
 * VAT / GST calculator — pure functions, no DOM, no React.
 * The user enters the rate (VAT and GST are the same idea under
 * different names: a tax on the price). Two directions:
 * - "add": the price has no tax yet → tax = price × rate/100,
 *   total = price + tax.
 * - "extract": the price already includes tax → tax =
 *   price − price / (1 + rate/100), net price = price − tax.
 * Money is rounded to 2 decimal places.
 */

import { roundMoney } from "@/lib/numbers";

export type VatDirection = "add" | "extract";

export interface VatResult {
  direction: VatDirection;
  /** Price exactly as entered. */
  price: number;
  /** Tax rate the user entered (%). */
  rate: number;
  /** Tax amount. */
  taxAmount: number;
  /** Price without tax. */
  netPrice: number;
  /** Price with tax. */
  grossPrice: number;
}

export type VatCalculation = { ok: true; result: VatResult } | { ok: false; error: string };

/** Validate raw inputs. Returns an error message key, or null. */
export function validateVatInputs(price: number, rate: number): string | null {
  if (!Number.isFinite(price) || price < 0) return "priceInvalid";
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) return "rateInvalid";
  return null;
}

export function calculateVat(price: number, rate: number, direction: VatDirection): VatCalculation {
  const err = validateVatInputs(price, rate);
  if (err) return { ok: false, error: err };
  if (direction === "add") {
    const taxAmount = roundMoney((price * rate) / 100);
    return {
      ok: true,
      result: {
        direction,
        price: roundMoney(price),
        rate,
        taxAmount,
        netPrice: roundMoney(price),
        grossPrice: roundMoney(price + taxAmount),
      },
    };
  }
  const netPrice = roundMoney(price / (1 + rate / 100));
  const taxAmount = roundMoney(price - netPrice);
  return {
    ok: true,
    result: {
      direction,
      price: roundMoney(price),
      rate,
      taxAmount,
      netPrice,
      grossPrice: roundMoney(price),
    },
  };
}
