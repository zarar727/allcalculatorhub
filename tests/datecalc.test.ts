import { describe, expect, it } from "vitest";
import {
  calculateAddDays,
  calculateAddMonths,
  calculateAddYears,
  calculateDaysBetween,
  calculateWorkingDays,
  directedDays,
  isLeapYear,
  validateAddDaysInputs,
  validateAddMonthsInputs,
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

describe("directedDays — add / subtract selector", () => {
  it("Add keeps the number as typed, including a negative one", () => {
    expect(directedDays(30, "add")).toBe(30);
    expect(directedDays(-30, "add")).toBe(-30);
    expect(directedDays(0, "add")).toBe(0);
  });

  it("Subtract always subtracts, even when a negative number is typed", () => {
    expect(directedDays(30, "subtract")).toBe(-30);
    expect(directedDays(-30, "subtract")).toBe(-30);
    expect(directedDays(0, "subtract")).toBe(0);
  });

  it("subtracting 30 days from 2026-01-31 lands on 2026-01-01", () => {
    const r = calculateAddDays("2026-01-31", directedDays(30, "subtract"));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.resultISO).toBe("2026-01-01");
    expect(r.result.days).toBe(-30);
  });
});

describe("add months / years", () => {
  it("31 Jan + 1 month = 28 Feb (month-end clamp)", () => {
    const r = calculateAddMonths("2026-01-31", 1);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.resultISO).toBe("2026-02-28");
  });

  it("31 Jan + 1 month in a leap year = 29 Feb", () => {
    const r = calculateAddMonths("2024-01-31", 1);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.resultISO).toBe("2024-02-29");
  });

  it("31 Mar - 1 month = 28 Feb", () => {
    const r = calculateAddMonths("2026-03-31", -1);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.resultISO).toBe("2026-02-28");
  });

  it("add years: 29 Feb 2024 + 1 year = 28 Feb 2025", () => {
    const r = calculateAddYears("2024-02-29", 1);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.resultISO).toBe("2025-02-28");
  });

  it("12 months = 1 year, same result as add years", () => {
    const m = calculateAddMonths("2026-06-15", 12);
    const y = calculateAddYears("2026-06-15", 1);
    expect(m.ok && y.ok).toBe(true);
    if (!m.ok || !y.ok) return;
    expect(m.result.resultISO).toBe(y.result.resultISO);
    expect(m.result.resultISO).toBe("2027-06-15");
  });

  it("months are validated: non-integer and beyond 100 years rejected", () => {
    expect(validateAddMonthsInputs("2026-01-01", 1.5)).toBe("monthsInvalid");
    expect(validateAddMonthsInputs("2026-01-01", 1201)).toBe("monthsOutOfRange");
    expect(validateAddMonthsInputs("2026-01-01", 1200)).toBeNull();
  });
});

describe("working days", () => {
  it("Mon 5 Jan 2026 to Fri 9 Jan 2026 = 4 working days (Sat-Sun weekend)", () => {
    // 5 Jan 2026 is a Monday; 9 Jan is a Friday. Days counted: Mon, Tue, Wed, Thu = 4.
    const r = calculateWorkingDays("2026-01-05", "2026-01-09", "sat-sun");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.workingDays).toBe(4);
    expect(r.result.totalDays).toBe(4);
    expect(r.result.weekendDays).toBe(0);
  });

  it("one full week Mon-Sun = 5 working days with Sat-Sun weekend", () => {
    const r = calculateWorkingDays("2026-01-05", "2026-01-12", "sat-sun");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.workingDays).toBe(5);
    expect(r.result.weekendDays).toBe(2);
    expect(r.result.totalDays).toBe(7);
  });

  it("Fri-Sat weekend: Mon-Sun week = 5 working days, Fri+Sat are the weekend", () => {
    const r = calculateWorkingDays("2026-01-05", "2026-01-12", "fri-sat");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.workingDays).toBe(5);
    expect(r.result.weekendDays).toBe(2);
  });

  it("Sunday-only weekend: Mon-Sun week = 6 working days", () => {
    const r = calculateWorkingDays("2026-01-05", "2026-01-12", "sun");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.workingDays).toBe(6);
    expect(r.result.weekendDays).toBe(1);
  });

  it("a custom holiday on a working day is excluded; a holiday on a weekend is not double-counted", () => {
    const r = calculateWorkingDays("2026-01-05", "2026-01-12", "sat-sun", ["2026-01-07", "2026-01-10"]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.workingDays).toBe(4); // Wed 7 Jan is a holiday
    expect(r.result.holidayDays).toBe(1); // Sat 10 Jan is already a weekend day
    expect(r.result.weekendDays).toBe(2);
  });

  it("invalid holiday entries are ignored", () => {
    const r = calculateWorkingDays("2026-01-05", "2026-01-09", "sat-sun", ["not-a-date", "2026-01-07"]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.workingDays).toBe(3);
    expect(r.result.holidayDays).toBe(1);
  });

  it("a range over 100 years is rejected", () => {
    const r = calculateWorkingDays("1900-01-01", "2026-01-01", "sat-sun");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("rangeTooLarge");
  });
});
