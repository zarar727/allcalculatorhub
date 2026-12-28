/**
 * Shared types for the calculator registry and content.
 * Every calculator is described once here; pages and search read from
 * this registry so a new calculator never requires duplicated UI code.
 */

export type CalculatorStatus = "live" | "coming-soon";

export type CategoryId = "age-date" | "everyday-maths" | "health" | "finance";

export interface Category {
  id: CategoryId;
  /** Dictionary key segment, e.g. "age-date" -> dict.categories["age-date"] */
  title: string;
  description: string;
}

export interface CalculatorMeta {
  /** URL slug, e.g. "age-calculator" */
  slug: string;
  category: CategoryId;
  status: CalculatorStatus;
  /** Short, search-friendly title */
  title: string;
  /** One-sentence description shown on cards and in search */
  description: string;
  /** Keywords used by the on-site search box */
  keywords: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
}

export interface CalculatorContent {
  slug: string;
  title: string;
  /** Optional search-result title (metadata only; cards/footer keep
   * the short title). Keep <= 48 chars: layout adds " | AllCalcHub". */
  seoTitle?: string;
  description: string;
  /** Plain-language explanation of the method */
  formula: string;
  formulaCode: string;
  workedExample: {
    heading: string;
    input: string;
    result: string;
  };
  faqs: FaqItem[];
  /** Optional long guide sections (800–1200 words with FAQs). */
  guide?: GuideSection[];
  /** Slugs of related calculators (must exist in the registry) */
  related: string[];
}
