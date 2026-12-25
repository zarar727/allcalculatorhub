import { describe, expect, it } from "vitest";
import {
  COMMON_GRADE_TABLE_4,
  COUNTRY_PRESETS,
  GRADE_SCALES,
  LETTER_POINTS,
  SCALE_MAX,
  cgpaFromSemesters,
  cgpaToPercentage,
  convertCgpaToPercentage,
  convertPercentageToCgpa,
  gradeFromMarks,
  percentageToCgpa,
  percentageToGradePoints,
  previousPlusCurrent,
  repeatedCourseCgpa,
  semesterGpa,
  targetCgpa,
  targetPlan,
  weightedGrade,
} from "@/lib/calculators/cgpa";

describe("cgpaToPercentage", () => {
  it("common rule: 8.5 -> 85%", () => {
    expect(cgpaToPercentage(8.5, "common10")).toMatchObject({ ok: true, result: { percentage: 85 } });
  });
  it("CBSE indicative: 8.5 -> 80.75%, 10 -> 95%", () => {
    expect(cgpaToPercentage(8.5, "cbse95")).toMatchObject({ ok: true, result: { percentage: 80.75, isEstimate: true } });
    expect(cgpaToPercentage(10, "cbse95")).toMatchObject({ ok: true, result: { percentage: 95 } });
  });
  it("(CGPA-0.75)x10: 8.5 -> 77.5%", () => {
    expect(cgpaToPercentage(8.5, "minus075")).toMatchObject({ ok: true, result: { percentage: 77.5 } });
  });
  it("(CGPA-0.5)x10: 8.5 -> 80%", () => {
    expect(cgpaToPercentage(8.5, "minus05")).toMatchObject({ ok: true, result: { percentage: 80 } });
  });
  it("4.0 scale estimate: 3.5 -> 87.5%", () => {
    expect(cgpaToPercentage(3.5, "fourScale")).toMatchObject({ ok: true, result: { percentage: 87.5, isEstimate: true } });
  });
  it("boundaries 0 and max", () => {
    expect(cgpaToPercentage(0, "common10")).toMatchObject({ ok: true, result: { percentage: 0 } });
    expect(cgpaToPercentage(10, "common10")).toMatchObject({ ok: true, result: { percentage: 100 } });
    expect(cgpaToPercentage(4, "fourScale")).toMatchObject({ ok: true, result: { percentage: 100 } });
  });
  it("rejects out of range and NaN", () => {
    expect(cgpaToPercentage(10.1, "common10")).toEqual({ ok: false, error: "cgpaOutOfRange" });
    expect(cgpaToPercentage(4.1, "fourScale")).toEqual({ ok: false, error: "cgpaOutOfRange" });
    expect(cgpaToPercentage(-1, "common10")).toEqual({ ok: false, error: "cgpaOutOfRange" });
    expect(cgpaToPercentage(NaN, "common10")).toEqual({ ok: false, error: "notNumbers" });
  });
});

describe("percentageToCgpa", () => {
  it("inverse of each rule", () => {
    expect(percentageToCgpa(85, "common10")).toMatchObject({ ok: true, result: { cgpa: 8.5 } });
    expect(percentageToCgpa(80.75, "cbse95")).toMatchObject({ ok: true, result: { cgpa: 8.5 } });
    expect(percentageToCgpa(77.5, "minus075")).toMatchObject({ ok: true, result: { cgpa: 8.5 } });
    expect(percentageToCgpa(87.5, "fourScale")).toMatchObject({ ok: true, result: { cgpa: 3.5 } });
  });
  it("caps at scale max, rejects >100", () => {
    expect(percentageToCgpa(100, "cbse95")).toMatchObject({ ok: true, result: { cgpa: 10 } });
    expect(percentageToCgpa(101, "common10")).toEqual({ ok: false, error: "percentageOutOfRange" });
    expect(percentageToCgpa(-5, "common10")).toEqual({ ok: false, error: "percentageOutOfRange" });
  });
});

