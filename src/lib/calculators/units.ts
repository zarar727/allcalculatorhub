/**
 * Unit converter — pure functions, no DOM, no React.
 * Length, weight and volume convert through a base unit (metre,
 * gram, millilitre): value × factor[from] ÷ factor[to].
 * Temperature converts through Celsius because it has an offset,
 * not just a scale: °F = °C × 9/5 + 32, K = °C + 273.15.
 * All factors are standard SI/imperial definitions.
 */

export type UnitCategory = "length" | "weight" | "temperature" | "volume";

export const unitCategories: UnitCategory[] = ["length", "weight", "temperature", "volume"];

export interface UnitDef {
  id: string;
  /** Short label shown in the select, e.g. "cm", "kg", "°F". */
  label: string;
  /** Full name for accessibility / search. */
  name: string;
  /** How many base units one of this unit is (length: metres, weight: grams, volume: millilitres). */
  factor: number;
}

export const units: Record<Exclude<UnitCategory, "temperature">, UnitDef[]> = {
  length: [
    { id: "mm", label: "mm", name: "Millimetre", factor: 0.001 },
    { id: "cm", label: "cm", name: "Centimetre", factor: 0.01 },
    { id: "m", label: "m", name: "Metre", factor: 1 },
    { id: "km", label: "km", name: "Kilometre", factor: 1000 },
    { id: "in", label: "in", name: "Inch", factor: 0.0254 },
    { id: "ft", label: "ft", name: "Foot", factor: 0.3048 },
    { id: "yd", label: "yd", name: "Yard", factor: 0.9144 },
    { id: "mi", label: "mi", name: "Mile", factor: 1609.344 },
  ],
  weight: [
    { id: "mg", label: "mg", name: "Milligram", factor: 0.001 },
    { id: "g", label: "g", name: "Gram", factor: 1 },
    { id: "kg", label: "kg", name: "Kilogram", factor: 1000 },
    { id: "t", label: "t", name: "Tonne", factor: 1_000_000 },
    { id: "oz", label: "oz", name: "Ounce", factor: 28.349523125 },
    { id: "lb", label: "lb", name: "Pound", factor: 453.59237 },
    { id: "st", label: "st", name: "Stone", factor: 6350.29318 },
  ],
  volume: [
    { id: "ml", label: "ml", name: "Millilitre", factor: 1 },
    { id: "l", label: "l", name: "Litre", factor: 1000 },
    { id: "m3", label: "m³", name: "Cubic metre", factor: 1_000_000 },
    { id: "cm3", label: "cm³", name: "Cubic centimetre", factor: 1 },
    { id: "tsp", label: "tsp", name: "Teaspoon (US)", factor: 4.92892159375 },
    { id: "tbsp", label: "tbsp", name: "Tablespoon (US)", factor: 14.78676478125 },
    { id: "floz", label: "fl oz", name: "Fluid ounce (US)", factor: 29.5735295625 },
    { id: "cup", label: "cup", name: "Cup (US)", factor: 236.5882365 },
    { id: "pt", label: "pt", name: "Pint (US)", factor: 473.176473 },
    { id: "qt", label: "qt", name: "Quart (US)", factor: 946.352946 },
    { id: "gal", label: "gal", name: "Gallon (US)", factor: 3785.411784 },
  ],
};

export const temperatureUnits: UnitDef[] = [
  { id: "c", label: "°C", name: "Celsius", factor: 1 },
  { id: "f", label: "°F", name: "Fahrenheit", factor: 1 },
  { id: "k", label: "K", name: "Kelvin", factor: 1 },
];

export function unitsFor(category: UnitCategory): UnitDef[] {
  return category === "temperature" ? temperatureUnits : units[category];
}

export function isUnitCategory(value: string): value is UnitCategory {
  return (unitCategories as string[]).includes(value);
}

export type UnitConversion =
  | { ok: true; result: number }
  | { ok: false; error: string };

/** Convert a value from one unit to another in the same category. */
export function convertUnits(
  value: number,
  category: UnitCategory,
  fromId: string,
  toId: string,
): UnitConversion {
  if (!Number.isFinite(value)) return { ok: false, error: "valueInvalid" };
  const defs = unitsFor(category);
  const from = defs.find((u) => u.id === fromId);
  const to = defs.find((u) => u.id === toId);
  if (!from || !to) return { ok: false, error: "unitInvalid" };
  if (category === "temperature") {
    const celsius = fromId === "c" ? value : fromId === "f" ? ((value - 32) * 5) / 9 : value - 273.15;
    if (celsius < -273.15) return { ok: false, error: "belowAbsoluteZero" };
    const result = toId === "c" ? celsius : toId === "f" ? (celsius * 9) / 5 + 32 : celsius + 273.15;
    if (!Number.isFinite(result)) return { ok: false, error: "valueInvalid" };
    return { ok: true, result: Math.round(result * 1e10) / 1e10 };
  }
  const result = (value * from.factor) / to.factor;
  if (!Number.isFinite(result)) return { ok: false, error: "valueInvalid" };
  return { ok: true, result: Math.round(result * 1e10) / 1e10 };
}
