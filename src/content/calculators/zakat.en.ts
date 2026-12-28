import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Zakat Calculator page content (English).
 * All figures below are verified by tests in tests/zakat.test.ts.
 * The rule is stated plainly; the nisab is entered by the user
 * because it changes with the price of gold/silver and differs by
 * country and school of thought — this calculator never hardcodes it.
 */
export const zakatContent: CalculatorContent = {
  slug: "zakat-calculator",
  title: "Zakat Calculator",
  seoTitle: "Zakat Calculator – Nisab & 2.5% Zakat Due",
  description: "Free Zakat calculator: find your nisab from today's gold or silver price, then check if Zakat (2.5%) is due. No sign-up.",
  formula:
    "Step 1, find your nisab: the nisab is the value of 612.36 grams of silver, or 87.48 grams of gold. Multiply those grams by today's price of one gram in your country — for example, if silver is 800 per gram, the silver nisab is 612.36 × 800 = 489,888. That 800 is only an example rate, not today's price; check today's rate with a local jeweller or a price website. Step 2, add your wealth: cash + bank + gold + silver + investments + business goods + money owed to you, minus debts you owe (Simple mode deducts debts and counts gold and silver including worn jewellery; schools differ — Advanced mode lets you choose). If your wealth reaches the nisab and a lunar year (hawl) has passed, Zakat is 2.5% of the whole wealth — wealth of 1,000,000 means Zakat of 25,000. Below the nisab, no Zakat is due.",
  formulaCode: "Nisab = 612.36 g silver (or 87.48 g gold) × today's price per gram  ·  Zakat = wealth × 2.5% when wealth reaches nisab",
  workedExample: {
    heading: "Worked example",
    input: "Example silver rate 800 per gram · Cash 400,000 · Bank 300,000 · Gold 200,000 · Investments 100,000",
    result: "Nisab 489,888 · Wealth 1,000,000 · Reaches nisab · Zakat 25,000",
  },
  faqs: [
    {
      question: "What is the nisab, and where do I find the current value?",
      answer:
        "The nisab is the minimum wealth above which Zakat is due: the value of 200 dirhams of silver or 20 dinars of gold (Sunan Abi Dawud 1573), and Zakat is one fortieth, 2.5% (Sahih al-Bukhari 1454). In grams this calculator uses 612.36 grams of silver and 87.48 grams of gold (52.5 and 7.5 tola); some scholars weigh the old coins as 595 grams and 85 grams, so confirm with a scholar you trust. To find today's nisab, multiply the grams by today's price of one gram — check the rate with a local jeweller or a gold and silver price website in your country. Many scholars use the silver nisab for cash and savings. This calculator never guesses the price, because it changes every day.",
    },
    {
      question: "What counts as zakatable wealth?",
      answer:
        "Cash, money in the bank, gold and silver (at their current value), investments and shares, business goods held for sale, and money owed to you that you expect to get back. In Simple mode your debts are subtracted and gold and silver including worn jewellery are counted; schools differ on both points, so Advanced mode lets you pick your school or set them yourself. Your house, car and personal belongings you use are not zakatable.",
    },
    {
      question: "What if my wealth is below the nisab?",
      answer:
        "Then no Zakat is due — the calculator shows 0. Zakat is only owed when your wealth reaches the nisab and you have held it for a lunar year (hawl).",
    },
    {
      question: "Is this a religious ruling?",
      answer:
        "No — this is general information to help you work out the amount. If you are unsure whether something counts as zakatable, or which nisab applies to you, ask a scholar you trust.",
    },
    {
      question: "Is my data saved or shared?",
      answer:
        "No. The calculation runs in your browser only. Your wealth details are never sent to a server, stored, or shared.",
    },
    {
      question: "Do the schools of thought differ?",
      answer:
        "Yes, in a few verified places. Worn gold and silver jewellery: the Hanafi school counts it, while the Maliki, Shafi'i and Hanbali main views exempt permissible worn jewellery. Debt deduction: Hanafi, Maliki and Hanbali deduct debts; the Shafi'i relied-upon view does not. Advanced mode lets you pick your school or set these yourself. Nisab weights also have two common sets, 87.48g/612.36g and 85g/595g. This is general information, not a fatwa — confirm with a scholar you trust, and qualified scholarly review is still pending for these settings. Important: in this calculator the worn-jewellery setting applies to GOLD items only. Silver you enter as a value is always counted — a worn-silver exemption is NOT applied automatically, so do not assume it is. If your scholar exempts your worn silver jewellery, leave that part out yourself and confirm your ruling with a qualified scholar.",
    },
  ],
  guide: [
    { heading: "First find your nisab", paragraphs: ["The nisab is the minimum wealth above which Zakat is due. This calculator uses the value of 612.36 grams of silver or 87.48 grams of gold; some scholars weigh the old coins as 595 grams and 85 grams, so Advanced mode lets you choose and you should confirm with a scholar you trust.", "Multiply the grams by today's price of one gram in your country. If silver is 800 per gram, the silver nisab is 612.36 × 800 = 489,888. That 800 is only an example rate, not today's price — check today's rate with a local jeweller or a price website. This calculator never guesses the price, because it changes every day."] },
    { heading: "Then add your wealth honestly", paragraphs: ["Count cash, bank money, gold and silver at today's value, investments, business goods held for sale, and money owed to you that you expect to get back. Your house, car and personal belongings you use are not zakatable.", "Simple mode deducts your debts and counts gold and silver including worn jewellery. Schools differ on both points, so Advanced mode lets you pick your school or set them yourself. The worn-jewellery setting applies to gold items only; silver entered as a value is always counted."] },
    { heading: "When Zakat is due", paragraphs: ["If your wealth reaches the nisab and a lunar year (hawl) has passed, Zakat is 2.5% of the whole wealth: wealth of 1,000,000 means Zakat of 25,000. Below the nisab, no Zakat is due.", "This page is general information to help you work out the amount, not a religious ruling. Qualified scholarly review of these settings is still pending — if you are unsure, ask a scholar you trust."] },
  ],
  related: [
    "salary-calculator",
    "vat-gst-calculator",
    "compound-interest-calculator",
    "percentage-calculator",
    "loan-calculator",
    "bill-split-calculator",
  ],
};