describe("semesterGpa", () => {
  it("weighted: 3cr A(4) + 4cr B(3) = 24/7 = 3.43", () => {
    const r = semesterGpa(
      [
        { name: "Maths", credits: 3, points: 4 },
        { name: "English", credits: 4, points: 3 },
      ],
      4,
    );
    expect(r).toMatchObject({ ok: true, result: { gpa: 3.43, totalCredits: 7, totalPoints: 24 } });
  });
  it("failed subject counts with 0 points", () => {
    const r = semesterGpa(
      [
        { name: "A", credits: 3, points: 4 },
        { name: "B", credits: 3, points: 0 },
      ],
      4,
    );
    expect(r).toMatchObject({ ok: true, result: { gpa: 2 } });
  });
  it("rejects zero credits, points above scale, empty", () => {
    expect(semesterGpa([{ name: "A", credits: 0, points: 4 }], 4)).toEqual({ ok: false, error: "creditsMustBePositive" });
    expect(semesterGpa([{ name: "A", credits: 3, points: 4.5 }], 4)).toEqual({ ok: false, error: "pointsOutOfRange" });
    expect(semesterGpa([], 4)).toEqual({ ok: false, error: "noRows" });
  });
});

describe("cgpaFromSemesters", () => {
  it("credit-weighted, not plain average: 3.0/30cr + 4.0/10cr = 3.25", () => {
    const r = cgpaFromSemesters(
      [
        { name: "Sem 1", gpa: 3, credits: 30 },
        { name: "Sem 2", gpa: 4, credits: 10 },
      ],
      4,
    );
    expect(r).toMatchObject({ ok: true, result: { gpa: 3.25, totalCredits: 40 } });
  });
  it("rejects gpa above scale", () => {
    expect(cgpaFromSemesters([{ name: "S", gpa: 4.2, credits: 15 }], 4)).toEqual({ ok: false, error: "pointsOutOfRange" });
  });
});

describe("targetCgpa", () => {
  it("current 3.0/60cr, target 3.2, next 15cr -> need 4.0", () => {
    const r = targetCgpa(3.0, 60, 15, 3.2, 4);
    expect(r).toMatchObject({ ok: true, result: { requiredGpa: 4, possible: true } });
  });
  it("impossible target explained with max achievable", () => {
    const r = targetCgpa(3.0, 60, 15, 3.5, 4);
    expect(r).toMatchObject({ ok: true, result: { possible: false, maxAchievableCgpa: 3.2 } });
  });
  it("already above target needs less than current", () => {
    const r = targetCgpa(3.8, 60, 15, 3.5, 4);
    expect(r.ok && r.result.requiredGpa).toBeLessThan(3.8);
  });
  it("rejects target above scale and zero upcoming credits", () => {
    expect(targetCgpa(3, 60, 15, 4.5, 4)).toEqual({ ok: false, error: "targetOutOfRange" });
    expect(targetCgpa(3, 60, 0, 3.2, 4)).toEqual({ ok: false, error: "creditsMustBePositive" });
  });
});

describe("gradeFromMarks", () => {
  it("850/1100 = 77.27% Grade A", () => {
    expect(gradeFromMarks(850, 1100)).toMatchObject({ ok: true, result: { percentage: 77.27, grade: "A", passed: true } });
  });
  it("boundaries: 80 A1, 33 E pass, 32 Fail", () => {
    expect(gradeFromMarks(80, 100)).toMatchObject({ ok: true, result: { grade: "A1" } });
    expect(gradeFromMarks(33, 100)).toMatchObject({ ok: true, result: { grade: "E", passed: true } });
    expect(gradeFromMarks(32, 100)).toMatchObject({ ok: true, result: { grade: "Fail", passed: false } });
  });
  it("rejects obtained > total", () => {
    expect(gradeFromMarks(120, 100)).toEqual({ ok: false, error: "marksOutOfRange" });
  });
});

describe("repeatedCourseCgpa", () => {
  // Current 3.0 over 60 credits; repeat a 3-credit course 2.0 -> 4.0
  it("replace/latest: (180-6+12)/60 = 3.1", () => {
    expect(repeatedCourseCgpa(3, 60, 3, 2, 4, "replace", 4)).toMatchObject({ ok: true, result: { newCgpa: 3.1, totalCredits: 60 } });
    expect(repeatedCourseCgpa(3, 60, 3, 2, 4, "latest", 4)).toMatchObject({ ok: true, result: { newCgpa: 3.1 } });
  });
  it("best: worse repeat does not hurt", () => {
    expect(repeatedCourseCgpa(3, 60, 3, 3.5, 2, "best", 4)).toMatchObject({ ok: true, result: { newCgpa: 3 } });
  });
  it("all: both count, credits grow: (180+12)/63 = 3.05", () => {
    expect(repeatedCourseCgpa(3, 60, 3, 2, 4, "all", 4)).toMatchObject({ ok: true, result: { newCgpa: 3.05, totalCredits: 63 } });
  });
  it("rejects course credits above completed", () => {
    expect(repeatedCourseCgpa(3, 10, 30, 2, 4, "replace", 4)).toEqual({ ok: false, error: "creditsMustBePositive" });
  });
});

