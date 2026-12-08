import { describe, expect, it } from "vitest";
import {
  categories,
  calculators,
  getCalculatorsByCategory,
  getLiveCalculators,
} from "@/lib/calculators/registry";

/**
 * Registry integrity — the homepage category cards, the search box,
 * the sitemap and the footer all read from this registry, so it must
 * be complete: every live calculator belongs to exactly one category
 * and every category card shows ALL of its calculators.
 */

describe("registry — every calculator is listed, none is hidden", () => {
  it("every live calculator appears in exactly one category", () => {
    const live = getLiveCalculators();
    expect(live.length).toBe(calculators.filter((c) => c.status === "live").length);
    const seen = new Set<string>();
    for (const cat of categories) {
      for (const calc of getCalculatorsByCategory(cat.id)) {
        expect(seen.has(calc.slug)).toBe(false); // no calculator in two categories
        seen.add(calc.slug);
      }
    }
    for (const calc of live) {
      expect(seen.has(calc.slug)).toBe(true);
    }
  });

  it("category cards show every calculator in the category (no subset)", () => {
    for (const cat of categories) {
      const inCategory = calculators.filter((c) => c.category === cat.id);
      expect(getCalculatorsByCategory(cat.id)).toHaveLength(inCategory.length);
    }
  });

  it("every calculator has a title, description and keywords", () => {
    for (const calc of calculators) {
      expect(calc.title.trim().length).toBeGreaterThan(0);
      expect(calc.description.trim().length).toBeGreaterThan(0);
      expect(calc.keywords.length).toBeGreaterThan(0);
      expect(calc.slug).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("slugs are unique", () => {
    const slugs = calculators.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
