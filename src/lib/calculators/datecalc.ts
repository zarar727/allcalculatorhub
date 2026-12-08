/**
 * Date calculation — pure functions, no DOM, no React.
 * All date maths is in UTC (via the helpers in age.ts) so
 * daylight-saving changes can never shift a result by a day.
 *
 * Modes:
 * (a) days between two dates — the number of days from the first
 *     date to the second (1 Jan → 2 Jan = 1 day; same date = 0).
 * (b) add/subtract N days from a date → the resulting date and
 *     its weekday.
 * (c) add/subtract N months or years from a date → the resulting
 *     date and its weekday. Months clamp to the end of the month:
 *     31 January + 1 month = 28 February (29 in a leap year).
 * (d) working days between two dates — the days from the first date
 *     to the second, excluding the weekend (Fri–Sat, Sat–Sun or
 *     Sunday only, as the user chooses) and any custom holidays.
 */

import { addMonthsClamped, formatLong, isLeapYear, parseISODate, toISODate } from "./age";

export { formatLong, isLeapYear, parseISODate, toISODate };

export const MAX_DAYS_OFFSET = 36500; // 100 years, either direction
export const MAX_MONTHS_OFFSET = 1200; // 100 years, either direction

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function weekdayName(date: Date): string {
  return WEEKDAYS[date.getUTCDay()];
}

export interface DaysBetweenResult {
  /** Signed number of days from `from` to `to` (negative if `to` is earlier). */
  days: number;
  /** Days expressed in weeks, rounded to 2 decimal places. */
  weeks: number;
  from: Date;
  to: Date;
}

export interface AddDaysResult {
  resultDate: Date;
  resultISO: string;
  weekday: string;
  start: Date;
  days: number;
}

export type DaysBetweenCalculation =
  | { ok: true; result: DaysBetweenResult }
  | { ok: false; error: string };

export type AddDaysCalculation =
  | { ok: true; result: AddDaysResult }
  | { ok: false; error: string };

/** Validate the two dates for "days between". Returns an error key, or null. */
export function validateDaysBetweenInputs(fromISO: string, toISO: string): string | null {
  if (!fromISO) return "fromRequired";
  if (!parseISODate(fromISO)) return "fromInvalid";
  if (!toISO) return "toRequired";
  if (!parseISODate(toISO)) return "toInvalid";
  return null;
}

/** Validate the start date and day offset for "add/subtract days". */
export function validateAddDaysInputs(startISO: string, days: number): string | null {
  if (!startISO) return "startRequired";
  if (!parseISODate(startISO)) return "startInvalid";
  if (!Number.isFinite(days) || !Number.isInteger(days)) return "daysInvalid";
  if (days < -MAX_DAYS_OFFSET || days > MAX_DAYS_OFFSET) return "daysOutOfRange";
  return null;
}

export type AddDirection = "add" | "subtract";

/**
 * Apply the user's chosen direction to the typed number of days.
 * "Subtract" always subtracts (even if a negative number was typed);
 * "Add" uses the number as typed, so a negative number still goes
 * backwards, as before.
 */
export function directedDays(days: number, direction: AddDirection): number {
  if (direction !== "subtract") return days;
  // -Math.abs(0) is -0, which reads as "0 days" but is not === 0;
  // normalise it so 0 stays 0.
  const d = -Math.abs(days);
  return d === 0 ? 0 : d;
}

export function calculateDaysBetween(fromISO: string, toISO: string): DaysBetweenCalculation {
  const err = validateDaysBetweenInputs(fromISO, toISO);
  if (err) return { ok: false, error: err };
  const from = parseISODate(fromISO)!;
  const to = parseISODate(toISO)!;
  const days = Math.round((to.getTime() - from.getTime()) / 86400000);
  return {
    ok: true,
    result: { days, weeks: Math.round((days / 7) * 100) / 100, from, to },
  };
}

export function calculateAddDays(startISO: string, days: number): AddDaysCalculation {
  const err = validateAddDaysInputs(startISO, days);
  if (err) return { ok: false, error: err };
  const start = parseISODate(startISO)!;
  const resultDate = new Date(start.getTime());
  resultDate.setUTCDate(resultDate.getUTCDate() + days);
  return {
    ok: true,
    result: {
      resultDate,
      resultISO: toISODate(resultDate),
      weekday: weekdayName(resultDate),
      start,
      days,
    },
  };
}

export interface AddMonthsResult {
  resultDate: Date;
  resultISO: string;
  weekday: string;
  start: Date;
  months: number;
}

