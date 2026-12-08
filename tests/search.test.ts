import { describe, expect, it } from "vitest";
import { searchCalculators } from "@/lib/calculators/registry";

/**
 * Header/global search tests — the search must match calculator
 * names, keywords and synonyms, so a user on any page can jump
 * straight to another calculator (e.g. "EMI" → Loan / EMI).
 * Live results must link to real pages; there are no coming-soon
 * entries left in Phase 2, but the search still returns every
 * registry entry so future ones stay visible and honestly labelled.
 */

function slugs(query: string): string[] {
  return searchCalculators(query).map((c) => c.slug);
}

describe("searchCalculators — synonyms the owner asked for", () => {
  it('"EMI" finds the Loan / EMI Calculator', () => {
    expect(slugs("EMI")).toContain("loan-calculator");
  });

  it('"loan" finds Loan and Mortgage calculators', () => {
    const found = slugs("loan");
    expect(found).toContain("loan-calculator");
    expect(found).toContain("mortgage-calculator");
  });

  it('"percent" finds the Percentage Calculator', () => {
    expect(slugs("percent")).toContain("percentage-calculator");
  });

  it('"BMI" and "weight" find the BMI Calculator', () => {
    expect(slugs("BMI")).toContain("bmi-calculator");
    expect(slugs("weight")).toContain("bmi-calculator");
  });

  it('"mortgage" finds the Mortgage Calculator', () => {
    expect(slugs("mortgage")).toContain("mortgage-calculator");
  });

  it('"gpa" / "grade" find the GPA Calculator', () => {
    expect(slugs("gpa")).toContain("gpa-calculator");
    expect(slugs("grade")).toContain("gpa-calculator");
  });

  it('"salary" / "hourly" find the Salary Calculator', () => {
    expect(slugs("salary")).toContain("salary-calculator");
    expect(slugs("hourly")).toContain("salary-calculator");
  });

  it('"discount" / "sale" find the Discount Calculator', () => {
    expect(slugs("discount")).toContain("discount-calculator");
    expect(slugs("sale")).toContain("discount-calculator");
  });

  it('"compound interest" finds the Compound Interest Calculator', () => {
    expect(slugs("compound interest")).toContain("compound-interest-calculator");
  });

  it('"days between" finds the Date Calculator', () => {
    expect(slugs("days between")).toContain("date-calculator");
  });

  it('"age" / "birthday" find the Age Calculator', () => {
    expect(slugs("age")).toContain("age-calculator");
    expect(slugs("birthday")).toContain("age-calculator");
  });
});

describe("searchCalculators — general behaviour", () => {
  it("empty query returns all 10 calculators", () => {
    expect(searchCalculators("").length).toBe(10);
    expect(searchCalculators("   ").length).toBe(10);
  });

  it("an unknown word returns no results", () => {
    expect(slugs("zzzzqqq")).toEqual([]);
  });

  it("matching is case-insensitive", () => {
    expect(slugs("EmI")).toContain("loan-calculator");
  });

  it("every result is a live calculator with a real page", () => {
    for (const c of searchCalculators("calculator")) {
      expect(c.status).toBe("live");
    }
    expect(searchCalculators("calculator").length).toBe(10);
  });
});
