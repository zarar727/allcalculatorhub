import { describe, expect, it } from "vitest";
import {
  bmiAsianCategory,
  bmiCategory,
  bmiFromMetric,
  calculateBmi,
  calculateBmiFeetInches,
  calculateBmiImperial,
  feetInchesToInches,
  healthyWeightRange,
  inchesToCm,
  poundsToKg,
  validateBmiFeetInchesInputs,
} from "@/lib/calculators/bmi";

/**
 * BMI calculation tests.
 * Worked example hand-computed: 70 kg at 175 cm →
 * 70 ÷ (1.75 × 1.75) = 70 ÷ 3.0625 = 22.857… → BMI 22.9, Healthy.
 * Healthy range at 175 cm: 18.5 × 3.0625 = 56.66 → 56.7 kg;
 * 24.9 × 3.0625 = 76.26 → 76.3 kg.
 */

describe("calculateBmi — worked example from the page", () => {
  it("70 kg, 175 cm → BMI 22.9, Healthy, range 56.7–76.3 kg", () => {
    const r = calculateBmi("70", "175");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.bmi).toBe(22.9);
    expect(r.result.category).toBe("healthy");
    expect(r.result.healthyMinKg).toBe(56.7);
    expect(r.result.healthyMaxKg).toBe(76.3);
    expect(r.result.weightKg).toBe(70);
    expect(r.result.heightCm).toBe(175);
  });
});

describe("calculateBmi — general cases", () => {
  it("50 kg, 170 cm → BMI 17.3, Underweight", () => {
    const r = calculateBmi("50", "170");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.bmi).toBe(17.3); // 50 ÷ 2.89 = 17.301…
    expect(r.result.category).toBe("underweight");
  });

  it("80 kg, 180 cm → BMI 24.7, Healthy", () => {
    const r = calculateBmi("80", "180");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.bmi).toBe(24.7); // 80 ÷ 3.24 = 24.691…
    expect(r.result.category).toBe("healthy");
  });

  it("90 kg, 170 cm → BMI 31.1, Obese", () => {
    const r = calculateBmi("90", "170");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.bmi).toBe(31.1); // 90 ÷ 2.89 = 31.141…
    expect(r.result.category).toBe("obese");
  });

  it("85 kg, 175 cm → BMI 27.8, Overweight", () => {
    const r = calculateBmi("85", "175");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.bmi).toBe(27.8); // 85 ÷ 3.0625 = 27.755…
    expect(r.result.category).toBe("overweight");
  });
});

describe("bmiCategory — every boundary", () => {
  it.each([
    [18.4, "underweight"],
    [18.5, "healthy"],
    [24.9, "healthy"],
    [25, "overweight"],
    [29.9, "overweight"],
    [30, "obese"],
  ] as const)("BMI %s is %s", (bmi, category) => {
    expect(bmiCategory(bmi)).toBe(category);
  });
});

describe("healthyWeightRange", () => {
  it("at 175 cm the range is 56.7–76.3 kg", () => {
    expect(healthyWeightRange(175)).toEqual({ minKg: 56.7, maxKg: 76.3 });
  });

  it("at 160 cm the range is 47.4–63.7 kg", () => {
    // 18.5 × 2.56 = 47.36 → 47.4; 24.9 × 2.56 = 63.744 → 63.7
    expect(healthyWeightRange(160)).toEqual({ minKg: 47.4, maxKg: 63.7 });
  });
});

describe("calculateBmiImperial — lb / in conversion", () => {
  it("154 lb, 69 in → BMI 22.7, Healthy (same person as the metric example)", () => {
    const r = calculateBmiImperial("154", "69");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.bmi).toBe(22.7);
    expect(r.result.category).toBe("healthy");
    expect(r.result.healthyMinKg).toBe(56.8);
    expect(r.result.healthyMaxKg).toBe(76.5);
  });

  it("converts with exact factors", () => {
    expect(poundsToKg(1)).toBeCloseTo(0.45359237, 8);
    expect(inchesToCm(1)).toBe(2.54);
    expect(poundsToKg(154)).toBeCloseTo(69.853, 3);
  });
});

describe("bmiFromMetric — direct numeric entry", () => {
  it("70 kg / 175 cm gives the worked example", () => {
    expect(bmiFromMetric(70, 175)).toMatchObject({ bmi: 22.9, category: "healthy" });
  });
});

