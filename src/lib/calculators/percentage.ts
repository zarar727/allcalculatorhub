/**
 * Percentage calculation — pure functions, no DOM, no React.
 * Three modes:
 *  (a) "of"     — X% of Y
 *  (b) "is"     — X is what % of Y
 *  (c) "change" — percentage increase/decrease from one number to another
 *
 * Conventions:
 * - Inputs arrive as raw strings (as typed) and are parsed here, so
 *   validation lives with the maths, not in the component.
 * - The input percentage in mode (a) must be 0–1000. Results in modes
 *   (b) and (c) may be any finite number (e.g. 150 is 150% of 100).
 * - All answers are rounded to 2 decimal places to avoid floating-point
 *   artefacts such as 33.333333333333336.
 */

export type PercentageMode = "of" | "is" | "change";

export type PercentageDirection = "increase" | "decrease" | "no change";

export interface PercentageResult {
  mode: PercentageMode;
  /** The headline answer: the amount (mode a) or the percentage (modes b, c). */
  answer: number;
  /** First input as parsed (percent / part / from). */
  first: number;
  /** Second input as parsed (value / whole / to). */
  second: number;
  /** Mode (c) only: the absolute difference (to − from). */
  difference?: number;
  /** Mode (c) only: whether the change is an increase, decrease or none. */
  direction?: PercentageDirection;
}

export type PercentageCalculation =
  | { ok: true; result: PercentageResult }
  | { ok: false; error: string };

/** Round to 2 decimal places (also normalises -0 to 0). */
export function round2(value: number): number {
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return rounded === 0 ? 0 : rounded;
}

/** Parse a raw input string into a finite number, or null. */
export function parseNumber(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

/** Validate raw form values. Returns an error message key, or null. */
export function validatePercentageInputs(
  mode: PercentageMode,
  first: string,
  second: string,
): string | null {
  if (first.trim() === "" || second.trim() === "") return "required";
  const a = parseNumber(first);
  const b = parseNumber(second);
  if (a === null || b === null) return "notANumber";
  if (mode === "of" && (a < 0 || a > 1000)) return "percentOutOfRange";
  if (mode === "is" && b === 0) return "divideByZero";
  if (mode === "change" && a === 0) return "divideByZero";
  return null;
}

export function calculatePercentage(
  mode: PercentageMode,
  first: string,
  second: string,
): PercentageCalculation {
  const err = validatePercentageInputs(mode, first, second);
  if (err) return { ok: false, error: err };
  const a = parseNumber(first) as number;
  const b = parseNumber(second) as number;

  if (mode === "of") {
    return { ok: true, result: { mode, answer: round2((a / 100) * b), first: a, second: b } };
  }
  if (mode === "is") {
    return { ok: true, result: { mode, answer: round2((a / b) * 100), first: a, second: b } };
  }
  const difference = round2(b - a);
  const percentChange = round2(((b - a) / a) * 100);
  const direction: PercentageDirection =
    percentChange > 0 ? "increase" : percentChange < 0 ? "decrease" : "no change";
  return {
    ok: true,
    result: { mode, answer: percentChange, first: a, second: b, difference, direction },
  };
}

/** Format a plain number with up to 2 decimal places, e.g. 50 or 33.33. */
export function formatNumber(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
}
