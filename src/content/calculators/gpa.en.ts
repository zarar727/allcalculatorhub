import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * GPA Calculator page content (English).
 * All figures below are verified by tests in tests/gpa.test.ts.
 * Five scales: 4.0 (US), 5.0 (Bangladesh, school level), 10.0 (India
 * UGC CGPA) and plain percentage. The page states clearly that
 * some schools use a different scale.
 */
export const gpaContent: CalculatorContent = {
  slug: "gpa-calculator",
  title: "GPA Calculator",
  description: "Free GPA calculator: enter courses, grades and credit hours for your weighted GPA on 4.0, 5.0, 10.0 or percentage scales. No sign-up.",
  formula:
    "Each grade is worth a number of grade points on the scale you pick — for example, on the 4.0 scale A = 4.0, B = 3.0, C = 2.0, D = 1.0, F = 0. Multiply each grade's points by that course's credit hours, add all the results together, then divide by the total credit hours. On the Percentage scale your marks are averaged the same way. Courses with 0 credits do not count. Always check your own school's rules if your GPA is official.",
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
        "Each grade is worth points on the scale you pick — on the 4.0 scale A is 4.0, B is 3.0, C is 2.0, D is 1.0 and F is 0. Multiply each grade's points by the course's credit hours, add the results, and divide by the total credit hours.",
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
        "Pick your school's scale at the top of the form: 4.0 (US), 5.0 (Bangladesh, school level), 10.0 (India CGPA), plain percentage, or percentage (Pakistan, with board divisions). Bangladesh board results also use a 4th-subject bonus and an F rule that this calculator does not apply, universities set their own marks bands for the 10-point scale, and grade points can be edited if your university gives a letter different points — so always check your school's rules for an official GPA.",
    },
    {
      question: "Is my grade information saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your grades and credits are never sent to a server, stored, or shared.",
    },
  ],
  related: [
    "cgpa-calculator",
    "marks-percentage-calculator",
    "percentage-calculator",
    "age-calculator",
    "scientific-calculator",
    "date-calculator",
  ],
};
