/**
 * CGPA / GPA calculation — pure functions, no DOM, no React.
 *
 * Honesty rules (Zarar's worldwide rule + no invented profiles):
 * - There is NO universal CGPA-to-percentage conversion and NO
 *   university database here. The converter offers named rule
 *   presets the visitor chooses; the common rule is the default
 *   and every result carries "your university's rule is final".
 * - CBSE x 9.5 is CBSE's own "indicative" formula (Circular
 *   No. 24, 28 May 2010: "Overall indicative percentage of
 *   marks = 9.5 x CGPA"). CBSE itself does not declare a
 *   percentage (notice 30 Nov 2023) — the guide says so.
 * - (CGPA - 0.75) x 10 and (CGPA - 0.5) x 10 are patterns some
 *   universities publish; they are labelled as patterns, never
 *   as a named university's guaranteed rule.
 * - 4.0-scale percentage is a plain proportion (CGPA / 4 x 100),
 *   labelled an estimate: many 4.0 universities use their own
 *   table, so this is not an official equivalency.
 * - Weighted GPA = sum(credits x grade points) / sum(credits).
 *   CGPA from semesters is credit-weighted, never a plain
 *   average of semester GPAs.
 */

export type CgpaRule = "common10" | "cbse95" | "minus075" | "minus05" | "fourScale";
export const CGPA_RULES: CgpaRule[] = ["common10", "cbse95", "minus075", "minus05", "fourScale"];

/** Highest CGPA each rule accepts. */
export const RULE_MAX: Record<CgpaRule, number> = {
  common10: 10,
  cbse95: 10,
  minus075: 10,
  minus05: 10,
  fourScale: 4,
};

export type CalcError =
  | "notNumbers"
  | "cgpaOutOfRange"
  | "percentageOutOfRange"
  | "creditsMustBePositive"
  | "pointsOutOfRange"
  | "noRows"
  | "tooManyRows"
  | "marksOutOfRange"
  | "targetOutOfRange";

export type CalcResult<T> = { ok: true; result: T } | { ok: false; error: CalcError };

const round2 = (n: number) => Math.round(n * 100) / 100;
const isFiniteNum = (n: number) => typeof n === "number" && Number.isFinite(n);

/* ---------------- 1. CGPA -> Percentage ---------------- */

export interface CgpaToPercentageResult {
  cgpa: number;
  rule: CgpaRule;
  percentage: number;
  /** True when the figure is an estimate/indicative, not official. */
  isEstimate: boolean;
}

export function cgpaToPercentage(cgpa: number, rule: CgpaRule): CalcResult<CgpaToPercentageResult> {
  if (!isFiniteNum(cgpa)) return { ok: false, error: "notNumbers" };
  if (cgpa < 0 || cgpa > RULE_MAX[rule]) return { ok: false, error: "cgpaOutOfRange" };
  let percentage: number;
  switch (rule) {
    case "common10":
      percentage = cgpa * 10;
      break;
    case "cbse95":
      percentage = cgpa * 9.5;
      break;
    case "minus075":
      percentage = Math.max(0, (cgpa - 0.75) * 10);
      break;
    case "minus05":
      percentage = Math.max(0, (cgpa - 0.5) * 10);
      break;
    case "fourScale":
      percentage = (cgpa / 4) * 100;
      break;
  }
  return {
    ok: true,
    result: { cgpa, rule, percentage: round2(Math.min(100, percentage)), isEstimate: rule !== "common10" },
  };
}

/* ---------------- 4. Percentage -> GPA/CGPA ---------------- */

export interface PercentageToCgpaResult {
  percentage: number;
  rule: CgpaRule;
  cgpa: number;
  maxCgpa: number;
  isEstimate: boolean;
}

export function percentageToCgpa(percentage: number, rule: CgpaRule): CalcResult<PercentageToCgpaResult> {
  if (!isFiniteNum(percentage)) return { ok: false, error: "notNumbers" };
  if (percentage < 0 || percentage > 100) return { ok: false, error: "percentageOutOfRange" };
  let cgpa: number;
  switch (rule) {
    case "common10":
      cgpa = percentage / 10;
      break;
    case "cbse95":
      cgpa = percentage / 9.5;
      break;
    case "minus075":
      cgpa = percentage / 10 + 0.75;
      break;
    case "minus05":
      cgpa = percentage / 10 + 0.5;
      break;
    case "fourScale":
      cgpa = (percentage / 100) * 4;
      break;
  }
  cgpa = Math.min(RULE_MAX[rule], cgpa);
  return {
    ok: true,
    result: { percentage, rule, cgpa: round2(cgpa), maxCgpa: RULE_MAX[rule], isEstimate: rule !== "common10" },
  };
}

