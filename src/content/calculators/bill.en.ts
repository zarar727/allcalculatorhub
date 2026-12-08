import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Bill Split Calculator page content (English).
 * All figures below are verified by tests in tests/bill.test.ts.
 */
export const billContent: CalculatorContent = {
  slug: "bill-split-calculator",
  title: "Bill Split Calculator",
  description: "Free bill split calculator: split a restaurant bill with tip between friends — each person's share, tip included. No sign-up.",
  formula:
    "Tip = bill × tip % ÷ 100, total with tip = bill + tip, and each person pays total ÷ number of people. For example, a bill of Rs. 1,000 with a 10% tip and 4 people is Rs. 100 tip, Rs. 1,100 in total, and Rs. 275 each. If the total does not divide evenly, each share is rounded to 2 decimal places.",
  formulaCode: "Tip = bill × tip% ÷ 100 · Each person pays (bill + tip) ÷ people",
  workedExample: {
    heading: "Worked example",
    input: "Bill: Rs. 1,000 · Tip: 10% · People: 4",
    result: "Tip Rs. 100 · Total Rs. 1,100 · Each person pays Rs. 275",
  },
  faqs: [
    {
      question: "How much tip should I leave?",
      answer:
        "It depends on the country and the service. 10% is a common tip in many places, 15% for great service, and in the US 15–20% is usual. In some countries tipping is not expected at all. Enter whatever percentage fits — the calculator does the rest.",
    },
    {
      question: "What if the bill does not divide evenly?",
      answer:
        "Each share is rounded to 2 decimal places (the smallest unit of most currencies). For example, Rs. 100 split between 3 people is Rs. 33.33 each — the three shares add to Rs. 99.99, one cent short of the bill. One person can cover the extra cent, or round up.",
    },
    {
      question: "Does the tip get split too?",
      answer:
        "Yes — the tip is added to the bill first, then the total is split. Each person's share includes their part of the tip, and the calculator shows the tip per person separately.",
    },
    {
      question: "Is my data saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your bill details are never sent to a server, stored, or shared.",
    },
  ],
  related: ["percentage-calculator", "discount-calculator", "vat-gst-calculator", "scientific-calculator"],
};
