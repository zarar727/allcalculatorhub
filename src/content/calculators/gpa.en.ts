import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * GPA Calculator page content (English).
 * All figures below are verified by tests in tests/gpa.test.ts.
 * The scale is the standard 4.0 scale; the page states clearly
 * that some schools use a different scale.
 */
export const gpaContent: CalculatorContent = {
  slug: "gpa-calculator",
  title: "GPA Calculator",
  description: "Free GPA calculator: enter your courses, grades and credit hours for your weighted GPA on the 4.0 scale. No sign-up.",
  formula:
    "Each letter grade is worth a number of grade points on the standard 4.0 scale (A = 4.0, B = 3.0, C = 2.0, D = 1.0, F = 0). Multiply each grade's points by that course's credit hours, add all the results together, then divide by the total credit hours. Courses with 0 credits do not count. This is the standard 4.0 scale used by many schools; some schools use a different scale, so always check your own school's rules if your GPA is official.",
  formulaCode: "GPA = Σ(grade points × credits) ÷ Σ(credits)",
  workedExample: {
    heading: "Worked example",
    input: "A (4.0) × 3 credits · B (3.0) × 3 credits · C (2.0) × 4 credits",
    result: "(12 + 9 + 8) ÷ 10 credits = 2.90 GPA",
  },
  faqs: [
    {
      question: "How is GPA calculated?",
      answer:
        "Each grade is worth points on the 4.0 scale — A is 4.0, B is 3.0, C is 2.0, D is 1.0 and F is 0. Multiply each grade's points by the course's credit hours, add the results, and divide by the total credit hours.",
    },
    {
      question: "What is the difference between weighted and unweighted GPA?",
      answer:
        "This calculator gives a weighted GPA: courses with more credit hours count more. An unweighted GPA would give every course the same weight, whatever its credits. Most schools use the weighted method shown here.",
    },
    {
      question: "Does a course with 0 credits count towards my GPA?",
      answer:
        "No. A course with 0 credits adds 0 points and 0 credits, so it does not change the result. Enter at least one course with credits above 0.",
    },
    {
      question: "What if my school uses a different grading scale?",
      answer:
        "This calculator uses the standard 4.0 scale (A = 4.0, A− = 3.7, B+ = 3.3, and so on). Some schools use a different scale — for example, A = 4.0 but no plus or minus grades. If your school's scale differs, its official GPA may differ from this result.",
    },
    {
      question: "Is my grade information saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your grades and credits are never sent to a server, stored, or shared.",
    },
  ],
  related: ["percentage-calculator", "age-calculator", "salary-calculator", "date-calculator"],
};
