import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ContactForm from "@/components/ContactForm";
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
    title: dict.contact.title,
    description: dict.contact.description,
    alternates: {
      canonical: `${base}/${locale}/contact`,
      languages: localeAlternates(base, "/contact"),
    },
    openGraph: {
      title: dict.contact.title,
      description: dict.contact.description,
      url: `${base}/${locale}/contact`,
      siteName: "AllCalcHub",
      locale: openGraphLocales[locale] ?? "en_US",
      type: "website",
      images: [{ url: `${base}/og-image.png`, width: 1200, height: 630, alt: "AllCalcHub" }],
    },
  };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return <ContactForm dict={dict.contact} />;
}
