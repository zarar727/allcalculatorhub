import { describe, expect, it } from "vitest";
import { convertUnits } from "@/lib/calculators/units";

describe("length", () => {
  it("1 km = 1000 m, 1 m = 100 cm, 1 mile = 1609.344 m", () => {
    expect(convertUnits(1, "length", "km", "m")).toEqual({ ok: true, result: 1000 });
    expect(convertUnits(1, "length", "m", "cm")).toEqual({ ok: true, result: 100 });
    expect(convertUnits(1, "length", "mi", "m")).toEqual({ ok: true, result: 1609.344 });
  });

  it("12 inches = 1 foot, 3 feet = 1 yard", () => {
    expect(convertUnits(12, "length", "in", "ft")).toEqual({ ok: true, result: 1 });
    expect(convertUnits(3, "length", "ft", "yd")).toEqual({ ok: true, result: 1 });
  });

  it("converting to the same unit returns the same value", () => {
    expect(convertUnits(42, "length", "m", "m")).toEqual({ ok: true, result: 42 });
  });
});

describe("weight", () => {
  it("1 kg = 1000 g, 1 tonne = 1000 kg", () => {
    expect(convertUnits(1, "weight", "kg", "g")).toEqual({ ok: true, result: 1000 });
    expect(convertUnits(1, "weight", "t", "kg")).toEqual({ ok: true, result: 1000 });
  });

  it("1 lb = 453.59237 g", () => {
    expect(convertUnits(1, "weight", "lb", "g")).toEqual({ ok: true, result: 453.59237 });
    expect(convertUnits(16, "weight", "oz", "lb")).toEqual({ ok: true, result: 1 });
  });
});

describe("temperature (offset, not just scale)", () => {
  it("0°C = 32°F = 273.15 K", () => {
    expect(convertUnits(0, "temperature", "c", "f")).toEqual({ ok: true, result: 32 });
    expect(convertUnits(0, "temperature", "c", "k")).toEqual({ ok: true, result: 273.15 });
  });

  it("100°C = 212°F and 37°C = 98.6°F", () => {
    expect(convertUnits(100, "temperature", "c", "f")).toEqual({ ok: true, result: 212 });
    expect(convertUnits(37, "temperature", "c", "f")).toEqual({ ok: true, result: 98.6 });
  });

  it("below absolute zero is an error, never a negative Kelvin", () => {
    const r = convertUnits(-300, "temperature", "c", "k");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("belowAbsoluteZero");
  });
});

describe("volume", () => {
  it("1 litre = 1000 ml, 1 gallon (US) = 3.785411784 litres", () => {
    expect(convertUnits(1, "volume", "l", "ml")).toEqual({ ok: true, result: 1000 });
    expect(convertUnits(1, "volume", "gal", "l")).toEqual({ ok: true, result: 3.785411784 });
  });

  it("3 teaspoons = 1 tablespoon, 16 tablespoons = 1 cup", () => {
    expect(convertUnits(3, "volume", "tsp", "tbsp")).toEqual({ ok: true, result: 1 });
    expect(convertUnits(16, "volume", "tbsp", "cup")).toEqual({ ok: true, result: 1 });
  });
});

describe("invalid inputs", () => {
  it("unknown units and non-finite values are errors", () => {
    expect(convertUnits(1, "length", "m", "parsec").ok).toBe(false);
    expect(convertUnits(NaN, "length", "m", "cm").ok).toBe(false);
    expect(convertUnits(Infinity, "weight", "kg", "g").ok).toBe(false);
  });

  it("zero converts to zero", () => {
    expect(convertUnits(0, "length", "km", "mi")).toEqual({ ok: true, result: 0 });
  });
});