/* ---------------- Grading scales & letters ---------------- */

export type GradeScaleId = "four" | "five" | "ten" | "custom";
export const GRADE_SCALES: GradeScaleId[] = ["four", "five", "ten", "custom"];
export const SCALE_MAX: Record<Exclude<GradeScaleId, "custom">, number> = {
  four: 4,
  five: 5,
  ten: 10,
};

/**
 * Common letter -> points maps (same verified maps as gpa.ts).
 * Universities differ; points stay editable in the UI.
 */
export const LETTER_POINTS: Record<Exclude<GradeScaleId, "custom">, Record<string, number>> = {
  four: { A: 4.0, "A-": 3.7, "B+": 3.3, B: 3.0, "B-": 2.7, "C+": 2.3, C: 2.0, "C-": 1.7, "D+": 1.3, D: 1.0, F: 0 },
  five: { "A+": 5.0, A: 4.0, "A-": 3.5, B: 3.0, C: 2.0, D: 1.0, F: 0 },
  ten: { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, P: 4, F: 0 },
};

export function scaleMax(scale: GradeScaleId, customMax: number): number {
  return scale === "custom" ? customMax : SCALE_MAX[scale];
}

/* ---------------- 2. Semester GPA from subjects ---------------- */

export interface SubjectInput {
  name: string;
  credits: number;
  points: number;
}

export interface WeightedResult {
  gpa: number;
  totalCredits: number;
  totalPoints: number;
  rowCount: number;
}

export const MAX_ROWS = 30;

export function semesterGpa(subjects: SubjectInput[], maxPoints: number): CalcResult<WeightedResult> {
  if (!isFiniteNum(maxPoints) || maxPoints <= 0) return { ok: false, error: "pointsOutOfRange" };
  if (subjects.length === 0) return { ok: false, error: "noRows" };
  if (subjects.length > MAX_ROWS) return { ok: false, error: "tooManyRows" };
  let totalCredits = 0;
  let totalPoints = 0;
  for (const s of subjects) {
    if (!isFiniteNum(s.credits) || !isFiniteNum(s.points)) return { ok: false, error: "notNumbers" };
    if (s.credits <= 0) return { ok: false, error: "creditsMustBePositive" };
    if (s.points < 0 || s.points > maxPoints) return { ok: false, error: "pointsOutOfRange" };
    totalCredits += s.credits;
    totalPoints += s.credits * s.points;
  }
  return {
    ok: true,
    result: { gpa: round2(totalPoints / totalCredits), totalCredits: round2(totalCredits), totalPoints: round2(totalPoints), rowCount: subjects.length },
  };
}

/* ---------------- 3. CGPA from semesters ---------------- */

export interface SemesterInput {
  name: string;
  gpa: number;
  credits: number;
}

export function cgpaFromSemesters(semesters: SemesterInput[], maxGpa: number): CalcResult<WeightedResult> {
  if (!isFiniteNum(maxGpa) || maxGpa <= 0) return { ok: false, error: "pointsOutOfRange" };
  if (semesters.length === 0) return { ok: false, error: "noRows" };
  if (semesters.length > MAX_ROWS) return { ok: false, error: "tooManyRows" };
  let totalCredits = 0;
  let totalPoints = 0;
  for (const s of semesters) {
    if (!isFiniteNum(s.gpa) || !isFiniteNum(s.credits)) return { ok: false, error: "notNumbers" };
    if (s.credits <= 0) return { ok: false, error: "creditsMustBePositive" };
    if (s.gpa < 0 || s.gpa > maxGpa) return { ok: false, error: "pointsOutOfRange" };
    totalCredits += s.credits;
    totalPoints += s.credits * s.gpa;
  }
  return {
    ok: true,
    result: { gpa: round2(totalPoints / totalCredits), totalCredits: round2(totalCredits), totalPoints: round2(totalPoints), rowCount: semesters.length },
  };
}

/* ---------------- 5. Target CGPA ---------------- */

export interface TargetResult {
  requiredGpa: number;
  possible: boolean;
  /** Highest CGPA reachable even with a perfect next term. */
  maxAchievableCgpa: number;
  /** CGPA if next term GPA equals current CGPA. */
  projectedAtCurrent: number;
}

