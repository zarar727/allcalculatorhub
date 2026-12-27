/**
 * Zakat calculator — pure functions, no DOM, no React.
 * The rule, stated plainly: Zakat is 2.5% of your zakatable wealth
 * when that wealth reaches the nisab (the minimum threshold).
 * The user enters the current nisab themselves, because it changes
 * with the price of gold/silver and differs by country and school
 * of thought — this calculator never hardcodes a nisab value.
 *
 * Zakatable wealth = cash + bank savings + gold + silver +
 * investments + business goods + money owed to you − debts you owe.
 * If wealth is below the nisab, no Zakat is due (zakat = 0).
 * If wealth reaches the nisab, zakat = wealth × 2.5%.
 *
 * This is general information, not a religious ruling: if you are
 * unsure whether something counts as zakatable, ask a scholar you
 * trust. Money is rounded to 2 decimal places.
 */

import { parseNumber, roundMoney } from "@/lib/numbers";

export interface ZakatInputs {
  cash: number;
  bankSavings: number;
  goldValue: number;
  silverValue: number;
  investments: number;
  businessGoods: number;
  moneyOwedToYou: number;
  debtsYouOwe: number;
  nisab: number;
}

export interface ZakatResult {
  /** Total zakatable wealth (assets minus debts). */
  wealth: number;
  nisab: number;
  /** True when wealth reaches the nisab. */
  reachedNisab: boolean;
  /** Zakat due: 2.5% of wealth when the nisab is reached, else 0. */
  zakat: number;
  /** The 2.5% rate, for display. */
  rate: number;
}

export type ZakatCalculation = { ok: true; result: ZakatResult } | { ok: false; error: string };

export const ZAKAT_RATE = 2.5;

/**
 * Nisab weights in grams. The classical nisab is 20 dinars of gold
 * or 200 dirhams of silver (Sunan Abi Dawud 1573; Sahih al-Bukhari
 * 1454 for the one-fortieth rate). Scholars weigh the old coins
 * slightly differently: 87.48 g / 612.36 g (7.5 / 52.5 tola, common
 * in South Asia) and 85 g / 595 g are both in use. This calculator
 * uses 87.48 g and 612.36 g and says so plainly; the user picks
 * gold or silver, or enters a nisab amount directly, and confirms
 * with a scholar they trust. Prices are never hardcoded — the user
 * enters today's price per gram in their own currency.
 */
export const NISAB_GOLD_GRAMS = 87.48;
export const NISAB_SILVER_GRAMS = 612.36;

export type NisabStandard = "silver" | "gold";

/** Nisab amount = nisab grams x today's price of one gram. */
export function nisabFromPrice(standard: NisabStandard, pricePerGram: number): number | null {
  if (!Number.isFinite(pricePerGram) || pricePerGram <= 0) return null;
  const grams = standard === "gold" ? NISAB_GOLD_GRAMS : NISAB_SILVER_GRAMS;
  const v = grams * pricePerGram;
  return Number.isFinite(v) ? roundMoney(v) : null;
}

/** Validate raw inputs. Returns an error message key, or null. */
export function validateZakatInputs(inputs: ZakatInputs): string | null {
  for (const [key, value] of Object.entries(inputs)) {
    if (!Number.isFinite(value) || value < 0) {
      return key === "nisab" ? "nisabInvalid" : "amountInvalid";
    }
  }
  if (inputs.nisab === 0) return "nisabInvalid";
  return null;
}

export function calculateZakat(inputs: ZakatInputs): ZakatCalculation {
  const err = validateZakatInputs(inputs);
  if (err) return { ok: false, error: err };
  const wealth = roundMoney(
    inputs.cash +
      inputs.bankSavings +
      inputs.goldValue +
      inputs.silverValue +
      inputs.investments +
      inputs.businessGoods +
      inputs.moneyOwedToYou -
      inputs.debtsYouOwe,
  );
  const reachedNisab = wealth >= inputs.nisab;
  const zakat = reachedNisab ? roundMoney((wealth * ZAKAT_RATE) / 100) : 0;
  // Extreme inputs (e.g. 1e308 + 1e308) can overflow to Infinity even
  // though every field is finite. Never return a non-finite result —
  // the UI would render it as a misleading 0.00.
  if (!Number.isFinite(wealth) || !Number.isFinite(zakat)) {
    return { ok: false, error: "amountTooLarge" };
  }
  return {
    ok: true,
    result: { wealth, nisab: roundMoney(inputs.nisab), reachedNisab, zakat, rate: ZAKAT_RATE },
  };
}

