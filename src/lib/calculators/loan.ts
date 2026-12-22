/**
 * Loan / EMI calculation — pure functions, no DOM, no React.
 * Reducing-balance EMI formula: monthly rate r = annualRate / 100 / 12,
 * n = months, EMI = P * r * (1 + r)^n / ((1 + r)^n - 1);
 * if the rate is 0, EMI = P / n. The yearly amortisation schedule is
 * built month by month from the same EMI, so its interest and principal
 * columns always add up to the headline totals.
 *
 * Flat rate (offered by some banks, mainly in South Asia): interest is
 * charged on the FULL principal for the whole term, so total interest
 * = P * rate * years and monthly payment = (P + total interest) / n.
 * A flat rate always costs more than the same reducing rate — the
 * calculator shows both so the difference is visible.
 *
 * Islamic financing estimate: no interest. The bank buys the asset
 * and sells it to you at a profit (murabaha) or leases it (ijara);
 * the estimate uses a profit rate on the principal over the term,
 * like a flat rate: total profit = P * profit rate * years,
 * monthly payment = (P + total profit) / n. This is an ESTIMATE
 * only — the real amount depends on the bank's contract and the
 * asset's price; check with the bank before deciding.
 *
 * Extra payments: an extra monthly amount and/or a one-off lump sum
 * (paid in month 1) are added to the payment each month. The loan
 * then finishes earlier — the result shows the months saved and the
 * interest saved, compared with the same loan without extra payments.
 *
 * Term is stored in MONTHS internally (n). The caller may enter the
 * term in years or in months; both go through the same calculation,
 * and the term must be at least 1 month.
 */

import { defaultCurrency, formatMoney, type CurrencyCode } from "@/lib/currency";

export type { CurrencyCode };
export { formatMoney };
export { currencyCodes, currencySymbols, isCurrencyCode } from "@/lib/currency";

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

/** Monthly payment under a FLAT rate: (P + P * rate * years) / months. */
export function calculateFlatMonthlyPayment(
  principal: number,
  annualRate: number,
  months: number,
): number {
  if (months <= 0) return 0;
  const years = months / 12;
  const totalInterest = principal * (annualRate / 100) * years;
  return (principal + totalInterest) / months;
}

export type LoanRateType = "reducing" | "flat";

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
  rateType: LoanRateType;
  emi: number;
  totalPayment: number;
  totalInterest: number;
  schedule: AmortisationYear[];
  /** Extra payments (0 when none): monthly extra and one-off lump sum. */
  extraMonthly: number;
  extraLumpSum: number;
  /** Actual payoff time with extra payments (equals months when none). */
  payoffMonths: number;
  /** Interest saved vs the same loan with no extra payments (0 when none). */
  interestSaved: number;
  /** Months saved vs the original term (0 when none). */
  monthsSaved: number;
}

export type LoanCalculation = { ok: true; result: LoanResult } | { ok: false; error: string };

/** Validate raw form values. Months must be at least 1 (a term shorter than a month makes no sense). Returns an error message key, or null. */
export function validateLoanInputs(amount: number, annualRate: number, months: number): string | null {
  if (!Number.isFinite(amount) || amount <= 0) return "amountInvalid";
  if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 60) return "rateInvalid";
  if (!Number.isFinite(months) || !Number.isInteger(months) || months < 1 || months > 360) return "termInvalid";
  return null;
}

/** Validate an extra-payment amount (monthly extra or lump sum). */
export function validateExtraAmount(value: number, principal: number): string | null {
  if (!Number.isFinite(value) || value < 0) return "extraInvalid";
  if (value > principal) return "extraTooLarge";
  return null;
}

export interface LoanOptions {
  rateType?: LoanRateType;
  /** Extra amount paid every month on top of the EMI (default 0). */
  extraMonthly?: number;
  /** One-off lump sum paid in month 1 on top of the EMI (default 0). */
  extraLumpSum?: number;
}

