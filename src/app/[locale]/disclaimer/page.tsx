import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InfoPage from "@/components/InfoPage";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { localeAlternates } from "@/lib/i18n/alternates";
import { isLocale, locales, openGraphLocales } from "@/lib/i18n/locales";
import { getSiteUrl } from "@/lib/site";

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
    title: dict.disclaimer.title,
    description: dict.disclaimer.description,
    alternates: {
      canonical: `${base}/${locale}/disclaimer`,
      languages: localeAlternates(base, "/disclaimer"),
    },
    openGraph: {
      title: dict.disclaimer.title,
      description: dict.disclaimer.description,
      url: `${base}/${locale}/disclaimer`,
      siteName: "AllCalcHub",
      locale: openGraphLocales[locale] ?? "en_US",
      type: "website",
      images: [{ url: `${base}/og-image.png`, width: 1200, height: 630, alt: "AllCalcHub" }],
    },
  };
}

export default async function DisclaimerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const page = dict.disclaimer;
  // Privacy, Terms and Disclaimer carry a "last updated" line;
  // About does not — the cast keeps the shared template type-safe.
  const dated = page as { updatedLabel?: string; updatedDate?: string };
  return (
    <InfoPage
      title={page.title}
      lead={page.lead}
      sections={page.sections}
      updatedLabel={dated.updatedLabel}
      updatedDate={dated.updatedDate}
    />
  );
}
