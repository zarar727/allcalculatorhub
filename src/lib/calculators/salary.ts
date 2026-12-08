/**
 * Salary calculation — pure functions, no DOM, no React.
 *
 * GROSS equivalents only. No tax is deducted and no tax rates,
 * brackets or deductions are used anywhere here: the result is
 * simply the same gross annual pay expressed per month, per week,
 * per day and per hour.
 *
 * Conventions (stated on the page):
 * - 1 year = 52 weeks, 1 month = 1/12 of a year.
 * - 1 week = 5 working days, so daily pay = weekly pay / 5.
 * - Hourly pay = annual pay / (52 × hours worked per week).
 * All amounts are rounded to 2 decimal places.
 */

export const MAX_SALARY = 10_000_000;
export const MIN_HOURS_PER_WEEK = 1;
export const MAX_HOURS_PER_WEEK = 80;

export interface SalaryResult {
  annual: number;
  monthly: number;
  weekly: number;
  daily: number;
  hourly: number;
  hoursPerWeek: number;
}

export type SalaryCalculation =
  | { ok: true; result: SalaryResult }
  | { ok: false; error: string };

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Validate raw inputs. Returns an error message key, or null. */
export function validateSalaryInputs(annual: number, hoursPerWeek: number): string | null {
  if (!Number.isFinite(annual) || annual <= 0 || annual > MAX_SALARY) return "salaryInvalid";
  if (!Number.isFinite(hoursPerWeek) || hoursPerWeek < MIN_HOURS_PER_WEEK || hoursPerWeek > MAX_HOURS_PER_WEEK) {
    return "hoursInvalid";
  }
  return null;
}

export function calculateSalary(annual: number, hoursPerWeek: number): SalaryCalculation {
  const err = validateSalaryInputs(annual, hoursPerWeek);
  if (err) return { ok: false, error: err };
  const weekly = annual / 52;
  return {
    ok: true,
    result: {
      annual: round2(annual),
      monthly: round2(annual / 12),
      weekly: round2(weekly),
      daily: round2(weekly / 5),
      hourly: round2(annual / (52 * hoursPerWeek)),
      hoursPerWeek,
    },
  };
}
