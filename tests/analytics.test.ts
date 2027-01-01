import { describe, expect, it, vi, afterEach } from "vitest";
import { parseCalculatorPath, sanitizeParams, trackEvent } from "@/lib/analytics";

describe("analytics path parsing", () => {
  it("reads locale and calculator slug from the URL path", () => {
    expect(parseCalculatorPath("/en/percentage-calculator")).toEqual({
      locale: "en",
      calculator: "percentage-calculator",
    });
    expect(parseCalculatorPath("/ur/zakat-calculator")).toEqual({
      locale: "ur",
      calculator: "zakat-calculator",
    });
    expect(parseCalculatorPath("/ar")).toEqual({ locale: "ar", calculator: "home" });
    expect(parseCalculatorPath("/")).toEqual({ locale: "en", calculator: "home" });
  });
});

describe("analytics privacy allowlist", () => {
  it("drops input values, results and any non-allowlisted param", () => {
    const out = sanitizeParams({
      calculator: "loan-calculator",
      locale: "en",
      amount: 100000,
      result: "2124.70",
      wealth: "1000000",
      query: "secret",
    });
    expect(out).toEqual({ calculator: "loan-calculator", locale: "en" });
  });
  it("drops non-string and over-long values", () => {
    expect(sanitizeParams({ calculator: 42, locale: "x".repeat(100) })).toEqual({});
  });
});

describe("trackEvent", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it("is a no-op when gtag is not loaded", () => {
    vi.stubGlobal("window", { location: { pathname: "/en/bmi-calculator" } });
    expect(() => trackEvent("calculator_calculate_success")).not.toThrow();
  });
  it("sends only event name + slug/locale to gtag", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { location: { pathname: "/hi/loan-calculator" }, gtag });
    trackEvent("calculator_calculate_error");
    expect(gtag).toHaveBeenCalledWith("event", "calculator_calculate_error", {
      locale: "hi",
      calculator: "loan-calculator",
    });
  });
});
