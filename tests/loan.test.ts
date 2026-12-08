import { describe, expect, it } from "vitest";
import {
  calculateLoan,
  calculateMonthlyPayment,
  formatMoney,
  validateLoanInputs,
} from "@/lib/calculators/loan";

/**
 * Loan / EMI tests — the worked example on the page is
 * Rs. 100,000 at 10% per year for 5 years:
 * EMI = 100000 * r * (1+r)^60 / ((1+r)^60 - 1), r = 0.10/12,
 * which gives EMI 2124.70, total payment 127482.27 and total
 * interest 27482.27 (verified independently in Python).
 */

describe("calculateLoan — worked example from the page", () => {
  it("Rs. 100,000 at 10% for 5 years gives EMI Rs. 2,124.70, interest Rs. 27,482.27", () => {
    const r = calculateLoan(100000, 10, 5, "PKR");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.emi).toBeCloseTo(2124.7, 0); // within Rs. 1
    expect(Math.abs(r.result.emi - 2124.7)).toBeLessThan(1);
    expect(Math.abs(r.result.totalInterest - 27482)).toBeLessThan(2);
    expect(r.result.totalPayment).toBeCloseTo(127482.27, 0);
    expect(r.result.months).toBe(60);
    expect(formatMoney(r.result.emi, "PKR")).toBe("Rs. 2,124.70");
  });

  it("the yearly schedule adds up: interest + principal = loan, final balance 0", () => {
    const r = calculateLoan(100000, 10, 5, "PKR");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.schedule).toHaveLength(5);
    const interestSum = r.result.schedule.reduce((s, y) => s + y.interestPaid, 0);
    const principalSum = r.result.schedule.reduce((s, y) => s + y.principalPaid, 0);
    expect(interestSum).toBeCloseTo(r.result.totalInterest, 0);
    expect(principalSum).toBeCloseTo(100000, 0);
    expect(r.result.schedule[4].remainingBalance).toBe(0);
    // Year 1: mostly interest early in the loan
    expect(r.result.schedule[0].interestPaid).toBeCloseTo(9269.64, 0);
    expect(r.result.schedule[0].remainingBalance).toBeCloseTo(83773.19, 0);
  });
});

describe("calculateLoan — general cases", () => {
  it("a 0% rate loan has no interest: EMI is principal / months", () => {
    const r = calculateLoan(120000, 0, 10, "USD");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.emi).toBe(1000);
    expect(r.result.totalInterest).toBe(0);
    expect(r.result.totalPayment).toBe(120000);
  });

  it("calculateMonthlyPayment matches the EMI formula for a short loan", () => {
    // $12,000 at 12% for 1 year: r = 0.01, n = 12 -> EMI 1066.19
    expect(calculateMonthlyPayment(12000, 12, 12)).toBeCloseTo(1066.19, 0);
    expect(calculateMonthlyPayment(12000, 0, 12)).toBe(1000);
  });

  it("a longer term lowers the EMI but raises total interest", () => {
    const short = calculateLoan(100000, 10, 5, "USD");
    const long = calculateLoan(100000, 10, 10, "USD");
    expect(short.ok && long.ok).toBe(true);
    if (!short.ok || !long.ok) return;
    expect(long.result.emi).toBeLessThan(short.result.emi);
    expect(long.result.totalInterest).toBeGreaterThan(short.result.totalInterest);
  });

  it("formatMoney uses the right symbol for each currency", () => {
    expect(formatMoney(2124.7, "USD")).toBe("$2,124.70");
    expect(formatMoney(2124.7, "GBP")).toBe("£2,124.70");
    expect(formatMoney(2124.7, "PKR")).toBe("Rs. 2,124.70");
    expect(formatMoney(2124.7, "EUR")).toBe("€2,124.70");
  });
});

describe("calculateLoan — invalid inputs", () => {
  it("rejects a zero or negative loan amount", () => {
    expect(validateLoanInputs(0, 10, 5)).toBe("amountInvalid");
    expect(validateLoanInputs(-5000, 10, 5)).toBe("amountInvalid");
    const r = calculateLoan(0, 10, 5, "USD");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("amountInvalid");
  });

  it("rejects a negative rate and a rate above 60%", () => {
    expect(validateLoanInputs(100000, -1, 5)).toBe("rateInvalid");
    expect(validateLoanInputs(100000, 61, 5)).toBe("rateInvalid");
    expect(validateLoanInputs(100000, 60, 5)).toBeNull(); // 60% is allowed
  });

  it("rejects a term below 1 year and above 30 years", () => {
    expect(validateLoanInputs(100000, 10, 0)).toBe("termInvalid");
    expect(validateLoanInputs(100000, 10, 31)).toBe("termInvalid");
    expect(validateLoanInputs(100000, 10, 30)).toBeNull(); // 30 years is allowed
  });

  it("rejects non-numeric input", () => {
    expect(validateLoanInputs(NaN, 10, 5)).toBe("amountInvalid");
    expect(validateLoanInputs(100000, NaN, 5)).toBe("rateInvalid");
    expect(validateLoanInputs(100000, 10, NaN)).toBe("termInvalid");
  });
});