describe("reference cases", () => {
  it("T1 semester 3cr 4.0 + 4cr 3.0 = 3.43", () => {
    const r = semesterGpa(
      [
        { name: "A", credits: 3, points: 4.0 },
        { name: "B", credits: 4, points: 3.0 },
      ],
      4,
    );
    expect(r).toMatchObject({ ok: true, result: { gpa: 3.43 } });
  });
  it("T2 30cr 3.0 + 10cr 4.0 = 3.25", () => {
    const r = cgpaFromSemesters(
      [
        { name: "Sem 1", gpa: 3.0, credits: 30 },
        { name: "Sem 2", gpa: 4.0, credits: 10 },
      ],
      4,
    );
    expect(r).toMatchObject({ ok: true, result: { gpa: 3.25 } });
  });
  it("T3 target prev 3.0/60cr, next 15cr, target 3.2 -> required 4.0", () => {
    expect(targetCgpa(3.0, 60, 15, 3.2, 4)).toMatchObject({
      ok: true,
      result: { requiredGpa: 4.0, possible: true },
    });
    expect(targetPlan(3.0, 60, 3.2, 1, 15, 4)).toMatchObject({
      ok: true,
      result: { requiredNextAloneGpa: 4.0, requiredAverageGpa: 4.0, possible: true },
    });
  });
  it("T4 repeat replacement -> 3.10, difference +0.10", () => {
    expect(repeatedCourseCgpa(3, 60, 3, 2, 4, "replace", 4)).toMatchObject({
      ok: true,
      result: { newCgpa: 3.1, beforeCgpa: 3, difference: 0.1 },
    });
  });
  it("T5 convert 8.5 cbse95 on scale 10 = 80.75", () => {
    expect(convertCgpaToPercentage(8.5, 10, "cbse95")).toMatchObject({
      ok: true,
      result: { percentage: 80.75, isEstimate: true, formula: "cbse95", scaleMax: 10 },
    });
  });
});

describe("scales and country presets", () => {
  it("scale list and maxes, including new scales", () => {
    expect(GRADE_SCALES).toEqual(["four", "fourThree", "four33", "five", "seven", "ten", "custom"]);
    expect(SCALE_MAX).toMatchObject({ four: 4, fourThree: 4.3, four33: 4.33, five: 5, seven: 7, ten: 10 });
  });
  it("letter points for new scales", () => {
    expect(LETTER_POINTS.fourThree).toMatchObject({ "A+": 4.3, A: 4.0, "B+": 3.3, "D+": 1.3, F: 0 });
    expect(LETTER_POINTS.four33).toMatchObject({ "A+": 4.33, "A-": 3.67, "C-": 1.67, F: 0 });
    expect(LETTER_POINTS.seven).toEqual({ HD: 7, D: 6, C: 5, P: 4, F: 0 });
    // Existing maps unchanged.
    expect(LETTER_POINTS.four.A).toBe(4.0);
    expect(LETTER_POINTS.ten.O).toBe(10);
  });
  it("country presets shape: default is always one of the scales", () => {
    expect(COUNTRY_PRESETS).toHaveLength(11);
    for (const p of COUNTRY_PRESETS) expect(p.scales).toContain(p.defaultScale);
    const byId = Object.fromEntries(COUNTRY_PRESETS.map((p) => [p.id, p]));
    expect(byId.international).toMatchObject({ scales: ["four", "ten", "five", "custom"], defaultScale: "four" });
    expect(byId.usa.scales).toContain("fourThree");
    expect(byId.canada.scales).toContain("four33");
    expect(byId.india.defaultScale).toBe("ten");
    expect(byId.australia.defaultScale).toBe("seven");
    expect(byId.nigeria.defaultScale).toBe("five");
    expect(byId.uk.defaultScale).toBe("custom");
    expect(byId.pakistan.defaultScale).toBe("four");
    expect(byId.bangladesh.scales).toEqual(["four", "five"]);
    expect(byId.uae.defaultScale).toBe("four");
    expect(byId.saudi.scales).toEqual(["four", "five"]);
  });
});

