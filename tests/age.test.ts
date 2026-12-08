import { describe, expect, it } from "vitest";
import { calculateAge, isLeapYear, parseISODate, zodiacSign } from "@/lib/calculators/age";

/**
 * Age calculation tests — ported from the verified standalone
 * prototype (38 checks) and run here against the TypeScript
 * implementation in src/lib/calculators/age.ts.
 */

describe("calculateAge — worked example from the page", () => {
  it("1 Jan 2000 → 1 Jan 2026 is exactly 26 years, 9,497 days", () => {
    const r = calculateAge("2000-01-01", "2026-01-01");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect([r.result.years, r.result.months, r.result.days]).toEqual([26, 0, 0]);
    expect(r.result.totalDays).toBe(9497);
    expect(r.result.weekday).toBe("Saturday");
    expect(r.result.zodiac).toBe("Capricorn");
  });
});

describe("calculateAge — leap years", () => {
  it("29 Feb 2000 → 28 Feb 2026 is exactly 26y: birthday observed 28 Feb in non-leap years", () => {
    const r = calculateAge("2000-02-29", "2026-02-28");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect([r.result.years, r.result.months, r.result.days]).toEqual([26, 0, 0]);
    expect(r.result.nextBirthday.toISOString().slice(0, 10)).toBe("2026-02-28");
    expect(r.result.daysToNext).toBe(0);
  });

  it("29 Feb birth: next-birthday countdown also uses 28 Feb in non-leap years", () => {
    const r = calculateAge("2000-02-29", "2026-02-27");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.nextBirthday.toISOString().slice(0, 10)).toBe("2026-02-28");
    expect(r.result.daysToNext).toBe(1);
    expect([r.result.years, r.result.months, r.result.days]).toEqual([25, 11, 29]);
  });

  it("identifies leap years correctly", () => {
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(1900)).toBe(false); // divisible by 100, not 400
    expect(isLeapYear(2100)).toBe(false);
    expect(isLeapYear(2026)).toBe(false);
  });
});

describe("calculateAge — general cases", () => {
  it("15 Jun 1990 → 7 Dec 2026 is 36y 5m 22d, Gemini, born Friday", () => {
    const r = calculateAge("1990-06-15", "2026-12-07");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect([r.result.years, r.result.months, r.result.days]).toEqual([36, 5, 22]);
    expect(r.result.zodiac).toBe("Gemini");
    expect(r.result.weekday).toBe("Friday");
    expect(r.result.nextBirthday.toISOString().slice(0, 10)).toBe("2027-06-15");
  });

  it("month end is clamped: 31 Jan → 28 Feb is exactly 1 month, never negative days", () => {
    const r = calculateAge("2000-01-31", "2026-02-28");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect([r.result.years, r.result.months, r.result.days]).toEqual([26, 1, 0]);
    expect(r.result.days).toBeGreaterThanOrEqual(0);
  });

  it("31 Jan 2000 → 1 Mar 2026 is 26y 1m 1d (user-specified case)", () => {
    const r = calculateAge("2000-01-31", "2026-03-01");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect([r.result.years, r.result.months, r.result.days]).toEqual([26, 1, 1]);
  });

  it("days are never negative across month-end cases", () => {
    const cases: Array<[string, string]> = [
      ["2000-01-31", "2026-03-01"],
      ["2000-03-31", "2026-04-30"],
      ["2000-01-30", "2026-02-28"],
      ["2000-10-31", "2026-11-30"],
      ["2000-02-29", "2026-02-28"],
      ["2000-08-31", "2026-09-30"],
    ];
    for (const [dob, at] of cases) {
      const r = calculateAge(dob, at);
      expect(r.ok).toBe(true);
      if (!r.ok) continue;
      expect(r.result.days).toBeGreaterThanOrEqual(0);
      expect(r.result.months).toBeGreaterThanOrEqual(0);
      expect(r.result.years).toBeGreaterThanOrEqual(0);
    }
  });

  it("same day is 0 years and 0 days", () => {
    const r = calculateAge("2020-05-05", "2020-05-05");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.years).toBe(0);
    expect(r.result.totalDays).toBe(0);
    expect(r.result.daysToNext).toBe(0);
  });
});

describe("zodiacSign — every boundary", () => {
  const cases: Array<[string, string]> = [
    ["2020-01-19", "Capricorn"],
    ["2020-01-20", "Aquarius"],
    ["2020-02-18", "Aquarius"],
    ["2020-02-19", "Pisces"], // the old prototype returned Aquarius here
    ["2020-03-20", "Pisces"],
    ["2020-03-21", "Aries"],
    ["2020-04-19", "Aries"],
    ["2020-04-20", "Taurus"],
    ["2020-05-20", "Taurus"],
    ["2020-05-21", "Gemini"],
    ["2020-06-20", "Gemini"],
    ["2020-06-21", "Cancer"],
    ["2020-07-22", "Cancer"],
    ["2020-07-23", "Leo"],
    ["2020-08-22", "Leo"],
    ["2020-08-23", "Virgo"],
    ["2020-09-22", "Virgo"],
    ["2020-09-23", "Libra"],
    ["2020-10-22", "Libra"],
    ["2020-10-23", "Scorpio"],
    ["2020-11-21", "Scorpio"],
    ["2020-11-22", "Sagittarius"],
    ["2020-12-21", "Sagittarius"],
    ["2020-12-22", "Capricorn"],
  ];
  it.each(cases)("birth date %s is %s", (date, sign) => {
    const d = parseISODate(date);
    expect(d).not.toBeNull();
    if (!d) return;
    expect(zodiacSign(d.getUTCMonth() + 1, d.getUTCDate())).toBe(sign);
    const r = calculateAge(date, "2026-12-07");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result.zodiac).toBe(sign);
  });
});

describe("calculateAge — invalid inputs", () => {
  it("rejects an age-at date before the birth date", () => {
    const r = calculateAge("2026-01-01", "2020-01-01");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("atBeforeDob");
  });

  it("rejects impossible dates such as 30 February", () => {
    expect(parseISODate("2026-02-30")).toBeNull();
    const r = calculateAge("2026-02-30", "2026-12-07");
    expect(r.ok).toBe(false);
  });

  it("rejects malformed input", () => {
    expect(parseISODate("not-a-date")).toBeNull();
    expect(parseISODate("2026-13-01")).toBeNull();
    expect(parseISODate("")).toBeNull();
  });
});
