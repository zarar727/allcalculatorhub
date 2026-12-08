import { describe, expect, it } from "vitest";
import {
  calculateFlatMonthlyPayment,
  calculateHomeLoan,
  calculateIslamicEstimate,
  calculateLoan,
  calculateMonthlyPayment,
  formatMoney,
  validateHomeLoanInputs,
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
    const r = calculateLoan(100000, 10, 60, "PKR");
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
    const r = calculateLoan(100000, 10, 60, "PKR");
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
    const r = calculateLoan(120000, 0, 120, "USD");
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
    const short = calculateLoan(100000, 10, 60, "USD");
    const long = calculateLoan(100000, 10, 120, "USD");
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
    expect(validateLoanInputs(0, 10, 60)).toBe("amountInvalid");
    expect(validateLoanInputs(-5000, 10, 60)).toBe("amountInvalid");
    const r = calculateLoan(0, 10, 60, "USD");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("amountInvalid");
  });

  it("rejects a negative rate and a rate above 60%", () => {
    expect(validateLoanInputs(100000, -1, 60)).toBe("rateInvalid");
    expect(validateLoanInputs(100000, 61, 60)).toBe("rateInvalid");
    expect(validateLoanInputs(100000, 60, 60)).toBeNull(); // 60% is allowed
  });

  it("rejects a term below 1 month and above 360 months (30 years)", () => {
    expect(validateLoanInputs(100000, 10, 0)).toBe("termInvalid");
    expect(validateLoanInputs(100000, 10, 361)).toBe("termInvalid");
    expect(validateLoanInputs(100000, 10, 360)).toBeNull(); // 30 years is allowed
    expect(validateLoanInputs(100000, 10, 1)).toBeNull(); // 1 month is allowed
  });

  it("a 6-month loan works: same EMI maths, 6 payments", () => {
    const r = calculateLoan(12000, 0, 6, "USD");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.emi).toBe(2000);
    expect(r.result.months).toBe(6);
    expect(r.result.schedule).toHaveLength(1); // one (partial) year row
  });

  it("rejects non-numeric input", () => {
    expect(validateLoanInputs(NaN, 10, 60)).toBe("amountInvalid");
    expect(validateLoanInputs(100000, NaN, 60)).toBe("rateInvalid");
    expect(validateLoanInputs(100000, 10, NaN)).toBe("termInvalid");
  });
});

describe("flat vs reducing rate", () => {
  it("flat rate: total interest = P x rate x years, monthly = (P + interest) / n", () => {
    // 100,000 at 12% flat for 12 months: interest = 12,000, monthly = 112,000 / 12 = 9,333.33
    const r = calculateLoan(100_000, 12, 12, "PKR", { rateType: "flat" });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.totalInterest).toBeCloseTo(12_000, 2);
    expect(r.result.emi).toBeCloseTo(9333.33, 2);
    expect(r.result.rateType).toBe("flat");
  });

  it("the same rate costs more flat than reducing", () => {
    const flat = calculateLoan(100_000, 12, 12, "PKR", { rateType: "flat" });
    const reducing = calculateLoan(100_000, 12, 12, "PKR", { rateType: "reducing" });
    expect(flat.ok && reducing.ok).toBe(true);
    if (!flat.ok || !reducing.ok) return;
    expect(flat.result.totalInterest).toBeGreaterThan(reducing.result.totalInterest);
    // reducing 100k @ 12% / 12m: EMI ~8,884.88, interest ~6,618.55
    expect(reducing.result.totalInterest).toBeCloseTo(6618.55, 1);
  });

  it("flat monthly payment helper matches the result", () => {
    expect(calculateFlatMonthlyPayment(100_000, 12, 12)).toBeCloseTo(9333.33, 2);
    expect(calculateFlatMonthlyPayment(100_000, 0, 12)).toBeCloseTo(8333.33, 2);
  });
});

describe("extra payments", () => {
  it("extra monthly payment finishes the loan early and saves interest", () => {
    const plain = calculateLoan(100_000, 12, 12, "PKR");
    const extra = calculateLoan(100_000, 12, 12, "PKR", { extraMonthly: 1000 });
    expect(plain.ok && extra.ok).toBe(true);
    if (!plain.ok || !extra.ok) return;
    expect(extra.result.payoffMonths).toBeLessThan(12);
    expect(extra.result.monthsSaved).toBeGreaterThan(0);
    expect(extra.result.interestSaved).toBeGreaterThan(0);
    expect(extra.result.payoffMonths + extra.result.monthsSaved).toBe(12);
  });

  it("a lump sum in month 1 saves interest too", () => {
    const plain = calculateLoan(100_000, 12, 12, "PKR");
    const lump = calculateLoan(100_000, 12, 12, "PKR", { extraLumpSum: 20_000 });
    expect(plain.ok && lump.ok).toBe(true);
    if (!plain.ok || !lump.ok) return;
    expect(lump.result.payoffMonths).toBeLessThan(12);
    expect(lump.result.interestSaved).toBeGreaterThan(0);
  });

  it("no extra payments means no savings and payoff = term", () => {
    const r = calculateLoan(100_000, 12, 12, "PKR");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.payoffMonths).toBe(12);
    expect(r.result.monthsSaved).toBe(0);
    expect(r.result.interestSaved).toBe(0);
  });

  it("extra payments on a flat loan shorten the term but never save interest", () => {
    const r = calculateLoan(100_000, 12, 12, "PKR", { rateType: "flat", extraMonthly: 1000 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.payoffMonths).toBeLessThan(12);
    expect(r.result.interestSaved).toBe(0);
    // the schedule's interest still adds up to the full flat interest
    const scheduleInterest = r.result.schedule.reduce((s, y) => s + y.interestPaid, 0);
    expect(scheduleInterest).toBeCloseTo(r.result.totalInterest, 1);
  });

  it("extra amounts are validated: negative rejected, above principal rejected", () => {
    expect(calculateLoan(100_000, 12, 12, "PKR", { extraMonthly: -100 }).ok).toBe(false);
    const tooLarge = calculateLoan(100_000, 12, 12, "PKR", { extraLumpSum: 200_000 });
    expect(tooLarge.ok).toBe(false);
    if (!tooLarge.ok) expect(tooLarge.error).toBe("extraTooLarge");
  });
});

