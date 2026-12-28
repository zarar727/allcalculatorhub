/**
 * Percentage calculation — pure functions, no DOM, no React.
 * Three modes:
 *  (a) "of"     — X% of Y
 *  (b) "is"     — X is what % of Y
 *  (c) "change" — percentage increase/decrease from one number to another
 *  (d) "original" — reverse percentage: amount is P% of what original?
 *
 * Conventions:
 * - Inputs arrive as raw strings (as typed) and are parsed here, so
 *   validation lives with the maths, not in the component.
 * - The input percentage in mode (a) must be 0–1000. Results in modes
 *   (b) and (c) may be any finite number (e.g. 150 is 150% of 100).
 * - All answers are rounded to 2 decimal places to avoid floating-point
 *   artefacts such as 33.333333333333336.
 */

export type PercentageMode = "of" | "is" | "change" | "original";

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

import { formatPlainNumber, parseNumber, round2 } from "@/lib/numbers";

/** Format a plain number with up to 2 decimal places, e.g. 50 or 33.33. */
export const formatNumber = formatPlainNumber;

export { round2 } from "@/lib/numbers";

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
  if (mode === "original" && (b <= 0 || b > 1000)) return "percentOutOfRange";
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
  if (mode === "original") {
    // 800 is 80% of 1,000 — divide, never add the percent back.
    return { ok: true, result: { mode, answer: round2(a / (b / 100)), first: a, second: b } };
  }
  const difference = round2(b - a);
  // Divide by the ABSOLUTE starting value: a fall from −100 to −50
  // is a +50% change (it rose by half its size), not −50%.
  const percentChange = round2(((b - a) / Math.abs(a)) * 100);
  const direction: PercentageDirection =
    percentChange > 0 ? "increase" : percentChange < 0 ? "decrease" : "no change";
  return {
    ok: true,
    result: { mode, answer: percentChange, first: a, second: b, difference, direction },
  };
}