describe("convertCgpaToPercentage", () => {
  it("unknown formula never invents a percentage", () => {
    expect(convertCgpaToPercentage(3.5, 4, "unknown")).toEqual({ ok: false, error: "noConversionRule" });
    expect(convertPercentageToCgpa(87.5, 4, "unknown")).toEqual({ ok: false, error: "noConversionRule" });
  });
  it("10-scale formulas are not auto-applied to a 4.0 scale", () => {
    expect(convertCgpaToPercentage(3.5, 4, "times10")).toEqual({ ok: false, error: "noConversionRule" });
    expect(convertCgpaToPercentage(3.5, 4, "cbse95")).toEqual({ ok: false, error: "noConversionRule" });
    expect(convertPercentageToCgpa(85, 4, "times10")).toEqual({ ok: false, error: "noConversionRule" });
  });
  it("times10 on scale 10 is the plain rule, not an estimate", () => {
    expect(convertCgpaToPercentage(8.5, 10, "times10")).toMatchObject({
      ok: true,
      result: { percentage: 85, isEstimate: false },
    });
    expect(convertCgpaToPercentage(8.5, 10, "minus075")).toMatchObject({ ok: true, result: { percentage: 77.5 } });
    expect(convertCgpaToPercentage(8.5, 10, "minus05")).toMatchObject({ ok: true, result: { percentage: 80 } });
  });
  it("proportion 3.5/4 = 87.5, labelled estimate", () => {
    expect(convertCgpaToPercentage(3.5, 4, "proportion")).toMatchObject({
      ok: true,
      result: { percentage: 87.5, isEstimate: true },
    });
    expect(convertCgpaToPercentage(6, 7, "proportion")).toMatchObject({ ok: true, result: { percentage: 85.71 } });
  });
  it("custom multiplier, capped at 100", () => {
    expect(convertCgpaToPercentage(3.5, 4, "customMultiplier", 25)).toMatchObject({
      ok: true,
      result: { percentage: 87.5, isEstimate: true },
    });
    expect(convertCgpaToPercentage(4, 4, "customMultiplier", 30)).toMatchObject({
      ok: true,
      result: { percentage: 100 },
    });
    expect(convertCgpaToPercentage(3.5, 4, "customMultiplier")).toEqual({ ok: false, error: "notNumbers" });
    expect(convertCgpaToPercentage(3.5, 4, "customMultiplier", 0)).toEqual({ ok: false, error: "notNumbers" });
    expect(convertCgpaToPercentage(3.5, 4, "customMultiplier", -5)).toEqual({ ok: false, error: "notNumbers" });
    expect(convertCgpaToPercentage(3.5, 4, "customMultiplier", 1001)).toEqual({ ok: false, error: "tooLarge" });
  });
  it("boundaries and invalid inputs", () => {
    expect(convertCgpaToPercentage(0, 4, "proportion")).toMatchObject({ ok: true, result: { percentage: 0 } });
    expect(convertCgpaToPercentage(4, 4, "proportion")).toMatchObject({ ok: true, result: { percentage: 100 } });
    expect(convertCgpaToPercentage(-0.1, 4, "proportion")).toEqual({ ok: false, error: "cgpaOutOfRange" });
    expect(convertCgpaToPercentage(4.1, 4, "proportion")).toEqual({ ok: false, error: "cgpaOutOfRange" });
    expect(convertCgpaToPercentage(3, 0, "proportion")).toEqual({ ok: false, error: "pointsOutOfRange" });
    expect(convertCgpaToPercentage(NaN, 4, "proportion")).toEqual({ ok: false, error: "notNumbers" });
  });
});

describe("convertPercentageToCgpa", () => {
  it("exact inverses", () => {
    expect(convertPercentageToCgpa(85, 10, "times10")).toMatchObject({
      ok: true,
      result: { cgpa: 8.5, isEstimate: false },
    });
    expect(convertPercentageToCgpa(80.75, 10, "cbse95")).toMatchObject({ ok: true, result: { cgpa: 8.5 } });
    expect(convertPercentageToCgpa(77.5, 10, "minus075")).toMatchObject({ ok: true, result: { cgpa: 8.5 } });
    expect(convertPercentageToCgpa(80, 10, "minus05")).toMatchObject({ ok: true, result: { cgpa: 8.5 } });
    expect(convertPercentageToCgpa(87.5, 4, "proportion")).toMatchObject({
      ok: true,
      result: { cgpa: 3.5, isEstimate: true },
    });
    expect(convertPercentageToCgpa(87.5, 4, "customMultiplier", 25)).toMatchObject({
      ok: true,
      result: { cgpa: 3.5 },
    });
  });
  it("caps cgpa at scale max", () => {
    expect(convertPercentageToCgpa(100, 10, "cbse95")).toMatchObject({ ok: true, result: { cgpa: 10 } });
    expect(convertPercentageToCgpa(100, 10, "minus075")).toMatchObject({ ok: true, result: { cgpa: 10 } });
    expect(convertPercentageToCgpa(100, 4, "customMultiplier", 10)).toMatchObject({
      ok: true,
      result: { cgpa: 4 },
    });
  });
  it("boundaries and invalid inputs", () => {
    expect(convertPercentageToCgpa(0, 4, "proportion")).toMatchObject({ ok: true, result: { cgpa: 0 } });
    expect(convertPercentageToCgpa(100, 4, "proportion")).toMatchObject({ ok: true, result: { cgpa: 4 } });
    expect(convertPercentageToCgpa(-1, 4, "proportion")).toEqual({ ok: false, error: "percentageOutOfRange" });
    expect(convertPercentageToCgpa(101, 4, "proportion")).toEqual({ ok: false, error: "percentageOutOfRange" });
    expect(convertPercentageToCgpa(50, 0, "proportion")).toEqual({ ok: false, error: "pointsOutOfRange" });
    expect(convertPercentageToCgpa(50, 4, "customMultiplier", 1001)).toEqual({ ok: false, error: "tooLarge" });
  });
});

