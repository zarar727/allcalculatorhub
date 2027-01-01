import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Discount Calculator page content (English).
 * Content lives apart from components so a future language is a new
 * file — never a component edit.
 * All figures below are verified by tests in tests/discount.test.ts.
 * Prices are currency-neutral: enter a price in your own currency
 * and the results are in that same currency.
 */
export const discountContent: CalculatorContent = {
  slug: "discount-calculator",
  title: "Discount Calculator",
  seoTitle: "Discount Calculator – Sale Price & Savings",
  description: "Free discount calculator: enter the original price and discount percentage to see how much you save and the final price. No sign-up.",
  formula:
    "To find the saving, multiply the original price by the discount percentage and divide by 100, then subtract that saving from the original price to get the final price. To work backwards from a sale price, divide the sale price by (1 − discount ÷ 100) to recover the original price.",
  formulaCode: "Saved = Price × (Discount % ÷ 100)  ·  Final price = Price − Saved  ·  Original = Sale price ÷ (1 − Discount % ÷ 100)",
  workedExample: {
    heading: "Worked example",
    input: "Original price: Rs. 2,000 · Discount: 25% off",
    result: "Saved = 2,000 × 25% = Rs. 500 · You pay = 2,000 − 500 = Rs. 1,500",
  },
  guide: [
    { heading: "What a percentage discount means", paragraphs: [
      "A discount of 25% means 25 out of every 100 of the price is taken away. On a price of 2,000, that saving is 2,000 × 25 ÷ 100 = 500, so you pay 1,500. The calculator shows both numbers — what you save and what you pay — because shops advertise the saving while your pocket feels the price.",
      "A quick shop shortcut: 10% of any price is the price divided by 10. From there you can build other discounts in your head. 20% is double the 10% amount, 5% is half of it, and 25% is simply one quarter of the price.",
    ] },
    { heading: "Working backwards from a sale price", paragraphs: [
      "Sometimes you know the sale price and the discount, and want the original price — for example to check whether a 'was' price is honest. Divide the sale price by what is left of 100%. After a 20% discount you pay 80% of the original, so a sale price of 800 means the original was 800 ÷ 80 × 100 = 1,000.",
      "The common mistake is adding the percentage back on: 800 plus 20% is 960, which is wrong, because the 20% was taken from 1,000, not from 800. Always ask: percentage of what? The original price is the number that matters, and this calculator's reverse working does it for you.",
    ] },
    { heading: "Double discounts are not added", paragraphs: [
      "'50% off, then an extra 20% off' does not mean 70% off. On an item priced at 1,000, the first discount brings it to 500. The extra 20% comes off that 500, which is 100, so you pay 400. You saved 600 out of 1,000 — 60% off in total, not 70%.",
      "Each extra discount is taken from a smaller price, so it saves less than the headline suggests. When a shop stacks offers, run the numbers in order, one discount at a time, and compare the final price with other shops — the final price is the only number that leaves your pocket.",
    ] },
    { heading: "Checking whether a deal is real", paragraphs: [
      "A big percentage off a price that was quietly raised first is not a saving. If the same item costs 1,500 everywhere and one shop shows '2,000, now 25% off', you pay the same 1,500. Compare final prices between shops, and be careful with 'up to 70% off', which usually applies to a few items only.",
      "Also check what the discount does not cover: delivery charges, taxes added at checkout, and items excluded from the offer. The honest comparison is the total you pay to get the item in your hands, not the percentage printed on the banner.",
    ] },
    { heading: "Everyday examples", paragraphs: [
      "Clothes: a shirt at 2,000 with 25% off saves 500 and costs 1,500. Electronics: a phone at 50,000 with 10% off saves 5,000 and costs 45,000. Food: a bill of 999 with 30% off saves 299.70, so you pay 699.30 — the calculator keeps the decimals so the total matches the till.",
      "Enter the original price and the discount percentage in your own currency; the results come back in the same currency. Nothing you type is sent to a server, so you can check prices in the shop without an account or a sign-up.",
    ] },
  ],
  faqs: [
    {
      question: "How do I calculate a discount?",
      answer:
        "Multiply the original price by the discount percentage and divide by 100 to get the amount saved, then subtract it from the price. For example, 25% off Rs. 2,000 saves Rs. 500, so you pay Rs. 1,500.",
    },
    {
      question: "How do I find the original price from a sale price?",
      answer:
        "Divide the sale price by (1 − discount ÷ 100). For example, if you paid Rs. 1,500 after a 25% discount, the original price was 1,500 ÷ 0.75 = Rs. 2,000. Use the “Sale price → original price” mode above.",
    },
    {
      question: "What does “25% off” mean?",
      answer:
        "You pay 75% of the original price and save 25% of it. On Rs. 2,000 that is a saving of Rs. 500 and a final price of Rs. 1,500.",
    },
    {
      question: "Can I use my own currency?",
      answer:
        "Yes. Enter the price in whatever currency you use — Rs., $, £ or € — and the saving and final price are shown in that same currency.",
    },
    {
      question: "Is my data saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your prices are never sent to a server, stored, or shared.",
    },
  ],
  related: [
    "percentage-calculator",
    "bill-split-calculator",
    "vat-gst-calculator",
    "salary-calculator",
    "loan-calculator",
    "age-calculator",
  ],
};
