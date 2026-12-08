import { describe, expect, it } from "vitest";
import { calculateDiscount, formatMoney, roundMoney } from "@/lib/calculators/discount";

/**
 * Discount calculation tests.
 * Worked example hand-computed: Rs. 2,000 at 25% off →
 * saved 2,000 × 25% = 500, pay 2,000 − 500 = 1,500.
 * Reverse: paid 1,500 after 25% off → original 1,500 ÷ 0.75 = 2,000.
 */

describe("calculateDiscount — mode 'discount' (original price → sale price)", () => {
  it("Rs. 2,000 at 25% off → save 500, pay 1,500 (worked example)", () => {
    const r = calculateDiscount("discount", "2000", "25");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.amountSaved).toBe(500);
    expect(r.result.finalPrice).toBe(1500);
    expect(r.result.originalPrice).toBe(2000);
    expect(r.result.discountPercent).toBe(25);
  });

  it("0% off changes nothing: 100 → save 0, pay 100", () => {
    const r = calculateDiscount("discount", "100", "0");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.result.amountSaved).toBe(0);
      expect(r.result.finalPrice).toBe(100);
    }
  });

  it("100% off: 100 → save 100, pay 0", () => {
    const r = calculateDiscount("discount", "100", "100");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.result.amountSaved).toBe(100);
      expect(r.result.finalPrice).toBe(0);
    }
  });

  it("50% off 99.99 → save 50.00 (49.995 rounds to 50.00), pay 49.99", () => {
    const r = calculateDiscount("discount", "99.99", "50");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.result.amountSaved).toBe(50);
      expect(r.result.finalPrice).toBe(49.99);
    }
  });

  it("rounds money: 19.99 at 15% off → save 3.00, pay 16.99", () => {
    const r = calculateDiscount("discount", "19.99", "15");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.result.amountSaved).toBe(3);
      expect(r.result.finalPrice).toBe(16.99);
    }
  });

  it("10% off 250 → save 25, pay 225", () => {
    const r = calculateDiscount("discount", "250", "10");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.result.amountSaved).toBe(25);
      expect(r.result.finalPrice).toBe(225);
    }
  });
});

describe("calculateDiscount — mode 'reverse' (sale price → original price)", () => {
  it("paid 1,500 after 25% off → original 2,000, saved 500", () => {
    const r = calculateDiscount("reverse", "1500", "25");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.originalPrice).toBe(2000);
    expect(r.result.amountSaved).toBe(500);
    expect(r.result.finalPrice).toBe(1500);
  });

  it("paid 99 after 10% off → original 110, saved 11", () => {
    const r = calculateDiscount("reverse", "99", "10");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.result.originalPrice).toBe(110);
      expect(r.result.amountSaved).toBe(11);
    }
  });

  it("0% off in reverse is identity: paid 250 → original 250, saved 0", () => {
    const r = calculateDiscount("reverse", "250", "0");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.result.originalPrice).toBe(250);
      expect(r.result.amountSaved).toBe(0);
    }
  });

  it("round-trips the worked example: discount then reverse returns 2,000", () => {
    const fwd = calculateDiscount("discount", "2000", "25");
    expect(fwd.ok).toBe(true);
    if (!fwd.ok) return;
    const back = calculateDiscount("reverse", String(fwd.result.finalPrice), "25");
    expect(back.ok).toBe(true);
    if (back.ok) expect(back.result.originalPrice).toBe(2000);
  });
});

describe("calculateDiscount — invalid inputs", () => {
  it("rejects empty inputs as required", () => {
    expect(calculateDiscount("discount", "", "25")).toEqual({ ok: false, error: "required" });
    expect(calculateDiscount("discount", "2000", "")).toEqual({ ok: false, error: "required" });
  });

  it("rejects non-numeric input", () => {
    expect(calculateDiscount("discount", "abc", "25")).toEqual({ ok: false, error: "notANumber" });
    expect(calculateDiscount("discount", "2000", "many")).toEqual({ ok: false, error: "notANumber" });
  });

  it("rejects a negative price", () => {
    expect(calculateDiscount("discount", "-10", "25")).toEqual({ ok: false, error: "priceNegative" });
    expect(calculateDiscount("reverse", "-10", "25")).toEqual({ ok: false, error: "priceNegative" });
  });

  it("allows a zero price: 0 at 25% off → save 0, pay 0", () => {
    const r = calculateDiscount("discount", "0", "25");
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.result.amountSaved).toBe(0);
      expect(r.result.finalPrice).toBe(0);
    }
  });

  it("rejects a discount outside 0–100", () => {
    expect(calculateDiscount("discount", "2000", "101")).toEqual({ ok: false, error: "percentOutOfRange" });
    expect(calculateDiscount("discount", "2000", "-1")).toEqual({ ok: false, error: "percentOutOfRange" });
  });

  it("rejects reversing a 100% discount (no meaningful original price)", () => {
    expect(calculateDiscount("reverse", "0", "100")).toEqual({ ok: false, error: "cannotReverseHundred" });
  });
});

describe("roundMoney / formatMoney helpers", () => {
  it("rounds to 2 decimals", () => {
    expect(roundMoney(2.9985)).toBe(3);
    expect(roundMoney(49.995)).toBe(50);
    expect(roundMoney(16.994)).toBe(16.99);
  });

  it("formats money with commas and 2 decimals, no currency symbol", () => {
    expect(formatMoney(1500)).toBe("1,500.00");
    expect(formatMoney(500)).toBe("500.00");
    expect(formatMoney(0)).toBe("0.00");
  });
});