describe("percentageToGradePoints", () => {
  it("common 4.0 table", () => {
    expect(COMMON_GRADE_TABLE_4).toEqual([
      { minPercent: 90, points: 4, letter: "A" },
      { minPercent: 80, points: 3, letter: "B" },
      { minPercent: 70, points: 2, letter: "C" },
      { minPercent: 60, points: 1, letter: "D" },
      { minPercent: 0, points: 0, letter: "F" },
    ]);
    expect(percentageToGradePoints(92, COMMON_GRADE_TABLE_4, 4)).toMatchObject({
      ok: true,
      result: { points: 4, letter: "A", isEstimate: true },
    });
    expect(percentageToGradePoints(80, COMMON_GRADE_TABLE_4, 4)).toMatchObject({
      ok: true,
      result: { points: 3, letter: "B" },
    });
    expect(percentageToGradePoints(59, COMMON_GRADE_TABLE_4, 4)).toMatchObject({
      ok: true,
      result: { points: 0, letter: "F" },
    });
  });
  it("custom unsorted table, and below all rows -> 0/F", () => {
    const table = [
      { minPercent: 65, points: 2, letter: "C" },
      { minPercent: 85, points: 3.7, letter: "A-" },
      { minPercent: 75, points: 3, letter: "B" },
    ];
    expect(percentageToGradePoints(86, table, 4)).toMatchObject({ ok: true, result: { points: 3.7, letter: "A-" } });
    expect(percentageToGradePoints(70, table, 4)).toMatchObject({ ok: true, result: { points: 2, letter: "C" } });
    expect(percentageToGradePoints(50, table, 4)).toMatchObject({
      ok: true,
      result: { points: 0, letter: "F", isEstimate: true },
    });
  });
  it("rejects invalid percentage, empty/oversized table, bad rows", () => {
    expect(percentageToGradePoints(101, COMMON_GRADE_TABLE_4, 4)).toEqual({
      ok: false,
      error: "percentageOutOfRange",
    });
    expect(percentageToGradePoints(-1, COMMON_GRADE_TABLE_4, 4)).toEqual({
      ok: false,
      error: "percentageOutOfRange",
    });
    expect(percentageToGradePoints(80, [], 4)).toEqual({ ok: false, error: "noRows" });
    const many = Array.from({ length: 31 }, () => ({ minPercent: 0, points: 0, letter: "F" }));
    expect(percentageToGradePoints(80, many, 4)).toEqual({ ok: false, error: "tooManyRows" });
    expect(percentageToGradePoints(80, [{ minPercent: 101, points: 4, letter: "A" }], 4)).toEqual({
      ok: false,
      error: "marksOutOfRange",
    });
    expect(percentageToGradePoints(80, [{ minPercent: 90, points: 5, letter: "A" }], 4)).toEqual({
      ok: false,
      error: "pointsOutOfRange",
    });
  });
});

