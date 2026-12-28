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
  seoTitle: "Scientific Calculator Online – Free, No Sign-Up",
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
  guide: [
    {
      heading: "What the extra buttons actually mean",
      paragraphs: [
        "A normal calculator adds, subtracts, multiplies and divides. A scientific calculator adds shortcuts for jobs that take many steps by hand: multiplying a number by itself again and again, undoing that, and measuring angles. Each extra button answers one plain question, explained here with real numbers.",
        "The buttons marked sin, cos and tan are about angles. Picture a 10-metre ladder leaning against a wall at 30 degrees to the ground. How high does the top reach? The sine of 30 degrees is 0.5, exactly one half, so the top reaches 10 × 0.5 = 5 metres. Cosine answers the matching question along the ground: cos(30°) is about 0.866, so the foot of the ladder sits 10 × 0.866 = 8.66 metres from the wall. Tangent compares height with ground distance; at 45 degrees they are equal, so tan(45°) = 1.",
      ],
    },
    {
      heading: "Powers, square roots and logarithms in plain words",
      paragraphs: [
        "A power is repeated multiplication written short. “5 squared” means 5 × 5 = 25, and “3 to the power 4” means 3 × 3 × 3 × 3 = 81. The small raised number counts how many times the big number is multiplied by itself, which is why powers grow fast: 2 to the power 10 means doubling ten times and already gives 1024. A square root undoes squaring. It asks which number, multiplied by itself, gives this one: the square root of 144 is 12, because 12 × 12 = 144 — so a square plot of 144 square metres has 12-metre sides. The square root of 2 is about 1.414.",
        "A logarithm undoes a power of ten. The log button asks: how many 10s must be multiplied together to make this number? The log of 100 is 2, because 10 × 10 = 100. The log of 1000 is 3, and the log of 100,000 is 5. Numbers in between give answers in between: the log of 50 is about 1.699, because 50 sits between 10 and 100. The ln button asks the same question with a special number, about 2.718, instead of 10; scientists use it for continuous growth such as populations and interest.",
      ],
    },
    {
      heading: "Degrees or radians: check this before any angle",
      paragraphs: [
        "Angles can be measured with two different rulers. Degrees split a full circle into 360 parts, so a right angle is 90 degrees and a half turn is 180 degrees. This is the ruler of school, building and everyday life. Radians are the ruler of higher mathematics and science: a half turn is about 3.1416 radians — that famous number pi — and a right angle is about 1.5708 radians. One radian is roughly 57.3 degrees.",
        "The calculator uses only one ruler at a time, and choosing the wrong one is the most common scientific-calculator mistake. In degrees, sin(30) = 0.5. In radians, the same typing means the sine of 30 radians, about −0.988, a completely different answer with no warning. Before any sin, cos or tan, check the Deg/Rad indicator; school and college questions almost always want degrees unless they say radians. The inverse buttons (small raised −1) work backwards, giving the angle whose sine you know: inverse sine of 0.5 returns 30 in degree mode, about 0.5236 in radian mode — same angle, other ruler.",
      ],
    },
    {
      heading: "Order of working and common mistakes",
      paragraphs: [
        "The calculator follows the usual order of working: brackets first, then powers, then multiplication and division, then addition and subtraction. So 2 + 3 × 4 is 14, not 20, because 3 × 4 = 12 is worked out before the 2 is added. If you want the addition first, say so with brackets: (2 + 3) × 4 = 20.",
        "Close every bracket you open; leaving one open can group the numbers differently from what you meant. Some questions have no ordinary answer at all — the square root of a negative number, the log of zero or of a negative number, and dividing by zero — so an error message there is correct, not a fault. Finally, do not round too early: keep the full answer on screen for the next step, using the memory buttons if needed, and round only the final result. ",
      ],
    },
  ],
  related: [
    "percentage-calculator",
    "unit-converter",
    "gpa-calculator",
    "marks-percentage-calculator",
    "bill-split-calculator",
    "date-calculator",
  ],
};
