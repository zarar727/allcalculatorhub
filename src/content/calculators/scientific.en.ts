import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Scientific Calculator page content (English).
 * All figures below are verified by tests in tests/scientific.test.ts.
 * The evaluator is a safe shunting-yard parser — it never uses
 * eval(), so arbitrary code cannot run through the input.
 */
export const scientificContent: CalculatorContent = {
  slug: "scientific-calculator",
  title: "Scientific Calculator",
  description: "Free scientific calculator: basic arithmetic, sin/cos/tan, inverse trig, powers, roots, logarithms, π, e, factorial and memory. No sign-up.",
  formula:
    "Type or tap a calculation and press =. Basic mode has digits and + − × ÷. Scientific mode adds sin, cos and tan (in degrees or radians), their inverses, powers (x², x³, x^y), square and cube roots, ln and log, 1/x, % and n! (factorial). The calculator works out the answer with the usual order of operations: brackets first, then powers, then × and ÷, then + and −. For example, sin(30°) = 0.5 and 7 × 8 = 56.",
  formulaCode: "sin(30°) = 0.5 · 7 × 8 = 56 · 2^10 = 1024 · 5! = 120",
  workedExample: {
    heading: "Worked example",
    input: "sin(30°) and 7 × 8",
    result: "sin(30°) = 0.5 · 7 × 8 = 56",
  },
  faqs: [
    {
      question: "How do I use the scientific functions?",
      answer:
        "Switch to the Scientific tab, then tap a function and type the number inside the brackets — for example sin(30). Switch between Degrees and Radians with the Deg/Rad button: sin(30) is 0.5 in degrees, but in radians 30 means 30 radians, which is a different answer.",
    },
    {
      question: "What do M+, M− and MR do?",
      answer:
        "M+ adds the number on screen to the memory, M− subtracts it, MR recalls the memory onto the screen, and MC clears it. It is like a pocket on the calculator where you can keep a number while you work on something else.",
    },
    {
      question: "What does the % button do?",
      answer:
        "It divides the number by 100. So 50% is 0.5, and 200 × 10% is 20. It is handy for working out a percentage of a number without switching to the Percentage Calculator.",
    },
    {
      question: "What is n! (factorial)?",
      answer:
        "Factorial multiplies a whole number by every whole number below it: 5! = 5 × 4 × 3 × 2 × 1 = 120. It only works for whole numbers from 0 to 170 (0! is 1 by definition).",
    },
    {
      question: "Is my calculation saved or shared?",
      answer:
        "No. Everything runs in your browser only. Your calculations are never sent to a server, stored, or shared.",
    },
  ],
  related: ["percentage-calculator", "unit-converter", "bill-split-calculator", "date-calculator"],
};
