import { describe, expect, it } from "vitest";
import { calculateMortgage, validateMortgageInputs } from "@/lib/calculators/mortgage";

/**
 * Mortgage tests — the worked example on the page is a $300,000
 * home with a $60,000 down payment at 6% per year over 30 years:
 * loan $240,000, r = 0.005, n = 360, (1.005)^360 = 6.0226,
 * monthly payment = 240000 * 0.005 * 6.0226 / 5.0226 = $1,438.92,
 * total interest $278,011.65. The same loan over 15 years costs
 * $2,025.26 per month with total interest $124,546.15.
 */

describe("calculateMortgage — worked example from the page", () => {
  it("$300,000 home, $60,000 down, 6% for 30 years: $1,438.92 a month", () => {
    const r = calculateMortgage(300000, 60000, 6, 30);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.loanAmount).toBe(240000);
    expect(r.result.monthlyPayment).toBeCloseTo(1438.92, 1);
    expect(r.result.totalInterest).toBeCloseTo(278011.65, 0);
    expect(r.result.totalPayment).toBeCloseTo(518011.65, 0);
  });

  it("the 15 vs 30 year comparison matches the same formula for both terms", () => {
    const r = calculateMortgage(300000, 60000, 6, 30);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.comparison).toHaveLength(2);
    const [fifteen, thirty] = r.result.comparison;
    expect(fifteen.termYears).toBe(15);
    expect(fifteen.monthlyPayment).toBeCloseTo(2025.26, 1);
    expect(fifteen.totalInterest).toBeCloseTo(124546.15, 0);
    expect(thirty.termYears).toBe(30);
    expect(thirty.monthlyPayment).toBeCloseTo(1438.92, 1);
    expect(thirty.totalInterest).toBeCloseTo(278011.65, 0);
    // Shorter term: higher payment, much less total interest
    expect(fifteen.monthlyPayment).toBeGreaterThan(thirty.monthlyPayment);
    expect(fifteen.totalInterest).toBeLessThan(thirty.totalInterest);
  });
});

describe("calculateMortgage — general cases", () => {
  it("a 0% rate mortgage has no interest: payment is loan / months", () => {
    const r = calculateMortgage(300000, 60000, 0, 30);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.monthlyPayment).toBeCloseTo(240000 / 360, 6);
    expect(r.result.totalInterest).toBeCloseTo(0, 6);
  });

  it("no down payment means the loan equals the home price", () => {
    const r = calculateMortgage(200000, 0, 5, 20);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.loanAmount).toBe(200000);
    expect(r.result.monthlyPayment).toBeGreaterThan(0);
  });

  it("a larger down payment lowers the monthly payment", () => {
    const small = calculateMortgage(300000, 30000, 6, 30);
    const large = calculateMortgage(300000, 120000, 6, 30);
    expect(small.ok && large.ok).toBe(true);
    if (!small.ok || !large.ok) return;
    expect(large.result.monthlyPayment).toBeLessThan(small.result.monthlyPayment);
  });
});

describe("calculateMortgage — invalid inputs", () => {
  it("rejects a zero or negative home price", () => {
    expect(validateMortgageInputs(0, 0, 6, 30)).toBe("priceInvalid");
    expect(validateMortgageInputs(-100000, 0, 6, 30)).toBe("priceInvalid");
  });

  it("rejects a down payment above the home price, but allows 0 and full price", () => {
    expect(validateMortgageInputs(300000, 300001, 6, 30)).toBe("downPaymentInvalid");
    expect(validateMortgageInputs(300000, -1, 6, 30)).toBe("downPaymentInvalid");
    expect(validateMortgageInputs(300000, 0, 6, 30)).toBeNull();
    expect(validateMortgageInputs(300000, 300000, 6, 30)).toBeNull();
  });

  it("rejects a negative rate and a rate above 30%", () => {
    expect(validateMortgageInputs(300000, 60000, -1, 30)).toBe("rateInvalid");
    expect(validateMortgageInputs(300000, 60000, 31, 30)).toBe("rateInvalid");
    expect(validateMortgageInputs(300000, 60000, 30, 30)).toBeNull(); // 30% is allowed
  });

  it("rejects a term below 1 year and above 40 years", () => {
    expect(validateMortgageInputs(300000, 60000, 6, 0)).toBe("termInvalid");
    expect(validateMortgageInputs(300000, 60000, 6, 41)).toBe("termInvalid");
    expect(validateMortgageInputs(300000, 60000, 6, 40)).toBeNull(); // 40 years is allowed
  });
});
