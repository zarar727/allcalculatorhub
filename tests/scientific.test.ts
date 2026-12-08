import { describe, expect, it } from "vitest";
import { evaluateExpression, formatScientificResult } from "@/lib/calculators/scientific";

/**
 * Scientific calculator tests.
 * Hand-verified: sin(30°) = 0.5, 7 × 8 = 56, 2^10 = 1024,
 * 5! = 120, sqrt(16) = 4, ln(e) = 1, log(100) = 2.
 */

describe("basic arithmetic", () => {
  it("7 × 8 = 56", () => {
    expect(evaluateExpression("7 × 8")).toEqual({ ok: true, value: 56 });
  });

  it("respects precedence: 2 + 3 × 4 = 14, not 20", () => {
    expect(evaluateExpression("2 + 3 × 4")).toEqual({ ok: true, value: 14 });
  });

  it("parentheses override precedence: (2 + 3) × 4 = 20", () => {
    expect(evaluateExpression("(2 + 3) × 4")).toEqual({ ok: true, value: 20 });
  });

  it("unary minus: −5 + 3 = −2 and 3 × −2 = −6", () => {
    expect(evaluateExpression("-5 + 3")).toEqual({ ok: true, value: -2 });
    expect(evaluateExpression("3 × -2")).toEqual({ ok: true, value: -6 });
  });

  it("division and subtraction work", () => {
    expect(evaluateExpression("10 ÷ 4")).toEqual({ ok: true, value: 2.5 });
    expect(evaluateExpression("10 - 4 - 3")).toEqual({ ok: true, value: 3 });
  });

  it("decimals: 0.1 + 0.2 = 0.3 (no floating-point noise)", () => {
    expect(evaluateExpression("0.1 + 0.2")).toEqual({ ok: true, value: 0.3 });
  });
});

describe("trigonometry (degrees by default)", () => {
  it("sin(30°) = 0.5", () => {
    expect(evaluateExpression("sin(30)")).toEqual({ ok: true, value: 0.5 });
  });

  it("cos(60°) = 0.5 and tan(45°) = 1", () => {
    expect(evaluateExpression("cos(60)")).toEqual({ ok: true, value: 0.5 });
    expect(evaluateExpression("tan(45)")).toEqual({ ok: true, value: 1 });
  });

  it("inverse trig: asin(0.5) = 30° in degree mode", () => {
    expect(evaluateExpression("asin(0.5)")).toEqual({ ok: true, value: 30 });
  });

  it("radians: sin(π/2) = 1 in radian mode", () => {
    expect(evaluateExpression("sin(π ÷ 2)", "rad")).toEqual({ ok: true, value: 1 });
    expect(evaluateExpression("sin(π ÷ 2)", "deg")).not.toEqual({ ok: true, value: 1 });
  });

  it("tan(90°) is an error (undefined), not Infinity", () => {
    const r = evaluateExpression("tan(90)");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("invalidTan");
  });
});

describe("powers, roots, logs", () => {
  it("2^10 = 1024 and 3^2 = 9", () => {
    expect(evaluateExpression("2^10")).toEqual({ ok: true, value: 1024 });
    expect(evaluateExpression("3^2")).toEqual({ ok: true, value: 9 });
  });

  it("sqrt(16) = 4 and cbrt(27) = 3", () => {
    expect(evaluateExpression("sqrt(16)")).toEqual({ ok: true, value: 4 });
    expect(evaluateExpression("cbrt(27)")).toEqual({ ok: true, value: 3 });
  });

  it("ln(e) = 1 and log(100) = 2", () => {
    expect(evaluateExpression("ln(e)")).toEqual({ ok: true, value: 1 });
    expect(evaluateExpression("log(100)")).toEqual({ ok: true, value: 2 });
  });

  it("1/x: inv(4) = 0.25", () => {
    expect(evaluateExpression("inv(4)")).toEqual({ ok: true, value: 0.25 });
  });

  it("5! = 120 and 0! = 1", () => {
    expect(evaluateExpression("5!")).toEqual({ ok: true, value: 120 });
    expect(evaluateExpression("0!")).toEqual({ ok: true, value: 1 });
  });

  it("50% = 0.5 and 200 × 10% = 20", () => {
    expect(evaluateExpression("50%")).toEqual({ ok: true, value: 0.5 });
    expect(evaluateExpression("200 × 10%")).toEqual({ ok: true, value: 20 });
  });

  it("π ≈ 3.1415926536 and e ≈ 2.7182818285", () => {
    expect(evaluateExpression("π")).toEqual({ ok: true, value: 3.1415926536 });
    expect(evaluateExpression("e")).toEqual({ ok: true, value: 2.7182818285 });
  });
});

describe("errors — never NaN, Infinity or a crash", () => {
  it("division by zero is an error", () => {
    const r = evaluateExpression("1 ÷ 0");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("divideByZero");
  });

  it("sqrt of a negative number is an error", () => {
    const r = evaluateExpression("sqrt(-1)");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("invalidSqrt");
  });

  it("log of zero or a negative number is an error", () => {
    expect(evaluateExpression("log(0)").ok).toBe(false);
    expect(evaluateExpression("ln(-5)").ok).toBe(false);
  });

  it("factorial of a non-integer or a huge number is an error", () => {
    expect(evaluateExpression("2.5!").ok).toBe(false);
    expect(evaluateExpression("171!").ok).toBe(false);
  });

  it("mismatched parentheses and empty input are errors", () => {
    expect(evaluateExpression("(2 + 3").ok).toBe(false);
    expect(evaluateExpression("").ok).toBe(false);
    expect(evaluateExpression("2 +").ok).toBe(false);
  });

  it("overflow is an error, not Infinity: 10^400", () => {
    const r = evaluateExpression("10^400");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("overflow");
  });

  it("unknown words are rejected, never executed", () => {
    expect(evaluateExpression("alert(1)").ok).toBe(false);
    expect(evaluateExpression("2; console.log(1)").ok).toBe(false);
  });
});

describe("formatScientificResult", () => {
  it("shows plain numbers and exponential for very large/small ones", () => {
    expect(formatScientificResult(56)).toBe("56");
    expect(formatScientificResult(0.5)).toBe("0.5");
    expect(formatScientificResult(1e13)).toBe("1.000000e+13");
    expect(formatScientificResult(0)).toBe("0");
    expect(formatScientificResult(NaN)).toBe("Error");
  });
});
