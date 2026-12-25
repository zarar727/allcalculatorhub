import type { CalculatorContent, CalculatorStatus, CategoryId } from "@/lib/calculators/types";
import type { Locale } from "@/lib/i18n/locales";
import { calculators } from "@/lib/calculators/registry";
import { ageContent as ageEn } from "./age.en";
import { ageContent as ageUr } from "./age.ur";
import { ageContent as ageHi } from "./age.hi";
import { ageContent as ageAr } from "./age.ar";
import { percentageContent as percentageEn } from "./percentage.en";
import { percentageContent as percentageUr } from "./percentage.ur";
import { percentageContent as percentageHi } from "./percentage.hi";
import { percentageContent as percentageAr } from "./percentage.ar";
import { bmiContent as bmiEn } from "./bmi.en";
import { bmiContent as bmiUr } from "./bmi.ur";
import { bmiContent as bmiHi } from "./bmi.hi";
import { bmiContent as bmiAr } from "./bmi.ar";
import { loanContent as loanEn } from "./loan.en";
import { loanContent as loanUr } from "./loan.ur";
import { loanContent as loanHi } from "./loan.hi";
import { loanContent as loanAr } from "./loan.ar";
import { compoundContent as compoundEn } from "./compound.en";
import { compoundContent as compoundUr } from "./compound.ur";
import { compoundContent as compoundHi } from "./compound.hi";
import { compoundContent as compoundAr } from "./compound.ar";
import { discountContent as discountEn } from "./discount.en";
import { discountContent as discountUr } from "./discount.ur";
import { discountContent as discountHi } from "./discount.hi";
import { discountContent as discountAr } from "./discount.ar";
import { gpaContent as gpaEn } from "./gpa.en";
import { gpaContent as gpaUr } from "./gpa.ur";
import { gpaContent as gpaHi } from "./gpa.hi";
import { gpaContent as gpaAr } from "./gpa.ar";
import { dateContent as dateEn } from "./datecalc.en";
import { dateContent as dateUr } from "./datecalc.ur";
import { dateContent as dateHi } from "./datecalc.hi";
import { dateContent as dateAr } from "./datecalc.ar";
import { salaryContent as salaryEn } from "./salary.en";
import { salaryContent as salaryUr } from "./salary.ur";
import { salaryContent as salaryHi } from "./salary.hi";
import { salaryContent as salaryAr } from "./salary.ar";
import { scientificContent as scientificEn } from "./scientific.en";
import { scientificContent as scientificUr } from "./scientific.ur";
import { scientificContent as scientificHi } from "./scientific.hi";
import { scientificContent as scientificAr } from "./scientific.ar";
import { unitsContent as unitsEn } from "./units.en";
import { unitsContent as unitsUr } from "./units.ur";
import { unitsContent as unitsHi } from "./units.hi";
import { unitsContent as unitsAr } from "./units.ar";
import { vatContent as vatEn } from "./vat.en";
import { vatContent as vatUr } from "./vat.ur";
import { vatContent as vatHi } from "./vat.hi";
import { vatContent as vatAr } from "./vat.ar";
import { zakatContent as zakatEn } from "./zakat.en";
import { zakatContent as zakatUr } from "./zakat.ur";
import { zakatContent as zakatHi } from "./zakat.hi";
import { zakatContent as zakatAr } from "./zakat.ar";
import { billContent as billEn } from "./bill.en";
import { billContent as billUr } from "./bill.ur";
import { billContent as billHi } from "./bill.hi";
import { billContent as billAr } from "./bill.ar";
import { marksContent as marksEn } from "./marks.en";
import { marksContent as marksUr } from "./marks.ur";
import { marksContent as marksHi } from "./marks.hi";
import { marksContent as marksAr } from "./marks.ar";
import { cgpaContent as cgpaEn } from "./cgpa.en";
import { cgpaContent as cgpaUr } from "./cgpa.ur";
import { cgpaContent as cgpaHi } from "./cgpa.hi";
import { cgpaContent as cgpaAr } from "./cgpa.ar";

/**
 * Per-locale calculator page content (title, description, formula,
 * worked example, FAQs, related links). Pages ask for their slug
 * and locale; English is the fallback if a translation is ever
 * missing, so a page can never render with no content at all.
 * Adding a language means adding its files here and in locales.ts
 * — no page file changes.
 */
const bySlug: Record<string, Record<Locale, CalculatorContent>> = {
  "age-calculator": { en: ageEn, ur: ageUr, hi: ageHi, ar: ageAr },
  "percentage-calculator": { en: percentageEn, ur: percentageUr, hi: percentageHi, ar: percentageAr },
  "bmi-calculator": { en: bmiEn, ur: bmiUr, hi: bmiHi, ar: bmiAr },
  "loan-calculator": { en: loanEn, ur: loanUr, hi: loanHi, ar: loanAr },
  "compound-interest-calculator": { en: compoundEn, ur: compoundUr, hi: compoundHi, ar: compoundAr },
  "discount-calculator": { en: discountEn, ur: discountUr, hi: discountHi, ar: discountAr },
  "gpa-calculator": { en: gpaEn, ur: gpaUr, hi: gpaHi, ar: gpaAr },
  "date-calculator": { en: dateEn, ur: dateUr, hi: dateHi, ar: dateAr },
  "salary-calculator": { en: salaryEn, ur: salaryUr, hi: salaryHi, ar: salaryAr },
  "scientific-calculator": { en: scientificEn, ur: scientificUr, hi: scientificHi, ar: scientificAr },
  "unit-converter": { en: unitsEn, ur: unitsUr, hi: unitsHi, ar: unitsAr },
  "vat-gst-calculator": { en: vatEn, ur: vatUr, hi: vatHi, ar: vatAr },
  "zakat-calculator": { en: zakatEn, ur: zakatUr, hi: zakatHi, ar: zakatAr },
  "bill-split-calculator": { en: billEn, ur: billUr, hi: billHi, ar: billAr },
  "marks-percentage-calculator": { en: marksEn, ur: marksUr, hi: marksHi, ar: marksAr },
  "cgpa-calculator": { en: cgpaEn, ur: cgpaUr, hi: cgpaHi, ar: cgpaAr },
};

export function getCalculatorContent(slug: string, locale: Locale): CalculatorContent {
  const entry = bySlug[slug];
  if (!entry) throw new Error(`Unknown calculator slug: ${slug}`);
  return entry[locale] ?? entry.en;
}

/** A registry entry with its title/description in the visitor's
 * language (from the per-locale content files). The English
 * keywords stay as well, so an English term still finds a
 * calculator on a translated page; the translated title is added
 * as a keyword, so typing the translated name matches too. */
export interface LocalizedCalculator {
  slug: string;
  category: CategoryId;
  status: CalculatorStatus;
  title: string;
  description: string;
  keywords: string[];
}

export function getLocalizedCalculators(locale: Locale): LocalizedCalculator[] {
  return calculators.map((c) => {
    const content = getCalculatorContent(c.slug, locale);
    return {
      slug: c.slug,
      category: c.category,
      status: c.status,
      title: content.title,
      description: content.description,
      keywords: [...c.keywords, content.title],
    };
  });
}
