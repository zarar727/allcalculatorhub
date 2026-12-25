import type { Metadata } from "next";
import HomePage from "../[locale]/page";
import { localeAlternates } from "@/lib/i18n/alternates";
import { defaultLocale } from "@/lib/i18n/locales";
import { getSiteUrl } from "@/lib/site";

/**
 * The bare domain serves the default-locale homepage directly —
 * it does NOT redirect. A server redirect (307) from / to /en puts
 * / back in the history, so pressing the phone/browser Back button
 * from the homepage would bounce straight back to the homepage
 * instead of leaving the site. Serving the content here keeps Back
 * working everywhere inside the site (all navigation is real
 * routes via <Link> / router.push, never router.replace).
 */
export async function generateMetadata(): Promise<Metadata> {
  const base = getSiteUrl();
  return {
    title: "Free Percentage, CGPA, BMI & Loan Calculators | AllCalcHub",
    alternates: {
      // hreflang for the bare homepage (localeAlternates builds it from `locales`).
      canonical: `${base}/${defaultLocale}`,
      languages: localeAlternates(base, ""),
    },
  };
}

export default function RootPage() {
  return <HomePage params={Promise.resolve({ locale: defaultLocale })} />;
}
