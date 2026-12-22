/**
 * Compound interest calculation — pure functions, no DOM, no React.
 * A = P * (1 + r / n) ^ (n * t), where r is the annual rate as a
 * decimal, n is the number of compounding periods per year and t is
 * the number of years. Total interest = A - P. The year-by-year
 * breakdown gives the balance at the end of each year, so every
 * figure on the page comes from this one formula.
 *
 * Monthly deposit: on top of the lump sum, the caller may add a
 * fixed deposit at the end of every month. Those deposits earn
 * interest at the monthly rate for the months that remain:
 * FV of deposits = D * ((1 + i)^m - 1) / i, where i = r / 12 and
 * m = 12 * t (ordinary annuity — deposit at the end of the month).
 * Total interest = final amount - principal - total deposits.
 */
import { defaultCurrency, formatMoney, type CurrencyCode } from "@/lib/currency";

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
  /** Deposits made during this year (12 × monthly deposit). */
  depositsMade: number;
}

export interface CompoundResult {
  principal: number;
  annualRate: number;
  years: number;
  frequency: CompoundingFrequency;
  periods: number;
  currency: CurrencyCode;
  /** Fixed deposit added at the end of every month (0 when none). */
  monthlyDeposit: number;
  /** Total of all monthly deposits over the term. */
  totalDeposits: number;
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
  monthlyDeposit: number = 0,
): string | null {
  if (!Number.isFinite(principal) || principal <= 0) return "principalInvalid";
  if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 50) return "rateInvalid";
  if (!Number.isFinite(years) || years < 1 || years > 50) return "yearsInvalid";
  if (!isCompoundingFrequency(frequency)) return "frequencyInvalid";
  if (!Number.isFinite(monthlyDeposit) || monthlyDeposit < 0) return "depositInvalid";
  return null;
}

/** Future value of a monthly deposit (ordinary annuity, end of month). */
export function futureValueOfDeposits(monthlyDeposit: number, annualRate: number, years: number): number {
  if (monthlyDeposit <= 0) return 0;
  const months = Math.round(years * 12);
  if (annualRate === 0) return monthlyDeposit * months;
  const i = annualRate / 100 / 12;
  return monthlyDeposit * ((Math.pow(1 + i, months) - 1) / i);
}

export function calculateCompound(
  principal: number,
  annualRate: number,
  years: number,
  frequency: CompoundingFrequency,
  currency: CurrencyCode = defaultCurrency,
  monthlyDeposit: number = 0,
): CompoundCalculation {
  const error = validateCompoundInputs(principal, annualRate, years, frequency, monthlyDeposit);
  if (error) return { ok: false, error };
  const n = periodsPerYear[frequency];
  const r = annualRate / 100;
  const lumpSumFinal = principal * Math.pow(1 + r / n, n * years);
  const depositsFinal = futureValueOfDeposits(monthlyDeposit, annualRate, years);
  const finalAmount = lumpSumFinal + depositsFinal;
  const totalDeposits = monthlyDeposit * Math.round(years * 12);
  const totalInterest = finalAmount - principal - totalDeposits;

  const breakdown: GrowthYear[] = [];
  let previousBalance = principal;
  for (let year = 1; year <= years; year++) {
    const lumpSum = principal * Math.pow(1 + r / n, n * year);
    const deposits = futureValueOfDeposits(monthlyDeposit, annualRate, year);
    const balance = lumpSum + deposits;
    breakdown.push({
      year,
      balance,
      interestEarned: balance - previousBalance - monthlyDeposit * 12,
      depositsMade: monthlyDeposit * 12,
    });
    previousBalance = balance;
  }

  return {
    ok: true,
    result: {
      principal,
      annualRate,
      years,
      frequency,
      periods: n,
      currency,
      monthlyDeposit,
      totalDeposits,
      finalAmount,
      totalInterest,
      breakdown,
    },
  };
}
