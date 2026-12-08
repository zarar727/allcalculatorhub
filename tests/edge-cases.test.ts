import { describe, expect, it } from "vitest";
import { calculateAge, validateAgeInputs } from "@/lib/calculators/age";
import { calculateBillSplit } from "@/lib/calculators/bill";
import { calculateBmi, validateBmiInputs } from "@/lib/calculators/bmi";
import { calculateCompound, validateCompoundInputs } from "@/lib/calculators/compound";
import {
  calculateAddDays,
  calculateAddMonths,
  calculateDaysBetween,
  calculateWorkingDays,
  validateAddDaysInputs,
  validateAddMonthsInputs,
  validateDaysBetweenInputs,
} from "@/lib/calculators/datecalc";
import { calculateDiscount, validateDiscountInputs } from "@/lib/calculators/discount";
import { calculateGpa, validateGpaInputs } from "@/lib/calculators/gpa";
import {
  calculateHomeLoan,
  calculateIslamicEstimate,
  calculateLoan,
  validateHomeLoanInputs,
  validateLoanInputs,
} from "@/lib/calculators/loan";
import { calculatePercentage, validatePercentageInputs } from "@/lib/calculators/percentage";
import { calculateSalary, validateSalaryInputs } from "@/lib/calculators/salary";
import { evaluateExpression } from "@/lib/calculators/scientific";
import { convertUnits } from "@/lib/calculators/units";
import { calculateVat } from "@/lib/calculators/vat";
import { calculateZakat } from "@/lib/calculators/zakat";

/**
 * Section I edge-case sweep: EVERY calculator with normal, zero,
 * negative, very large and empty inputs. The UI must never show
 * NaN, Infinity or undefined, and must never freeze.
 *
 * The sweep models the UI flow exactly: inputs are validated first;
 * a rejected input must produce a clear error key, and an accepted
 * input must produce a result in which every number is finite and
 * nothing is undefined. Self-validating calculators (Bill, VAT,
 * Zakat, Scientific, Units) return { ok: false, error } instead.
 */
function assertDisplayable(value: unknown, path = "result"): void {
  if (typeof value === "number") {
    expect(Number.isFinite(value), `${path} must be a finite number, got ${value}`).toBe(true);
  } else if (typeof value === "string") {
    expect(value, `${path} must not contain NaN/Infinity/undefined text`).not.toMatch(
      /NaN|Infinity|undefined/,
    );
  } else if (value !== null && typeof value === "object") {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      expect(v, `${path}.${k} must not be undefined`).not.toBeUndefined();
      assertDisplayable(v, `${path}.${k}`);
    }
  }
}

/** Validate first, then calculate only if validation passed. */
function validatedCalculate(validate: () => string | null, calculate: () => unknown): void {
  const err = validate();
  if (err !== null) {
    expect(typeof err).toBe("string");
    expect(err.length).toBeGreaterThan(0);
  } else {
    assertDisplayable(calculate());
  }
}

/** Self-validating result: either a clean error or a displayable result. */
function expectSafe(fn: () => unknown): void {
  const r = fn();
  if (r !== null && typeof r === "object" && "ok" in (r as Record<string, unknown>)) {
    const res = r as { ok: boolean; error?: unknown };
    if (!res.ok) {
      expect(typeof res.error).toBe("string");
      expect((res.error as string).length).toBeGreaterThan(0);
      return;
    }
  }
  assertDisplayable(r);
}

