import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InfoPage from "@/components/InfoPage";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { localeAlternates } from "@/lib/i18n/alternates";
import { isLocale, locales, openGraphLocales } from "@/lib/i18n/locales";
import { getSiteUrl } from "@/lib/site";
import { getLocalizedCalculators } from "@/content/calculators/loader";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  const base = getSiteUrl();
  return {
    title: dict.about.title,
    description: dict.about.description,
    alternates: {
      canonical: `${base}/${locale}/about`,
      languages: localeAlternates(base, "/about"),
    },
    openGraph: {
      title: dict.about.title,
      description: dict.about.description,
      url: `${base}/${locale}/about`,
      siteName: "AllCalcHub",
      locale: openGraphLocales[locale] ?? "en_US",
      type: "website",
      images: [{ url: `${base}/og-image.png`, width: 1200, height: 630, alt: "AllCalcHub" }],
    },
  };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const page = dict.about;
  // Calculator count/names come from the central registry (via the
  // localized loader), never hardcoded — About said "Fourteen" while
  // 16 were live because this paragraph was static text.
  const live = getLocalizedCalculators(locale).filter((c) => c.status === "live");
  const sections = page.sections.map((section) => ({
    ...section,
    paragraphs: section.paragraphs.map((para) =>
      para.replace("{count}", String(live.length)).replace("{names}", live.map((c) => c.title).join(", ")),
    ),
  }));
  // Privacy, Terms and Disclaimer carry a "last updated" line;
  // About does not — the cast keeps the shared template type-safe.
  const dated = page as { updatedLabel?: string; updatedDate?: string };
  return (
    <InfoPage
      title={page.title}
      lead={page.lead}
      sections={sections}
      updatedLabel={dated.updatedLabel}
      updatedDate={dated.updatedDate}
    />
  );
}
