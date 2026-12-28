import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Percentage Calculator page content (English).
 * Content lives apart from components so a future language is a new
 * file — never a component edit.
 * All figures below are verified by tests in tests/percentage.test.ts.
 */
export const percentageContent: CalculatorContent = {
  slug: "percentage-calculator",
  title: "Percentage Calculator",
  seoTitle: "Percentage Calculator – % of a Number, Increase",
  description: "Free percentage calculator: percentage of a number, one number as a percentage of another, and percentage increase or decrease. No sign-up.",
  formula:
    "A percentage is a part out of 100. Think of 100 rupees: 20% of it is 20 rupees. To find a percentage of a number, divide the percentage by 100 and multiply by the number — 20% of 250 is 50. Everyday examples: a shirt costs 2,000 with 25% off, so you save 500 and pay 1,500. Marks of 45 out of 50 are 90%. If a price rises from 100 to 120, that is a 20% increase; if it falls from 120 to 96, that is a 20% decrease.",
  formulaCode: "20% of 250 = 50  ·  50 out of 250 = 20%  ·  100 to 120 = 20% increase",
  workedExample: {
    heading: "Worked example",
    input: "20% of 250 · 50 as a percentage of 250 · Change from 100 to 120",
    result: "20% of 250 = 50 · 50 is 20% of 250 · 100 → 120 is a +20% increase",
  },
  faqs: [
    {
      question: "How do I calculate a percentage of a number?",
      answer:
        "Divide the percentage by 100 and multiply by the number. For example, 20% of 250 is 50 — like a 20% discount on a 250 price, where you save 50. Use the “Find % of a number” mode above and the working is shown for you.",
    },
    {
      question: "How do I find what percentage one number is of another?",
      answer:
        "Divide the first number by the second and multiply by 100. For example, 50 out of 250 is 20%, and marks of 45 out of 50 are 90%. Use the “What % is it?” mode above.",
    },
    {
      question: "How do I work out a percentage increase or decrease?",
      answer:
        "See how much the number changed, divide that change by the old number and multiply by 100. For example, a price rising from 100 to 120 went up by 20, which is a 20% increase. A price falling from 120 to 96 went down by 24, which is a 20% decrease.",
    },
    {
      question: "What is the difference between a percent and a percentage point?",
      answer:
        "A percent is a relative change; a percentage point is the plain difference between two percentages. Going from 20% to 25% is a rise of 5 percentage points, but a 25% increase relative to 20%.",
    },
    {
      question: "Is my data saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your numbers are never sent to a server, stored, or shared.",
    },
  ],
  guide: [
    {
      heading: "What a percentage really means",
      paragraphs: [
        "Percentage means “out of 100”. When a shop says 20% off, it means 20 out of every 100 of the price is taken away. When a student scores 90%, it means 90 out of every 100 marks. Once you see percentage as “out of 100”, every percentage question becomes a simple division or multiplication, and the calculator above does it for you in three everyday ways: finding a percentage of a number, finding what percentage one number is of another, and finding a percentage increase or decrease.",
      ],
    },
    {
      heading: "Finding a percentage of a number",
      paragraphs: [
        "To find a percentage of a number, divide the percentage by 100, then multiply by the number. For example, 20% of 250: 20 ÷ 100 = 0.20, and 0.20 × 250 = 50. So 20% of 250 is 50. The same method works for any size: 15% of 800 is 15 ÷ 100 × 800 = 120.",
        "A quick mental shortcut helps in shops: 10% of any number is that number divided by 10, so 10% of 450 is 45. Half of that is 5%, which is 22.50, and adding them gives 15% of 450 = 45 + 22.50 = 67.50. You can build many percentages this way — 20% is double 10%, and 25% is simply one quarter, so 25% of 800 is 200.",
      ],
    },
    {
      heading: "What percentage is one number of another?",
      paragraphs: [
        "Divide the first number by the second number, then multiply by 100. If 50 students out of 250 earned top grades, that is 50 ÷ 250 × 100 = 20%. Marks work exactly the same way: 45 marks out of 50 is 45 ÷ 50 × 100 = 90%, and 425 out of 500 is 425 ÷ 500 × 100 = 85%. Always divide by the total — the whole amount — never by the part.",
      ],
    },
    {
      heading: "Percentage increase and decrease",
      paragraphs: [
        "First find how much the number changed, then divide that change by the old number and multiply by 100. If a price rises from 100 to 120, it changed by 20, and 20 ÷ 100 × 100 = 20%, a 20% increase. If the price then falls from 120 to 96, it changed by 24, and 24 ÷ 120 × 100 = 20%, a 20% decrease. Notice the dividing number is always the old number, the one you started from.",
        "Salary hikes use the same idea. A monthly salary of 50,000 with a 12% hike rises by 12 ÷ 100 × 50,000 = 6,000, so the new salary is 56,000. Working backwards, if rent went from 20,000 to 23,000, the rise is 3,000, and 3,000 ÷ 20,000 × 100 = 15%, so rent rose by 15%.",
      ],
    },
    {
      heading: "Discounts in shops",
      paragraphs: [
        "A discount is just a percentage taken away from the price. A shirt priced at 2,000 with 25% off saves you 25 ÷ 100 × 2,000 = 500, so you pay 2,000 − 500 = 1,500. Another way: paying after 25% off means paying 75% of the price, and 75% of 2,000 is also 1,500. Both ways give the same answer; use whichever feels easier.",
        "Watch out for double discounts. “50% off, then an extra 20% off” on an item priced at 1,000 does not mean 70% off. After 50% off you pay 500, and the extra 20% comes off that 500, which is 100, so you pay 400. You saved 600 out of 1,000, which is 60% off in total, not 70%.",
      ],
    },
    {
      heading: "Common mistakes to avoid",
      paragraphs: [
        "Percent and percentage point are not the same. If an interest rate or a pass rate moves from 20% to 25%, it rose by 5 percentage points — the plain difference. But compared with where it started, the rise is 5 ÷ 20 × 100 = 25%. News reports often mix these up, so check which one is meant.",
        "The reverse percentage trap catches many people. If a price after a 20% discount is 800, the original price was not 800 plus 20%, which would be 960. The 800 you paid is 80% of the original, so divide: 800 ÷ 80 × 100 = 1,000. The original price was 1,000, and 20% of 1,000 is 200, which brings it down to 800. Always ask: percentage of what? The starting amount is the one that matters.",
        "The same trap appears when a number goes up and then down by the same percentage. Start at 100, add 20% and you get 120. Take 20% off 120 and you remove 24, leaving 96 — not back at 100. The percentage stayed the same, but the amount it was taken from changed.",
      ],
    },
  ],
  related: [
    "marks-percentage-calculator",
    "discount-calculator",
    "gpa-calculator",
    "cgpa-calculator",
    "salary-calculator",
    "bill-split-calculator",
  ],
};
