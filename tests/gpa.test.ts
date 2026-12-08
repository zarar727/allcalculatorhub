import { describe, expect, it } from "vitest";
import { GRADE_POINTS, calculateGpa, validateGpaInputs } from "@/lib/calculators/gpa";

/**
 * GPA calculation tests.
 * Worked example verified by hand: A (4.0) × 3 + B (3.0) × 3 +
 * C (2.0) × 4 = 12 + 9 + 8 = 29 points over 10 credits = 2.90.
 */

describe("calculateGpa — worked example from the page", () => {
  it("A (3cr), B (3cr), C (4cr) is GPA 2.90 over 10 credits", () => {
    const r = calculateGpa([
      { grade: "A", credits: 3 },
      { grade: "B", credits: 3 },
      { grade: "C", credits: 4 },
    ]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.gpa).toBe(2.9);
    expect(r.result.totalCredits).toBe(10);
    expect(r.result.totalPoints).toBe(29);
    expect(r.result.courseCount).toBe(3);
  });
});

describe("calculateGpa — grade scale and rounding", () => {
  it("uses the standard 4.0 scale (A = 4.0, F = 0)", () => {
    expect(GRADE_POINTS["A"]).toBe(4.0);
    expect(GRADE_POINTS["A-"]).toBe(3.7);
    expect(GRADE_POINTS["B+"]).toBe(3.3);
    expect(GRADE_POINTS["B"]).toBe(3.0);
    expect(GRADE_POINTS["B-"]).toBe(2.7);
    expect(GRADE_POINTS["C+"]).toBe(2.3);
    expect(GRADE_POINTS["C"]).toBe(2.0);
    expect(GRADE_POINTS["C-"]).toBe(1.7);
    expect(GRADE_POINTS["D+"]).toBe(1.3);
    expect(GRADE_POINTS["D"]).toBe(1.0);
    expect(GRADE_POINTS["F"]).toBe(0);
  });

  it("A- (4cr) + B+ (2cr) is 3.57 (21.4 / 6 = 3.5666…)", () => {
    const r = calculateGpa([
      { grade: "A-", credits: 4 },
      { grade: "B+", credits: 2 },
    ]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.gpa).toBe(3.57);
    expect(r.result.totalPoints).toBe(21.4);
  });

  it("a single F is GPA 0.00", () => {
    const r = calculateGpa([{ grade: "F", credits: 3 }]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.gpa).toBe(0);
  });

  it("a single A is GPA 4.00", () => {
    const r = calculateGpa([{ grade: "A", credits: 5 }]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.gpa).toBe(4);
  });
});

describe("calculateGpa — zero-credit courses", () => {
  it("a 0-credit course does not change the GPA or the course count", () => {
    const r = calculateGpa([
      { grade: "A", credits: 3 },
      { grade: "F", credits: 0 },
    ]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.gpa).toBe(4);
    expect(r.result.totalCredits).toBe(3);
    expect(r.result.courseCount).toBe(1);
  });
});

describe("calculateGpa — invalid inputs", () => {
  it("rejects an empty course list", () => {
    expect(validateGpaInputs([])).toBe("noCourses");
    const r = calculateGpa([]);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("noCourses");
  });

  it("rejects more than 12 courses", () => {
    const courses = Array.from({ length: 13 }, () => ({ grade: "A", credits: 3 }));
    expect(validateGpaInputs(courses)).toBe("tooManyCourses");
  });

  it("accepts exactly 12 courses", () => {
    const courses = Array.from({ length: 12 }, () => ({ grade: "B", credits: 3 }));
    const r = calculateGpa(courses);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.result.gpa).toBe(3);
  });

  it("rejects credits above 10 and below 0", () => {
    expect(validateGpaInputs([{ grade: "A", credits: 11 }])).toBe("creditsInvalid");
    expect(validateGpaInputs([{ grade: "A", credits: -1 }])).toBe("creditsInvalid");
    expect(validateGpaInputs([{ grade: "A", credits: NaN }])).toBe("creditsInvalid");
  });

  it("rejects an unknown grade", () => {
    expect(validateGpaInputs([{ grade: "E", credits: 3 }])).toBe("gradeInvalid");
    expect(validateGpaInputs([{ grade: "", credits: 3 }])).toBe("gradeInvalid");
  });

  it("rejects courses that are all 0 credits", () => {
    expect(validateGpaInputs([{ grade: "A", credits: 0 }])).toBe("noCredits");
  });
});
