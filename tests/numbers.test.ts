import { describe, expect, it } from "vitest";
import { formatMoney } from "@/lib/currency";
import { parseNumber, round1, round2 } from "@/lib/numbers";

/**
 * Shared number parsing + the ONE money formatter.
 * - Inputs accept commas ("1,00,000" → 100000).
 * - Money uses local grouping: lakh/crore for PKR/INR/BDT/NPR/LKR,
 *   standard grouping elsewhere; JPY has no decimals.
 * - Nothing ever formats NaN/Infinity — non-finite amounts render
 *   as 0.00 instead.
 */

describe("parseNumber — commas, spaces and bad input", () => {
  it("accepts commas in South Asian and Western grouping", () => {
    expect(parseNumber("1,00,000")).toBe(100000);
    expect(parseNumber("1,000,000")).toBe(1000000);
    expect(parseNumber("2,500.50")).toBe(2500.5);
    expect(parseNumber("1,00,00,000")).toBe(10000000);
  });

  it("accepts plain numbers, spaces and a leading sign", () => {
    expect(parseNumber("5000")).toBe(5000);
    expect(parseNumber("  250 ")).toBe(250);
    expect(parseNumber("-12.5")).toBe(-12.5);
    expect(parseNumber(".5")).toBe(0.5);
    expect(parseNumber("1_000")).toBe(1000);
  });

  it("returns null for empty, non-numeric and unsafe input", () => {
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("   ")).toBeNull();
    expect(parseNumber("abc")).toBeNull();
    expect(parseNumber("12.34.56")).toBeNull();
    expect(parseNumber("1e5")).toBeNull(); // typed exponents are accidents
    expect(parseNumber("NaN")).toBeNull();
    expect(parseNumber("Infinity")).toBeNull();
  });
});

describe("formatMoney — one formatter, local grouping", () => {
  it("groups PKR/INR/BDT lakh/crore style (en-IN)", () => {
    expect(formatMoney(100000, "PKR")).toBe("Rs. 1,00,000.00");
    expect(formatMoney(1000000, "INR")).toBe("₹10,00,000.00");
    expect(formatMoney(10000000, "BDT")).toBe("৳1,00,00,000.00");
    expect(formatMoney(2124.7, "PKR")).toBe("Rs. 2,124.70");
  });

  it("groups other currencies the standard way", () => {
    expect(formatMoney(100000, "USD")).toBe("$100,000.00");
    expect(formatMoney(2124.7, "GBP")).toBe("£2,124.70");
    expect(formatMoney(2124.7, "EUR")).toBe("€2,124.70");
    expect(formatMoney(100000, "AED")).toBe("AED 100,000.00");
  });

  it("JPY has no decimals", () => {
    expect(formatMoney(5000, "JPY")).toBe("¥5,000");
    expect(formatMoney(5000.9, "JPY")).toBe("¥5,001");
  });

  it("never shows NaN or Infinity", () => {
    expect(formatMoney(NaN, "PKR")).toBe("Rs. 0.00");
    expect(formatMoney(Infinity, "USD")).toBe("$0.00");
    expect(formatMoney(-Infinity, "USD")).toBe("$0.00");
  });
});

describe("round1 / round2", () => {
  it("rounds and normalises -0 to 0", () => {
    expect(round1(24.96)).toBe(25);
    expect(round1(-0.001)).toBe(0);
    expect(round2(2.005)).toBe(2.01);
    expect(round2(-0)).toBe(0);
  });
});

describe("parseNumber — international formats (zakat QA)", () => {
  it("Arabic-Indic digits, decimal comma, European grouping", () => {
    expect(parseNumber("١٠٠٠٠")).toBe(10000);
    expect(parseNumber("۱٬۰۰۰٫۵")).toBe(1000.5);
    expect(parseNumber("1,5")).toBe(1.5);
    expect(parseNumber("12,50")).toBe(12.5);
    expect(parseNumber("1.234,56")).toBe(1234.56);
    expect(parseNumber("1.000.000")).toBe(1000000);
    expect(parseNumber("1o0000")).toBeNull();
    expect(parseNumber("12,34,56")).toBeNull();
  });
});
