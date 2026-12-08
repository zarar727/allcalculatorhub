import { describe, expect, it } from "vitest";
import { calculateBillSplit } from "@/lib/calculators/bill";

describe("bill split with tip", () => {
  it("bill 1000, 10% tip, 4 people: tip 100, total 1100, 275 each", () => {
    const r = calculateBillSplit(1000, 10, 4);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.tipAmount).toBe(100);
    expect(r.result.totalWithTip).toBe(1100);
    expect(r.result.perPerson).toBe(275);
    expect(r.result.tipPerPerson).toBe(25);
  });

  it("no tip: per person is the bill divided by people", () => {
    const r = calculateBillSplit(900, 0, 3);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.perPerson).toBe(300);
    expect(r.result.tipAmount).toBe(0);
  });

  it("one person pays the whole bill", () => {
    const r = calculateBillSplit(500, 15, 1);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.perPerson).toBe(575);
  });

  it("uneven split rounds to 2 decimals: 100 / 3 = 33.33 each", () => {
    const r = calculateBillSplit(100, 0, 3);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.perPerson).toBe(33.33);
  });

  it("invalid inputs are rejected: 0 people, tip over 100, negative bill", () => {
    expect(calculateBillSplit(100, 10, 0).ok).toBe(false);
    expect(calculateBillSplit(100, 101, 2).ok).toBe(false);
    expect(calculateBillSplit(-100, 10, 2).ok).toBe(false);
    expect(calculateBillSplit(100, 10, 2.5).ok).toBe(false);
  });
});
