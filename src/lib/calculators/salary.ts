/**
 * Salary calculation — pure functions, no DOM, no React.
 *
 * GROSS equivalents only. No tax is deducted and no tax rates,
 * brackets or deductions are used anywhere here: the result is
 * simply the same gross pay expressed per month, per week, per
 * day and per hour.
 *
 * The user enters their salary the way they think about it:
 * - Monthly or yearly (monthly is how most people in Pakistan,
 *   India and Bangladesh are paid; yearly is usual in the US/UK).
 * - In their own currency ($, £, Rs. or €) — the currency only
 *   changes the symbol shown, never the maths.
 * - With the working days they actually work (5, 6 or 7 days
 *   per week). There is no hidden assumption: the selected days
 *   and hours are shown with the result.
 *
 * Fixed facts (never asked from the user):
 * - 1 year = 52 weeks, 1 month = 1/12 of a year.
 * - Daily pay = weekly pay / the selected working days.
 * - Hourly pay = annual pay / (52 × hours worked per week).
 * - Hours per week = hours per day × working days per week
 *   (the user types hours per day — "8 ghante roz" — and the
 *   weekly hours follow; if they edit hours per week directly,
 *   their value is kept and hours per day is not used).
 * - Overtime: overtime hours per week × hourly rate × overtime
 *   rate (e.g. 1.5×) = overtime pay per week, added on top of
 *   the normal pay. Overtime hours are paid at the overtime rate,
 *   not the normal rate, and do not change the hourly rate.
 * All amounts are rounded to 2 decimal places.
 */

import { type CurrencyCode } from "@/lib/currency";

export const MAX_SALARY = 1_000_000_000_000; // cap on the ANNUAL equivalent, in any currency:
// 1 trillion — far above any real salary, so the cap only ever
// rejects typos and nonsense, never a genuine pay figure in any
// currency (Rs. 12,000,000/year is a normal senior salary in
// Pakistan and was wrongly rejected by the old dollar-sized cap).
export const MIN_HOURS_PER_WEEK = 1;
export const MAX_HOURS_PER_WEEK = 80;
export const MIN_DAYS_PER_WEEK = 1;
export const MAX_DAYS_PER_WEEK = 7;
export const MIN_HOURS_PER_DAY = 1;
export const MAX_HOURS_PER_DAY = 16;
export const MAX_OVERTIME_HOURS_PER_WEEK = 40;
export const MIN_OVERTIME_RATE = 1;
export const MAX_OVERTIME_RATE = 5;

export type PayPeriod = "monthly" | "annual";

export interface SalaryResult {
  annual: number;
  monthly: number;
  weekly: number;
  daily: number;
  hourly: number;
  hoursPerWeek: number;
  /** Hours worked per day the user entered (8 by default). */
  hoursPerDay: number;
  daysPerWeek: number;
  currency: CurrencyCode;
  payPeriod: PayPeriod;
  /** The amount exactly as the user entered it (per month or per year). */
  inputAmount: number;
  /** Overtime hours per week (0 when none). */
  overtimeHours: number;
  /** Overtime rate multiplier, e.g. 1.5 (1 when none). */
  overtimeRate: number;
  /** Overtime pay per week / month / year, on top of normal pay. */
  overtimeWeekly: number;
  overtimeMonthly: number;
  overtimeAnnual: number;
  /** Total pay INCLUDING overtime. */
  totalAnnual: number;
  totalMonthly: number;
}

export type SalaryCalculation =
  | { ok: true; result: SalaryResult }
  | { ok: false; error: string };

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Convert the entered amount to its annual equivalent. */
export function toAnnual(amount: number, period: PayPeriod): number {
  return period === "monthly" ? amount * 12 : amount;
}

/** Validate raw inputs. Returns an error message key, or null. */
export function validateSalaryInputs(
  amount: number,
  period: PayPeriod,
  hoursPerWeek: number,
  daysPerWeek: number,
  overtimeHours: number = 0,
  overtimeRate: number = 1,
  hoursPerDay: number | null = null,
): string | null {
  const annual = toAnnual(amount, period);
  if (!Number.isFinite(annual) || annual <= 0 || annual > MAX_SALARY) return "salaryInvalid";
  if (!Number.isFinite(hoursPerWeek) || hoursPerWeek < MIN_HOURS_PER_WEEK || hoursPerWeek > MAX_HOURS_PER_WEEK) {
    return "hoursInvalid";
  }
  if (!Number.isInteger(daysPerWeek) || daysPerWeek < MIN_DAYS_PER_WEEK || daysPerWeek > MAX_DAYS_PER_WEEK) {
    return "daysInvalid";
  }
  if (hoursPerDay !== null) {
    if (!Number.isFinite(hoursPerDay) || hoursPerDay < MIN_HOURS_PER_DAY || hoursPerDay > MAX_HOURS_PER_DAY) {
      return "hoursPerDayInvalid";
    }
  }
  if (!Number.isFinite(overtimeHours) || overtimeHours < 0 || overtimeHours > MAX_OVERTIME_HOURS_PER_WEEK) {
    return "overtimeHoursInvalid";
  }
  if (!Number.isFinite(overtimeRate) || overtimeRate < MIN_OVERTIME_RATE || overtimeRate > MAX_OVERTIME_RATE) {
    return "overtimeRateInvalid";
  }
  return null;
}

/**
 * Hours per week from hours per day × working days per week.
 * 8 hours × 6 days = 48 hours per week.
 */
export function hoursPerWeekFromHoursPerDay(hoursPerDay: number, daysPerWeek: number): number {
  return hoursPerDay * daysPerWeek;
}

export interface SalaryOptions {
  overtimeHours?: number;
  overtimeRate?: number;
  /** Hours per day the user entered. When given, hours per week is
   * derived from it (hours/day × days/week) — unless the caller
   * passes hoursPerWeek directly, which always wins. */
  hoursPerDay?: number;
}

export function calculateSalary(
  amount: number,
  period: PayPeriod,
  hoursPerWeek: number,
  daysPerWeek: number,
  currency: CurrencyCode,
  options: SalaryOptions = {},
): SalaryCalculation {
  const hoursPerDay = options.hoursPerDay ?? null;
  const overtimeHours = options.overtimeHours ?? 0;
  const overtimeRate = options.overtimeRate ?? 1;
  const err = validateSalaryInputs(amount, period, hoursPerWeek, daysPerWeek, overtimeHours, overtimeRate, hoursPerDay);
  if (err) return { ok: false, error: err };
  const annual = toAnnual(amount, period);
  const weekly = annual / 52;
  const hourly = annual / (52 * hoursPerWeek);
  const overtimeWeekly = overtimeHours * hourly * overtimeRate;
  const overtimeAnnual = overtimeWeekly * 52;
  return {
    ok: true,
    result: {
      annual: round2(annual),
      monthly: round2(annual / 12),
      weekly: round2(weekly),
      daily: round2(weekly / daysPerWeek),
      hourly: round2(hourly),
      hoursPerWeek,
      hoursPerDay: hoursPerDay ?? round2(hoursPerWeek / daysPerWeek),
      daysPerWeek,
      currency,
      payPeriod: period,
      inputAmount: round2(amount),
      overtimeHours,
      overtimeRate,
      overtimeWeekly: round2(overtimeWeekly),
      overtimeMonthly: round2(overtimeAnnual / 12),
      overtimeAnnual: round2(overtimeAnnual),
      totalAnnual: round2(annual + overtimeAnnual),
      totalMonthly: round2((annual + overtimeAnnual) / 12),
    },
  };
}