describe("Islamic financing estimate", () => {
  it("no interest: total profit = P x profit rate x years, monthly = (P + profit) / n", () => {
    // 1,000,000 at 10% profit for 24 months: profit = 200,000, monthly = 50,000
    const r = calculateIslamicEstimate(1_000_000, 10, 24, "PKR");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.totalProfit).toBe(200_000);
    expect(r.result.totalPayment).toBe(1_200_000);
    expect(r.result.monthlyPayment).toBe(50_000);
  });

  it("zero profit rate means monthly = principal / months", () => {
    const r = calculateIslamicEstimate(120_000, 0, 12, "PKR");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.monthlyPayment).toBe(10_000);
    expect(r.result.totalProfit).toBe(0);
  });

  it("invalid inputs are rejected like a loan", () => {
    expect(calculateIslamicEstimate(0, 10, 12, "PKR").ok).toBe(false);
    expect(calculateIslamicEstimate(100_000, 10, 0, "PKR").ok).toBe(false);
  });
});


/**
 * Home loan mode tests (moved from the old standalone Mortgage
 * Calculator, merged into the Loan Calculator in Section E).
 * Worked example: a $300,000 home with a $60,000 down payment at
 * 6% per year over 30 years: loan $240,000, monthly payment
 * $1,438.92, total interest $278,011.65. Over 15 years the same
 * loan costs $2,025.26 per month with total interest $124,546.15.
 */
describe("calculateHomeLoan — worked example from the page", () => {
  it("$300,000 home, $60,000 down, 6% for 30 years: $1,438.92 a month", () => {
    const r = calculateHomeLoan(300000, 60000, 6, 30);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.loanAmount).toBe(240000);
    expect(r.result.monthlyPayment).toBeCloseTo(1438.92, 1);
    expect(r.result.totalInterest).toBeCloseTo(278011.65, 0);
    expect(r.result.totalPayment).toBeCloseTo(518011.65, 0);
  });

  it("the 15 vs 30 year comparison matches the same formula for both terms", () => {
    const r = calculateHomeLoan(300000, 60000, 6, 30);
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

describe("calculateHomeLoan — general cases", () => {
  it("a 0% rate mortgage has no interest: payment is loan / months", () => {
    const r = calculateHomeLoan(300000, 60000, 0, 30);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.monthlyPayment).toBeCloseTo(240000 / 360, 6);
    expect(r.result.totalInterest).toBeCloseTo(0, 6);
  });

  it("no down payment means the loan equals the home price", () => {
    const r = calculateHomeLoan(200000, 0, 5, 20);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.loanAmount).toBe(200000);
    expect(r.result.monthlyPayment).toBeGreaterThan(0);
  });

  it("a larger down payment lowers the monthly payment", () => {
    const small = calculateHomeLoan(300000, 30000, 6, 30);
    const large = calculateHomeLoan(300000, 120000, 6, 30);
    expect(small.ok && large.ok).toBe(true);
    if (!small.ok || !large.ok) return;
    expect(large.result.monthlyPayment).toBeLessThan(small.result.monthlyPayment);
  });
});

describe("calculateHomeLoan — invalid inputs", () => {
  it("rejects a zero or negative home price", () => {
    expect(validateHomeLoanInputs(0, 0, 6, 30)).toBe("priceInvalid");
    expect(validateHomeLoanInputs(-100000, 0, 6, 30)).toBe("priceInvalid");
  });

  it("rejects a down payment above the home price, but allows 0 and full price", () => {
    expect(validateHomeLoanInputs(300000, 300001, 6, 30)).toBe("downPaymentInvalid");
    expect(validateHomeLoanInputs(300000, -1, 6, 30)).toBe("downPaymentInvalid");
    expect(validateHomeLoanInputs(300000, 0, 6, 30)).toBeNull();
    expect(validateHomeLoanInputs(300000, 300000, 6, 30)).toBeNull();
  });

  it("rejects a negative rate and a rate above 30%", () => {
    expect(validateHomeLoanInputs(300000, 60000, -1, 30)).toBe("rateInvalid");
    expect(validateHomeLoanInputs(300000, 60000, 31, 30)).toBe("rateInvalid");
    expect(validateHomeLoanInputs(300000, 60000, 30, 30)).toBeNull(); // 30% is allowed
  });

  it("rejects a term below 1 year and above 40 years", () => {
    expect(validateHomeLoanInputs(300000, 60000, 6, 0)).toBe("termInvalid");
    expect(validateHomeLoanInputs(300000, 60000, 6, 41)).toBe("termInvalid");
    expect(validateHomeLoanInputs(300000, 60000, 6, 40)).toBeNull(); // 40 years is allowed
  });
});

describe("calculateHomeLoan — currency", () => {
  it("defaults to PKR and keeps the currency on the result", () => {
    const r = calculateHomeLoan(300000, 60000, 6, 30);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.currency).toBe("PKR");
    expect(r.result.monthlyPayment).toBeCloseTo(1438.92, 2);
  });

  it("keeps an explicit USD currency", () => {
    const r = calculateHomeLoan(300000, 60000, 6, 30, "USD");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.currency).toBe("USD");
    expect(r.result.monthlyPayment).toBeCloseTo(1438.92, 2);
  });
});