export type AddMonthsCalculation =
  | { ok: true; result: AddMonthsResult }
  | { ok: false; error: string };

/** Validate the start date and month offset for "add/subtract months". */
export function validateAddMonthsInputs(startISO: string, months: number): string | null {
  if (!startISO) return "startRequired";
  if (!parseISODate(startISO)) return "startInvalid";
  if (!Number.isFinite(months) || !Number.isInteger(months)) return "monthsInvalid";
  if (months < -MAX_MONTHS_OFFSET || months > MAX_MONTHS_OFFSET) return "monthsOutOfRange";
  return null;
}

/**
 * Add (or subtract, with a negative number) N months to a date.
 * The day clamps to the end of the month: 31 Jan + 1 month = 28 Feb
 * (29 Feb in a leap year), 31 Mar − 1 month = 28 Feb.
 */
export function calculateAddMonths(startISO: string, months: number): AddMonthsCalculation {
  const err = validateAddMonthsInputs(startISO, months);
  if (err) return { ok: false, error: err };
  const start = parseISODate(startISO)!;
  const resultDate = addMonthsClamped(start, months);
  return {
    ok: true,
    result: {
      resultDate,
      resultISO: toISODate(resultDate),
      weekday: weekdayName(resultDate),
      start,
      months,
    },
  };
}

/** Add (or subtract) N years — the same as adding 12 × N months, with the same month-end clamp. */
export function calculateAddYears(startISO: string, years: number): AddMonthsCalculation {
  return calculateAddMonths(startISO, years * 12);
}

export type WeekendOption = "fri-sat" | "sat-sun" | "sun";

export const weekendOptions: WeekendOption[] = ["fri-sat", "sat-sun", "sun"];

/** UTC weekday numbers (0 = Sunday) that are weekend days for each option. */
export const weekendDays: Record<WeekendOption, number[]> = {
  "fri-sat": [5, 6],
  "sat-sun": [6, 0],
  sun: [0],
};

export function isWeekendOption(value: string): value is WeekendOption {
  return (weekendOptions as string[]).includes(value);
}

export interface WorkingDaysResult {
  /** Working days from `from` to `to` (same convention as days-between: to − from). */
  workingDays: number;
  /** Total calendar days from `from` to `to`. */
  totalDays: number;
  /** Weekend days inside the range. */
  weekendDays: number;
  /** Custom holidays inside the range (on working days). */
  holidayDays: number;
  from: Date;
  to: Date;
  weekend: WeekendOption;
  holidays: string[];
}

export type WorkingDaysCalculation =
  | { ok: true; result: WorkingDaysResult }
  | { ok: false; error: string };

/**
 * Working days from `from` to `to` (exclusive of `to`, like the
 * days-between mode), skipping the chosen weekend days and any
 * custom holidays that fall on a working day. A holiday that falls
 * on a weekend is already a weekend day, not a holiday day.
 * Holidays are ISO dates (YYYY-MM-DD); invalid entries are ignored.
 */
export function calculateWorkingDays(
  fromISO: string,
  toISO: string,
  weekend: WeekendOption = "sat-sun",
  holidayISOs: string[] = [],
): WorkingDaysCalculation {
  const err = validateDaysBetweenInputs(fromISO, toISO);
  if (err) return { ok: false, error: err };
  const from = parseISODate(fromISO)!;
  const to = parseISODate(toISO)!;
  const totalDays = Math.round((to.getTime() - from.getTime()) / 86400000);
  // Cap the range at 100 years so the day-by-day walk below can
  // never freeze the page on an extreme date range.
  if (Math.abs(totalDays) > MAX_DAYS_OFFSET) return { ok: false, error: "rangeTooLarge" };
  const weekendSet = new Set(weekendDays[weekend]);
  const holidaySet = new Set(
    holidayISOs.map((h) => parseISODate(h.trim())).filter((d): d is Date => d !== null).map(toISODate),
  );
  let workingDays = 0;
  let weekendCount = 0;
  let holidayCount = 0;
  // Walk day by day; the range is capped at 100 years above.
  const cursor = new Date(from.getTime());
  while (cursor.getTime() < to.getTime()) {
    const iso = toISODate(cursor);
    if (weekendSet.has(cursor.getUTCDay())) {
      weekendCount += 1;
    } else if (holidaySet.has(iso)) {
      holidayCount += 1;
    } else {
      workingDays += 1;
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return {
    ok: true,
    result: {
      workingDays,
      totalDays,
      weekendDays: weekendCount,
      holidayDays: holidayCount,
      from,
      to,
      weekend,
      holidays: [...holidaySet].sort(),
    },
  };
}
