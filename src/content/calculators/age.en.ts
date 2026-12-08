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
  related: ["percentage-calculator", "bmi-calculator", "loan-calculator", "date-calculator"],
};