describe("calculateBmi — invalid inputs", () => {
  it("rejects empty inputs as required", () => {
    expect(calculateBmi("", "175")).toEqual({ ok: false, error: "required" });
    expect(calculateBmi("70", "")).toEqual({ ok: false, error: "required" });
  });

  it("rejects non-numeric input", () => {
    expect(calculateBmi("abc", "175")).toEqual({ ok: false, error: "notANumber" });
    expect(calculateBmiImperial("abc", "69")).toEqual({ ok: false, error: "notANumber" });
  });

  it("rejects zero, negative and unrealistic weight", () => {
    expect(calculateBmi("0", "175")).toEqual({ ok: false, error: "weightOutOfRange" });
    expect(calculateBmi("-5", "175")).toEqual({ ok: false, error: "weightOutOfRange" });
    expect(calculateBmi("1001", "175")).toEqual({ ok: false, error: "weightOutOfRange" });
    expect(calculateBmi("401", "175")).toEqual({ ok: false, error: "weightOutOfRange" });
    expect(calculateBmi("400", "175").ok).toBe(true);
    expect(calculateBmiImperial("0", "69")).toEqual({ ok: false, error: "weightOutOfRange" });
    expect(calculateBmiImperial("881", "69")).toEqual({ ok: false, error: "weightOutOfRange" });
    expect(calculateBmiImperial("880", "69").ok).toBe(true);
  });

  it("rejects zero, negative and unrealistic height", () => {
    expect(calculateBmi("70", "0")).toEqual({ ok: false, error: "heightOutOfRange" });
    expect(calculateBmi("70", "301")).toEqual({ ok: false, error: "heightOutOfRange" });
    expect(calculateBmi("70", "251")).toEqual({ ok: false, error: "heightOutOfRange" });
    expect(calculateBmi("70", "250").ok).toBe(true);
    expect(calculateBmi("70", "49")).toEqual({ ok: false, error: "heightOutOfRange" });
    expect(calculateBmiImperial("154", "0")).toEqual({ ok: false, error: "heightOutOfRange" });
    expect(calculateBmiImperial("154", "121")).toEqual({ ok: false, error: "heightOutOfRange" });
    expect(calculateBmiImperial("154", "101")).toEqual({ ok: false, error: "heightOutOfRange" });
    expect(calculateBmiImperial("154", "100").ok).toBe(true);
  });
});

describe("category always matches the ROUNDED BMI shown", () => {
  it("raw 24.96 rounds to 25.0, so the category is overweight — not healthy", () => {
    // 72.13 kg at 170 cm: raw BMI 24.955… → shown as 25.0
    const r = calculateBmi("72.13", "170");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.bmi).toBe(25);
    expect(r.result.category).toBe("overweight");
  });

  it("raw 29.96 rounds to 30.0, so the category is obese", () => {
    const r = calculateBmi("86.58", "170");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.bmi).toBe(30);
    expect(r.result.category).toBe("obese");
  });

  it("raw 18.46 rounds to 18.5, so the category is healthy", () => {
    const r = calculateBmi("53.35", "170");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.bmi).toBe(18.5);
    expect(r.result.category).toBe("healthy");
  });
});

describe("Asian action points (23 / 27.5)", () => {
  it("BMI 24 is Healthy internationally but Overweight on Asian action points", () => {
    // 69.4 kg at 170 cm: 69.4 / 2.89 = 24.01… -> 24.0
    const r = calculateBmi("69.4", "170");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.bmi).toBe(24);
    expect(r.result.category).toBe("healthy");
    expect(r.result.asianCategory).toBe("overweight");
  });

  it("BMI 28 is Overweight internationally but Obese on Asian action points", () => {
    // 80.9 kg at 170 cm: 80.9 / 2.89 = 27.99… -> 28.0
    const r = calculateBmi("80.9", "170");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.bmi).toBe(28);
    expect(r.result.category).toBe("overweight");
    expect(r.result.asianCategory).toBe("obese");
  });

  it("boundaries: 22.9 healthy, 23.0 overweight, 27.4 overweight, 27.5 obese (Asian)", () => {
    expect(bmiAsianCategory(22.9)).toBe("healthy");
    expect(bmiAsianCategory(23)).toBe("overweight");
    expect(bmiAsianCategory(27.4)).toBe("overweight");
    expect(bmiAsianCategory(27.5)).toBe("obese");
    expect(bmiAsianCategory(18.4)).toBe("underweight");
  });
});

describe("calculateBmiFeetInches — ft + in conversion", () => {
  it("154 lb / 5 ft 9 in is BMI 22.7 (Healthy)", () => {
    const r = calculateBmiFeetInches("154", "5", "9");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.bmi).toBe(22.7);
    expect(r.result.healthyMinKg).toBe(56.8);
    expect(r.result.healthyMaxKg).toBe(76.5);
  });

  it("5 ft 0 in is 60 inches — 5 ft 9 in is 69 inches", () => {
    expect(feetInchesToInches(5, 9)).toBe(69);
    expect(feetInchesToInches(5, 0)).toBe(60);
    expect(feetInchesToInches(0, 6)).toBe(6);
  });

  it("rejects inches of 12 or more (12 in is 1 ft)", () => {
    expect(validateBmiFeetInchesInputs("154", "5", "12")).toBe("heightOutOfRange");
    expect(validateBmiFeetInchesInputs("154", "5", "13")).toBe("heightOutOfRange");
  });

  it("rejects a zero height and a missing weight", () => {
    expect(validateBmiFeetInchesInputs("154", "0", "0")).toBe("heightOutOfRange");
    expect(validateBmiFeetInchesInputs("", "5", "9")).toBe("required");
  });
});
