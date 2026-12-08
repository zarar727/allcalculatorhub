/**
 * Loan / EMI calculation — pure functions, no DOM, no React.
 * EMI formula: monthly rate r = annualRate / 100 / 12, n = years * 12,
 * EMI = P * r * (1 + r)^n / ((1 + r)^n - 1); if the rate is 0, EMI = P / n.
 * The yearly amortisation schedule is built month by month from the
 * same EMI, so its interest and principal columns always add up to
 * the headline totals.
 */

export type CurrencyCode = "USD" | "GBP" | "PKR" | "EUR";

export const currencySymbols: Record<CurrencyCode, string> = {
  USD: "$",
  GBP: "£",
  PKR: "Rs. ",
  EUR: "€",
};

export const currencyCodes: CurrencyCode[] = ["USD", "GBP", "PKR", "EUR"];

export function isCurrencyCode(value: string): value is CurrencyCode {
  return (currencyCodes as string[]).includes(value);
}

/** Format money with the currency symbol, always to two decimals. */
export function formatMoney(amount: number, currency: CurrencyCode): string {
  return (
    currencySymbols[currency] +
    amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  );
}

/** Monthly payment (EMI) for a principal, annual rate (%) and term in months. */
export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  months: number,
): number {
  if (months <= 0) return 0;
  if (annualRate === 0) return principal / months;
  const r = annualRate / 100 / 12;
  const factor = Math.pow(1 + r, months);
  return (principal * r * factor) / (factor - 1);
}

export interface AmortisationYear {
  year: number;
  interestPaid: number;
  principalPaid: number;
  remainingBalance: number;
}

export interface LoanResult {
  principal: number;
  annualRate: number;
  years: number;
  months: number;
  currency: CurrencyCode;
  emi: number;
  totalPayment: number;
  totalInterest: number;
  schedule: AmortisationYear[];
}

export type LoanCalculation = { ok: true; result: LoanResult } | { ok: false; error: string };

/** Validate raw form values. Returns an error message key, or null. */
export function validateLoanInputs(amount: number, annualRate: number, years: number): string | null {
  if (!Number.isFinite(amount) || amount <= 0) return "amountInvalid";
  if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 60) return "rateInvalid";
  if (!Number.isFinite(years) || years < 1 || years > 30) return "termInvalid";
  return null;
}

export function calculateLoan(
  amount: number,
  annualRate: number,
  years: number,
  currency: CurrencyCode,
): LoanCalculation {
  const error = validateLoanInputs(amount, annualRate, years);
  if (error) return { ok: false, error };
  const months = Math.round(years * 12);
  const emi = calculateMonthlyPayment(amount, annualRate, months);
  const totalPayment = emi * months;
  const totalInterest = totalPayment - amount;

  // Yearly amortisation: step through each month, grouping by year.
  const schedule: AmortisationYear[] = [];
  let balance = amount;
  const monthlyRate = annualRate / 100 / 12;
  const totalYears = Math.ceil(years);
  for (let year = 1; year <= totalYears; year++) {
    let interestPaid = 0;
    let principalPaid = 0;
    const monthsThisYear = Math.min(12, months - (year - 1) * 12);
    for (let m = 0; m < monthsThisYear; m++) {
      const interest = balance * monthlyRate;
      const principal = emi - interest;
      interestPaid += interest;
      principalPaid += principal;
      balance -= principal;
    }
    if (year === totalYears || Math.abs(balance) < 0.01) balance = 0;
    schedule.push({
      year,
      interestPaid,
      principalPaid,
      remainingBalance: Math.max(0, balance),
    });
  }

  return {
    ok: true,
    result: {
      principal: amount,
      annualRate,
      years,
      months,
      currency,
      emi,
      totalPayment,
      totalInterest,
      schedule,
    },
  };
}
