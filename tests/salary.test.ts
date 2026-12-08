import { describe, expect, it } from "vitest";
import { calculateSalary, hoursPerWeekFromHoursPerDay, validateSalaryInputs } from "@/lib/calculators/salary";

/**
 * Salary calculation tests — gross equivalents only (no tax).
 * Worked example verified by hand:
 * $5,000/month (=$60,000/yr) at 40 hrs/week, 6 days/week →
 * $5,000.00/month (60000/12), $1,153.85/week (60000/52),
 * $192.31/day (weekly/6), $28.85/hour (60000/(52×40) = 28.846…).
 */

describe("calculateSalary — worked example from the page", () => {
  it("$5,000/month at 40 hrs/week, 6 days/week is $5,000/mo, $1,153.85/wk, $192.31/day, $28.85/hr", () => {
    const r = calculateSalary(5000, "monthly", 40, 6, "USD");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.monthly).toBe(5000);
    expect(r.result.weekly).toBe(1153.85);
    expect(r.result.daily).toBe(192.31);
    expect(r.result.hourly).toBe(28.85);
    expect(r.result.annual).toBe(60000);
    expect(r.result.daysPerWeek).toBe(6);
    expect(r.result.payPeriod).toBe("monthly");
    expect(r.result.currency).toBe("USD");
  });

  it("$60,000/year gives the same result as $5,000/month", () => {
    const r = calculateSalary(60000, "annual", 40, 6, "USD");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.monthly).toBe(5000);
    expect(r.result.weekly).toBe(1153.85);
    expect(r.result.daily).toBe(192.31);
    expect(r.result.hourly).toBe(28.85);
  });

  it("same salary over 5 days is $230.77/day", () => {
    const r = calculateSalary(5000, "monthly", 40, 5, "USD");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.daily).toBe(230.77); // 1153.846…/5 = 230.769…
    expect(r.result.weekly).toBe(1153.85);
    expect(r.result.hourly).toBe(28.85);
  });
});

describe("calculateSalary — general cases", () => {
  it("Rs. 60,000/month at 40 hrs/week, 6 days/week is Rs. 13,846.15/week and Rs. 2,307.69/day", () => {
    const r = calculateSalary(60000, "monthly", 40, 6, "PKR");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.annual).toBe(720000);
    expect(r.result.monthly).toBe(60000);
    expect(r.result.weekly).toBe(13846.15); // 720000/52 = 13846.153…
    expect(r.result.daily).toBe(2307.69); // 13846.153…/6 = 2307.692…
    expect(r.result.hourly).toBe(346.15); // 720000/2080 = 346.153…
    expect(r.result.currency).toBe("PKR");
  });

  it("$52,000/yr at 40 hrs/week, 5 days/week is $1,000/week, $200/day and $25/hour exactly", () => {
    const r = calculateSalary(52000, "annual", 40, 5, "USD");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.monthly).toBe(4333.33); // 52000/12 = 4333.333…
    expect(r.result.weekly).toBe(1000);
    expect(r.result.daily).toBe(200);
    expect(r.result.hourly).toBe(25);
  });

  it("$120,000/yr at 20 hrs/week is $10,000/month and $115.38/hour", () => {
    const r = calculateSalary(120000, "annual", 20, 6, "USD");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.monthly).toBe(10000);
    expect(r.result.hourly).toBe(115.38); // 120000/1040 = 115.3846…
  });

  it("part-time hours work: $30,000/yr at 37.5 hrs/week is $15.38/hour", () => {
    const r = calculateSalary(30000, "annual", 37.5, 6, "USD");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.hourly).toBe(15.38); // 30000/(52×37.5) = 15.3846…
    expect(r.result.weekly).toBe(576.92);
  });

  it("daily pay is weekly pay divided by the selected days", () => {
    const r = calculateSalary(100000, "annual", 40, 6, "USD");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.weekly).toBe(1923.08);
    expect(r.result.daily).toBe(320.51); // 1923.076…/6 = 320.512…
  });

  it("7-day week: $100,000/yr is $274.73/day", () => {
    const r = calculateSalary(100000, "annual", 40, 7, "USD");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.daily).toBe(274.73); // 1923.076…/7 = 274.725…
  });
});