describe("previousPlusCurrent", () => {
  it("credit-weighted with improvement: 3.0/30cr + 4.0/10cr = 3.25 (+0.25)", () => {
    expect(previousPlusCurrent(3.0, 30, 4.0, 10, 4)).toMatchObject({
      ok: true,
      result: { gpa: 3.25, totalCredits: 40, totalPoints: 130, improvement: 0.25 },
    });
  });
  it("improvement can be negative", () => {
    expect(previousPlusCurrent(3.5, 60, 2.5, 20, 4)).toMatchObject({
      ok: true,
      result: { gpa: 3.25, improvement: -0.25 },
    });
  });
  it("rejects zero credits and out-of-range gpas", () => {
    expect(previousPlusCurrent(3, 0, 4, 10, 4)).toEqual({ ok: false, error: "creditsMustBePositive" });
    expect(previousPlusCurrent(3, 30, 4, 0, 4)).toEqual({ ok: false, error: "creditsMustBePositive" });
    expect(previousPlusCurrent(-1, 30, 4, 10, 4)).toEqual({ ok: false, error: "cgpaOutOfRange" });
    expect(previousPlusCurrent(3, 30, 4.5, 10, 4)).toEqual({ ok: false, error: "pointsOutOfRange" });
    expect(previousPlusCurrent(NaN, 30, 4, 10, 4)).toEqual({ ok: false, error: "notNumbers" });
  });
});

describe("targetPlan", () => {
  it("possible plan spread over 2 semesters lands on target", () => {
    const r = targetPlan(3.0, 60, 3.2, 2, 15, 4);
    expect(r).toMatchObject({
      ok: true,
      result: {
        requiredAverageGpa: 3.6,
        requiredNextAloneGpa: 4.0,
        possible: true,
        maxAchievableCgpa: 3.33,
        totalRemainingCredits: 30,
      },
    });
    if (r.ok) {
      expect(r.result.plan).toHaveLength(2);
      expect(r.result.plan[0]).toEqual({ semester: 1, credits: 15, neededGpa: 3.6, projectedCgpa: 3.12 });
      expect(r.result.plan[1].projectedCgpa).toBe(3.2);
    }
  });
  it("impossible target is never marked possible; needed GPA clamps to scale", () => {
    const r = targetPlan(3.0, 60, 3.5, 1, 15, 4);
    expect(r).toMatchObject({
      ok: true,
      result: { requiredAverageGpa: 5.5, possible: false, maxAchievableCgpa: 3.2 },
    });
    if (r.ok) {
      expect(r.result.plan[0].neededGpa).toBe(4);
      expect(r.result.plan[0].projectedCgpa).toBe(3.2);
    }
  });
  it("already above target needs less than current", () => {
    const r = targetPlan(3.8, 60, 3.5, 2, 15, 4);
    expect(r).toMatchObject({ ok: true, result: { requiredAverageGpa: 2.9, possible: true } });
  });
  it("zero completed credits: required average is the target itself", () => {
    expect(targetPlan(0, 0, 3.5, 4, 15, 4)).toMatchObject({
      ok: true,
      result: { requiredAverageGpa: 3.5, possible: true, totalRemainingCredits: 60 },
    });
  });
  it("invalidSemesters outside integer 1..20", () => {
    expect(targetPlan(3, 60, 3.2, 0, 15, 4)).toEqual({ ok: false, error: "invalidSemesters" });
    expect(targetPlan(3, 60, 3.2, 21, 15, 4)).toEqual({ ok: false, error: "invalidSemesters" });
    expect(targetPlan(3, 60, 3.2, 2.5, 15, 4)).toEqual({ ok: false, error: "invalidSemesters" });
    expect(targetPlan(3, 60, 3.2, -1, 15, 4)).toEqual({ ok: false, error: "invalidSemesters" });
    const r = targetPlan(3, 60, 3.2, 20, 15, 4);
    expect(r.ok && r.result.plan).toHaveLength(20);
  });
  it("rejects negative completed credits, zero credits/semester, bad ranges", () => {
    expect(targetPlan(3, -1, 3.2, 2, 15, 4)).toEqual({ ok: false, error: "creditsMustBePositive" });
    expect(targetPlan(3, 60, 3.2, 2, 0, 4)).toEqual({ ok: false, error: "creditsMustBePositive" });
    expect(targetPlan(-1, 60, 3.2, 2, 15, 4)).toEqual({ ok: false, error: "cgpaOutOfRange" });
    expect(targetPlan(3, 60, 4.5, 2, 15, 4)).toEqual({ ok: false, error: "targetOutOfRange" });
  });
});

