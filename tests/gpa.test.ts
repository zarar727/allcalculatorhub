import { describe, expect, it } from "vitest";
import { GPA_SCALES, GRADE_POINTS, calculateGpa, validateGpaInputs } from "@/lib/calculators/gpa";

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

describe("calculateGpa — 5.0 scale (Bangladesh boards)", () => {
  it("uses the Bangladesh 5.0 scale (A+ = 5.0, A = 4.0, A− = 3.5, B = 3.0, C = 2.0, D = 1.0, F = 0)", () => {
    expect(GPA_SCALES.five.grades["A+"]).toBe(5.0);
    expect(GPA_SCALES.five.grades["A"]).toBe(4.0);
    expect(GPA_SCALES.five.grades["A-"]).toBe(3.5);
    expect(GPA_SCALES.five.grades["B"]).toBe(3.0);
    expect(GPA_SCALES.five.grades["C"]).toBe(2.0);
    expect(GPA_SCALES.five.grades["D"]).toBe(1.0);
    expect(GPA_SCALES.five.grades["F"]).toBe(0);
  });

  it("A+ (3cr) + B (3cr) is 4.00 on the 5.0 scale", () => {
    const r = calculateGpa(
      [
        { grade: "A+", credits: 3 },
        { grade: "B", credits: 3 },
      ],
      "five",
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.gpa).toBe(4);
    expect(r.result.scale).toBe("five");
  });

  it("rejects B+ on the 5.0 scale (that grade does not exist there)", () => {
    expect(validateGpaInputs([{ grade: "B+", credits: 3 }], "five")).toBe("gradeInvalid");
  });
});

describe("calculateGpa — 10.0 scale (India CGPA, UGC)", () => {
  it("uses the UGC 10-point scale (O = 10, A+ = 9, A = 8, B+ = 7, B = 6, C = 5, P = 4, F = 0)", () => {
    expect(GPA_SCALES.ten.grades["O"]).toBe(10);
    expect(GPA_SCALES.ten.grades["A+"]).toBe(9);
    expect(GPA_SCALES.ten.grades["A"]).toBe(8);
    expect(GPA_SCALES.ten.grades["B+"]).toBe(7);
    expect(GPA_SCALES.ten.grades["B"]).toBe(6);
    expect(GPA_SCALES.ten.grades["C"]).toBe(5);
    expect(GPA_SCALES.ten.grades["P"]).toBe(4);
    expect(GPA_SCALES.ten.grades["F"]).toBe(0);
  });

  it("O (4cr) + A (4cr) is 9.00 on the 10.0 scale", () => {
    const r = calculateGpa(
      [
        { grade: "O", credits: 4 },
        { grade: "A", credits: 4 },
      ],
      "ten",
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.gpa).toBe(9);
    expect(r.result.scale).toBe("ten");
  });
});

describe("calculateGpa — percentage scale", () => {
  it("averages marks weighted by credits: 90 (3cr) + 80 (1cr) = 87.50", () => {
    const r = calculateGpa(
      [
        { grade: "90", credits: 3 },
        { grade: "80", credits: 1 },
      ],
      "percentage",
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.gpa).toBe(87.5);
    expect(r.result.scale).toBe("percentage");
  });

  it("rejects marks above 100, below 0 and non-numbers", () => {
    expect(validateGpaInputs([{ grade: "101", credits: 3 }], "percentage")).toBe("marksInvalid");
    expect(validateGpaInputs([{ grade: "-5", credits: 3 }], "percentage")).toBe("marksInvalid");
    expect(validateGpaInputs([{ grade: "abc", credits: 3 }], "percentage")).toBe("marksInvalid");
  });
});

describe("calculateGpa — rows with no grade are ignored", () => {
  it("a blank grade row is skipped when another row has a grade", () => {
    const r = calculateGpa([
      { grade: "", credits: 3 },
      { grade: "A", credits: 3 },
    ]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.gpa).toBe(4);
    expect(r.result.courseCount).toBe(1);
  });

  it("all rows blank is still an error", () => {
    expect(
      validateGpaInputs([
        { grade: "", credits: 3 },
        { grade: "", credits: 3 },
      ]),
    ).toBe("gradeInvalid");
  });
});

describe("Pakistan scale (percentage + division)", () => {
  it("weighted average percentage with First division at 80%", () => {
    const r = calculateGpa(
      [
        { grade: "85", credits: 3 },
        { grade: "70", credits: 3 },
      ],
      "pakistan",
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.gpa).toBe(77.5);
    expect(r.result.division).toBe("first");
  });

  it("division boundaries: 60 First, 59.99 Second, 45 Second, 44.99 Third, 33 Third, 32.99 Fail", () => {
    const div = (m: string) => {
      const r = calculateGpa([{ grade: m, credits: 1 }], "pakistan");
      expect(r.ok).toBe(true);
      return r.ok ? r.result.division : undefined;
    };
    expect(div("60")).toBe("first");
    expect(div("59.99")).toBe("second");
    expect(div("45")).toBe("second");
    expect(div("44.99")).toBe("third");
    expect(div("33")).toBe("third");
    expect(div("32.99")).toBe("fail");
  });

  it("percentage and pakistan give the same average but only pakistan adds a division", () => {
    const rows = [{ grade: "80", credits: 2 }];
    const pct = calculateGpa(rows, "percentage");
    const pk = calculateGpa(rows, "pakistan");
    expect(pct.ok && pk.ok).toBe(true);
    if (!pct.ok || !pk.ok) return;
    expect(pct.result.gpa).toBe(pk.result.gpa);
    expect(pct.result.division).toBeUndefined();
    expect(pk.result.division).toBe("first");
  });
});

describe("editable grade points", () => {
  it("a university that gives A = 3.8 instead of 4.0 changes the GPA", () => {
    const rows = [{ grade: "A", credits: 3 }];
    const std = calculateGpa(rows, "four");
    const custom = calculateGpa(rows, "four", { A: 3.8 });
    expect(std.ok && custom.ok).toBe(true);
    if (!std.ok || !custom.ok) return;
    expect(std.result.gpa).toBe(4);
    expect(custom.result.gpa).toBe(3.8);
  });

  it("custom points are validated: above the scale max is rejected", () => {
    const r = calculateGpa([{ grade: "A", credits: 3 }], "four", { A: 4.5 });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toBe("pointsInvalid");
  });

  it("custom points do not affect other letters", () => {
    const r = calculateGpa([{ grade: "B", credits: 3 }], "four", { A: 3.8 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.gpa).toBe(3);
  });
});

describe("semester CGPA", () => {
  it("per-semester CGPA plus overall, from labelled rows", () => {
    const r = calculateGpa(
      [
        { grade: "A", credits: 3, semester: "1" },
        { grade: "B", credits: 3, semester: "1" },
        { grade: "A", credits: 3, semester: "2" },
      ],
      "four",
    );
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.gpa).toBe(3.67); // (4*3 + 3*3 + 4*3) / 9 = 33/9
    expect(r.result.semesters).toHaveLength(2);
    expect(r.result.semesters[0]).toEqual({ semester: "1", gpa: 3.5, totalCredits: 6, courseCount: 2 });
    expect(r.result.semesters[1]).toEqual({ semester: "2", gpa: 4, totalCredits: 3, courseCount: 1 });
  });

  it("no semester labels means no per-semester breakdown", () => {
    const r = calculateGpa([{ grade: "A", credits: 3 }], "four");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.semesters).toEqual([]);
  });
});