export function calculateLoan(
  amount: number,
  annualRate: number,
  months: number,
  currency: CurrencyCode,
  options: LoanOptions = {},
): LoanCalculation {
  const error = validateLoanInputs(amount, annualRate, months);
  if (error) return { ok: false, error };
  const rateType: LoanRateType = options.rateType ?? "reducing";
  const extraMonthly = options.extraMonthly ?? 0;
  const extraLumpSum = options.extraLumpSum ?? 0;
  const extraError = validateExtraAmount(extraMonthly, amount) ?? validateExtraAmount(extraLumpSum, amount);
  if (extraError) return { ok: false, error: extraError };

  const emi =
    rateType === "flat"
      ? calculateFlatMonthlyPayment(amount, annualRate, months)
      : calculateMonthlyPayment(amount, annualRate, months);
  const totalPayment = emi * months;
  const totalInterest = totalPayment - amount;

  // Monthly amortisation with extra payments: each month the payment
  // is EMI + extraMonthly (+ the lump sum in month 1), capped at the
  // remaining balance + that month's interest, so the loan can finish
  // early. Flat-rate interest is charged on the full principal every
  // month (interest = P * rate / 12), not on the shrinking balance.
  const schedule: AmortisationYear[] = [];
  let balance = amount;
  const monthlyRate = annualRate / 100 / 12;
  const totalYears = Math.ceil(months / 12);
  let totalInterestPaid = 0;
  let payoffMonths = months;
  let finished = false;
  for (let year = 1; year <= totalYears && !finished; year++) {
    let interestPaid = 0;
    let principalPaid = 0;
    const monthsThisYear = Math.min(12, months - (year - 1) * 12);
    for (let m = 0; m < monthsThisYear; m++) {
      const monthIndex = (year - 1) * 12 + m;
      const interest = rateType === "flat" ? amount * monthlyRate : balance * monthlyRate;
      let payment = emi + extraMonthly + (monthIndex === 0 ? extraLumpSum : 0);
      const maxPayment = balance + interest;
      if (payment > maxPayment) payment = maxPayment;
      const principal = payment - interest;
      interestPaid += interest;
      principalPaid += principal;
      totalInterestPaid += interest;
      balance -= principal;
      if (balance <= 0.01) {
        balance = 0;
        payoffMonths = monthIndex + 1;
        finished = true;
        break;
      }
    }
    schedule.push({
      year,
      interestPaid,
      principalPaid,
      remainingBalance: Math.max(0, balance),
    });
  }

  // Interest saved: the same loan with no extra payments would pay
  // totalInterest; with extras a REDUCING loan pays less. A flat
  // rate is fixed for the whole term — extra payments shorten it but
  // do not reduce the interest — so the remaining flat interest is
  // charged in the final year and the interest saved stays 0.
  if (rateType === "flat" && finished) {
    const remainingFlatInterest = totalInterest - totalInterestPaid;
    if (remainingFlatInterest > 0 && schedule.length > 0) {
      schedule[schedule.length - 1].interestPaid += remainingFlatInterest;
      totalInterestPaid = totalInterest;
    }
  }
  const interestSaved = Math.max(0, totalInterest - totalInterestPaid);

  return {
    ok: true,
    result: {
      principal: amount,
      annualRate,
      years: months / 12,
      months,
      currency,
      rateType,
      emi,
      totalPayment,
      totalInterest,
      schedule,
      extraMonthly,
      extraLumpSum,
      payoffMonths,
      interestSaved,
      monthsSaved: months - payoffMonths,
    },
  };
}

export interface IslamicEstimateResult {
  principal: number;
  /** Profit rate (%) used for the estimate — NOT an interest rate. */
  profitRate: number;
  months: number;
  currency: CurrencyCode;
  /** Total profit the bank would add over the term. */
  totalProfit: number;
  totalPayment: number;
  monthlyPayment: number;
}

export interface HomeLoanTermComparison {
  termYears: number;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
}

export interface HomeLoanResult {
  homePrice: number;
  downPayment: number;
  loanAmount: number;
  annualRate: number;
  years: number;
  currency: CurrencyCode;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  /** 15-year vs 30-year comparison at the same price, down payment and rate. */
  comparison: HomeLoanTermComparison[];
}

export type HomeLoanCalculation =
  | { ok: true; result: HomeLoanResult }
  | { ok: false; error: string };

/** Validate raw home-loan values. Returns an error message key, or null. */
export function validateHomeLoanInputs(
  homePrice: number,
  downPayment: number,
  annualRate: number,
  years: number,
): string | null {
  if (!Number.isFinite(homePrice) || homePrice <= 0) return "priceInvalid";
  if (!Number.isFinite(downPayment) || downPayment < 0 || downPayment > homePrice) {
    return "downPaymentInvalid";
  }
  if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 30) return "rateInvalid";
  if (!Number.isFinite(years) || years < 1 || years > 40) return "termInvalid";
  return null;
}

function homeLoanComparisonFor(
  loanAmount: number,
  annualRate: number,
  termYears: number,
): HomeLoanTermComparison {
  const months = termYears * 12;
  const monthlyPayment = calculateMonthlyPayment(loanAmount, annualRate, months);
  const totalPayment = monthlyPayment * months;
  return { termYears, monthlyPayment, totalPayment, totalInterest: totalPayment - loanAmount };
}

/**
 * Home loan (mortgage): the loan amount is the home price minus
 * the down payment; the monthly payment uses the same reducing-
 * balance EMI formula as a personal loan. Principal + interest
 * only — no tax, insurance or other costs are included. The
 * 15-year vs 30-year comparison re-runs the same formula for both
 * terms at the entered price, down payment and rate.
 */
export function calculateHomeLoan(
  homePrice: number,
  downPayment: number,
  annualRate: number,
  years: number,
  currency: CurrencyCode = defaultCurrency,
): HomeLoanCalculation {
  const error = validateHomeLoanInputs(homePrice, downPayment, annualRate, years);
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
      currency,
      monthlyPayment,
      totalPayment,
      totalInterest,
      comparison: [homeLoanComparisonFor(loanAmount, annualRate, 15), homeLoanComparisonFor(loanAmount, annualRate, 30)],
    },
  };
}

/**
 * Islamic financing ESTIMATE (murabaha/ijara style): no interest.
 * The bank buys the asset and sells/leases it to you at an agreed
 * profit. Total profit = principal × profit rate × years; the
 * monthly payment is (principal + total profit) / months. This is
 * only an estimate — the real amount depends on the bank's contract
 * and the asset's price. Always check with the bank.
 */
export function calculateIslamicEstimate(
  principal: number,
  profitRate: number,
  months: number,
  currency: CurrencyCode,
): { ok: true; result: IslamicEstimateResult } | { ok: false; error: string } {
  const error = validateLoanInputs(principal, profitRate, months);
  if (error) return { ok: false, error };
  const years = months / 12;
  const totalProfit = principal * (profitRate / 100) * years;
  const totalPayment = principal + totalProfit;
  return {
    ok: true,
    result: {
      principal,
      profitRate,
      months,
      currency,
      totalProfit,
      totalPayment,
      monthlyPayment: totalPayment / months,
    },
  };
}
