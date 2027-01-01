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
  seoTitle: "GPA Calculator – Weighted Grade Point Average",
  description: "Free GPA calculator: enter courses, grades and credit hours for your weighted GPA on 4.0, 5.0, 10.0 or percentage scales. No sign-up.",
  formula:
    "Each grade is worth a number of grade points on the scale you pick — for example, on the 4.0 scale A = 4.0, B = 3.0, C = 2.0, D = 1.0, F = 0. Multiply each grade's points by that course's credit hours, add all the results together, then divide by the total credit hours. On the Percentage scale your marks are averaged the same way. Courses with 0 credits do not count. Always check your own school's rules if your GPA is official.",
  formulaCode: "GPA = Σ(grade points × credits) ÷ Σ(credits)",
  workedExample: {
    heading: "Worked example",
    input: "A (4.0) × 3 credits · B (3.0) × 3 credits · C (2.0) × 4 credits",
    result: "(12 + 9 + 8) ÷ 10 credits = 2.90 GPA",
  },
  guide: [
    { heading: "What GPA actually measures", paragraphs: [
      "GPA — Grade Point Average — turns your course grades into one number. Each grade is worth points on a scale: on the common 4.0 scale, A is 4.0, B is 3.0, C is 2.0, D is 1.0 and F is 0. Courses with more credit hours count more, because they represent more study time.",
      "For example, an A in a 3-credit course, a B in a 3-credit course and a C in a 4-credit course give (12 + 9 + 8) ÷ 10 credits = 2.90. That single number is what schools and employers compare, which is why getting the weighting right matters.",
    ] },
    { heading: "Why credit hours change everything", paragraphs: [
      "A simple average of grades treats every course as equal, but GPA does not. An A in a 1-credit course and a C in a 4-credit course average to (4 + 8) ÷ 5 = 2.40 — much closer to the C, because the C course carries four times the weight. A plain average of 4.0 and 2.0 would wrongly say 3.0.",
      "The lesson for students: a weak grade in a high-credit course hurts more than the same grade in a small course, and improving a high-credit course lifts your GPA fastest. When you plan your effort, look at credit hours first.",
    ] },
    { heading: "Choosing the right scale", paragraphs: [
      "Schools around the world use different scales: 4.0 is common in the United States, 5.0 is used at school level in some countries such as Bangladesh, 10.0 is the CGPA scale used by many Indian universities, and some places average plain percentage marks. This calculator supports all of them — pick the scale your school uses.",
      "Never compare GPAs from different scales directly: 3.5 out of 4.0 and 8.5 out of 10 are both strong, but they are not the same number. If you need to convert between CGPA and percentage for a whole degree, the CGPA calculator on this site has dedicated modes for that.",
    ] },
    { heading: "Weighted, unweighted and official rules", paragraphs: [
      "Some schools give extra points for harder courses — an A in an advanced class might count as 5.0 on a 4.0 scale. That is called a weighted GPA. Other schools cap every course at the scale maximum, which is unweighted. The same grades can produce two different GPAs under the two systems.",
      "Because of this, always check your own school's rules if the GPA is for an official application, a scholarship or a transcript. This calculator follows the standard method — points times credits, divided by total credits — and courses with 0 credits do not count.",
    ] },
    { heading: "Planning your next term", paragraphs: [
      "Use the calculator before results day: enter the grades you expect and see where your GPA lands. Then change one grade at a time to see which course moves the average most — it is almost always a high-credit course where you are near a grade boundary.",
      "Small, steady improvements beat one perfect term followed by a collapse, because every term's credits stay in the average. Protect your high-credit courses first, and remember that a GPA is a summary of past terms, not a measure of what you can do next.",
    ] },
  ],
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
