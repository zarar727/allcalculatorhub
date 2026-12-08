import { describe, expect, it } from "vitest";
import { calculateSalary, validateSalaryInputs } from "@/lib/calculators/salary";

/**
 * Salary calculation tests — gross equivalents only (no tax).
 * Worked example verified by hand:
 * $60,000/yr at 40 hrs/week → $5,000.00/month (60000/12),
 * $1,153.85/week (60000/52), $230.77/day (weekly/5),
 * $28.85/hour (60000/(52×40) = 28.846…).
 */

describe("calculateSalary — worked example from the page", () => {
  it("$60,000/yr at 40 hrs/week is $5,000/mo, $1,153.85/wk, $230.77/day, $28.85/hr", () => {
    const r = calculateSalary(60000, 40);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.monthly).toBe(5000);
    expect(r.result.weekly).toBe(1153.85);
    expect(r.result.daily).toBe(230.77);
    expect(r.result.hourly).toBe(28.85);
    expect(r.result.annual).toBe(60000);
  });
});

describe("calculateSalary — general cases", () => {
  it("$52,000/yr at 40 hrs/week is $1,000/week and $25/hour exactly", () => {
    const r = calculateSalary(52000, 40);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.monthly).toBe(4333.33); // 52000/12 = 4333.333…
    expect(r.result.weekly).toBe(1000);
    expect(r.result.daily).toBe(200);
    expect(r.result.hourly).toBe(25);
  });

  it("$120,000/yr at 20 hrs/week is $10,000/month and $115.38/hour", () => {
    const r = calculateSalary(120000, 20);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.monthly).toBe(10000);
    expect(r.result.hourly).toBe(115.38); // 120000/1040 = 115.3846…
  });

  it("part-time hours work: $30,000/yr at 37.5 hrs/week is $15.38/hour", () => {
    const r = calculateSalary(30000, 37.5);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.hourly).toBe(15.38); // 30000/(52×37.5) = 15.3846…
    expect(r.result.weekly).toBe(576.92);
  });

  it("daily pay is always weekly pay divided by 5", () => {
    const r = calculateSalary(100000, 40);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.weekly).toBe(1923.08);
    expect(r.result.daily).toBe(384.62); // 1923.076…/5 = 384.615…
  });
});

describe("calculateSalary — invalid inputs", () => {
  it("rejects a salary of 0 or less", () => {
    expect(validateSalaryInputs(0, 40)).toBe("salaryInvalid");
    expect(validateSalaryInputs(-5000, 40)).toBe("salaryInvalid");
    expect(validateSalaryInputs(NaN, 40)).toBe("salaryInvalid");
  });

  it("rejects a salary above 10,000,000", () => {
    expect(validateSalaryInputs(10000001, 40)).toBe("salaryInvalid");
    expect(validateSalaryInputs(10000000, 40)).toBeNull();
  });

  it("rejects hours outside 1–80 per week", () => {
    expect(validateSalaryInputs(60000, 0)).toBe("hoursInvalid");
    expect(validateSalaryInputs(60000, 81)).toBe("hoursInvalid");
    expect(validateSalaryInputs(60000, NaN)).toBe("hoursInvalid");
  });

  it("accepts the 1-hour and 80-hour limits", () => {
    expect(validateSalaryInputs(60000, 1)).toBeNull();
    expect(validateSalaryInputs(60000, 80)).toBeNull();
    const r = calculateSalary(60000, 1);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result.hourly).toBe(1153.85);
  });
});
