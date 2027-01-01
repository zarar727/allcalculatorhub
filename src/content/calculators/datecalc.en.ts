import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Date Calculator page content (English).
 * All figures below are verified by tests in tests/datecalc.test.ts.
 */
export const dateContent: CalculatorContent = {
  slug: "date-calculator",
  title: "Date Calculator",
  seoTitle: "Date Calculator – Days Between Dates",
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
  guide: [
    {
      heading: "Counting the days between two dates, step by step",
      paragraphs: [
        "The days between two dates is the number of steps on the calendar from the first date to the second. From 1 January to 2 January is 1 day, and from a date to itself is 0 days. The starting day is not counted as a day already passed; each midnight you cross adds one. Deadlines, hotel nights and date differences are counted this way all over the world.",
        "From 1 January 2026 to 1 January 2027 there are 365 days, because 2026 is not a leap year. From 1 January 2024 to 1 January 2025 there are 366 days, because 29 February 2024 falls inside that stretch. A shorter check: 15 March 2026 to 15 June 2026 is 92 days — 31 days to 15 April, 30 to 15 May and 31 to 15 June — which is about 13.14 weeks. If the second date is earlier than the first, the answer is negative, meaning simply that the dates are in reverse order.",
      ],
    },
    {
      heading: "Adding or subtracting days, months and years",
      paragraphs: [
        "Sometimes you have one date and a number of days instead of two dates. Adding 90 days to 1 January 2026 gives 1 April 2026, a Wednesday: January gives 31 days, February 28 days in 2026 and March 31 days, and 31 plus 28 plus 31 is exactly 90. The weekday is shown with the result, so you can see at once if it lands on a weekend. Subtracting works in reverse: 30 days before 15 March 2026 is 13 February 2026, and a deadline 45 days after 1 September 2026 falls on 16 October 2026.",
        "Leap years change answers near the end of February: 28 February 2024 plus 2 days is 1 March 2024, because 29 February exists that year, while 28 February 2025 plus 2 days is 2 March 2025. Whole months and years can also be added or subtracted. Adding 1 month to 31 January 2026 gives 28 February 2026, because February has no 31st, so the result moves back to the last day of the month; in a leap year, 31 January 2024 plus 1 month gives 29 February 2024.",
      ],
    },
    {
      heading: "Working days, weekends and holidays",
      paragraphs: [
        "For office work, calendar days are often the wrong count. The working-days mode counts only days that are not weekend days, with the same rule as before: the first date counts if it is a working day, and the second date itself is not counted. You choose the weekend — Saturday and Sunday, Friday and Saturday, or Sunday only — because weekends differ from country to country.",
        "From Monday 5 January 2026 to Saturday 10 January 2026 there are 5 calendar days. With a Saturday and Sunday weekend, all 5 counted days, Monday to Friday, are working days. With a Friday and Saturday weekend, Friday is a weekend day, so the same stretch has only 4 working days. You can also add your own holidays: a holiday on a working day is removed from the count, while one already on a weekend changes nothing.",
      ],
    },
    {
      heading: "Common mistakes when counting days",
      paragraphs: [
        "The most common mistake is counting both the first and the last day. From 10 June to 12 June is 2 days, not 3, even though three calendar dates are touched. Think of hotel nights: arriving on 10 June and leaving on 12 June means 2 nights. Count both ends only if a form or office clearly asks you to include both dates, and then add 1 to the result shown here.",
        "The second mistake is assuming every month has 30 days: 90 days is not always exactly three months, because months have 28, 29, 30 or 31 days. The third is swapping day and month while typing, which can move a date by months. For a deadline, also check whether the last day is included and whether it falls on a weekend or holiday, since offices often move it to the next working day. This page gives the plain calendar answer; the rule of your office, school or court is final. Your dates stay in your browser.",
      ],
    },
  ],
  related: [
    "age-calculator",
    "gpa-calculator",
    "salary-calculator",
    "percentage-calculator",
    "marks-percentage-calculator",
    "loan-calculator",
  ],
};
