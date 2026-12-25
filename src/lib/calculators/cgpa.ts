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
  | "targetOutOfRange"
  | "weightsMustSum100"
  | "noConversionRule"
  | "tooLarge"
  | "invalidSemesters";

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

export type GradeScaleId = "four" | "fourThree" | "four33" | "five" | "seven" | "ten" | "custom";
export const GRADE_SCALES: GradeScaleId[] = ["four", "fourThree", "four33", "five", "seven", "ten", "custom"];
export const SCALE_MAX: Record<Exclude<GradeScaleId, "custom">, number> = {
  four: 4,
  fourThree: 4.3,
  four33: 4.33,
  five: 5,
  seven: 7,
  ten: 10,
};

/**
 * Common letter -> points maps (same verified maps as gpa.ts for
 * four/five/ten; fourThree, four33 and seven follow common
 * patterns, seven being an Australian-style HD/D/C/P/F pattern).
 * Universities differ; points stay editable in the UI.
 */
export const LETTER_POINTS: Record<Exclude<GradeScaleId, "custom">, Record<string, number>> = {
  four: { A: 4.0, "A-": 3.7, "B+": 3.3, B: 3.0, "B-": 2.7, "C+": 2.3, C: 2.0, "C-": 1.7, "D+": 1.3, D: 1.0, F: 0 },
  fourThree: { "A+": 4.3, A: 4.0, "A-": 3.7, "B+": 3.3, B: 3.0, "B-": 2.7, "C+": 2.3, C: 2.0, "C-": 1.7, "D+": 1.3, D: 1.0, F: 0 },
  four33: { "A+": 4.33, A: 4.0, "A-": 3.67, "B+": 3.33, B: 3.0, "B-": 2.67, "C+": 2.33, C: 2.0, "C-": 1.67, "D+": 1.33, D: 1.0, F: 0 },
  five: { "A+": 5.0, A: 4.0, "A-": 3.5, B: 3.0, C: 2.0, D: 1.0, F: 0 },
  seven: { HD: 7, D: 6, C: 5, P: 4, F: 0 },
  ten: { O: 10, "A+": 9, A: 8, "B+": 7, B: 6, C: 5, P: 4, F: 0 },
};

/**
 * Country presets ONLY: a shortlist of scales commonly used in
 * each country plus a sensible default, so the visitor starts in
 * the right place. This is NOT a university database and makes
 * no claim about any individual university's scale or rules —
 * universities within a country differ, and the visitor's own
 * university rule is final.
 */
export type CountryPresetId =
  | "international"
  | "usa"
  | "canada"
  | "pakistan"
  | "india"
  | "bangladesh"
  | "uk"
  | "australia"
  | "nigeria"
  | "uae"
  | "saudi";

