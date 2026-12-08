/**
 * BMI (Body Mass Index) calculation — pure functions, no DOM, no React.
 *
 * BMI = weight in kilograms / (height in metres squared).
 * Categories follow the widely used WHO adult cut-offs:
 *   < 18.5 Underweight, 18.5–24.9 Healthy, 25–29.9 Overweight, >= 30 Obese.
 * BMI is a screening number, not a diagnosis — the page carries a
 * disclaimer saying so, and no medical advice is given here.
 *
 * Conventions:
 * - Inputs arrive as raw strings (as typed) and are parsed here, so
 *   validation lives with the maths, not in the component.
 * - Metric is the primary unit. Imperial inputs (lb / in) are converted
 *   with exact factors (1 lb = 0.45359237 kg, 1 in = 2.54 cm) and then
 *   go through the same metric calculation.
 * - BMI and the healthy weight range are rounded to 1 decimal place.
 */

export type BmiUnit = "metric" | "imperial";

export type BmiCategory = "underweight" | "healthy" | "overweight" | "obese";

export interface BmiResult {
  /** BMI rounded to 1 decimal place. */
  bmi: number;
  category: BmiCategory;
  /** Weight in kg used for the calculation (converted if imperial). */
  weightKg: number;
  /** Height in cm used for the calculation (converted if imperial). */
  heightCm: number;
  /** Lowest healthy weight (BMI 18.5) for this height, in kg, 1 decimal. */
  healthyMinKg: number;
  /** Highest healthy weight (BMI 24.9) for this height, in kg, 1 decimal. */
  healthyMaxKg: number;
}

export type BmiCalculation = { ok: true; result: BmiResult } | { ok: false; error: string };

/** Round to 1 decimal place (also normalises -0 to 0). */
export function round1(value: number): number {
  const rounded = Math.round((value + Number.EPSILON) * 10) / 10;
  return rounded === 0 ? 0 : rounded;
}

/** Parse a raw input string into a finite number, or null. */
export function parseNumber(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

export function poundsToKg(lb: number): number {
  return lb * 0.45359237;
}

export function inchesToCm(inches: number): number {
  return inches * 2.54;
}

export function bmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) return "underweight";
  if (bmi < 25) return "healthy";
  if (bmi < 30) return "overweight";
  return "obese";
}

/** Healthy weight range (BMI 18.5–24.9) for a height in cm, in kg. */
export function healthyWeightRange(heightCm: number): { minKg: number; maxKg: number } {
  const m = heightCm / 100;
  return { minKg: round1(18.5 * m * m), maxKg: round1(24.9 * m * m) };
}

/** Validate raw metric form values. Returns an error message key, or null. */
export function validateBmiInputs(weight: string, height: string): string | null {
  if (weight.trim() === "" || height.trim() === "") return "required";
  const w = parseNumber(weight);
  const h = parseNumber(height);
  if (w === null || h === null) return "notANumber";
  if (w <= 0 || w > 1000) return "weightOutOfRange";
  if (h <= 0 || h > 300) return "heightOutOfRange";
  return null;
}

/** Validate raw imperial form values. Returns an error message key, or null. */
export function validateBmiImperialInputs(weightLb: string, heightIn: string): string | null {
  if (weightLb.trim() === "" || heightIn.trim() === "") return "required";
  const w = parseNumber(weightLb);
  const h = parseNumber(heightIn);
  if (w === null || h === null) return "notANumber";
  if (w <= 0 || w > 2200) return "weightOutOfRange";
  if (h <= 0 || h > 120) return "heightOutOfRange";
  return null;
}

/** BMI from metric inputs (weight kg, height cm), as typed strings. */
export function calculateBmi(weight: string, height: string): BmiCalculation {
  const err = validateBmiInputs(weight, height);
  if (err) return { ok: false, error: err };
  const weightKg = parseNumber(weight) as number;
  const heightCm = parseNumber(height) as number;
  return { ok: true, result: bmiFromMetric(weightKg, heightCm) };
}

/** BMI from imperial inputs (weight lb, height in), as typed strings. */
export function calculateBmiImperial(weightLb: string, heightIn: string): BmiCalculation {
  const err = validateBmiImperialInputs(weightLb, heightIn);
  if (err) return { ok: false, error: err };
  const weightKg = poundsToKg(parseNumber(weightLb) as number);
  const heightCm = inchesToCm(parseNumber(heightIn) as number);
  return { ok: true, result: bmiFromMetric(weightKg, heightCm) };
}

/** Core calculation from metric numbers (already validated/converted). */
export function bmiFromMetric(weightKg: number, heightCm: number): BmiResult {
  const m = heightCm / 100;
  const bmi = round1(weightKg / (m * m));
  const range = healthyWeightRange(heightCm);
  return {
    bmi,
    category: bmiCategory(bmi),
    weightKg: round1(weightKg),
    heightCm: round1(heightCm),
    healthyMinKg: range.minKg,
    healthyMaxKg: range.maxKg,
  };
}
