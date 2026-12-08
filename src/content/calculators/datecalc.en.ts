import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Date Calculator page content (English).
 * All figures below are verified by tests in tests/datecalc.test.ts.
 */
export const dateContent: CalculatorContent = {
  slug: "date-calculator",
  title: "Date Calculator",
  description: "Free date calculator: count the days between two dates, or add or subtract days to find the resulting date. No sign-up.",
  formula:
    "Days between two dates is the number of days from the first date to the second — 1 January to 2 January is 1 day, and the same date twice is 0 days. The count is inclusive of the start date and exclusive of the end date, in the usual calendar sense. Adding days moves forward on the real calendar, so month lengths and leap years are handled correctly: 28 February 2024 plus 2 days is 1 March 2024, because 2024 is a leap year.",
  formulaCode: "Days between = second date − first date",
  workedExample: {
    heading: "Worked example",
    input: "From: 1 January 2026 · To: 1 January 2027",
    result: "365 days between the two dates (2026 is not a leap year)",
  },
  faqs: [
    {
      question: "How are the days between two dates counted?",
      answer:
        "The result is the number of days from the first date to the second. 1 January to 2 January is 1 day, and the same date twice is 0 days. If the second date is earlier than the first, the result is negative.",
    },
    {
      question: "Does it handle leap years?",
      answer:
        "Yes. The calculation uses real calendar dates, so leap years and month lengths are counted correctly — for example, 28 February 2024 plus 2 days is 1 March 2024, because 2024 is a leap year.",
    },
    {
      question: "Can I subtract days as well as add them?",
      answer:
        "Yes. Enter a negative number of days — for example, −30 — to find the date 30 days before your start date.",
    },
    {
      question: "What weekday will the resulting date be?",
      answer:
        "When you add or subtract days, the calculator shows the resulting date and the day of the week it falls on — for example, 1 March 2024 was a Friday.",
    },
    {
      question: "Are my dates saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your dates are never sent to a server, stored, or shared.",
    },
  ],
  related: ["age-calculator", "gpa-calculator", "salary-calculator", "percentage-calculator"],
};
