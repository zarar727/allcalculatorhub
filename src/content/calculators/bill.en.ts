import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Bill Split Calculator page content (English).
 * All figures below are verified by tests in tests/bill.test.ts.
 */
export const billContent: CalculatorContent = {
  slug: "bill-split-calculator",
  title: "Bill Split Calculator",
  seoTitle: "Bill Split Calculator – Split with Tip",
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
  guide: [
    {
      heading: "How to split a bill equally, step by step",
      paragraphs: [
        "Splitting a bill equally means everyone pays the same share. It is the simplest fair way when friends share dishes, and it avoids an argument over every item. The method has three steps: add the tip to the bill, then divide the total by the number of people.",
        "Take a bill of 1,000 shared by 4 friends with a 10% tip. The tip is 10 ÷ 100 × 1,000 = 100, so the total to pay is 1,000 + 100 = 1,100. Divide by 4 people: 1,100 ÷ 4 = 275. Each person pays 275, and that share already includes their part of the tip — 25 of tip each, since 100 ÷ 4 = 25. The calculator above does all three steps for you.",
        "If you do not want to leave a tip, set the tip to 0 and the bill is simply divided: a bill of 900 between 3 people is 900 ÷ 3 = 300 each.",
      ],
    },
    {
      heading: "How much tip should you leave?",
      paragraphs: [
        "Tip customs differ around the world. In many places 10% is a normal tip and 15% is for great service; in the United States 15% to 20% is usual, while in some countries no tip is expected at all because service is already included in the price. Choose what fits your country and the service.",
        "For example, a bill of 2,400 with a 15% tip: the tip is 15 ÷ 100 × 2,400 = 360, the total is 2,760, and shared by 6 people that is 2,760 ÷ 6 = 460 each. Read the bill first: if a service charge is already printed on it, a full tip on top means paying for service twice.",
      ],
    },
    {
      heading: "Tax and service charges on the bill",
      paragraphs: [
        "Some bills include tax in the final total; others show it as a separate line. Always split the final total printed on the bill, not the food prices alone, or the group will come up short at the counter. For example, food of 2,000 with 10% tax added comes to 2,000 + 200 = 2,200, and 2,200 is the amount to split.",
        "Tipping before or after tax is a local custom. Tipping 10% on the food alone gives a tip of 200 and a grand total of 2,400, which is 600 each for 4 people. If you type the tax-included 2,200 into the calculator with a 10% tip, the tip becomes 220 instead. Agree on it before paying so nobody feels cheated.",
      ],
    },
    {
      heading: "When shares are not equal",
      paragraphs: [
        "Equal splitting feels unfair when one person ordered a small salad and another ordered a large meal. Each person pays for their own items, shared items are divided between the people who ate them, and then everyone adds the same tip percentage to their own subtotal.",
        "For example, one friend ordered items worth 600 and the other ordered 400, and they shared a dish worth 500, which is 250 each. Their subtotals are 600 + 250 = 850 and 400 + 250 = 650. Adding a 10% tip to each gives 850 + 85 = 935 and 650 + 65 = 715. Together that is 935 + 715 = 1,650, which matches the full bill of 1,500 plus a 150 tip. The calculator above splits equally, so for uneven shares add the tip to each subtotal yourself.",
      ],
    },
    {
      heading: "Rounding, and small mistakes that cause arguments",
      paragraphs: [
        "Some totals do not divide evenly. A bill of 100 split between 3 people is 33.33 each, and 33.33 × 3 = 99.99, which is one smallest coin short of the bill. One person can pay 33.34, or everyone can round up to a neat cash amount — for example paying 280 instead of 275 — and let the extra go to the tip. Agree on rounding before the bill arrives.",
        "Three small mistakes cause most bill arguments: forgetting a person who joined late or left early, forgetting shared drinks and desserts, and tipping twice when a service charge was already added. Count the people, check the final total on the printed bill, and let the calculator do the dividing — then everyone pays without debate.",
      ],
    },
  ],
  related: [
    "percentage-calculator",
    "discount-calculator",
    "vat-gst-calculator",
    "salary-calculator",
    "scientific-calculator",
    "loan-calculator",
  ],
};
