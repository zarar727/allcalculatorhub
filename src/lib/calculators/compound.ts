/**
 * Compound interest calculation — pure functions, no DOM, no React.
 * A = P * (1 + r / n) ^ (n * t), where r is the annual rate as a
 * decimal, n is the number of compounding periods per year and t is
 * the number of years. Total interest = A - P. The year-by-year
 * breakdown gives the balance at the end of each year, so every
 * figure on the page comes from this one formula.
 */
import { formatMoney, type CurrencyCode } from "./loan";

export type { CurrencyCode };
export { formatMoney };

export type CompoundingFrequency = "yearly" | "half-yearly" | "quarterly" | "monthly";

export const compoundingFrequencies: CompoundingFrequency[] = [
  "yearly",
  "half-yearly",
  "quarterly",
  "monthly",
];

export const periodsPerYear: Record<CompoundingFrequency, number> = {
  yearly: 1,
  "half-yearly": 2,
  quarterly: 4,
  monthly: 12,
};

export function isCompoundingFrequency(value: string): value is CompoundingFrequency {
  return (compoundingFrequencies as string[]).includes(value);
}

export interface GrowthYear {
  year: number;
  balance: number;
  interestEarned: number;
}

export interface CompoundResult {
  principal: number;
  annualRate: number;
  years: number;
  frequency: CompoundingFrequency;
  periods: number;
  finalAmount: number;
  totalInterest: number;
  breakdown: GrowthYear[];
}

export type CompoundCalculation =
  | { ok: true; result: CompoundResult }
  | { ok: false; error: string };

/** Validate raw form values. Returns an error message key, or null. */
export function validateCompoundInputs(
  principal: number,
  annualRate: number,
  years: number,
  frequency: string,
): string | null {
  if (!Number.isFinite(principal) || principal <= 0) return "principalInvalid";
  if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 50) return "rateInvalid";
  if (!Number.isFinite(years) || years < 1 || years > 50) return "yearsInvalid";
  if (!isCompoundingFrequency(frequency)) return "frequencyInvalid";
  return null;
}

export function calculateCompound(
  principal: number,
  annualRate: number,
  years: number,
  frequency: CompoundingFrequency,
): CompoundCalculation {
  const error = validateCompoundInputs(principal, annualRate, years, frequency);
  if (error) return { ok: false, error };
  const n = periodsPerYear[frequency];
  const r = annualRate / 100;
  const finalAmount = principal * Math.pow(1 + r / n, n * years);
  const totalInterest = finalAmount - principal;

  const breakdown: GrowthYear[] = [];
  let previousBalance = principal;
  for (let year = 1; year <= years; year++) {
    const balance = principal * Math.pow(1 + r / n, n * year);
    breakdown.push({ year, balance, interestEarned: balance - previousBalance });
    previousBalance = balance;
  }

  return {
    ok: true,
    result: { principal, annualRate, years, frequency, periods: n, finalAmount, totalInterest, breakdown },
  };
}
