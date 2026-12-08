/**
 * Mortgage calculation — pure functions, no DOM, no React.
 * Principal + interest only: the monthly payment uses the same EMI
 * formula as the Loan Calculator (monthly rate r = annualRate / 100
 * / 12, n = years * 12, payment = L * r * (1 + r)^n / ((1 + r)^n - 1);
 * if the rate is 0, payment = L / n). No tax, insurance or other
 * costs are included or estimated — the page says so plainly.
 * The 15-year vs 30-year comparison re-runs the same formula for
 * both terms at the entered price, down payment and rate.
 */
import { calculateMonthlyPayment, formatMoney, type CurrencyCode } from "./loan";

export type { CurrencyCode };
export { formatMoney };

export interface MortgageTermComparison {
  termYears: number;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
}

export interface MortgageResult {
  homePrice: number;
  downPayment: number;
  loanAmount: number;
  annualRate: number;
  years: number;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  comparison: MortgageTermComparison[];
}

export type MortgageCalculation =
  | { ok: true; result: MortgageResult }
  | { ok: false; error: string };

/** Validate raw form values. Returns an error message key, or null. */
export function validateMortgageInputs(
  homePrice: number,
  downPayment: number,
  annualRate: number,
  years: number,
): string | null {
  if (!Number.isFinite(homePrice) || homePrice <= 0) return "priceInvalid";
  if (!Number.isFinite(downPayment) || downPayment < 0 || downPayment > homePrice)
    return "downPaymentInvalid";
  if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 30) return "rateInvalid";
  if (!Number.isFinite(years) || years < 1 || years > 40) return "termInvalid";
  return null;
}

function comparisonFor(
  loanAmount: number,
  annualRate: number,
  termYears: number,
): MortgageTermComparison {
  const months = termYears * 12;
  const monthlyPayment = calculateMonthlyPayment(loanAmount, annualRate, months);
  const totalPayment = monthlyPayment * months;
  return { termYears, monthlyPayment, totalPayment, totalInterest: totalPayment - loanAmount };
}

export function calculateMortgage(
  homePrice: number,
  downPayment: number,
  annualRate: number,
  years: number,
): MortgageCalculation {
  const error = validateMortgageInputs(homePrice, downPayment, annualRate, years);
  if (error) return { ok: false, error };
  const loanAmount = homePrice - downPayment;
  const months = Math.round(years * 12);
  const monthlyPayment = calculateMonthlyPayment(loanAmount, annualRate, months);
  const totalPayment = monthlyPayment * months;
  const totalInterest = totalPayment - loanAmount;

  return {
    ok: true,
    result: {
      homePrice,
      downPayment,
      loanAmount,
      annualRate,
      years,
      monthlyPayment,
      totalPayment,
      totalInterest,
      comparison: [comparisonFor(loanAmount, annualRate, 15), comparisonFor(loanAmount, annualRate, 30)],
    },
  };
}
