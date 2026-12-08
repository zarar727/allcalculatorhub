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

export type BmiUnit = "metric" | "imperial" | "feetInches";

export type BmiCategory = "underweight" | "healthy" | "overweight" | "obese";

/**
 * Asian action points (WHO expert consultation): for Asian
 * populations the risk rises earlier — 23 is the action point for
 * increased risk and 27.5 for high risk. Shown ALONGSIDE the
 * international WHO categories, never instead of them.
 *   < 18.5 underweight, 18.5–22.9 healthy, 23–27.4 overweight
 *   (increased risk), >= 27.5 obese (high risk).
 */
export type BmiAsianCategory = "underweight" | "healthy" | "overweight" | "obese";

export function bmiAsianCategory(bmi: number): BmiAsianCategory {
  if (bmi < 18.5) return "underweight";
  if (bmi < 23) return "healthy";
  if (bmi < 27.5) return "overweight";
  return "obese";
}

export interface BmiResult {
  /** BMI rounded to 1 decimal place. */
  bmi: number;
  category: BmiCategory;
  /** Category by the Asian action points (23 / 27.5). */
  asianCategory: BmiAsianCategory;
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

import { parseNumber, round1 } from "@/lib/numbers";

export { round1 } from "@/lib/numbers";

export function poundsToKg(lb: number): number {
  return lb * 0.45359237;
}

export function kgToLb(kg: number): number {
  return kg / 0.45359237;
}

export function inchesToCm(inches: number): number {
  return inches * 2.54;
}

export function cmToInches(cm: number): number {
  return cm / 2.54;
}

/** Total inches from a feet + inches pair (e.g. 5 ft 9 in = 69 in). */
export function feetInchesToInches(feet: number, inches: number): number {
  return feet * 12 + inches;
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
  // Realistic human limits (tallest person ever: 272 cm; heaviest
  // recorded: ~635 kg). Anything outside is a typo, not a person.
  if (w <= 0 || w > 400) return "weightOutOfRange";
  if (h <= 0 || h < 50 || h > 250) return "heightOutOfRange";
  return null;
}

/** Validate raw imperial form values. Returns an error message key, or null. */
export function validateBmiImperialInputs(weightLb: string, heightIn: string): string | null {
  if (weightLb.trim() === "" || heightIn.trim() === "") return "required";
  const w = parseNumber(weightLb);
  const h = parseNumber(heightIn);
  if (w === null || h === null) return "notANumber";
  if (w <= 0 || w > 880) return "weightOutOfRange";
  if (h <= 0 || h < 20 || h > 100) return "heightOutOfRange";
  return null;
}

/** Validate raw feet-and-inches form values (weight lb, feet, inches). */
export function validateBmiFeetInchesInputs(weightLb: string, feet: string, inches: string): string | null {
  if (weightLb.trim() === "" || feet.trim() === "" || inches.trim() === "") return "required";
  const w = parseNumber(weightLb);
  const f = parseNumber(feet);
  const i = parseNumber(inches);
  if (w === null || f === null || i === null) return "notANumber";
  if (w <= 0 || w > 880) return "weightOutOfRange";
  if (!Number.isInteger(f) || f < 1 || f > 8) return "heightOutOfRange";
  if (i < 0 || i >= 12) return "heightOutOfRange";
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

/** BMI from feet-and-inches inputs (weight lb, feet, inches), as typed strings. */
export function calculateBmiFeetInches(weightLb: string, feet: string, inches: string): BmiCalculation {
  const err = validateBmiFeetInchesInputs(weightLb, feet, inches);
  if (err) return { ok: false, error: err };
  const weightKg = poundsToKg(parseNumber(weightLb) as number);
  const totalInches = feetInchesToInches(parseNumber(feet) as number, parseNumber(inches) as number);
  const heightCm = inchesToCm(totalInches);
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
    asianCategory: bmiAsianCategory(bmi),
    weightKg: round1(weightKg),
    heightCm: round1(heightCm),
    healthyMinKg: range.minKg,
    healthyMaxKg: range.maxKg,
  };
}
