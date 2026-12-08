import { describe, expect, it } from "vitest";
import { calculateVat } from "@/lib/calculators/vat";

describe("add VAT", () => {
  it("1000 + 18% VAT = 180 tax, 1180 total", () => {
    const r = calculateVat(1000, 18, "add");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.taxAmount).toBe(180);
    expect(r.result.grossPrice).toBe(1180);
    expect(r.result.netPrice).toBe(1000);
  });

  it("0% VAT adds nothing", () => {
    const r = calculateVat(1000, 0, "add");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.taxAmount).toBe(0);
    expect(r.result.grossPrice).toBe(1000);
  });
});

describe("extract VAT", () => {
  it("1180 including 18% VAT = 180 tax, 1000 net", () => {
    const r = calculateVat(1180, 18, "extract");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.taxAmount).toBe(180);
    expect(r.result.netPrice).toBe(1000);
    expect(r.result.grossPrice).toBe(1180);
  });

  it("105 including 5% VAT = 5 tax, 100 net", () => {
    const r = calculateVat(105, 5, "extract");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.taxAmount).toBe(5);
    expect(r.result.netPrice).toBe(100);
  });
});

describe("invalid inputs", () => {
  it("negative price and rates outside 0-100 are rejected", () => {
    expect(calculateVat(-100, 18, "add").ok).toBe(false);
    expect(calculateVat(100, -1, "add").ok).toBe(false);
    expect(calculateVat(100, 101, "add").ok).toBe(false);
  });
});
