import { describe, expect, it } from "vitest";
import {
  calculateMarksPercentage,
  calculateSubjectMarks,
  marksDivision,
  marksGrade,
} from "@/lib/calculators/marks";

/**
 * Marks Percentage tests — every figure quoted in the guide
 * content files (marks.*.ts) is verified here.
 */
describe("marks percentage — board examples from the guide", () => {
  it("850 out of 1100 = 77.27%, Grade A, First Division", () => {
    const r = calculateMarksPercentage(850, 1100);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.percentage).toBe(77.27);
    expect(r.result.grade).toBe("A");
    expect(r.result.division).toBe("first");
    expect(r.result.passed).toBe(true);
    // A1 needs 80% of 1100 = 880, so 30 more marks.
    expect(r.result.nextGrade).toBe("A1");
    expect(r.result.marksNeededForNextGrade).toBe(30);
  });

  it("920 out of 1100 = 83.64%, Grade A1, no next grade", () => {
    const r = calculateMarksPercentage(920, 1100);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.percentage).toBe(83.64);
    expect(r.result.grade).toBe("A1");
    expect(r.result.nextGrade).toBeNull();
    expect(r.result.marksNeededForNextGrade).toBe(0);
  });

  it("450 out of 600 = 75%, Grade A", () => {
    const r = calculateMarksPercentage(450, 600);
    expect(r.ok && r.result.percentage).toBe(75);
    expect(r.ok && r.result.grade).toBe("A");
  });

  it("880 out of 1100 is exactly 80% — the A1 boundary", () => {
    const r = calculateMarksPercentage(880, 1100);
    expect(r.ok && r.result.percentage).toBe(80);
    expect(r.ok && r.result.grade).toBe("A1");
  });
});

describe("marks percentage — grade and division boundaries", () => {
  it("grade bands", () => {
    expect(marksGrade(100)).toBe("A1");
    expect(marksGrade(80)).toBe("A1");
    expect(marksGrade(79.99)).toBe("A");
    expect(marksGrade(70)).toBe("A");
    expect(marksGrade(69.99)).toBe("B");
    expect(marksGrade(60)).toBe("B");
    expect(marksGrade(50)).toBe("C");
    expect(marksGrade(40)).toBe("D");
    expect(marksGrade(33)).toBe("E");
    expect(marksGrade(32.99)).toBe("Fail");
    expect(marksGrade(0)).toBe("Fail");
  });

  it("divisions", () => {
    expect(marksDivision(60)).toBe("first");
    expect(marksDivision(59.99)).toBe("second");
    expect(marksDivision(45)).toBe("second");
    expect(marksDivision(44.99)).toBe("third");
    expect(marksDivision(33)).toBe("third");
    expect(marksDivision(32.99)).toBe("fail");
  });

  it("33 out of 100 passes, 32 fails", () => {
    const pass = calculateMarksPercentage(33, 100);
    expect(pass.ok && pass.result.passed).toBe(true);
    expect(pass.ok && pass.result.grade).toBe("E");
    const fail = calculateMarksPercentage(32, 100);
    expect(fail.ok && fail.result.passed).toBe(false);
    expect(fail.ok && fail.result.grade).toBe("Fail");
    // Fail -> next grade E needs 1 more mark out of 100.
    expect(fail.ok && fail.result.nextGrade).toBe("E");
    expect(fail.ok && fail.result.marksNeededForNextGrade).toBe(1);
  });

  it("decimals are allowed: 85.5 out of 100 = 85.5%", () => {
    const r = calculateMarksPercentage(85.5, 100);
    expect(r.ok && r.result.percentage).toBe(85.5);
    expect(r.ok && r.result.grade).toBe("A1");
  });
});

describe("marks percentage — gentle errors", () => {
  it("obtained more than total is rejected", () => {
    const r = calculateMarksPercentage(1200, 1100);
    expect(r).toEqual({ ok: false, error: "obtainedMoreThanTotal" });
  });

  it("total 0 or negative is rejected", () => {
    expect(calculateMarksPercentage(50, 0)).toEqual({ ok: false, error: "totalTooSmall" });
    expect(calculateMarksPercentage(50, -100)).toEqual({ ok: false, error: "totalTooSmall" });
  });

  it("negative obtained and non-numbers are rejected", () => {
    expect(calculateMarksPercentage(-5, 100)).toEqual({ ok: false, error: "obtainedNegative" });
    expect(calculateMarksPercentage(NaN, 100)).toEqual({ ok: false, error: "notNumbers" });
  });
});

describe("marks percentage — subject by subject", () => {
  it("five subjects sum to the guide example: 425 out of 500 = 85%", () => {
    const r = calculateSubjectMarks([
      { name: "English", obtained: 85, total: 100 },
      { name: "Urdu", obtained: 88, total: 100 },
      { name: "Maths", obtained: 92, total: 100 },
      { name: "Science", obtained: 80, total: 100 },
      { name: "Islamiat", obtained: 80, total: 100 },
    ]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.obtained).toBe(425);
    expect(r.result.total).toBe(500);
    expect(r.result.percentage).toBe(85);
    expect(r.result.grade).toBe("A1");
    expect(r.subjects).toHaveLength(5);
    expect(r.subjects[2].percentage).toBe(92);
  });

  it("a bad subject row fails the whole calculation", () => {
    const r = calculateSubjectMarks([
      { name: "English", obtained: 85, total: 100 },
      { name: "Maths", obtained: 120, total: 100 },
    ]);
    expect(r).toEqual({ ok: false, error: "obtainedMoreThanTotal" });
  });

  it("no subjects is rejected", () => {
    expect(calculateSubjectMarks([])).toEqual({ ok: false, error: "noSubjects" });
  });
});