export const COUNTRY_PRESETS: { id: CountryPresetId; scales: GradeScaleId[]; defaultScale: GradeScaleId }[] = [
  { id: "international", scales: ["four", "ten", "five", "custom"], defaultScale: "four" },
  { id: "usa", scales: ["four", "fourThree"], defaultScale: "four" },
  { id: "canada", scales: ["four", "four33"], defaultScale: "four" },
  { id: "pakistan", scales: ["four"], defaultScale: "four" },
  { id: "india", scales: ["ten"], defaultScale: "ten" },
  { id: "bangladesh", scales: ["four", "five"], defaultScale: "four" },
  { id: "uk", scales: ["custom"], defaultScale: "custom" },
  { id: "australia", scales: ["seven", "four"], defaultScale: "seven" },
  { id: "nigeria", scales: ["five"], defaultScale: "five" },
  { id: "uae", scales: ["four"], defaultScale: "four" },
  { id: "saudi", scales: ["four", "five"], defaultScale: "four" },
];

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
  if (maxPoints > 1000) return { ok: false, error: "tooLarge" };
  if (subjects.length === 0) return { ok: false, error: "noRows" };
  if (subjects.length > MAX_ROWS) return { ok: false, error: "tooManyRows" };
  let totalCredits = 0;
  let totalPoints = 0;
  for (const s of subjects) {
    if (!isFiniteNum(s.credits) || !isFiniteNum(s.points)) return { ok: false, error: "notNumbers" };
    if (s.credits <= 0) return { ok: false, error: "creditsMustBePositive" };
    if (s.credits > 1000) return { ok: false, error: "tooLarge" };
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
  if (maxGpa > 1000) return { ok: false, error: "tooLarge" };
  if (semesters.length === 0) return { ok: false, error: "noRows" };
  if (semesters.length > MAX_ROWS) return { ok: false, error: "tooManyRows" };
  let totalCredits = 0;
  let totalPoints = 0;
  for (const s of semesters) {
    if (!isFiniteNum(s.gpa) || !isFiniteNum(s.credits)) return { ok: false, error: "notNumbers" };
    if (s.credits <= 0) return { ok: false, error: "creditsMustBePositive" };
    if (s.credits > 1000) return { ok: false, error: "tooLarge" };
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
  if (maxGpa > 1000 || completedCredits > 10000 || upcomingCredits > 1000)
    return { ok: false, error: "tooLarge" };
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
      // Already above target: never show a negative required GPA.
      requiredGpa: round2(Math.max(0, required)),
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
  /** CGPA before the repeat. */
  beforeCgpa: number;
  /** newCgpa - beforeCgpa; can be negative. */
  difference: number;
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
  if (maxGpa > 1000 || completedCredits > 10000 || courseCredits > 1000)
    return { ok: false, error: "tooLarge" };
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
  const newCgpa = countedPoints / totalCredits;
  return {
    ok: true,
    result: {
      newCgpa: round2(newCgpa),
      countedPoints: round2(countedPoints),
      totalCredits: round2(totalCredits),
      policy,
      beforeCgpa: round2(currentCgpa),
      difference: round2(newCgpa - currentCgpa),
    },
  };
}

/* ---------------- Conversion by chosen formula ---------------- */

/**
 * The visitor picks the formula their university uses. There is
 * no universal conversion: "unknown" returns noConversionRule
 * rather than inventing a percentage, and the 10-scale formulas
 * (times10/cbse95/minus075/minus05) are never auto-applied to a
 * non-10 scale. "proportion" and "customMultiplier" are always
 * estimates; times10 on a 10 scale is the plain common rule.
 */
export type ConversionFormula =
  | "times10"
  | "cbse95"
  | "minus075"
  | "minus05"
  | "proportion"
  | "customMultiplier"
  | "unknown";

export interface ConversionResult {
  percentage: number;
  isEstimate: boolean;
  formula: ConversionFormula;
  scaleMax: number;
}

export interface PercentageConversionResult {
  cgpa: number;
  isEstimate: boolean;
  formula: ConversionFormula;
  scaleMax: number;
}

const TEN_SCALE_FORMULAS: ConversionFormula[] = ["times10", "cbse95", "minus075", "minus05"];

/** Shared formula gate: returns an error, or null when usable. */
function conversionGate(
  scaleMax: number,
  formula: ConversionFormula,
  customMultiplier?: number,
): CalcError | null {
  if (formula === "unknown") return "noConversionRule";
  if (TEN_SCALE_FORMULAS.includes(formula) && scaleMax !== 10) return "noConversionRule";
  if (formula === "customMultiplier") {
    if (customMultiplier === undefined || !isFiniteNum(customMultiplier) || customMultiplier <= 0)
      return "notNumbers";
    if (customMultiplier > 1000) return "tooLarge";
  }
  return null;
}

export function convertCgpaToPercentage(
  cgpa: number,
  scaleMax: number,
  formula: ConversionFormula,
  customMultiplier?: number,
): CalcResult<ConversionResult> {
  if (!isFiniteNum(cgpa) || !isFiniteNum(scaleMax)) return { ok: false, error: "notNumbers" };
  if (scaleMax > 1000) return { ok: false, error: "tooLarge" };
  if (scaleMax <= 0) return { ok: false, error: "pointsOutOfRange" };
  if (cgpa < 0 || cgpa > scaleMax) return { ok: false, error: "cgpaOutOfRange" };
  const gate = conversionGate(scaleMax, formula, customMultiplier);
  if (gate) return { ok: false, error: gate };
  let percentage: number;
  switch (formula) {
    case "times10":
      percentage = cgpa * 10;
      break;
    case "cbse95":
      percentage = cgpa * 9.5;
      break;
    case "minus075":
      percentage = (cgpa - 0.75) * 10;
      break;
    case "minus05":
      percentage = (cgpa - 0.5) * 10;
      break;
    case "proportion":
      percentage = (cgpa / scaleMax) * 100;
      break;
    case "customMultiplier":
      percentage = cgpa * (customMultiplier as number);
      break;
    default:
      return { ok: false, error: "noConversionRule" };
  }
  percentage = Math.min(100, Math.max(0, percentage));
  return {
    ok: true,
    result: { percentage: round2(percentage), isEstimate: formula !== "times10", formula, scaleMax },
  };
}

export function convertPercentageToCgpa(
  percentage: number,
  scaleMax: number,
  formula: ConversionFormula,
  customMultiplier?: number,
): CalcResult<PercentageConversionResult> {
  if (!isFiniteNum(percentage) || !isFiniteNum(scaleMax)) return { ok: false, error: "notNumbers" };
  if (scaleMax > 1000) return { ok: false, error: "tooLarge" };
  if (scaleMax <= 0) return { ok: false, error: "pointsOutOfRange" };
  if (percentage < 0 || percentage > 100) return { ok: false, error: "percentageOutOfRange" };
  const gate = conversionGate(scaleMax, formula, customMultiplier);
  if (gate) return { ok: false, error: gate };
  let cgpa: number;
  switch (formula) {
    case "times10":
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
    case "proportion":
      cgpa = (percentage / 100) * scaleMax;
      break;
    case "customMultiplier":
      cgpa = percentage / (customMultiplier as number);
      break;
    default:
      return { ok: false, error: "noConversionRule" };
  }
  cgpa = Math.min(scaleMax, Math.max(0, cgpa));
  return {
    ok: true,
    result: { cgpa: round2(cgpa), isEstimate: formula !== "times10", formula, scaleMax },
  };
}

/* ---------------- Percentage -> grade points via a table ---------------- */

export interface GradeTableRow {
  minPercent: number;
  points: number;
  letter: string;
}

/**
 * One common 4.0 table. Universities differ — the table is an
 * editable starting point and every result is an estimate.
 */
export const COMMON_GRADE_TABLE_4: GradeTableRow[] = [
  { minPercent: 90, points: 4, letter: "A" },
  { minPercent: 80, points: 3, letter: "B" },
  { minPercent: 70, points: 2, letter: "C" },
  { minPercent: 60, points: 1, letter: "D" },
  { minPercent: 0, points: 0, letter: "F" },
];

export function percentageToGradePoints(
  percentage: number,
  table: GradeTableRow[],
  maxPoints: number,
): CalcResult<{ points: number; letter: string; isEstimate: true }> {
  if (!isFiniteNum(percentage) || !isFiniteNum(maxPoints)) return { ok: false, error: "notNumbers" };
  if (maxPoints > 1000) return { ok: false, error: "tooLarge" };
  if (maxPoints <= 0) return { ok: false, error: "pointsOutOfRange" };
  if (percentage < 0 || percentage > 100) return { ok: false, error: "percentageOutOfRange" };
  if (table.length === 0) return { ok: false, error: "noRows" };
  if (table.length > MAX_ROWS) return { ok: false, error: "tooManyRows" };
  for (const row of table) {
    if (!isFiniteNum(row.minPercent) || !isFiniteNum(row.points)) return { ok: false, error: "notNumbers" };
    if (row.minPercent < 0 || row.minPercent > 100) return { ok: false, error: "marksOutOfRange" };
    if (row.points < 0 || row.points > maxPoints) return { ok: false, error: "pointsOutOfRange" };
  }
  const sorted = [...table].sort((a, b) => b.minPercent - a.minPercent);
  const row = sorted.find((r) => percentage >= r.minPercent);
  // Below every row (no 0% row in the table): no points, F.
  if (!row) return { ok: true, result: { points: 0, letter: "F", isEstimate: true } };
  return { ok: true, result: { points: row.points, letter: row.letter, isEstimate: true } };
}

/* ---------------- Previous CGPA + current semester ---------------- */

export function previousPlusCurrent(
  previousCgpa: number,
  previousCredits: number,
  currentGpa: number,
  currentCredits: number,
  maxGpa: number,
): CalcResult<WeightedResult & { improvement: number }> {
  if (![previousCgpa, previousCredits, currentGpa, currentCredits, maxGpa].every(isFiniteNum))
    return { ok: false, error: "notNumbers" };
  // previousCredits is completed-credits-like, so it gets the
  // larger completed cap; the single current term gets 1000.
  if (maxGpa > 1000 || previousCredits > 10000 || currentCredits > 1000)
    return { ok: false, error: "tooLarge" };
  if (maxGpa <= 0) return { ok: false, error: "pointsOutOfRange" };
  if (previousCgpa < 0 || previousCgpa > maxGpa) return { ok: false, error: "cgpaOutOfRange" };
  if (currentGpa < 0 || currentGpa > maxGpa) return { ok: false, error: "pointsOutOfRange" };
  if (previousCredits <= 0 || currentCredits <= 0) return { ok: false, error: "creditsMustBePositive" };
  const totalCredits = previousCredits + currentCredits;
  const totalPoints = previousCgpa * previousCredits + currentGpa * currentCredits;
  const gpa = totalPoints / totalCredits;
  return {
    ok: true,
    result: {
      gpa: round2(gpa),
      totalCredits: round2(totalCredits),
      totalPoints: round2(totalPoints),
      rowCount: 2,
      improvement: round2(gpa - previousCgpa),
    },
  };
}

/* ---------------- Target plan over remaining semesters ---------------- */

export interface TargetPlanResult {
  /** GPA needed next semester alone to hit the target immediately. */
  requiredNextAloneGpa: number;
  /** GPA needed every remaining semester (spread evenly). */
  requiredAverageGpa: number;
  possible: boolean;
  /** Final CGPA if maxGpa is scored every remaining semester. */
  maxAchievableCgpa: number;
  totalRemainingCredits: number;
  plan: { semester: number; credits: number; neededGpa: number; projectedCgpa: number }[];
}

export function targetPlan(
  currentCgpa: number,
  completedCredits: number,
  target: number,
  remainingSemesters: number,
  creditsPerSemester: number,
  maxGpa: number,
): CalcResult<TargetPlanResult> {
  if (![currentCgpa, completedCredits, target, remainingSemesters, creditsPerSemester, maxGpa].every(isFiniteNum))
    return { ok: false, error: "notNumbers" };
  if (maxGpa > 1000 || completedCredits > 10000 || creditsPerSemester > 1000)
    return { ok: false, error: "tooLarge" };
  if (maxGpa <= 0 || currentCgpa < 0 || currentCgpa > maxGpa) return { ok: false, error: "cgpaOutOfRange" };
  if (target < 0 || target > maxGpa) return { ok: false, error: "targetOutOfRange" };
  if (completedCredits < 0 || creditsPerSemester <= 0) return { ok: false, error: "creditsMustBePositive" };
  if (!Number.isInteger(remainingSemesters) || remainingSemesters < 1 || remainingSemesters > 20)
    return { ok: false, error: "invalidSemesters" };

  const totalRemainingCredits = remainingSemesters * creditsPerSemester;
  const requiredAverage =
    (target * (completedCredits + totalRemainingCredits) - currentCgpa * completedCredits) /
    totalRemainingCredits;
  const requiredNextAlone =
    (target * (completedCredits + creditsPerSemester) - currentCgpa * completedCredits) /
    creditsPerSemester;
  const maxAchievable =
    (currentCgpa * completedCredits + maxGpa * totalRemainingCredits) /
    (completedCredits + totalRemainingCredits);

  // Display GPA is clamped to the scale; projections use the
  // unrounded clamped value so a possible plan lands on target.
  const neededEach = Math.min(Math.max(requiredAverage, 0), maxGpa);
  const plan = Array.from({ length: remainingSemesters }, (_, i) => {
    const creditsSoFar = (i + 1) * creditsPerSemester;
    const projected =
      (currentCgpa * completedCredits + neededEach * creditsSoFar) / (completedCredits + creditsSoFar);
    return {
      semester: i + 1,
      credits: round2(creditsPerSemester),
      neededGpa: round2(neededEach),
      projectedCgpa: round2(projected),
    };
  });

  return {
    ok: true,
    result: {
      // Already above target: required GPA floors at 0, never negative.
      requiredNextAloneGpa: round2(Math.max(0, requiredNextAlone)),
      requiredAverageGpa: round2(Math.max(0, requiredAverage)),
      // Decided on the unrounded figure: never mark an
      // impossible target as possible through rounding.
      possible: requiredAverage <= maxGpa,
      maxAchievableCgpa: round2(maxAchievable),
      totalRemainingCredits: round2(totalRemainingCredits),
      plan,
    },
  };
}

/* ---------------- Weighted grade components ---------------- */

export interface GradeComponent {
  name: string;
  scorePercent: number;
  weight: number;
}

export function weightedGrade(
  components: GradeComponent[],
): CalcResult<{ percentage: number; grade: string; passed: boolean; totalWeight: number; points4: number }> {
  if (components.length === 0) return { ok: false, error: "noRows" };
  if (components.length > MAX_ROWS) return { ok: false, error: "tooManyRows" };
  let totalWeight = 0;
  let weightedSum = 0;
  for (const c of components) {
    if (!isFiniteNum(c.scorePercent) || !isFiniteNum(c.weight)) return { ok: false, error: "notNumbers" };
    if (c.scorePercent < 0 || c.scorePercent > 100) return { ok: false, error: "marksOutOfRange" };
    if (c.weight <= 0) return { ok: false, error: "weightsMustSum100" };
    totalWeight += c.weight;
    weightedSum += c.scorePercent * c.weight;
  }
  if (Math.abs(totalWeight - 100) > 0.01 + 1e-9) return { ok: false, error: "weightsMustSum100" };
  const percentage = round2(weightedSum / 100);
  const band = GRADE_BANDS.find((b) => percentage >= b.minPercent);
  const points = percentageToGradePoints(percentage, COMMON_GRADE_TABLE_4, 4);
  return {
    ok: true,
    result: {
      percentage,
      grade: band ? band.grade : "Fail",
      passed: Boolean(band),
      totalWeight: round2(totalWeight),
      points4: points.ok ? points.result.points : 0,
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
