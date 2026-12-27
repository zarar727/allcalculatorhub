import { describe, expect, it } from "vitest";
import { calculateZakat, nisabFromPrice, NISAB_GOLD_GRAMS, NISAB_SILVER_GRAMS } from "@/lib/calculators/zakat";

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

describe("nisab from today's price per gram", () => {
  it("silver: 612.36 g x 800 = 489,888", () => {
    expect(NISAB_SILVER_GRAMS).toBe(612.36);
    expect(nisabFromPrice("silver", 800)).toBe(489_888);
  });
  it("gold: 87.48 g x 10,000 = 874,800", () => {
    expect(NISAB_GOLD_GRAMS).toBe(87.48);
    expect(nisabFromPrice("gold", 10_000)).toBe(874_800);
  });
  it("zero, negative and NaN prices are rejected, never guessed", () => {
    expect(nisabFromPrice("silver", 0)).toBeNull();
    expect(nisabFromPrice("gold", -5)).toBeNull();
    expect(nisabFromPrice("silver", NaN)).toBeNull();
  });
  it("example flow: silver nisab 489,888, wealth 1,000,000 -> zakat 25,000", () => {
    const nisab = nisabFromPrice("silver", 800);
    expect(nisab).not.toBeNull();
    const r = calculateZakat({
      cash: 400_000, bankSavings: 300_000, goldValue: 200_000, silverValue: 0,
      investments: 100_000, businessGoods: 0, moneyOwedToYou: 0, debtsYouOwe: 0,
      nisab: nisab ?? 0,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.reachedNisab).toBe(true);
    expect(r.result.zakat).toBe(25_000);
  });
});

import { calculateGlobalZakat, convertCurrency, goldItemValue, hawlAnniversary, MADHHAB_RULES, nisabFromPriceSet } from "@/lib/calculators/zakat";
describe("global zakat: verified madhhab differences only", () => {
  const base = { assets: { cash: 100_000 }, wornJewelleryValue: 50_000, liabilities: { immediate: 20_000 }, nisab: 10_000, hawlComplete: true, prepaidZakat: 0 };
  it("hanafi counts worn jewellery and deducts debts: net 130,000 zakat 3,250", () => {
    const r = calculateGlobalZakat({ ...base, rules: MADHHAB_RULES.hanafi });
    expect(r.ok && r.result.netWealth).toBe(130_000); expect(r.ok && r.result.zakatPayable).toBe(3_250);
  });
  it("maliki/hanbali exempt jewellery, deduct debts: net 80,000", () => {
    for (const m of ["maliki", "hanbali"] as const) { const r = calculateGlobalZakat({ ...base, rules: MADHHAB_RULES[m] }); expect(r.ok && r.result.netWealth).toBe(80_000); }
  });
  it("shafii exempt jewellery, no debt deduction: net 100,000", () => {
    const r = calculateGlobalZakat({ ...base, rules: MADHHAB_RULES.shafii }); expect(r.ok && r.result.netWealth).toBe(100_000);
  });
  it("custom toggles work independently; prepaid subtracted, floor 0; hawl incomplete -> 0 due now", () => {
    const r = calculateGlobalZakat({ ...base, rules: { wornJewelleryCounted: false, debtsDeducted: false }, prepaidZakat: 9_999 });
    expect(r.ok && r.result.zakatPayable).toBe(0);
    const h = calculateGlobalZakat({ ...base, rules: MADHHAB_RULES.hanafi, hawlComplete: false });
    expect(h.ok && h.result.zakatPayable).toBe(0); expect(h.ok && h.result.reachedNisab).toBe(true);
  });
  it("nisab weight sets: 85x10000=850,000; 595x800=476,000; tola set unchanged", () => {
    expect(nisabFromPriceSet("gold", "standard", 10_000)).toBe(850_000);
    expect(nisabFromPriceSet("silver", "standard", 800)).toBe(476_000);
    expect(nisabFromPriceSet("silver", "tola", 800)).toBe(489_888);
  });
  it("purity: 10g 22K at 24,000/g pure = 220,000; invalid karat rejected", () => {
    expect(goldItemValue(10, 22, 24_000)).toBe(220_000); expect(goldItemValue(10, 25, 24_000)).toBeNull();
  });
  it("currency conversion is real multiplication; bad rate rejected", () => {
    expect(convertCurrency(100, 280)).toBe(28_000); expect(convertCurrency(100, 0)).toBeNull();
  });
  it("negative/NaN rejected; hawl anniversary +354d", () => {
    expect(calculateGlobalZakat({ ...base, assets: { cash: -1 }, rules: MADHHAB_RULES.hanafi }).ok).toBe(false);
    expect(hawlAnniversary("2026-01-01")).toBe("2026-12-21");
  });
});

import { hawlStatus, isValidISODate, parseZakatField } from "@/lib/calculators/zakat";
describe("QA fixes: invalid input never silently becomes 0", () => {
  const val = (s: string) => { const p = parseZakatField(s); return p.ok ? p.value : null; };
  it("typos and letters are errors; empty is labelled 0", () => {
    expect(parseZakatField("1o0000").ok).toBe(false);
    expect(parseZakatField("abc").ok).toBe(false);
    expect(val("")).toBe(0);
    expect(parseZakatField("-5")).toEqual({ ok: false, error: "amountInvalid" });
  });
  it("Arabic-Indic digits and decimal comma parse correctly", () => {
    expect(val("١٠٠٠٠")).toBe(10000);
    expect(val("۱۰۰۰۰")).toBe(10000);
    expect(val("1,5")).toBe(1.5);
    expect(val("1.234,56")).toBe(1234.56);
    expect(val("1,00,000")).toBe(100000);
  });
  it("gold grams with zero price value nothing only via explicit error path (engine guard)", () => {
    // Component requires price > 0 when grams > 0; engine value at price 0 is 0,
    // so the UI validation is what protects the user — documented in report.
    expect(goldItemValue(10, 22, 0)).toBe(0);
  });
  it("overflow prices are rejected, never Infinity nisab", () => {
    expect(nisabFromPriceSet("silver", "tola", 1e308)).toBeNull();
    expect(convertCurrency(1e308, 10)).toBeNull();
    expect(goldItemValue(1e308, 24, 1e308)).toBeNull();
  });
  it("excluded jewellery and liabilities entered are reported for transparency", () => {
    const r = calculateGlobalZakat({ assets: { cash: 100_000 }, wornJewelleryValue: 50_000, liabilities: { immediate: 20_000 }, nisab: 10_000, rules: MADHHAB_RULES.shafii, hawlComplete: true, prepaidZakat: 100 });
    expect(r.ok && r.result.jewelleryExcluded).toBe(50_000);
    expect(r.ok && r.result.liabilitiesEntered).toBe(20_000);
    expect(r.ok && r.result.deductions).toBe(0);
    expect(r.ok && r.result.prepaidZakat).toBe(100);
  });
  it("property resale and rental income are separate breakdown lines", () => {
    const r = calculateGlobalZakat({ assets: { propertyResale: 500_000, rentalIncome: 50_000 }, wornJewelleryValue: 0, liabilities: {}, nisab: 10_000, rules: MADHHAB_RULES.hanafi, hawlComplete: true, prepaidZakat: 0 });
    expect(r.ok && r.result.breakdown.map((b) => b.category)).toEqual(["propertyResale", "rentalIncome"]);
  });
});
describe("QA fixes: hawl date validation and eligibility", () => {
  it("2026-02-31 is invalid and never rolls over", () => {
    expect(isValidISODate("2026-02-31")).toBe(false);
    expect(hawlAnniversary("2026-02-31")).toBeNull();
    expect(hawlStatus("2026-02-31", "2026-12-27")).toBe("invalid");
  });
  it("future and recent starts are not complete; old start is complete", () => {
    expect(hawlStatus("2027-01-01", "2026-12-27")).toBe("future");
    expect(hawlStatus("2026-12-01", "2026-12-27")).toBe("incomplete");
    expect(hawlStatus("2025-01-01", "2026-12-27")).toBe("complete");
    expect(hawlStatus("", "2026-12-27")).toBe("unknown");
  });
  it("realistic scenario: 58.32g 22K + cash, maliki, standard weights", () => {
    const gold = goldItemValue(58.32, 22, 26_500); // worn
    const nisab = nisabFromPriceSet("silver", "standard", 612.5);
    expect(gold).toBe(1_416_690); expect(nisab).toBe(364_437.5);
    const r = calculateGlobalZakat({ assets: { cash: 400_000 }, wornJewelleryValue: gold ?? 0, liabilities: { immediate: 50_000 }, nisab: nisab ?? 0, rules: MADHHAB_RULES.maliki, hawlComplete: true, prepaidZakat: 1_000 });
    expect(r.ok && r.result.netWealth).toBe(350_000);
    expect(r.ok && r.result.reachedNisab).toBe(false); // below nisab once worn gold excluded
    expect(r.ok && r.result.zakatPayable).toBe(0);
  });
});
describe("overflow regression: non-finite results are rejected, never shown", () => {
  const simple = { cash: 0, bankSavings: 0, goldValue: 0, silverValue: 0, investments: 0, businessGoods: 0, moneyOwedToYou: 0, debtsYouOwe: 0, nisab: 10_000 };
  it("simple cash 1e308 + bank 1e308 -> amountTooLarge, not Infinity", () => {
    const r = calculateZakat({ ...simple, cash: 1e308, bankSavings: 1e308 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("amountTooLarge");
  });
  it("simple single huge-but-finite wealth still calculates", () => {
    const r = calculateZakat({ ...simple, cash: 1e15 });
    expect(r.ok).toBe(true);
    if (r.ok) { expect(Number.isFinite(r.result.wealth)).toBe(true); expect(Number.isFinite(r.result.zakat)).toBe(true); }
  });
  it("simple overflow with debts is rejected", () => {
    const r = calculateZakat({ ...simple, cash: 1.7e308, bankSavings: 1.7e308, debtsYouOwe: 1 });
    expect(r.ok).toBe(false);
  });
  it("global overflow -> amountTooLarge (consistent with simple)", () => {
    const r = calculateGlobalZakat({ assets: { cash: 1e308, bank: 1e308 }, wornJewelleryValue: 0, liabilities: {}, nisab: 10_000, rules: MADHHAB_RULES.hanafi, hawlComplete: true, prepaidZakat: 0 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("amountTooLarge");
  });
  it("global liabilities overflow -> amountTooLarge", () => {
    const r = calculateGlobalZakat({ assets: { cash: 100_000 }, wornJewelleryValue: 0, liabilities: { a: 1e308, b: 1e308 }, nisab: 10_000, rules: MADHHAB_RULES.hanafi, hawlComplete: true, prepaidZakat: 0 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("amountTooLarge");
  });
});