describe("weightedGrade", () => {
  it("80w20 + 70w10 + 75w30 + 85w40 = 79.5", () => {
    const r = weightedGrade([
      { name: "Quiz", scorePercent: 80, weight: 20 },
      { name: "Assignment", scorePercent: 70, weight: 10 },
      { name: "Midterm", scorePercent: 75, weight: 30 },
      { name: "Final", scorePercent: 85, weight: 40 },
    ]);
    expect(r).toMatchObject({
      ok: true,
      result: { percentage: 79.5, grade: "A", passed: true, totalWeight: 100, points4: 2 },
    });
  });
  it("weights must sum to 100", () => {
    expect(
      weightedGrade([
        { name: "A", scorePercent: 80, weight: 20 },
        { name: "B", scorePercent: 70, weight: 10 },
      ]),
    ).toEqual({ ok: false, error: "weightsMustSum100" });
    expect(weightedGrade([{ name: "A", scorePercent: 80, weight: 0 }])).toEqual({
      ok: false,
      error: "weightsMustSum100",
    });
  });
  it("failing percentage and boundary scores", () => {
    expect(weightedGrade([{ name: "Final", scorePercent: 20, weight: 100 }])).toMatchObject({
      ok: true,
      result: { percentage: 20, grade: "Fail", passed: false, points4: 0 },
    });
    expect(weightedGrade([{ name: "Final", scorePercent: 100, weight: 100 }])).toMatchObject({
      ok: true,
      result: { percentage: 100, grade: "A1", passed: true, points4: 4 },
    });
    expect(weightedGrade([{ name: "Final", scorePercent: 0, weight: 100 }])).toMatchObject({
      ok: true,
      result: { percentage: 0, passed: false },
    });
  });
  it("rejects empty, oversized, out-of-range scores", () => {
    expect(weightedGrade([])).toEqual({ ok: false, error: "noRows" });
    const many = Array.from({ length: 31 }, () => ({ name: "X", scorePercent: 50, weight: 1 }));
    expect(weightedGrade(many)).toEqual({ ok: false, error: "tooManyRows" });
    expect(weightedGrade([{ name: "A", scorePercent: 101, weight: 100 }])).toEqual({
      ok: false,
      error: "marksOutOfRange",
    });
    expect(weightedGrade([{ name: "A", scorePercent: -1, weight: 100 }])).toEqual({
      ok: false,
      error: "marksOutOfRange",
    });
  });
});

describe("repeatedCourseCgpa before/difference", () => {
  it("worse replacement gives a negative difference", () => {
    expect(repeatedCourseCgpa(3, 60, 3, 4, 2, "replace", 4)).toMatchObject({
      ok: true,
      result: { newCgpa: 2.9, beforeCgpa: 3, difference: -0.1 },
    });
  });
});

describe("tooLarge caps", () => {
  it("single credits > 1000, completed > 10000, scale max > 1000", () => {
    expect(semesterGpa([{ name: "A", credits: 1001, points: 4 }], 4)).toEqual({ ok: false, error: "tooLarge" });
    expect(semesterGpa([{ name: "A", credits: 3, points: 4 }], 1001)).toEqual({ ok: false, error: "tooLarge" });
    expect(cgpaFromSemesters([{ name: "S", gpa: 3, credits: 1001 }], 4)).toEqual({ ok: false, error: "tooLarge" });
    expect(cgpaFromSemesters([{ name: "S", gpa: 3, credits: 15 }], 1001)).toEqual({ ok: false, error: "tooLarge" });
    expect(targetCgpa(3, 10001, 15, 3.2, 4)).toEqual({ ok: false, error: "tooLarge" });
    expect(targetCgpa(3, 60, 1001, 3.2, 4)).toEqual({ ok: false, error: "tooLarge" });
    expect(targetCgpa(3, 60, 15, 3.2, 1001)).toEqual({ ok: false, error: "tooLarge" });
    expect(targetPlan(3, 10001, 3.2, 2, 15, 4)).toEqual({ ok: false, error: "tooLarge" });
    expect(targetPlan(3, 60, 3.2, 2, 1001, 4)).toEqual({ ok: false, error: "tooLarge" });
    expect(targetPlan(3, 60, 3.2, 2, 15, 1001)).toEqual({ ok: false, error: "tooLarge" });
    expect(previousPlusCurrent(3, 10001, 4, 10, 4)).toEqual({ ok: false, error: "tooLarge" });
    expect(previousPlusCurrent(3, 30, 4, 1001, 4)).toEqual({ ok: false, error: "tooLarge" });
    expect(previousPlusCurrent(3, 30, 4, 10, 1001)).toEqual({ ok: false, error: "tooLarge" });
    expect(repeatedCourseCgpa(3, 10001, 3, 2, 4, "replace", 4)).toEqual({ ok: false, error: "tooLarge" });
    expect(repeatedCourseCgpa(3, 60, 1001, 2, 4, "replace", 4)).toEqual({ ok: false, error: "tooLarge" });
    expect(repeatedCourseCgpa(3, 60, 3, 2, 4, "replace", 1001)).toEqual({ ok: false, error: "tooLarge" });
    expect(convertCgpaToPercentage(3, 1001, "proportion")).toEqual({ ok: false, error: "tooLarge" });
    expect(convertPercentageToCgpa(50, 1001, "proportion")).toEqual({ ok: false, error: "tooLarge" });
  });
  it("values exactly at the caps are allowed", () => {
    expect(semesterGpa([{ name: "A", credits: 1000, points: 4 }], 4)).toMatchObject({ ok: true });
    expect(previousPlusCurrent(3, 10000, 4, 1000, 4)).toMatchObject({ ok: true });
    expect(targetCgpa(3, 10000, 1000, 3.2, 4)).toMatchObject({ ok: true });
  });
});

