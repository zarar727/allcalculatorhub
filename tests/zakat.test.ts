import { describe, expect, it } from "vitest";
import { calculateZakat } from "@/lib/calculators/zakat";

describe("zakat rule: 2.5% of wealth when wealth reaches the nisab", () => {
  it("wealth 1,000,000 with nisab 500,000 -> zakat 25,000", () => {
    const r = calculateZakat({
      cash: 400_000, bankSavings: 300_000, goldValue: 200_000, silverValue: 0,
      investments: 100_000, businessGoods: 0, moneyOwedToYou: 0, debtsYouOwe: 0, nisab: 500_000,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.wealth).toBe(1_000_000);
    expect(r.result.reachedNisab).toBe(true);
    expect(r.result.zakat).toBe(25_000);
  });

  it("debts are subtracted: wealth 600,000 - 200,000 debts = 400,000, below nisab 500,000 -> no zakat", () => {
    const r = calculateZakat({
      cash: 600_000, bankSavings: 0, goldValue: 0, silverValue: 0,
      investments: 0, businessGoods: 0, moneyOwedToYou: 0, debtsYouOwe: 200_000, nisab: 500_000,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.wealth).toBe(400_000);
    expect(r.result.reachedNisab).toBe(false);
    expect(r.result.zakat).toBe(0);
  });

  it("wealth exactly at the nisab pays zakat", () => {
    const r = calculateZakat({
      cash: 500_000, bankSavings: 0, goldValue: 0, silverValue: 0,
      investments: 0, businessGoods: 0, moneyOwedToYou: 0, debtsYouOwe: 0, nisab: 500_000,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.reachedNisab).toBe(true);
    expect(r.result.zakat).toBe(12_500);
  });

  it("money owed to you counts; a nisab of 0 is rejected", () => {
    const r = calculateZakat({
      cash: 0, bankSavings: 0, goldValue: 0, silverValue: 0,
      investments: 0, businessGoods: 0, moneyOwedToYou: 100_000, debtsYouOwe: 0, nisab: 50_000,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.wealth).toBe(100_000);
    expect(r.result.zakat).toBe(2_500);
    expect(calculateZakat({
      cash: 100_000, bankSavings: 0, goldValue: 0, silverValue: 0,
      investments: 0, businessGoods: 0, moneyOwedToYou: 0, debtsYouOwe: 0, nisab: 0,
    }).ok).toBe(false);
  });

  it("negative amounts are rejected", () => {
    const r = calculateZakat({
      cash: -100, bankSavings: 0, goldValue: 0, silverValue: 0,
      investments: 0, businessGoods: 0, moneyOwedToYou: 0, debtsYouOwe: 0, nisab: 50_000,
    });
    expect(r.ok).toBe(false);
  });
});