/* ---------- Global upgrade: documented, user-selected methodology ----------
 * Verified school differences implemented (nothing else is assigned):
 * - Worn GOLD jewellery (advanced gold items only; worn silver is
 *   entered as a value and always counted — labelled limitation, no
 *   silver exemption is implemented or claimed): Hanafi counts it; Maliki, Shafi'i and
 *   Hanbali (main/relied-upon views) exempt permissible worn jewellery.
 *   Sources: Sunan Abi Dawud 1563/1565; Muwatta Malik Book 17;
 *   al-Nawawi Minhaj al-Talibin; Ibn Qudamah al-Mughni. Summaries checked
 *   2026-12-27 against Dar al-Ifta al-Misriyyah fatwa 8848 and NZF.
 * - Debt deduction: Hanafi, Maliki (from money) and Hanbali deduct;
 *   Shafi'i relied-upon later view does not deduct.
 * Nisab weights: 87.48g/612.36g (7.5/52.5 tola, Darul Uloom Deoband,
 * NZF) and 85g/595g (Qaradawi Fiqh al-Zakah, Kuwait Zakat House) both
 * in use; user selects. Everything else is a user toggle labelled
 * "ask your scholar" — never assigned to a school.
 * Pending qualified scholarly review before live publishing. */
export type Madhhab = "hanafi" | "shafii" | "maliki" | "hanbali" | "custom";
export interface MadhhabRules { wornJewelleryCounted: boolean; debtsDeducted: boolean }
export const MADHHAB_RULES: Record<Exclude<Madhhab, "custom">, MadhhabRules> = {
  hanafi: { wornJewelleryCounted: true, debtsDeducted: true },
  shafii: { wornJewelleryCounted: false, debtsDeducted: false },
  maliki: { wornJewelleryCounted: false, debtsDeducted: true },
  hanbali: { wornJewelleryCounted: false, debtsDeducted: true },
};
export const NISAB_WEIGHT_SETS = {
  tola: { goldGrams: 87.48, silverGrams: 612.36 },
  standard: { goldGrams: 85, silverGrams: 595 },
} as const;
export type NisabWeightSet = keyof typeof NISAB_WEIGHT_SETS;
export function nisabFromPriceSet(basis: NisabStandard, set: NisabWeightSet, pricePerGram: number): number | null {
  if (!Number.isFinite(pricePerGram) || pricePerGram <= 0) return null;
  const g = basis === "gold" ? NISAB_WEIGHT_SETS[set].goldGrams : NISAB_WEIGHT_SETS[set].silverGrams;
  const v = g * pricePerGram;
  return Number.isFinite(v) ? roundMoney(v) : null;
}
/** Pure-metal value: grams x karat/24 x price of 1g pure (24K) gold. */
export function goldItemValue(grams: number, karat: number, pricePerGram24k: number): number | null {
  if (![grams, karat, pricePerGram24k].every(Number.isFinite) || grams < 0 || karat <= 0 || karat > 24 || pricePerGram24k < 0) return null;
  const v = grams * (karat / 24) * pricePerGram24k;
  return Number.isFinite(v) ? roundMoney(v) : null;
}
/** Real conversion with a user-entered rate; never a symbol swap. */
export function convertCurrency(amount: number, rate: number): number | null {
  if (!Number.isFinite(amount) || !Number.isFinite(rate) || amount < 0 || rate <= 0) return null;
  const v = amount * rate;
  return Number.isFinite(v) ? roundMoney(v) : null;
}
export interface GlobalZakatInputs {
  assets: Record<string, number>; // category -> amount (already converted)
  wornJewelleryValue: number;
  liabilities: Record<string, number>; // only amounts user marks deductible
  nisab: number;
  rules: MadhhabRules;
  hawlComplete: boolean;
  prepaidZakat: number;
}
export interface GlobalZakatResult {
  totalAssets: number; jewelleryIncluded: number; jewelleryExcluded: number;
  liabilitiesEntered: number; deductions: number;
  netWealth: number; nisab: number; reachedNisab: boolean; hawlComplete: boolean;
  zakatBeforePrepaid: number; prepaidZakat: number; zakatPayable: number; rate: number;
  breakdown: Array<{ category: string; amount: number }>;
}
export function calculateGlobalZakat(i: GlobalZakatInputs): { ok: true; result: GlobalZakatResult } | { ok: false; error: string } {
  const all = [...Object.values(i.assets), ...Object.values(i.liabilities), i.wornJewelleryValue, i.prepaidZakat];
  if (all.some((v) => !Number.isFinite(v) || v < 0)) return { ok: false, error: "amountInvalid" };
  if (!Number.isFinite(i.nisab) || i.nisab <= 0) return { ok: false, error: "nisabInvalid" };
  const jewelleryIncluded = i.rules.wornJewelleryCounted ? roundMoney(i.wornJewelleryValue) : 0;
  const jewelleryExcluded = i.rules.wornJewelleryCounted ? 0 : roundMoney(i.wornJewelleryValue);
  const liabilitiesEntered = roundMoney(Object.values(i.liabilities).reduce((a, b) => a + b, 0));
  const totalAssets = roundMoney(Object.values(i.assets).reduce((a, b) => a + b, 0) + jewelleryIncluded);
  const deductions = i.rules.debtsDeducted ? roundMoney(Object.values(i.liabilities).reduce((a, b) => a + b, 0)) : 0;
  const netWealth = roundMoney(totalAssets - deductions);
  const reachedNisab = netWealth >= i.nisab;
  const zakatBeforePrepaid = reachedNisab && i.hawlComplete ? roundMoney((netWealth * ZAKAT_RATE) / 100) : 0;
  const zakatPayable = Math.max(0, roundMoney(zakatBeforePrepaid - i.prepaidZakat));
  const breakdown = [
    ...Object.entries(i.assets).filter(([, v]) => v > 0).map(([category, amount]) => ({ category, amount: roundMoney(amount) })),
    ...(jewelleryIncluded > 0 ? [{ category: "wornJewellery", amount: jewelleryIncluded }] : []),
  ];
  if (![totalAssets, netWealth, zakatBeforePrepaid, zakatPayable, liabilitiesEntered, deductions, jewelleryIncluded, jewelleryExcluded, ...breakdown.map((b) => b.amount)].every(Number.isFinite)) return { ok: false, error: "amountTooLarge" };
  return { ok: true, result: { totalAssets, jewelleryIncluded, jewelleryExcluded, liabilitiesEntered, deductions, netWealth, nisab: roundMoney(i.nisab), reachedNisab, hawlComplete: i.hawlComplete, zakatBeforePrepaid, prepaidZakat: roundMoney(i.prepaidZakat), zakatPayable, rate: ZAKAT_RATE, breakdown } };
}
/** Strict YYYY-MM-DD validation — 2026-02-31 is invalid, never rolled over. */
export function isValidISODate(s: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}
/** Approx lunar-year anniversary: +354 days, labelled approximate.
 *  Not an exact Hijri date — a lunar year can be 354 or 355 days. */
