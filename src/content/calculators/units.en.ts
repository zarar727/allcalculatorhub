import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Unit Converter page content (English).
 * All figures below are verified by tests in tests/units.test.ts.
 */
export const unitsContent: CalculatorContent = {
  slug: "unit-converter",
  title: "Unit Converter",
  description: "Free unit converter: length, weight, temperature and volume between metric and imperial units — cm to inches, kg to pounds, °C to °F and more. No sign-up.",
  formula:
    "Length, weight and volume convert through a base unit: the value is multiplied by the 'from' unit's factor and divided by the 'to' unit's factor. For example, 1 mile is 1,609.344 metres, so 2 miles is 3,218.688 metres. Temperature is different because it has an offset, not just a scale: °F = °C × 9/5 + 32, and K = °C + 273.15. So 37°C is 98.6°F.",
  formulaCode: "value × factor(from) ÷ factor(to) · °F = °C × 9/5 + 32 · K = °C + 273.15",
  workedExample: {
    heading: "Worked example",
    input: "1 mile → metres, 37°C → °F",
    result: "1 mile = 1,609.344 m · 37°C = 98.6°F",
  },
  faqs: [
    {
      question: "How many centimetres are in an inch?",
      answer:
        "Exactly 2.54 cm. So 10 inches is 25.4 cm, and 100 cm is 39.37 inches. This converter uses the exact international definitions, so the answers are precise.",
    },
    {
      question: "Why is temperature conversion different?",
      answer:
        "Most units are a simple scale — twice as many kilograms is twice as many grams. Temperature has an offset too: 0°C is 32°F, not 0°F. The formula is °F = °C × 9/5 + 32, and Kelvin starts at absolute zero (−273.15°C).",
    },
    {
      question: "Are the US gallons and cups used here?",
      answer:
        "Yes — the volume units are US customary (1 US gallon = 3.785 litres, 1 US cup = 236.59 ml). The UK (imperial) gallon is larger at 4.546 litres. If you need imperial gallons, multiply the US result by 0.833.",
    },
    {
      question: "What is absolute zero?",
      answer:
        "The coldest temperature possible: −273.15°C, or 0 Kelvin. Nothing can be colder, so the converter shows an error if you try to convert a temperature below it.",
    },
    {
      question: "Is my data saved or shared?",
      answer:
        "No. The conversion runs in your browser only. Your numbers are never sent to a server, stored, or shared.",
    },
  ],
  related: ["percentage-calculator", "scientific-calculator", "bmi-calculator", "loan-calculator"],
};
