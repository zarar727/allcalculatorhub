import type { CalculatorContent } from "@/lib/calculators/types";

/**
 * Unit Converter page content (English).
 * All figures below are verified by tests in tests/units.test.ts.
 */
export const unitsContent: CalculatorContent = {
  slug: "unit-converter",
  title: "Unit Converter",
  seoTitle: "Unit Converter – Length, Weight, Temperature",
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
  guide: [
    {
      heading: "Length: centimetres, inches, feet and miles",
      paragraphs: [
        "Length is where metric and imperial units meet most often: height in feet and inches, roads in miles or kilometres. These conversions rest on exact definitions, not guesses. One inch is exactly 2.54 centimetres. One foot is exactly 12 inches, so exactly 30.48 centimetres. One mile is exactly 1,609.344 metres, or 1.609344 kilometres.",
        "Height shows how the exact numbers work. A person 5 feet 6 inches tall is 66 inches in total, because 5 × 12 + 6 = 66. Multiply by 2.54 and you get 167.64 centimetres, which is 1.6764 metres. Going the other way, 100 centimetres divided by 2.54 is about 39.37 inches. For roads, 2 miles is 2 × 1,609.344 = 3,218.688 metres, and a 10-kilometre run is 10 ÷ 1.609344, about 6.21 miles. Metric length steps by tens: 100 centimetres make a metre, 1,000 metres a kilometre, so 250 centimetres is 2.5 metres.",
      ],
    },
    {
      heading: "Weight: kilograms, grams, pounds and ounces",
      paragraphs: [
        "Weight conversions matter for luggage, parcels, recipes and body weight. Metric weight steps by thousands: 1,000 grams make a kilogram and 1,000 kilograms make a tonne. The imperial side rests on one exact definition: one pound is exactly 453.59237 grams. That means one kilogram is about 2.20462 pounds, and every kilogram-to-pound answer here comes from that exact figure.",
        "A person weighing 70 kilograms weighs 70 × 2.20462, about 154.32 pounds. A 5-kilogram bag, the common hand-luggage limit, is about 11.02 pounds. In a recipe, 500 grams of flour is half a kilogram, about 1.10 pounds. An ounce is one sixteenth of a pound — 16 ounces make exactly one pound — and one ounce is about 28.35 grams, so a 100-gram chocolate bar is roughly 3.53 ounces. Beware: an ounce of weight is not a fluid ounce, which measures volume. Fluid ounces belong in the volume section; ounces of flour or meat belong in weight.",
      ],
    },
    {
      heading: "Temperature: why it cannot just be multiplied",
      paragraphs: [
        "Temperature is the one conversion that is not a simple multiplication, because the scales do not start at the same zero: water freezes at 0 degrees Celsius but at 32 degrees Fahrenheit. Converting therefore takes two steps — scale the number, then shift it. In plain words, to turn Celsius into Fahrenheit, multiply by 9, divide by 5, then add 32. To go back, subtract 32 first, then multiply by 5 and divide by 9.",
        "Everyday numbers show the pattern. A mild day of 25°C is 25 × 9 ÷ 5 + 32 = 77°F. A hot day of 40°C is 104°F. Normal body temperature, 37°C, is 98.6°F, and boiling water at 100°C is 212°F. Checking backwards, 98.6 − 32 = 66.6 and 66.6 × 5 ÷ 9 = 37, body temperature exactly. At −40 the two scales even agree. Kelvin starts at absolute zero, −273.15°C, the coldest possible temperature; add 273.15 to convert, so 25°C is 298.15 kelvin. Nothing is colder than 0 kelvin, so this converter refuses lower temperatures.",
      ],
    },
    {
      heading: "Volume, and the mistakes that catch people out",
      paragraphs: [
        "Volume covers drinks, fuel and cooking. Metric volume steps by thousands: 1,000 millilitres make a litre, so a 750-millilitre bottle holds 0.75 litres. The US gallon used here is exactly 3.785411784 litres, so 2 US gallons are about 7.57 litres. A US cup is about 236.59 millilitres, so 500 millilitres of milk is a little over two cups — about 2.11 cups.",
        "The biggest volume trap is that there are two gallons. The imperial gallon used in the United Kingdom is 4.546 litres, noticeably bigger than the US gallon of 3.785 litres, so using the wrong one puts a recipe or a fuel figure out by about a fifth. This converter uses US gallons and cups; with a British source, check which gallon it means. Two checks catch most other mistakes. Direction: converting into a bigger unit must give a smaller number, so 70 kilograms becoming 154.32 pounds is right because a pound is smaller than a kilogram. And rounding: keep the full answer for any next step, and never trust the shortcut “a kilogram is about two pounds” for luggage or medicine — it would turn 70 kilograms into 140 pounds, more than 14 pounds short.",
      ],
    },
  ],
  related: [
    "scientific-calculator",
    "percentage-calculator",
    "bmi-calculator",
    "age-calculator",
    "discount-calculator",
    "loan-calculator",
  ],
};