describe("second audit 2026-12-25", () => {
  it("8.5 is rejected on a 4.0 scale in every CGPA entry point", () => {
    expect(convertCgpaToPercentage(8.5, 4, "proportion")).toEqual({ ok: false, error: "cgpaOutOfRange" });
    expect(semesterGpa([{ name: "A", credits: 3, points: 8.5 }], 4)).toEqual({ ok: false, error: "pointsOutOfRange" });
    expect(cgpaFromSemesters([{ name: "S", gpa: 8.5, credits: 15 }], 4)).toEqual({ ok: false, error: "pointsOutOfRange" });
    expect(previousPlusCurrent(8.5, 60, 3.6, 15, 4)).toEqual({ ok: false, error: "cgpaOutOfRange" });
    expect(previousPlusCurrent(3, 60, 8.5, 15, 4)).toEqual({ ok: false, error: "pointsOutOfRange" });
    expect(targetPlan(8.5, 60, 3.2, 4, 15, 4)).toEqual({ ok: false, error: "cgpaOutOfRange" });
    expect(targetPlan(3, 60, 8.5, 4, 15, 4)).toEqual({ ok: false, error: "targetOutOfRange" });
    expect(repeatedCourseCgpa(8.5, 60, 3, 2, 4, "replace", 4)).toEqual({ ok: false, error: "cgpaOutOfRange" });
    expect(repeatedCourseCgpa(3, 60, 3, 8.5, 4, "replace", 4)).toEqual({ ok: false, error: "pointsOutOfRange" });
    expect(repeatedCourseCgpa(3, 60, 3, 2, 8.5, "replace", 4)).toEqual({ ok: false, error: "pointsOutOfRange" });
  });
  it("required GPA never goes negative when already far above target", () => {
    expect(targetPlan(3.9, 120, 3.0, 1, 15, 4)).toMatchObject({
      ok: true,
      result: { requiredAverageGpa: 0, requiredNextAloneGpa: 0, possible: true },
    });
    expect(targetCgpa(3.9, 120, 15, 3.0, 4)).toMatchObject({
      ok: true,
      result: { requiredGpa: 0, possible: true },
    });
  });
  it("every scale is offered regardless of country preset", () => {
    // UI uses GRADE_SCALES directly; presets only set the default.
    expect(GRADE_SCALES).toEqual(["four", "fourThree", "four33", "five", "seven", "ten", "custom"]);
    for (const p of COUNTRY_PRESETS) expect(GRADE_SCALES).toContain(p.defaultScale);
  });
  it("negative and zero-credit inputs are rejected in every mode", () => {
    expect(convertCgpaToPercentage(-1, 10, "times10")).toEqual({ ok: false, error: "cgpaOutOfRange" });
    expect(convertPercentageToCgpa(-5, 10, "times10")).toEqual({ ok: false, error: "percentageOutOfRange" });
    expect(semesterGpa([{ name: "A", credits: 0, points: 4 }], 4)).toEqual({ ok: false, error: "creditsMustBePositive" });
    expect(semesterGpa([{ name: "A", credits: -3, points: 4 }], 4)).toEqual({ ok: false, error: "creditsMustBePositive" });
    expect(cgpaFromSemesters([{ name: "S", gpa: 3, credits: 0 }], 4)).toEqual({ ok: false, error: "creditsMustBePositive" });
    expect(targetPlan(3, 60, 3.2, 4, 0, 4)).toEqual({ ok: false, error: "creditsMustBePositive" });
    expect(gradeFromMarks(-1, 100)).toEqual({ ok: false, error: "marksOutOfRange" });
    expect(weightedGrade([{ name: "A", scorePercent: 80, weight: 0 }])).toEqual({ ok: false, error: "weightsMustSum100" });
  });
});
