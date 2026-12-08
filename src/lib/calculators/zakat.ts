/**
 * Zakat calculator — pure functions, no DOM, no React.
 * The rule, stated plainly: Zakat is 2.5% of your zakatable wealth
 * when that wealth reaches the nisab (the minimum threshold).
 * The user enters the current nisab themselves, because it changes
 * with the price of gold/silver and differs by country and school
 * of thought — this calculator never hardcodes a nisab value.
 *
 * Zakatable wealth = cash + bank savings + gold + silver +
 * investments + business goods + money owed to you − debts you owe.
 * If wealth is below the nisab, no Zakat is due (zakat = 0).
 * If wealth reaches the nisab, zakat = wealth × 2.5%.
 *
 * This is general information, not a religious ruling: if you are
 * unsure whether something counts as zakatable, ask a scholar you
 * trust. Money is rounded to 2 decimal places.
 */

import { roundMoney } from "@/lib/numbers";

export interface ZakatInputs {
  cash: number;
  bankSavings: number;
  goldValue: number;
  silverValue: number;
  investments: number;
  businessGoods: number;
  moneyOwedToYou: number;
  debtsYouOwe: number;
  nisab: number;
}

export interface ZakatResult {
  /** Total zakatable wealth (assets minus debts). */
  wealth: number;
  nisab: number;
  /** True when wealth reaches the nisab. */
  reachedNisab: boolean;
  /** Zakat due: 2.5% of wealth when the nisab is reached, else 0. */
  zakat: number;
  /** The 2.5% rate, for display. */
  rate: number;
}

export type ZakatCalculation = { ok: true; result: ZakatResult } | { ok: false; error: string };

export const ZAKAT_RATE = 2.5;

/** Validate raw inputs. Returns an error message key, or null. */
export function validateZakatInputs(inputs: ZakatInputs): string | null {
  for (const [key, value] of Object.entries(inputs)) {
    if (!Number.isFinite(value) || value < 0) {
      return key === "nisab" ? "nisabInvalid" : "amountInvalid";
    }
  }
  if (inputs.nisab === 0) return "nisabInvalid";
  return null;
}

export function calculateZakat(inputs: ZakatInputs): ZakatCalculation {
  const err = validateZakatInputs(inputs);
  if (err) return { ok: false, error: err };
  const wealth = roundMoney(
    inputs.cash +
      inputs.bankSavings +
      inputs.goldValue +
      inputs.silverValue +
      inputs.investments +
      inputs.businessGoods +
      inputs.moneyOwedToYou -
      inputs.debtsYouOwe,
  );
  const reachedNisab = wealth >= inputs.nisab;
  const zakat = reachedNisab ? roundMoney((wealth * ZAKAT_RATE) / 100) : 0;
  return {
    ok: true,
    result: { wealth, nisab: roundMoney(inputs.nisab), reachedNisab, zakat, rate: ZAKAT_RATE },
  };
}
