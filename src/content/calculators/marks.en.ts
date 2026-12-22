import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Marks Percentage Calculator page content (English).
 * Guide + FAQs together are 800–1200 words, written so a student
 * holding a result card understands every line. All figures are
 * verified by tests in tests/marks.test.ts.
 */
export const marksContent: CalculatorContent = {
  slug: "marks-percentage-calculator",
  title: "Marks Percentage Calculator",
  description:
    "Free marks percentage calculator: enter obtained marks and total marks for your percentage and grade — matric, inter, board and subject-wise. No sign-up.",
  formula:
    "Divide the marks you got by the total marks, then multiply by 100. For example, 850 marks out of 1100: 850 ÷ 1100 = 0.7727, and 0.7727 × 100 = 77.27%. That is your percentage. On the Pakistan board scale 77.27% is Grade A and First Division.",
  formulaCode: "Percentage = (Marks you got ÷ Total marks) × 100",
  workedExample: {
    heading: "Worked example",
    input: "850 marks out of 1100 (matric / inter board total)",
    result: "850 ÷ 1100 × 100 = 77.27% — Grade A, First Division",
  },
  guide: [
    {
      heading: "How to calculate marks percentage, step by step",
      paragraphs: [
        "Your result card shows two numbers: the marks you got and the total marks. The percentage simply tells you how much of the total you achieved, written out of 100. To find it, divide the marks you got by the total marks, then multiply the answer by 100. That is the whole method — there is nothing else hidden in it.",
        "Take a common board result: 850 marks out of 1100. First divide: 850 ÷ 1100 = 0.7727. Then multiply by 100: 0.7727 × 100 = 77.27. So the percentage is 77.27%. On the Pakistan board scale that is Grade A, and because it is above 60% it is also First Division. The calculator above does these two steps for you the moment you type your marks, and it also tells you how many more marks the next grade needed — for 850 out of 1100, Grade A1 needed 880 marks, so 30 more marks.",
        "If your result card lists every subject separately, use the “Subject by subject” mode above. Type each subject's marks and its total; the calculator adds everything itself and shows each subject's percentage as well as your overall percentage. You never need to add the marks by hand or guess the grand total.",
      ],
    },
    {
      heading: "Board examples students actually search for",
      paragraphs: [
        "Matric and Inter boards in Pakistan usually have a total of 1100 marks. A student with 920 out of 1100 has 920 ÷ 1100 × 100 = 83.64%, which is Grade A1 — the top grade on the Pakistan board scale, because A1 starts at 80%. The A1 boundary itself is worth remembering: 80% of 1100 is exactly 880 marks, so 880 or more is A1 and 879 is Grade A.",
        "Not every exam is out of 1100. Many school and board exams total 600, 550, 500 or 100 marks. The method never changes: 450 out of 600 is 450 ÷ 600 × 100 = 75%, Grade A. A single subject paper of 85 out of 100 is simply 85%. Subject-wise, if you scored 85, 88, 92, 80 and 80 in five subjects of 100 marks each, your total is 425 out of 500, and 425 ÷ 500 × 100 = 85% overall — Grade A1, even though two subjects were at 80%.",
        "Keep two decimal places when you write your percentage on an admission form, for example 77.27% and not just 77%. Colleges often have cut-offs like 75% or 80%, and rounding your percentage up or down by yourself can put you on the wrong side of a cut-off. Write the exact figure the calculator shows.",
      ],
    },
    {
      heading: "Grade, division and pass marks",
      paragraphs: [
        "On the standard Pakistan board scale, Grade A1 starts at 80%, A at 70%, B at 60%, C at 50%, D at 40% and E at 33%. Below 33% is a fail. Divisions are simpler: First Division is 60% or more, Second Division is 45% or more, and Third Division is 33% or more. So a student at 77.27% holds both Grade A and First Division, while a student at 58% holds Grade C and Second Division.",
        "Boards are not all the same. Some boards have introduced newer A++ and A+ grades above A1, and in India CBSE and ICSE students mostly talk in plain percentage. That is why this page labels the grade clearly as the Pakistan board scale. Use the percentage everywhere — it is exact — and treat the grade as a guide. For admission or a job, your own board's rule is always final.",
      ],
    },
    {
      heading: "Common mistakes that change your percentage",
      paragraphs: [
        "The most common mistake is forgetting practical marks. If your total includes practicals, they must be in both numbers: the marks you got and the total marks. Leaving practicals out of one side gives a wrong percentage. The second mistake is averaging subject percentages when subjects have different totals — a subject out of 200 must count more than a subject out of 50, which is why adding the marks first, as the subject mode does, is the safe way.",
        "Finally, check you typed the grand total, not one paper's total. Writing 850 out of 100 gives an impossible answer, and this calculator will stop you with a plain message instead of showing a wrong percentage. For a percentage that is not about marks — a discount, a tip, a price change — use our Percentage Calculator, and for university grade points use the GPA Calculator.",
      ],
    },
  ],
  faqs: [
    {
      question: "How do I calculate the percentage of my marks?",
      answer:
        "Divide the marks you got by the total marks and multiply by 100. For example, 850 out of 1100 is 850 ÷ 1100 × 100 = 77.27%. Type your two numbers in the calculator above and it does this instantly, with your grade and division.",
    },
    {
      question: "How do I calculate marks percentage subject wise?",
      answer:
        "Add the marks of all subjects together, add the total marks of all subjects together, then divide and multiply by 100. Do not average the subject percentages unless every subject has the same total. The “Subject by subject” mode above adds everything for you and shows each subject's percentage too.",
    },
    {
      question: "What percentage is 850 out of 1100?",
      answer:
        "850 out of 1100 is 77.27%. On the Pakistan board scale that is Grade A and First Division. Grade A1 would have needed 880 marks, so 30 more marks.",
    },
    {
      question: "How many marks do I need for A1 grade in 1100?",
      answer:
        "A1 starts at 80%. 80% of 1100 is 880 marks, so you need 880 or more out of 1100 for Grade A1. For any other total, multiply the total by 0.80 — for 600 total marks, A1 needs 480.",
    },
    {
      question: "What is First Division percentage?",
      answer:
        "First Division is 60% or more. Second Division is 45% or more, Third Division is 33% or more, and below 33% is a fail on the Pakistan board scale.",
    },
    {
      question: "What are the pass marks in percentage?",
      answer:
        "On the Pakistan board scale you pass at 33% — that is Grade E. For example, 33 out of 100 passes and 32 fails. Some schools and universities set a higher pass mark, so check your own institution's rule.",
    },
    {
      question: "Is my marks data saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your marks are never sent to a server, stored, or shared.",
    },
  ],
  related: [
    "percentage-calculator",
    "gpa-calculator",
    "age-calculator",
    "date-calculator",
  ],
};
