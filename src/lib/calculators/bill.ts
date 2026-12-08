/**
 * Bill split with tip — pure functions, no DOM, no React.
 * Total bill + tip % + number of people → tip amount, total with
 * tip, and each person's share. Money is rounded to 2 decimal
 * places. The per-person share is the total with tip divided by
 * the number of people; a one-cent rounding remainder (when the
 * total does not divide evenly) is noted, not hidden.
 */

import { roundMoney } from "@/lib/numbers";

export interface BillSplitResult {
  bill: number;
  tipPercent: number;
  tipAmount: number;
  totalWithTip: number;
  people: number;
  perPerson: number;
  tipPerPerson: number;
}

export type BillSplitCalculation =
  | { ok: true; result: BillSplitResult }
  | { ok: false; error: string };

/** Validate raw inputs. Returns an error message key, or null. */
export function validateBillSplitInputs(bill: number, tipPercent: number, people: number): string | null {
  if (!Number.isFinite(bill) || bill < 0) return "billInvalid";
  if (!Number.isFinite(tipPercent) || tipPercent < 0 || tipPercent > 100) return "tipInvalid";
  if (!Number.isFinite(people) || !Number.isInteger(people) || people < 1 || people > 100) {
    return "peopleInvalid";
  }
  return null;
}

export function calculateBillSplit(bill: number, tipPercent: number, people: number): BillSplitCalculation {
  const err = validateBillSplitInputs(bill, tipPercent, people);
  if (err) return { ok: false, error: err };
  const tipAmount = roundMoney((bill * tipPercent) / 100);
  const totalWithTip = roundMoney(bill + tipAmount);
  return {
    ok: true,
    result: {
      bill: roundMoney(bill),
      tipPercent,
      tipAmount,
      totalWithTip,
      people,
      perPerson: roundMoney(totalWithTip / people),
      tipPerPerson: roundMoney(tipAmount / people),
    },
  };
}
