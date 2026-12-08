import { describe, expect, it } from "vitest";
import { calculateCompound, periodsPerYear, validateCompoundInputs } from "@/lib/calculators/compound";

/**
 * Compound interest tests — the worked example on the page is
 * $1,000 at 5% per year for 10 years, compounded yearly:
 * 1000 * 1.05^10 = 1628.8946..., so the final amount is
 * $1,628.89 and total interest is $628.89.
 */

describe("calculateCompound — worked example from the page", () => {
  it("$1,000 at 5% for 10 years, yearly, grows to $1,628.89", () => {
    const r = calculateCompound(1000, 5, 10, "yearly");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.finalAmount).toBeCloseTo(1628.89, 1);
    expect(r.result.totalInterest).toBeCloseTo(628.89, 1);
    expect(r.result.breakdown).toHaveLength(10);
    expect(r.result.breakdown[0].balance).toBeCloseTo(1050, 2);
    expect(r.result.breakdown[9].balance).toBeCloseTo(1628.89, 1);
  });

  it("the yearly breakdown adds up: interest each year sums to the total", () => {
    const r = calculateCompound(1000, 5, 10, "yearly");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const sum = r.result.breakdown.reduce((s, y) => s + y.interestEarned, 0);
    expect(sum).toBeCloseTo(r.result.totalInterest, 6);
    // Interest earned grows every year under compounding
    expect(r.result.breakdown[9].interestEarned).toBeGreaterThan(r.result.breakdown[0].interestEarned);
    expect(r.result.breakdown[0].interestEarned).toBeCloseTo(50, 2);
    expect(r.result.breakdown[9].interestEarned).toBeCloseTo(77.57, 1);
  });
});

describe("calculateCompound — general cases", () => {
  it("monthly compounding gives slightly more than yearly at the same rate", () => {
    const yearly = calculateCompound(1000, 5, 10, "yearly");
    const monthly = calculateCompound(1000, 5, 10, "monthly");
    expect(yearly.ok && monthly.ok).toBe(true);
    if (!yearly.ok || !monthly.ok) return;
    // 1000 * (1 + 0.05/12)^120 = 1647.01
    expect(monthly.result.finalAmount).toBeCloseTo(1647.01, 0);
    expect(monthly.result.finalAmount).toBeGreaterThan(yearly.result.finalAmount);
  });

  it("quarterly and half-yearly sit between yearly and monthly", () => {
    const yearly = calculateCompound(1000, 5, 10, "yearly");
    const half = calculateCompound(1000, 5, 10, "half-yearly");
    const quarterly = calculateCompound(1000, 5, 10, "quarterly");
    const monthly = calculateCompound(1000, 5, 10, "monthly");
    expect(yearly.ok && half.ok && quarterly.ok && monthly.ok).toBe(true);
    if (!yearly.ok || !half.ok || !quarterly.ok || !monthly.ok) return;
    expect(half.result.finalAmount).toBeGreaterThan(yearly.result.finalAmount);
    expect(quarterly.result.finalAmount).toBeGreaterThan(half.result.finalAmount);
    expect(monthly.result.finalAmount).toBeGreaterThan(quarterly.result.finalAmount);
  });

  it("a 0% rate never grows: final amount equals the principal", () => {
    const r = calculateCompound(5000, 0, 20, "monthly");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.finalAmount).toBe(5000);
    expect(r.result.totalInterest).toBe(0);
  });

  it("periods per year are 1, 2, 4 and 12", () => {
    expect(periodsPerYear.yearly).toBe(1);
    expect(periodsPerYear["half-yearly"]).toBe(2);
    expect(periodsPerYear.quarterly).toBe(4);
    expect(periodsPerYear.monthly).toBe(12);
  });
});

describe("calculateCompound — invalid inputs", () => {
  it("rejects a zero or negative principal", () => {
    expect(validateCompoundInputs(0, 5, 10, "yearly")).toBe("principalInvalid");
    expect(validateCompoundInputs(-100, 5, 10, "yearly")).toBe("principalInvalid");
  });

  it("rejects a negative rate and a rate above 50%", () => {
    expect(validateCompoundInputs(1000, -1, 10, "yearly")).toBe("rateInvalid");
    expect(validateCompoundInputs(1000, 51, 10, "yearly")).toBe("rateInvalid");
    expect(validateCompoundInputs(1000, 50, 10, "yearly")).toBeNull(); // 50% is allowed
  });

  it("rejects years below 1 and above 50", () => {
    expect(validateCompoundInputs(1000, 5, 0, "yearly")).toBe("yearsInvalid");
    expect(validateCompoundInputs(1000, 5, 51, "yearly")).toBe("yearsInvalid");
    expect(validateCompoundInputs(1000, 5, 50, "yearly")).toBeNull(); // 50 years is allowed
  });

  it("rejects an unknown compounding frequency", () => {
    expect(validateCompoundInputs(1000, 5, 10, "daily")).toBe("frequencyInvalid");
    const r = calculateCompound(1000, 5, 10, "daily" as never);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("frequencyInvalid");
  });
});
