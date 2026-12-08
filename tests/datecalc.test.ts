import { describe, expect, it } from "vitest";
import {
  calculateAddDays,
  calculateDaysBetween,
  isLeapYear,
  validateAddDaysInputs,
  validateDaysBetweenInputs,
} from "@/lib/calculators/datecalc";

/**
 * Date calculation tests.
 * Worked examples verified by hand:
 * - 1 Jan 2026 → 1 Jan 2027 is 365 days (2026 is not a leap year).
 * - 28 Feb 2024 + 2 days = 1 Mar 2024, a Friday (2024 is a leap year).
 */

describe("calculateDaysBetween — worked example from the page", () => {
  it("1 Jan 2026 → 1 Jan 2027 is 365 days", () => {
    const r = calculateDaysBetween("2026-01-01", "2027-01-01");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.days).toBe(365);
    expect(r.result.weeks).toBe(52.14); // 365 / 7 = 52.142…
  });
});

describe("calculateDaysBetween — counting rules", () => {
  it("1 Jan → 2 Jan is 1 day, and the same date twice is 0 days", () => {
    const one = calculateDaysBetween("2026-01-01", "2026-01-02");
    expect(one.ok).toBe(true);
    if (one.ok) expect(one.result.days).toBe(1);
    const zero = calculateDaysBetween("2026-06-15", "2026-06-15");
    expect(zero.ok).toBe(true);
    if (zero.ok) expect(zero.result.days).toBe(0);
  });

  it("counts leap days: 28 Feb 2024 → 1 Mar 2024 is 2 days", () => {
    const r = calculateDaysBetween("2024-02-28", "2024-03-01");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.days).toBe(2);
  });

  it("1 Jan 2026 → 31 Dec 2026 is 364 days", () => {
    const r = calculateDaysBetween("2026-01-01", "2026-12-31");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result.days).toBe(364);
  });

  it("a reversed range is negative: 2027 → 2026 is −365 days", () => {
    const r = calculateDaysBetween("2027-01-01", "2026-01-01");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result.days).toBe(-365);
  });

  it("identifies leap years correctly", () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(2026)).toBe(false);
    expect(isLeapYear(1900)).toBe(false);
  });
});

describe("calculateAddDays — worked example from the page", () => {
  it("28 Feb 2024 + 2 days is 1 Mar 2024, a Friday", () => {
    const r = calculateAddDays("2024-02-28", 2);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.resultISO).toBe("2024-03-01");
    expect(r.result.weekday).toBe("Friday");
  });
});

describe("calculateAddDays — general cases", () => {
  it("adding 0 days returns the same date", () => {
    const r = calculateAddDays("2026-06-15", 0);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result.resultISO).toBe("2026-06-15");
  });

  it("subtracting days works: 1 Mar 2024 − 2 days is 28 Feb 2024, a Wednesday", () => {
    const r = calculateAddDays("2024-03-01", -2);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.resultISO).toBe("2024-02-28");
    expect(r.result.weekday).toBe("Wednesday");
  });

  it("crosses a year boundary: 31 Dec 2025 + 1 day is 1 Jan 2026, a Thursday", () => {
    const r = calculateAddDays("2025-12-31", 1);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.resultISO).toBe("2026-01-01");
    expect(r.result.weekday).toBe("Thursday");
  });

  it("1 Jan 2026 is a Thursday", () => {
    const r = calculateAddDays("2026-01-01", 0);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result.weekday).toBe("Thursday");
  });
});

describe("date validation — invalid inputs", () => {
  it("requires both dates for days-between", () => {
    expect(validateDaysBetweenInputs("", "2026-01-02")).toBe("fromRequired");
    expect(validateDaysBetweenInputs("2026-01-01", "")).toBe("toRequired");
  });

  it("rejects impossible dates such as 30 February", () => {
    expect(validateDaysBetweenInputs("2026-02-30", "2026-03-01")).toBe("fromInvalid");
    expect(validateDaysBetweenInputs("2026-02-01", "2026-02-30")).toBe("toInvalid");
    const r = calculateDaysBetween("2026-02-30", "2026-03-01");
    expect(r.ok).toBe(false);
  });

  it("requires a start date for add-days", () => {
    expect(validateAddDaysInputs("", 5)).toBe("startRequired");
    expect(validateAddDaysInputs("2026-13-01", 5)).toBe("startInvalid");
  });

  it("rejects a non-integer or out-of-range day offset", () => {
    expect(validateAddDaysInputs("2026-01-01", 1.5)).toBe("daysInvalid");
    expect(validateAddDaysInputs("2026-01-01", NaN)).toBe("daysInvalid");
    expect(validateAddDaysInputs("2026-01-01", 36501)).toBe("daysOutOfRange");
    expect(validateAddDaysInputs("2026-01-01", -36501)).toBe("daysOutOfRange");
  });

  it("accepts the ±36,500-day limits", () => {
    expect(validateAddDaysInputs("2026-01-01", 36500)).toBeNull();
    expect(validateAddDaysInputs("2026-01-01", -36500)).toBeNull();
  });
});