describe("calculateSalary — invalid inputs", () => {
  it("rejects a salary of 0 or less", () => {
    expect(validateSalaryInputs(0, "monthly", 40, 6)).toBe("salaryInvalid");
    expect(validateSalaryInputs(-5000, "annual", 40, 6)).toBe("salaryInvalid");
    expect(validateSalaryInputs(NaN, "monthly", 40, 6)).toBe("salaryInvalid");
  });

  it("cap is 1 trillion per year: rejects only absurd figures, never a real salary", () => {
    expect(validateSalaryInputs(1_000_000_000_001, "annual", 40, 6)).toBe("salaryInvalid");
    expect(validateSalaryInputs(1_000_000_000_000, "annual", 40, 6)).toBeNull();
    expect(validateSalaryInputs(12_000_000, "annual", 40, 6)).toBeNull(); // Rs. 12M/yr is normal
    expect(validateSalaryInputs(100_000_000, "monthly", 40, 6)).toBeNull(); // 1.2B/yr — huge, but under the cap
    expect(validateSalaryInputs(100_000_000_000, "monthly", 40, 6)).toBe("salaryInvalid"); // 1.2T/yr
    // monthly cap is the same annual cap: 9,000,000/month = 108,000,000/year — accepted now
    expect(validateSalaryInputs(9000000, "monthly", 40, 6)).toBeNull();
    // Rs. 12,000,000/year (1,000,000/month) is an ordinary senior salary — accepted
    expect(validateSalaryInputs(1000000, "monthly", 40, 6)).toBeNull();
    expect(validateSalaryInputs(8000000, "monthly", 40, 6)).toBeNull();
  });

  it("rejects hours outside 1–80 per week", () => {
    expect(validateSalaryInputs(60000, "annual", 0, 6)).toBe("hoursInvalid");
    expect(validateSalaryInputs(60000, "annual", 81, 6)).toBe("hoursInvalid");
    expect(validateSalaryInputs(60000, "annual", NaN, 6)).toBe("hoursInvalid");
  });

  it("rejects days outside 1–7 per week", () => {
    expect(validateSalaryInputs(60000, "annual", 40, 0)).toBe("daysInvalid");
    expect(validateSalaryInputs(60000, "annual", 40, 8)).toBe("daysInvalid");
    expect(validateSalaryInputs(60000, "annual", 40, 5.5)).toBe("daysInvalid");
    expect(validateSalaryInputs(60000, "annual", 40, NaN)).toBe("daysInvalid");
  });

  it("accepts 5, 6 and 7 days per week", () => {
    expect(validateSalaryInputs(60000, "annual", 40, 5)).toBeNull();
    expect(validateSalaryInputs(60000, "annual", 40, 6)).toBeNull();
    expect(validateSalaryInputs(60000, "annual", 40, 7)).toBeNull();
  });

  it("accepts the 1-hour and 80-hour limits", () => {
    expect(validateSalaryInputs(60000, "annual", 1, 6)).toBeNull();
    expect(validateSalaryInputs(60000, "annual", 80, 6)).toBeNull();
    const r = calculateSalary(60000, "annual", 1, 6, "USD");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result.hourly).toBe(1153.85);
  });
});

describe("hours per day", () => {
  it("8 hrs x 6 days = 48 hrs/week -> $24.04/hr at $60,000/yr", () => {
    const hoursPerWeek = hoursPerWeekFromHoursPerDay(8, 6);
    expect(hoursPerWeek).toBe(48);
    const r = calculateSalary(60_000, "annual", hoursPerWeek, 6, "USD", { hoursPerDay: 8 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.hoursPerWeek).toBe(48);
    expect(r.result.hoursPerDay).toBe(8);
    expect(r.result.hourly).toBe(24.04); // 60000 / (52 * 48) = 24.038…
  });

  it("40 hrs/week -> $28.85/hr at $60,000/yr (different hours, different hourly, both correct)", () => {
    const r = calculateSalary(60_000, "annual", 40, 5, "USD");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.hourly).toBe(28.85); // 60000 / (52 * 40) = 28.846…
  });

  it("hours per day is validated: 0 and 17 are rejected", () => {
    expect(validateSalaryInputs(60_000, "annual", 48, 6, 0, 1, 0)).toBe("hoursPerDayInvalid");
    expect(validateSalaryInputs(60_000, "annual", 48, 6, 0, 1, 17)).toBe("hoursPerDayInvalid");
    expect(validateSalaryInputs(60_000, "annual", 48, 6, 0, 1, 8)).toBeNull();
  });
});

describe("overtime", () => {
  it("10 overtime hours at 1.5x on $28.85/hr = $432.69/week overtime", () => {
    const r = calculateSalary(60_000, "annual", 40, 5, "USD", { overtimeHours: 10, overtimeRate: 1.5 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.hourly).toBe(28.85);
    expect(r.result.overtimeWeekly).toBe(432.69); // 10 × 28.846… × 1.5 = 432.692… → 432.69
    // Annual overtime is computed from the unrounded weekly rate: 432.692… × 52 = 22,500
    expect(r.result.overtimeAnnual).toBe(22500);
    expect(r.result.totalAnnual).toBe(82500);
    expect(r.result.totalMonthly).toBe(6875);
  });

  it("no overtime means zero overtime pay and totals equal base pay", () => {
    const r = calculateSalary(60_000, "annual", 40, 5, "USD");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.overtimeWeekly).toBe(0);
    expect(r.result.totalAnnual).toBe(60_000);
    expect(r.result.totalMonthly).toBe(5000);
  });

  it("overtime inputs are validated", () => {
    expect(validateSalaryInputs(60_000, "annual", 40, 5, -1, 1.5)).toBe("overtimeHoursInvalid");
    expect(validateSalaryInputs(60_000, "annual", 40, 5, 41, 1.5)).toBe("overtimeHoursInvalid");
    expect(validateSalaryInputs(60_000, "annual", 40, 5, 10, 0.5)).toBe("overtimeRateInvalid");
    expect(validateSalaryInputs(60_000, "annual", 40, 5, 10, 6)).toBe("overtimeRateInvalid");
    expect(validateSalaryInputs(60_000, "annual", 40, 5, 10, 2)).toBeNull();
  });
});
