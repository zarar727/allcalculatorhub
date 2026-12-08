/**
 * Date calculation — pure functions, no DOM, no React.
 * All date maths is in UTC (via the helpers in age.ts) so
 * daylight-saving changes can never shift a result by a day.
 *
 * Two modes:
 * (a) days between two dates — the number of days from the first
 *     date to the second (1 Jan → 2 Jan = 1 day; same date = 0).
 * (b) add/subtract N days from a date → the resulting date and
 *     its weekday.
 */

import { formatLong, isLeapYear, parseISODate, toISODate } from "./age";

export { formatLong, isLeapYear, parseISODate, toISODate };

export const MAX_DAYS_OFFSET = 36500; // 100 years, either direction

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