describe("edge-case sweep — no NaN / Infinity / undefined, no freeze", () => {
  it("age: normal, zero, reversed, very old, empty", () => {
    validatedCalculate(
      () => validateAgeInputs("2000-01-01", "2026-01-01"),
      () => calculateAge("2000-01-01", "2026-01-01"),
    );
    expect(calculateAge("2000-01-01", "2026-01-01")).toEqual(
      expect.objectContaining({ ok: true }),
    );
    const age26 = calculateAge("2000-01-01", "2026-01-01");
    if (age26.ok) expect(age26.result.years).toBe(26);
    else throw new Error("expected age to calculate");
    validatedCalculate(
      () => validateAgeInputs("2026-01-01", "2026-01-01"),
      () => calculateAge("2026-01-01", "2026-01-01"),
    );
    const sameDay = calculateAge("2026-01-01", "2026-01-01");
    if (sameDay.ok) expect(sameDay.result.years).toBe(0);
    else throw new Error("expected age to calculate");
    expect(validateAgeInputs("2026-01-01", "2000-01-01")).not.toBeNull();
    expect(validateAgeInputs("", "2026-01-01")).not.toBeNull();
    validatedCalculate(
      () => validateAgeInputs("1900-01-01", "2026-01-01"),
      () => calculateAge("1900-01-01", "2026-01-01"),
    );
  });

  it("percentage: normal, zero, negative, huge, empty, non-numeric", () => {
    for (const [mode, a, b] of [
      ["of", "20", "250"],
      ["of", "0", "250"],
      ["of", "-20", "250"],
      ["of", "20", "1000000000000"],
      ["is", "50", "250"],
      ["is", "0", "0"],
      ["change", "120", "100"],
      ["change", "-50", "-100"],
      ["change", "0", "100"],
    ] as const) {
      validatedCalculate(
        () => validatePercentageInputs(mode, a, b),
        () => calculatePercentage(mode, a, b),
      );
    }
    expect(validatePercentageInputs("of", "", "250")).not.toBeNull();
    expect(validatePercentageInputs("of", "abc", "250")).not.toBeNull();
    // Change mode: first = OLD (starting) value, second = NEW value.
    // A zero starting value divides by zero, so it is rejected…
    expect(validatePercentageInputs("change", "0", "120")).not.toBeNull();
    // …while falling to zero is a valid −100% change.
    expect(validatePercentageInputs("change", "120", "0")).toBeNull();
    const fellToZero = calculatePercentage("change", "120", "0");
    if (fellToZero.ok) expect(fellToZero.result.answer).toBe(-100);
    else throw new Error("expected percentage change to calculate");
  });

  it("bmi: normal, zero, negative, max, over-max, empty", () => {
    validatedCalculate(() => validateBmiInputs("70", "175"), () => calculateBmi("70", "175"));
    expect(validateBmiInputs("0", "175")).not.toBeNull();
    expect(validateBmiInputs("-70", "175")).not.toBeNull();
    expect(validateBmiInputs("70", "0")).not.toBeNull();
    expect(validateBmiInputs("", "175")).not.toBeNull();
    validatedCalculate(() => validateBmiInputs("400", "250"), () => calculateBmi("400", "250"));
    expect(validateBmiInputs("401", "175")).not.toBeNull();
    expect(validateBmiInputs("70", "251")).not.toBeNull();
  });

  it("loan: normal, zero rate, 1 month, huge, zero/negative/over-max", () => {
    validatedCalculate(
      () => validateLoanInputs(100000, 10, 60),
      () => calculateLoan(100000, 10, 60, "PKR"),
    );
    validatedCalculate(
      () => validateLoanInputs(100000, 0, 60),
      () => calculateLoan(100000, 0, 60, "PKR"),
    );
    validatedCalculate(
      () => validateLoanInputs(100000, 10, 1),
      () => calculateLoan(100000, 10, 1, "PKR"),
    );
    validatedCalculate(
      () => validateLoanInputs(1000000000000, 10, 360),
      () => calculateLoan(1000000000000, 10, 360, "PKR"),
    );
    expect(validateLoanInputs(0, 10, 60)).not.toBeNull();
    expect(validateLoanInputs(-1000, 10, 60)).not.toBeNull();
    expect(validateLoanInputs(100000, 10, 0)).not.toBeNull();
    expect(validateLoanInputs(100000, 61, 60)).not.toBeNull();
    expect(validateLoanInputs(100000, 10, 361)).not.toBeNull();
    expect(validateLoanInputs(Number.NaN, 10, 60)).not.toBeNull();
  });

  it("home loan + islamic estimate: normal, zero down, huge, invalid", () => {
    validatedCalculate(
      () => validateHomeLoanInputs(300000, 60000, 6, 30),
      () => calculateHomeLoan(300000, 60000, 6, 30, "PKR"),
    );
    validatedCalculate(
      () => validateHomeLoanInputs(300000, 0, 6, 30),
      () => calculateHomeLoan(300000, 0, 6, 30, "PKR"),
    );
    expect(validateHomeLoanInputs(300000, 300001, 6, 30)).not.toBeNull();
    expect(validateHomeLoanInputs(0, 0, 6, 30)).not.toBeNull();
    expect(validateHomeLoanInputs(300000, 60000, 6, 0)).not.toBeNull();
    expectSafe(() => calculateIslamicEstimate(1000000, 10, 24, "PKR"));
    expectSafe(() => calculateIslamicEstimate(0, 10, 24, "PKR"));
    expectSafe(() => calculateIslamicEstimate(1000000000000, 30, 360, "PKR"));
  });

  it("compound: normal, zero rate, monthly deposit, huge, invalid", () => {
    validatedCalculate(
      () => validateCompoundInputs(10000, 12, 10, "yearly", 100),
      () => calculateCompound(10000, 12, 10, "yearly", "PKR", 100),
    );
    validatedCalculate(
      () => validateCompoundInputs(10000, 0, 10, "yearly", 0),
      () => calculateCompound(10000, 0, 10, "yearly", "PKR", 0),
    );
    validatedCalculate(
      () => validateCompoundInputs(1000000000000, 12, 30, "yearly", 0),
      () => calculateCompound(1000000000000, 12, 30, "yearly", "PKR", 0),
    );
    expect(validateCompoundInputs(0, 12, 10, "yearly")).not.toBeNull();
    expect(validateCompoundInputs(-100, 12, 10, "yearly")).not.toBeNull();
    expect(validateCompoundInputs(10000, 51, 10, "yearly")).not.toBeNull();
    expect(validateCompoundInputs(10000, 12, 0, "yearly")).not.toBeNull();
  });

  it("discount: normal, second discount, VAT, zero, invalid", () => {
    validatedCalculate(
      () => validateDiscountInputs("1000", "20", "10", "18", "add"),
      () => calculateDiscount("discount", "1000", "20", { secondPercent: "10", vatRate: "18", vatMode: "add" }),
    );
    validatedCalculate(
      () => validateDiscountInputs("0", "20"),
      () => calculateDiscount("discount", "0", "20"),
    );
    expect(validateDiscountInputs("", "20")).not.toBeNull();
    expect(validateDiscountInputs("1000", "")).not.toBeNull();
    expect(validateDiscountInputs("1000", "abc")).not.toBeNull();
    expect(validateDiscountInputs("1000", "101")).not.toBeNull();
    expect(validateDiscountInputs("1000", "20", "101")).not.toBeNull();
  });

  it("gpa: normal, marks scale, empty, zero credits, many courses", () => {
    validatedCalculate(
      () => validateGpaInputs([{ grade: "A", credits: 3 }], "four"),
      () => calculateGpa([{ grade: "A", credits: 3 }], "four"),
    );
    validatedCalculate(
      () =>
        validateGpaInputs(
          Array.from({ length: 12 }, () => ({ grade: "B+", credits: 3 })),
          "four",
        ),
      () =>
        calculateGpa(
          Array.from({ length: 12 }, () => ({ grade: "B+", credits: 3 })),
          "four",
        ),
    );
    expect(validateGpaInputs([], "four")).not.toBeNull();
    expect(validateGpaInputs([{ grade: "A", credits: 0 }], "four")).not.toBeNull();
    expect(validateGpaInputs([{ grade: "A", credits: -1 }], "four")).not.toBeNull();
    // On the percentage/marks scale the grade IS the marks number.
    expect(validateGpaInputs([{ grade: "85", credits: 3 }], "percentage")).toBeNull();
    expect(validateGpaInputs([{ grade: "A", credits: 3 }], "percentage")).toBe("marksInvalid");
  });

  it("date: between, add days/months, working days, huge range", () => {
    validatedCalculate(
      () => validateDaysBetweenInputs("2026-01-01", "2026-01-31"),
      () => calculateDaysBetween("2026-01-01", "2026-01-31"),
    );
    const sameDate = calculateDaysBetween("2026-01-01", "2026-01-01");
    if (sameDate.ok) expect(sameDate.result.days).toBe(0);
    else throw new Error("expected days-between to calculate");
    assertDisplayable(calculateDaysBetween("2026-01-31", "2026-01-01"));
    validatedCalculate(
      () => validateAddDaysInputs("2026-01-01", 0),
      () => calculateAddDays("2026-01-01", 0),
    );
    validatedCalculate(
      () => validateAddDaysInputs("2026-01-01", 36500),
      () => calculateAddDays("2026-01-01", 36500),
    );
    validatedCalculate(
      () => validateAddDaysInputs("2026-01-01", -365),
      () => calculateAddDays("2026-01-01", -365),
    );
    validatedCalculate(
      () => validateAddMonthsInputs("2026-01-31", 1200),
      () => calculateAddMonths("2026-01-31", 1200),
    );
    // Working days: a 100-year range is rejected, never walked.
    expectSafe(() =>
      calculateWorkingDays("1926-01-01", "2026-01-01", "sat-sun", []),
    );
    assertDisplayable(calculateWorkingDays("2026-01-01", "2026-01-31", "fri-sat", ["2026-01-02"]));
    assertDisplayable(calculateWorkingDays("2026-01-01", "2026-01-01", "sun", []));
  });

  it("salary: normal, zero, negative, huge, zero hours, overtime", () => {
    validatedCalculate(
      () => validateSalaryInputs(5000, "monthly", 48, 6),
      () => calculateSalary(5000, "monthly", 48, 6, "PKR"),
    );
    validatedCalculate(
      () => validateSalaryInputs(60000, "annual", 40, 5, 10, 1.5, 8),
      () => calculateSalary(60000, "annual", 40, 5, "PKR", { overtimeHours: 10, overtimeRate: 1.5, hoursPerDay: 8 }),
    );
    expect(validateSalaryInputs(0, "monthly", 48, 6)).not.toBeNull();
    expect(validateSalaryInputs(-5000, "monthly", 48, 6)).not.toBeNull();
    expect(validateSalaryInputs(100000000000, "monthly", 48, 6)).not.toBeNull();
    expect(validateSalaryInputs(5000, "monthly", 0, 6)).not.toBeNull();
    expect(validateSalaryInputs(5000, "monthly", 48, 0)).not.toBeNull();
    expect(validateSalaryInputs(Number.NaN, "monthly", 48, 6)).not.toBeNull();
  });

  it("scientific: normal, divide by zero, empty, overflow, invalid", () => {
    expectSafe(() => evaluateExpression("2+2"));
    expect(evaluateExpression("7*8")).toEqual({ ok: true, value: 56 });
    expect(evaluateExpression("sin(30)").ok).toBe(true);
    expectSafe(() => evaluateExpression("1/0"));
    expect(evaluateExpression("1/0").ok).toBe(false);
    expectSafe(() => evaluateExpression(""));
    expectSafe(() => evaluateExpression("10^400"));
    expect(evaluateExpression("10^400").ok).toBe(false);
    expectSafe(() => evaluateExpression("alert(1)"));
    expectSafe(() => evaluateExpression("5!"));
    expect(evaluateExpression("5!")).toEqual({ ok: true, value: 120 });
  });

  it("units: normal, zero, negative temperature, huge, below absolute zero", () => {
    expectSafe(() => convertUnits(1, "length", "mi", "m"));
    expect(convertUnits(1, "length", "mi", "m")).toEqual({ ok: true, result: 1609.344 });
    expectSafe(() => convertUnits(0, "weight", "kg", "lb"));
    expect(convertUnits(-40, "temperature", "c", "f")).toEqual({ ok: true, result: -40 });
    expectSafe(() => convertUnits(1000000000000, "length", "km", "m"));
    expect(convertUnits(-300, "temperature", "c", "f").ok).toBe(false);
    expect(convertUnits(Number.NaN, "length", "m", "km").ok).toBe(false);
    expect(convertUnits(1, "length", "m", "nope").ok).toBe(false);
  });

  it("vat: normal, zero, huge, negative, over-100 rate", () => {
    expectSafe(() => calculateVat(1000, 18, "add"));
    expectSafe(() => calculateVat(1180, 18, "extract"));
    expectSafe(() => calculateVat(0, 18, "add"));
    expectSafe(() => calculateVat(1000, 0, "add"));
    expectSafe(() => calculateVat(1000000000000, 18, "add"));
    expect(calculateVat(-100, 18, "add").ok).toBe(false);
    expect(calculateVat(1000, 101, "add").ok).toBe(false);
    expect(calculateVat(Number.NaN, 18, "add").ok).toBe(false);
  });

  it("zakat: normal, zero wealth, below nisab, huge, invalid nisab", () => {
    const base = {
      cash: 0, bankSavings: 0, goldValue: 0, silverValue: 0,
      investments: 0, businessGoods: 0, moneyOwedToYou: 0, debtsYouOwe: 0,
      nisab: 500000,
    };
    expectSafe(() => calculateZakat({ ...base, cash: 1000000 }));
    expectSafe(() => calculateZakat(base));
    expectSafe(() => calculateZakat({ ...base, cash: 100000, debtsYouOwe: 200000 }));
    expectSafe(() => calculateZakat({ ...base, cash: 1000000000000 }));
    expect(calculateZakat({ ...base, nisab: 0 }).ok).toBe(false);
    expect(calculateZakat({ ...base, cash: -1 }).ok).toBe(false);
    expect(calculateZakat({ ...base, cash: Number.NaN }).ok).toBe(false);
  });

  it("bill split: normal, zero bill, huge, zero/over-max people, negative", () => {
    expectSafe(() => calculateBillSplit(1000, 10, 4));
    expectSafe(() => calculateBillSplit(0, 10, 4));
    expectSafe(() => calculateBillSplit(1000000000000, 20, 100));
    expect(calculateBillSplit(1000, 10, 0).ok).toBe(false);
    expect(calculateBillSplit(1000, 10, 101).ok).toBe(false);
    expect(calculateBillSplit(-100, 10, 4).ok).toBe(false);
    expect(calculateBillSplit(1000, 101, 4).ok).toBe(false);
    expect(calculateBillSplit(1000, 10, 2.5).ok).toBe(false);
  });
});
