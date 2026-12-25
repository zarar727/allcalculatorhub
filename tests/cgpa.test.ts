import { describe, expect, it } from "vitest";
import {
  cgpaFromSemesters,
  cgpaToPercentage,
  gradeFromMarks,
  percentageToCgpa,
  repeatedCourseCgpa,
  semesterGpa,
  targetCgpa,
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
