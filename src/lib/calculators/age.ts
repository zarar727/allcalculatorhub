/**
 * Age calculation — pure functions, no DOM, no React.
 * All dates are handled in UTC so daylight-saving changes can never
 * shift a birthday by a day. Ported from the verified standalone
 * prototype (38/38 unit tests, 16/16 DOM tests) and re-tested here.
 *
 * Conventions:
 * - A person born on 29 February is observed on 28 February in
 *   non-leap years (documented in the FAQ).
 * - "Age at" may be any date on or after the date of birth.
 */

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Parse "YYYY-MM-DD" into a UTC-midnight Date, or null if invalid. */
export function parseISODate(value: string): Date | null {
  const parts = value.split("-");
  if (parts.length !== 3) return null;
  const y = Number(parts[0]);
  const m = Number(parts[1]) - 1;
  const d = Number(parts[2]);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
  const date = new Date(Date.UTC(y, m, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m || date.getUTCDate() !== d) {
    return null;
  }
  return date;
}

export function toISODate(date: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${date.getUTCFullYear()}-${p(date.getUTCMonth() + 1)}-${p(date.getUTCDate())}`;
}

export function formatLong(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Zodiac sign by standard date ranges.
 * Boundaries verified by tests, e.g. 19 February = Pisces (not Aquarius),
 * 20 March = Pisces, 21 March = Aries, 22 December = Capricorn.
 */
export function zodiacSign(month: number, day: number): string {
  if ((month === 1 && day <= 19) || (month === 12 && day >= 22)) return "Capricorn";
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "Aquarius";
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return "Pisces";
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "Aries";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "Taurus";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "Gemini";
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "Cancer";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Leo";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Virgo";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "Libra";
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return "Scorpio";
  return "Sagittarius"; // 22 November – 21 December
}

/** Birthday in a given year; 29 Feb is observed on 28 Feb in non-leap years. */
export function birthdayInYear(dob: Date, year: number): Date {
  const m = dob.getUTCMonth();
  const d = dob.getUTCDate();
  if (m === 1 && d === 29 && !isLeapYear(year)) return new Date(Date.UTC(year, 1, 28));
  return new Date(Date.UTC(year, m, d));
}

/** Days in a UTC month (month is 0-based). */
export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

/**
 * Add whole months to a date, clamping the day to the end of the
 * target month when it is shorter (31 Jan + 1 month = 28/29 Feb;
 * 29 Feb + 12 months in a non-leap year = 28 Feb). This is what
 * keeps an age's "days" remainder from ever going negative.
 */
export function addMonthsClamped(date: Date, months: number): Date {
  const total = date.getUTCMonth() + months;
  const year = date.getUTCFullYear() + Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  const day = Math.min(date.getUTCDate(), daysInMonth(year, month));
  return new Date(Date.UTC(year, month, day));
}

export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalMonths: number;
  totalWeeks: number;
  totalHours: number;
  weekday: string;
  zodiac: string;
  nextBirthday: Date;
  daysToNext: number;
  /** Whole percent (0–100) through the current year of life. */
  yearProgress: number;
  dob: Date;
  at: Date;
}

export type AgeCalculation = { ok: true; result: AgeResult } | { ok: false; error: string };

/** Validate raw form values. Returns an error message key, or null. */
export function validateAgeInputs(dobISO: string, atISO: string): string | null {
  if (!dobISO) return "dobRequired";
  const dob = parseISODate(dobISO);
  if (!dob) return "dobInvalid";
  if (!atISO) return "atInvalid";
  const at = parseISODate(atISO);
  if (!at) return "atInvalid";
  if (at < dob) return "atBeforeDob";
  return null;
}

export function calculateAge(dobISO: string, atISO: string): AgeCalculation {
  const dob = parseISODate(dobISO);
  const at = parseISODate(atISO);
  if (!dob) return { ok: false, error: "dobInvalid" };
  if (!at) return { ok: false, error: "atInvalid" };
  if (at < dob) return { ok: false, error: "atBeforeDob" };

  // Years/months/days via the "anniversary" method, clamping the
  // day to the end of the month: a person born on the 31st has
  // their monthly anniversary on the last day of shorter months
  // (28/29/30), so the days remainder can never go negative.
  // Example: 31 Jan 2000 → 1 Mar 2026 = 26y 1m 1d (anniversary
  // 28 Feb 2026, plus 1 day). A 29 Feb birth is observed on 28 Feb
  // in non-leap years, for the age as well as the countdown.
  let totalMonths =
    (at.getUTCFullYear() - dob.getUTCFullYear()) * 12 + (at.getUTCMonth() - dob.getUTCMonth());
  let anniversary = addMonthsClamped(dob, totalMonths);
  if (anniversary > at) {
    totalMonths -= 1;
    anniversary = addMonthsClamped(dob, totalMonths);
  }
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const days = Math.round((at.getTime() - anniversary.getTime()) / 86400000);

  const totalDays = Math.round((at.getTime() - dob.getTime()) / 86400000);
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  let next = birthdayInYear(dob, at.getUTCFullYear());
  if (next < at) next = birthdayInYear(dob, at.getUTCFullYear() + 1);
  const daysToNext = Math.round((next.getTime() - at.getTime()) / 86400000);

  let last = birthdayInYear(dob, next.getUTCFullYear() - 1);
  if (last > at) last = birthdayInYear(dob, next.getUTCFullYear() - 2);
  const yearSpan = Math.max(1, Math.round((next.getTime() - last.getTime()) / 86400000));
  const yearProgress = Math.min(
    100,
    Math.max(0, Math.round(((at.getTime() - last.getTime()) / 86400000 / yearSpan) * 100)),
  );

  return {
    ok: true,
    result: {
      years,
      months,
      days,
      totalDays,
      totalMonths: years * 12 + months,
      totalWeeks: Math.floor(totalDays / 7),
      totalHours: totalDays * 24,
      weekday: weekdays[dob.getUTCDay()],
      zodiac: zodiacSign(dob.getUTCMonth() + 1, dob.getUTCDate()),
      nextBirthday: next,
      daysToNext,
      yearProgress,
      dob,
      at,
    },
  };
}
