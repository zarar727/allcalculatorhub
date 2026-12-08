import type { CalculatorMeta, Category, CategoryId } from "./types";

/**
 * The single source of truth for every calculator on the site.
 * Adding a calculator = one entry here (+ its content file + its
 * page). The homepage, search box, sitemap and related-links all
 * read from this registry — nothing is hardcoded in two places.
 *
 * All 10 calculators are live since Phase 2. Any future entry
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
    slug: "mortgage-calculator",
    category: "finance",
    status: "live",
    title: "Mortgage Calculator",
    description: "Compare 15-year and 30-year mortgages: monthly payment and total interest.",
    keywords: ["mortgage", "home loan", "house payment", "15 year", "30 year"],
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

/** Case-insensitive search across titles, descriptions and keywords. */
export function searchCalculators(query: string): CalculatorMeta[] {
  const q = query.trim().toLowerCase();
  if (!q) return calculators;
  return calculators.filter((c) => {
    const haystack = [c.title, c.description, ...c.keywords].join(" ").toLowerCase();
    return q.split(/\s+/).every((word) => haystack.includes(word));
  });
}
