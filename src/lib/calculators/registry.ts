import type { CalculatorMeta, Category, CategoryId } from "./types";

/**
 * The single source of truth for every calculator on the site.
 * Adding a calculator = one entry here (+ its content file + its
 * page). The homepage, search box, sitemap and related-links all
 * read from this registry — nothing is hardcoded in two places.
 *
 * All 16 calculators are live (CGPA added 2026-12-25, pending
 * owner approval before deploy).
 * The Mortgage Calculator was merged into the Loan Calculator
 * as its "Home loan" mode; /en/mortgage-calculator redirects there. Any future entry
 * labelled "coming soon" has no page yet; the UI must never
 * present a coming-soon entry as a working calculator.
 */

export const categories: Category[] = [
  {
    id: "age-date",
    title: "Age & Date",
    description: "Age, birthdays and dates between two days.",
  },
  {
    id: "everyday-maths",
    title: "Everyday Maths",
    description: "Percentages, discounts and marks — the sums you do every day.",
  },
  {
    id: "health",
    title: "Health",
    description: "Body measurements and everyday health screening numbers.",
  },
  {
    id: "finance",
    title: "Finance",
    description: "Loans, interest, mortgages and take-home pay.",
  },
];

export const calculators: CalculatorMeta[] = [
  {
    slug: "age-calculator",
    category: "age-date",
    status: "live",
    title: "Age Calculator",
    description:
      "How old are you, exactly? Your age in years, months and days, total days lived, birth weekday, zodiac sign and next birthday.",
    keywords: ["age", "birthday", "how old", "date of birth", "dob", "zodiac"],
  },
  {
    slug: "percentage-calculator",
    category: "everyday-maths",
    status: "live",
    title: "Percentage Calculator",
    description: "What is X% of Y, X as a percentage of Y, and percentage increase or decrease.",
    keywords: ["percentage", "percent", "discount", "marks", "tip", "increase", "decrease"],
  },
  {
    slug: "bmi-calculator",
    category: "health",
    status: "live",
    title: "BMI Calculator",
    description: "Body Mass Index from height and weight, with the healthy weight range.",
    keywords: ["bmi", "body mass index", "weight", "height", "healthy weight"],
  },
  {
    slug: "loan-calculator",
    category: "finance",
    status: "live",
    title: "Loan / EMI Calculator",
    description: "Monthly EMI, total interest and total payment for personal, car and home loans.",
    keywords: ["loan", "emi", "mortgage", "interest", "monthly payment", "car loan", "home loan"],
  },
  {
    slug: "compound-interest-calculator",
    category: "finance",
    status: "live",
    title: "Compound Interest Calculator",
    description: "How savings grow over time, with a year-by-year growth table.",
    keywords: ["compound interest", "savings", "investment", "growth", "interest"],
  },
  {
    slug: "discount-calculator",
    category: "everyday-maths",
    status: "live",
    title: "Discount Calculator",
    description: "Sale price after a discount, and how much you save.",
    keywords: ["discount", "sale", "off", "price", "save"],
  },
  {
    slug: "gpa-calculator",
    category: "everyday-maths",
    status: "live",
    title: "GPA Calculator",
    description: "Grade point average from your courses, credits and grades.",
    keywords: ["gpa", "grade", "marks", "cgpa", "school", "university"],
  },
  {
    slug: "date-calculator",
    category: "age-date",
    status: "live",
    title: "Date Calculator",
    description: "Days between two dates, and what date it will be in any number of days.",
    keywords: ["date", "days between", "countdown", "calendar", "difference"],
  },
  {
    slug: "scientific-calculator",
    category: "everyday-maths",
    status: "live",
    title: "Scientific Calculator",
    description: "Basic and scientific calculator in one: arithmetic, sin/cos/tan, powers, roots, logs and memory.",
    keywords: ["scientific calculator", "calculator", "sin", "cos", "tan", "log", "square root", "power"],
  },
  {
    slug: "unit-converter",
    category: "everyday-maths",
    status: "live",
    title: "Unit Converter",
    description: "Convert length, weight, temperature and volume between metric and imperial units.",
    keywords: ["unit converter", "unit calculator", "convert", "cm to inches", "kg to pounds", "celsius to fahrenheit", "litres to gallons"],
  },
  {
    slug: "vat-gst-calculator",
    category: "finance",
    status: "live",
    title: "VAT / GST Calculator",
    description: "Add VAT or GST to a price, or extract the tax already included in a price, at any rate you enter.",
    keywords: ["vat", "gst", "tax calculator", "add vat", "extract vat", "sales tax"],
  },
  {
    slug: "zakat-calculator",
    category: "finance",
    status: "live",
    title: "Zakat Calculator",
    description: "Zakat is 2.5% of your zakatable wealth when it reaches the nisab you enter.",
    keywords: ["zakat", "zakat calculator", "nisab", "islamic", "charity"],
  },
  {
    slug: "bill-split-calculator",
    category: "everyday-maths",
    status: "live",
    title: "Bill Split Calculator",
    description: "Split a bill with tip between friends — each person's share, tip included.",
    keywords: ["bill split", "split bill", "tip calculator", "share", "restaurant bill"],
  },
  {
    slug: "marks-percentage-calculator",
    category: "everyday-maths",
    status: "live",
    title: "Marks Percentage Calculator",
    description:
      "Your marks as a percentage with grade — obtained marks out of total marks, subject-wise or all subjects together.",
    keywords: ["marks percentage", "marks", "percentage of marks", "board result", "matric", "inter", "grade", "subject wise", "result percentage"],
  },
  {
    slug: "cgpa-calculator",
    category: "everyday-maths",
    status: "live",
    title: "CGPA Calculator",
    description:
      "CGPA to percentage, semester GPA, CGPA from semesters, percentage to GPA, target CGPA and repeat-course improvement.",
    keywords: ["cgpa", "cgpa to percentage", "gpa to percentage", "semester gpa", "target cgpa", "grade", "university", "student"],
  },
  {
    slug: "salary-calculator",
    category: "finance",
    status: "live",
    title: "Salary Calculator",
    description: "Gross salary broken down into monthly, weekly, daily and hourly pay. No tax is deducted.",
    keywords: ["salary", "pay", "take home", "hourly", "wage", "income"],
  },
];

export function getCalculator(slug: string): CalculatorMeta | undefined {
  return calculators.find((c) => c.slug === slug);
}

export function getLiveCalculators(): CalculatorMeta[] {
  return calculators.filter((c) => c.status === "live");
}

export function getCalculatorsByCategory(category: CategoryId): CalculatorMeta[] {
  return calculators.filter((c) => c.category === category);
}

export function getCategory(id: CategoryId): Category {
  return categories.find((c) => c.id === id) ?? categories[0];
}

/** Case-insensitive search across titles, descriptions and keywords.
 * Generic over the list, so the header and hero search boxes can
 * search a LOCALISED list (translated titles) with the same rules
 * as the English registry list. */
export function searchItems<T extends Pick<CalculatorMeta, "title" | "description" | "keywords">>(
  items: T[],
  query: string,
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter((c) => {
    const haystack = [c.title, c.description, ...c.keywords].join(" ").toLowerCase();
    return q.split(/\s+/).every((word) => haystack.includes(word));
  });
}

export function searchCalculators(query: string): CalculatorMeta[] {
  return searchItems(calculators, query);
}