export function hawlAnniversary(startISO: string): string | null {
  if (!isValidISODate(startISO)) return null;
  const d = new Date(startISO + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + 354);
  return d.toISOString().slice(0, 10);
}
export type HawlStatus = "unknown" | "invalid" | "future" | "incomplete" | "complete";
/** Eligibility from the entered date alone (user confirmation is separate). */
export function hawlStatus(startISO: string, todayISO: string): HawlStatus {
  if (!startISO) return "unknown";
  if (!isValidISODate(startISO) || !isValidISODate(todayISO)) return "invalid";
  if (startISO > todayISO) return "future";
  const ann = hawlAnniversary(startISO);
  return ann !== null && ann <= todayISO ? "complete" : "incomplete";
}

/* ---------- Field parsing: invalid input is an error, never 0 ---------- */
export type FieldParse =
  | { ok: true; value: number; empty: boolean }
  | { ok: false; error: "invalidNumber" | "amountInvalid" };
/** Empty field = 0 (labelled in UI). Non-empty malformed or negative = error. */
export function parseZakatField(raw: string): FieldParse {
  if (raw.trim() === "") return { ok: true, value: 0, empty: true };
  const n = parseNumber(raw);
  if (n === null) return { ok: false, error: "invalidNumber" };
  if (n < 0) return { ok: false, error: "amountInvalid" };
  return { ok: true, value: n, empty: false };
}
