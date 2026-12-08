import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import MortgageCalculator from "@/components/MortgageCalculator";
import Faq from "@/components/Faq";
import { mortgageContent } from "@/content/calculators/mortgage.en";
import { getCalculator } from "@/lib/calculators/registry";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { isLocale, locales } from "@/lib/i18n/locales";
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
  const base = getSiteUrl();
  return {
    title: "Mortgage Calculator — Monthly Payment & 15 vs 30 Year Comparison",
    description: mortgageContent.description,
    alternates: {
      canonical: `${base}/${locale}/mortgage-calculator`,
      languages: { en: `${base}/en/mortgage-calculator`, "x-default": `${base}/en/mortgage-calculator` },
    },
    openGraph: {
      title: "Mortgage Calculator — Monthly Payment & 15 vs 30 Year Comparison",
      description: mortgageContent.description,
      url: `${base}/${locale}/mortgage-calculator`,
      images: [
        {
          url: `${base}/og-image.png`,
          width: 1200,
          height: 630,
          alt: "AllCalcHub — Every calculation you need, all in one place.",
        },
      ],
      siteName: "AllCalcHub",
      locale: "en_US",
      type: "website",
    },
  };
}

export default async function MortgageCalculatorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const base = getSiteUrl();
  const pageUrl = `${base}/${locale}/mortgage-calculator`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Mortgage Calculator",
        url: pageUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        description: mortgageContent.description,
      },
      {
        "@type": "FAQPage",
        mainEntity: mortgageContent.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${base}/${locale}` },
          { "@type": "ListItem", position: 2, name: "Mortgage Calculator", item: pageUrl },
        ],
      },
    ],
  };

  const related = mortgageContent.related
    .map((slug) => getCalculator(slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20">
      {/* Hero */}
      <section className="pt-14 text-center sm:pt-16" aria-labelledby="mortgage-title">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand-light/40 bg-brand/15 px-4 py-2 text-[13px] font-bold text-lavender-soft animate-fade-in">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-400" />
          {dict.site.name} &middot; {dict.mortgage.title}
        </p>
        <h1 id="mortgage-title" className="mx-auto mt-5 max-w-3xl text-[clamp(38px,6.4vw,62px)] font-extrabold leading-[1.05] tracking-tight animate-rise">
          {dict.mortgage.heading}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[clamp(16px,2vw,19px)] leading-relaxed text-muted animate-rise" style={{ animationDelay: "0.12s" }}>
          {dict.mortgage.lead}
        </p>
      </section>

      {/* Calculator */}
      <div className="mt-10 animate-rise" style={{ animationDelay: "0.2s" }}>
        <MortgageCalculator dict={dict.mortgage} />
      </div>

      {/* How it works */}
      <section className="reveal mt-16" aria-labelledby="how-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">How it works</p>
        <h2 id="how-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
          {dict.mortgage.howTitle}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { n: "1", t: "Enter the home and loan", d: "The home price and your down payment — the loan is the difference between them." },
            { n: "2", t: "Set the rate and term", d: "The annual interest rate and the term — 15 and 30 years are the most common choices." },
            { n: "3", t: "Compare 15 vs 30 years", d: "Your monthly payment and total interest, plus a side-by-side table showing what each term really costs." },
          ].map((s, i) => (
            <article key={s.n} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6" style={{ "--d": `${i * 0.1}s` } as CSSProperties}>
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-deep to-indigo-600 text-lg font-extrabold text-white shadow-lg shadow-brand/40">
                {s.n}
              </div>
              <h3 className="mt-4 text-lg font-extrabold">{s.t}</h3>
              <p className="mt-1 text-[15px] text-muted">{s.d}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Formula + example */}
      <section className="reveal mt-16" aria-labelledby="formula-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">The maths</p>
        <h2 id="formula-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
          {dict.mortgage.formulaTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-muted">{dict.mortgage.formulaLead}</p>
        <div className="mt-6 grid gap-4 md:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-navy-700 to-navy-900 p-6 shadow-xl sm:p-7">
            <h3 className="text-lg font-extrabold">The formula</h3>
            <code className="mt-3 block overflow-x-auto rounded-xl border border-white/10 bg-navy-950/70 px-4 py-4 text-[15.5px] font-bold text-amber-200">
              {mortgageContent.formulaCode}
            </code>
            <p className="mt-4 text-[15px] text-muted">{mortgageContent.formula}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-7">
            <h3 className="text-lg font-extrabold">{mortgageContent.workedExample.heading}</h3>
            <p className="mt-2 text-[15px] text-muted">{mortgageContent.workedExample.input}</p>
            <p className="mt-4 rounded-xl border border-brand-light/40 bg-brand/15 px-4 py-3.5 font-bold">
              {mortgageContent.workedExample.result}
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="reveal mt-16 scroll-mt-24" aria-labelledby="faq-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">FAQ</p>
        <h2 id="faq-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
          {dict.mortgage.faqTitle}
        </h2>
        <Faq items={mortgageContent.faqs} />
      </section>

      {/* Related calculators */}
      <section className="reveal mt-16" aria-labelledby="related-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">Keep going</p>
        <h2 id="related-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
          {dict.mortgage.relatedTitle}
        </h2>
        <p className="mt-2 text-muted">{dict.mortgage.relatedLead}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((c) => (
            <div key={c.slug} className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 transition hover:-translate-y-1 hover:border-brand-light/50">
              <h3 className="text-[17px] font-extrabold">{c.title}</h3>
              <p className="mt-1 text-sm text-muted">{c.description}</p>
              {c.status === "live" ? (
                <Link href={`/${locale}/${c.slug}`} className="mt-3 inline-block text-sm font-bold text-brand-light hover:underline">
                  {dict.home.openCalculator} &rarr;
                </Link>
              ) : (
                <span className="mt-3 inline-block rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-bold text-muted">
                  {dict.home.comingSoon}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
