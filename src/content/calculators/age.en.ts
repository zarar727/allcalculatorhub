import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Age Calculator page content (English).
 * Content lives apart from components so a future language is a new
 * file (age.hi.ts, age.ur.ts) — never a component edit.
 * All figures below are verified by tests in tests/age.test.ts.
 */
export const ageContent: CalculatorContent = {
  slug: "age-calculator",
  title: "Age Calculator",
  seoTitle: "Age Calculator – Exact Age from Date of Birth",
  description: "Free age calculator: enter your date of birth for your exact age in years, months and days, total days lived and next birthday. No sign-up.",
  formula:
    "Age is the difference between two calendar dates — counted in full years first, then full months, then the remaining days. Leap years are handled with real calendar dates, so 29 February birthdays are counted correctly. A person born on 29 February is observed on 28 February in non-leap years.",
  formulaCode: 'Age = "age at" date − date of birth',
  workedExample: {
    heading: "Worked example",
    input: "Born: 1 January 2000 · Age at: 1 January 2026",
    result: "2026 − 2000 = 26 years, 0 months, 0 days · Total days lived: 9,497 days",
  },
  faqs: [
    {
      question: "How old am I today?",
      answer:
        "Enter your date of birth above and press “Calculate my age”. You will get your age in years, months and days, as of today.",
    },
    {
      question: "Can I calculate my age on a future date?",
      answer:
        "Yes. Change “Calculate age at” to any date — for example, your age on your next birthday, or on 1 January 2030.",
    },
    {
      question: "Does it handle leap years and 29 February birthdays?",
      answer:
        "Yes. The calculation uses real calendar dates, so leap years are counted correctly. If you were born on 29 February, your birthday is shown on 28 February in years that are not leap years.",
    },
    {
      question: "Is my date of birth saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your date of birth is never sent to a server, stored, or shared.",
    },
    {
      question: "How is my zodiac sign worked out?",
      answer:
        "Your zodiac sign is based on your birth date — for example, 1 January is Capricorn, 19 February is Pisces, and 21 March is Aries.",
    },
  ],
  guide: [
    {
      heading: "How your exact age is counted, step by step",
      paragraphs: [
        "Your age is the distance between two calendar dates: the day you were born and the day you are asking about. It is counted in a fixed order — first the full years you have completed, then the full months since your last birthday, then the leftover days. That is why the answer shows years, months and days together, not just a number of years.",
        "Take a person born on 15 March 2000, and ask for the age on 10 June 2026. The last birthday was 15 March 2026, so 26 full years are complete. From 15 March to 15 May is 2 full months, and from 15 May to 10 June is 26 more days. The exact age is 26 years, 2 months and 26 days. Type your date of birth above and the calculator does this counting for you; the second date starts as today, but you can change it to any date — an exam day, an application closing date, or your next birthday.",
      ],
    },
    {
      heading: "Worked examples people actually need",
      paragraphs: [
        "A child born on 10 January 2020 is exactly 6 years and 6 months old on 10 July 2026, with no leftover days, because both dates fall on the 10th. Schools often ask for age in this exact form, and a few days can decide which class a child joins, so the months and days matter as much as the years.",
        "When this year's birthday has not arrived yet, simply subtracting the years gives the wrong answer. A person born on 20 November 1998 might subtract 1998 from 2026 and say 28, but on 10 February 2026 the November birthday is still months away. The correct age that day is 27 years, 2 months and 21 days. The calculator also shows total days lived: a person born on 1 January 2000 had lived exactly 9,497 days on 1 January 2026, including every leap day in between, plus total months, total weeks, the weekday of birth, zodiac sign and next birthday.",
      ],
    },
    {
      heading: "Leap years, 29 February and month-end birthdays",
      paragraphs: [
        "About one year in four is a leap year, with 29 days in February instead of 28, and those extra days are always included here because real calendar dates are used. A person born on 29 February 2000 turns 24 on 29 February 2024. In a year with no 29 February, this page treats 28 February as the birthday, so that person is exactly 25 on 28 February 2025 and 25 years and 1 day on 1 March 2025.",
        "Birthdays on the 31st need the same care, because not every month has 31 days. A person born on 31 January 2000 is 26 years, 1 month and 1 day old on 1 March 2026: the monthly anniversary falls on 28 February, the last day of that shorter month, and one more day reaches 1 March. The days part of an age therefore never drops below zero, and no month is treated as 30 days when it is not.",
      ],
    },
    {
      heading: "Common mistakes that change your age",
      paragraphs: [
        "The most common mistake is subtracting the birth year from the current year and stopping there. That only works after your birthday has passed this year; before it, you look one year older than you are. The second mistake is swapping the day and month when typing: 5 August and 8 May are very different birthdays, so check your identity card or birth certificate first.",
        "Another confusion is completed age against running age. A person born on 5 August 2008 is still 17 on 4 August 2026 — exactly 17 years, 11 months and 30 days — and turns 18 only on 5 August 2026. If a job, exam or licence sets a minimum age, that one day decides, so put the application closing date as the second date and do not round the answer up. If your birth date was recorded in a different calendar, convert it first. Your date of birth stays in your browser and is never sent anywhere.",
      ],
    },
  ],
  related: [
    "date-calculator",
    "percentage-calculator",
    "marks-percentage-calculator",
    "bmi-calculator",
    "gpa-calculator",
    "salary-calculator",
  ],
};
