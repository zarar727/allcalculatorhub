import { describe, expect, it } from "vitest";
import { calculatePercentage, formatNumber, round2 } from "@/lib/calculators/percentage";

/**
 * Percentage calculation tests.
 * Worked examples are hand-computed: 20% of 250 = 50,
 * 50 is 20% of 250, 100 → 120 is a +20% increase.
 */

describe("calculatePercentage — mode 'of' (X% of Y)", () => {
  it("20% of 250 = 50 (worked example)", () => {
    const r = calculatePercentage("of", "20", "250");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.answer).toBe(50);
    expect([r.result.first, r.result.second]).toEqual([20, 250]);
  });

  it("7.5% of 80 = 6", () => {
    const r = calculatePercentage("of", "7.5", "80");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result.answer).toBe(6);
  });

  it("0% of 100 = 0; 100% of 250 = 250; 150% of 200 = 300", () => {
    expect(calculatePercentage("of", "0", "100")).toMatchObject({ ok: true });
    const zero = calculatePercentage("of", "0", "100");
    if (zero.ok) expect(zero.result.answer).toBe(0);
    const full = calculatePercentage("of", "100", "250");
    if (full.ok) expect(full.result.answer).toBe(250);
    const over = calculatePercentage("of", "150", "200");
    if (over.ok) expect(over.result.answer).toBe(300);
  });

  it("rounds to 2 decimals: 33.33% of 90 = 30 (29.997 rounded)", () => {
    const r = calculatePercentage("of", "33.33", "90");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result.answer).toBe(30);
  });
});

describe("calculatePercentage — mode 'is' (X is what % of Y)", () => {
  it("50 is 20% of 250 (worked example)", () => {
    const r = calculatePercentage("is", "50", "250");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.answer).toBe(20);
  });

  it("1 is 33.33% of 3", () => {
    const r = calculatePercentage("is", "1", "3");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result.answer).toBe(33.33);
  });

  it("150 is 150% of 100; 0 is 0% of 250", () => {
    const over = calculatePercentage("is", "150", "100");
    if (over.ok) expect(over.result.answer).toBe(150);
    const zero = calculatePercentage("is", "0", "250");
    if (zero.ok) expect(zero.result.answer).toBe(0);
  });
});

describe("calculatePercentage — mode 'change' (increase / decrease)", () => {
  it("100 → 120 is +20% increase, difference 20 (worked example)", () => {
    const r = calculatePercentage("change", "100", "120");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.answer).toBe(20);
    expect(r.result.difference).toBe(20);
    expect(r.result.direction).toBe("increase");
  });

  it("200 → 150 is −25% decrease, difference −50", () => {
    const r = calculatePercentage("change", "200", "150");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.answer).toBe(-25);
    expect(r.result.difference).toBe(-50);
    expect(r.result.direction).toBe("decrease");
  });

  it("divides by the ABSOLUTE starting value: -100 → -50 is +50%, not -50%", () => {
    const r = calculatePercentage("change", "-100", "-50");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.answer).toBe(50);
    expect(r.result.direction).toBe("increase");
  });

  it("a fall from a negative base stays negative: -50 → -100 is -100%", () => {
    const r = calculatePercentage("change", "-50", "-100");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.answer).toBe(-100);
    expect(r.result.direction).toBe("decrease");
  });

  it("80 → 80 is 0% — no change", () => {
    const r = calculatePercentage("change", "80", "80");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.answer).toBe(0);
    expect(r.result.difference).toBe(0);
    expect(r.result.direction).toBe("no change");
  });

  it("50 → 75 is +50% increase", () => {
    const r = calculatePercentage("change", "50", "75");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result.answer).toBe(50);
  });
});

describe("calculatePercentage — invalid inputs", () => {
  it("rejects empty inputs as required", () => {
    expect(calculatePercentage("of", "", "250")).toEqual({ ok: false, error: "required" });
    expect(calculatePercentage("of", "20", "")).toEqual({ ok: false, error: "required" });
  });

  it("rejects non-numeric input and Infinity", () => {
    expect(calculatePercentage("of", "abc", "250")).toEqual({ ok: false, error: "notANumber" });
    expect(calculatePercentage("of", "Infinity", "250")).toEqual({ ok: false, error: "notANumber" });
  });

  it("rejects an input percentage outside 0–1000 in mode 'of'", () => {
    expect(calculatePercentage("of", "1001", "250")).toEqual({ ok: false, error: "percentOutOfRange" });
    expect(calculatePercentage("of", "-5", "250")).toEqual({ ok: false, error: "percentOutOfRange" });
  });

  it("rejects division by zero: whole 0 in mode 'is', base 0 in mode 'change'", () => {
    expect(calculatePercentage("is", "50", "0")).toEqual({ ok: false, error: "divideByZero" });
    expect(calculatePercentage("change", "0", "120")).toEqual({ ok: false, error: "divideByZero" });
  });

  it("allows a result above 1000 in modes 'is' and 'change' (range applies to input % only)", () => {
    const r = calculatePercentage("is", "2000", "100");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result.answer).toBe(2000);
  });
});

describe("round2 / formatNumber helpers", () => {
  it("rounds half-up style to 2 decimals and normalises -0", () => {
    expect(round2(2.005)).toBe(2.01);
    expect(round2(-0.001)).toBe(0); // -0 is normalised to 0
    expect(round2(-0)).toBe(0);
  });

  it("formats numbers with commas and up to 2 decimals", () => {
    expect(formatNumber(50)).toBe("50");
    expect(formatNumber(33.33)).toBe("33.33");
    expect(formatNumber(1500)).toBe("1,500");
  });
});