export function targetCgpa(
  currentCgpa: number,
  completedCredits: number,
  upcomingCredits: number,
  target: number,
  maxGpa: number,
): CalcResult<TargetResult> {
  if (![currentCgpa, completedCredits, upcomingCredits, target, maxGpa].every(isFiniteNum))
    return { ok: false, error: "notNumbers" };
  if (maxGpa <= 0 || currentCgpa < 0 || currentCgpa > maxGpa) return { ok: false, error: "cgpaOutOfRange" };
  if (target < 0 || target > maxGpa) return { ok: false, error: "targetOutOfRange" };
  if (completedCredits < 0 || upcomingCredits <= 0) return { ok: false, error: "creditsMustBePositive" };
  const required =
    (target * (completedCredits + upcomingCredits) - currentCgpa * completedCredits) / upcomingCredits;
  const maxAchievable =
    (currentCgpa * completedCredits + maxGpa * upcomingCredits) / (completedCredits + upcomingCredits);
  return {
    ok: true,
    result: {
      requiredGpa: round2(required),
      possible: required <= maxGpa,
      maxAchievableCgpa: round2(maxAchievable),
      projectedAtCurrent: round2(currentCgpa),
    },
  };
}

/* ---------------- 6. Grade from marks ---------------- */

export interface GradeResult {
  percentage: number;
  grade: string;
  passed: boolean;
}

/** Common grade bands (same common scale as the Marks page). */
export const GRADE_BANDS: { grade: string; minPercent: number }[] = [
  { grade: "A1", minPercent: 80 },
  { grade: "A", minPercent: 70 },
  { grade: "B", minPercent: 60 },
  { grade: "C", minPercent: 50 },
  { grade: "D", minPercent: 40 },
  { grade: "E", minPercent: 33 },
];

export function gradeFromMarks(obtained: number, total: number): CalcResult<GradeResult> {
  if (!isFiniteNum(obtained) || !isFiniteNum(total)) return { ok: false, error: "notNumbers" };
  if (total <= 0 || obtained < 0 || obtained > total) return { ok: false, error: "marksOutOfRange" };
  const percentage = round2((obtained / total) * 100);
  const band = GRADE_BANDS.find((b) => percentage >= b.minPercent);
  return { ok: true, result: { percentage, grade: band ? band.grade : "Fail", passed: Boolean(band) } };
}

/* ---------------- 7. Repeated course improvement ---------------- */

export type RepeatPolicy = "replace" | "latest" | "best" | "all";
export const REPEAT_POLICIES: RepeatPolicy[] = ["replace", "latest", "best", "all"];

export interface RepeatResult {
  newCgpa: number;
  countedPoints: number;
  totalCredits: number;
  policy: RepeatPolicy;
}

export function repeatedCourseCgpa(
  currentCgpa: number,
  completedCredits: number,
  courseCredits: number,
  oldPoints: number,
  newPoints: number,
  policy: RepeatPolicy,
  maxGpa: number,
): CalcResult<RepeatResult> {
  if (![currentCgpa, completedCredits, courseCredits, oldPoints, newPoints, maxGpa].every(isFiniteNum))
    return { ok: false, error: "notNumbers" };
  if (maxGpa <= 0 || currentCgpa < 0 || currentCgpa > maxGpa) return { ok: false, error: "cgpaOutOfRange" };
  if (completedCredits <= 0 || courseCredits <= 0 || courseCredits > completedCredits)
    return { ok: false, error: "creditsMustBePositive" };
  if (oldPoints < 0 || oldPoints > maxGpa || newPoints < 0 || newPoints > maxGpa)
    return { ok: false, error: "pointsOutOfRange" };

  const basePoints = currentCgpa * completedCredits;
  let countedPoints: number;
  let totalCredits: number;
  switch (policy) {
    case "replace":
    case "latest":
      // Old attempt removed, new attempt counted in its place.
      countedPoints = basePoints - oldPoints * courseCredits + newPoints * courseCredits;
      totalCredits = completedCredits;
      break;
    case "best":
      countedPoints =
        basePoints - oldPoints * courseCredits + Math.max(oldPoints, newPoints) * courseCredits;
      totalCredits = completedCredits;
      break;
    case "all":
      // Both attempts stay; the repeat adds credits on top.
      countedPoints = basePoints + newPoints * courseCredits;
      totalCredits = completedCredits + courseCredits;
      break;
  }
  return {
    ok: true,
    result: {
      newCgpa: round2(countedPoints / totalCredits),
      countedPoints: round2(countedPoints),
      totalCredits: round2(totalCredits),
      policy,
    },
  };
}

/** Conversion table rows for the guide section (6.0–10.0). */
export const CONVERSION_TABLE: { cgpa: number; common: number; cbse: number; minus075: number }[] =
  [10, 9.5, 9, 8.5, 8, 7.5, 7, 6.5, 6].map((cgpa) => ({
    cgpa,
    common: round2(cgpa * 10),
    cbse: round2(cgpa * 9.5),
    minus075: round2(Math.max(0, (cgpa - 0.75) * 10)),
  }));
