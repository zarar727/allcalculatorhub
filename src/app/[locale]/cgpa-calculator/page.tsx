import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CgpaCalculator from "@/components/CgpaCalculator";
import Faq from "@/components/Faq";
import { getCalculatorContent, getLocalizedCalculators, type LocalizedCalculator } from "@/content/calculators/loader";
import { CONVERSION_TABLE } from "@/lib/calculators/cgpa";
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
  const base = getSiteUrl();
  const dict = getDictionary(locale);
  const content = getCalculatorContent("cgpa-calculator", locale);
  return {
    title: content.seoTitle ?? content.title,
    description: content.description,
    alternates: {
      canonical: `${base}/${locale}/cgpa-calculator`,
      languages: localeAlternates(base, "/cgpa-calculator"),
    },
    openGraph: {
      title: content.seoTitle ?? content.title,
      description: content.description,
      url: `${base}/${locale}/cgpa-calculator`,
      images: [
        {
          url: `${base}/og-image.png`,
          width: 1200,
          height: 630,
          alt: dict.site.description,
        },
      ],
      siteName: "AllCalcHub",
      locale: openGraphLocales[locale] ?? "en_US",
      type: "website",
    },
  };
}

export default async function CgpaCalculatorPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const base = getSiteUrl();
  const content = getCalculatorContent("cgpa-calculator", locale);
  const pageUrl = `${base}/${locale}/cgpa-calculator`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: content.title,
        url: pageUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        description: content.description,
      },
      {
        "@type": "FAQPage",
        mainEntity: content.faqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: dict.nav.home, item: `${base}/${locale}` },
          { "@type": "ListItem", position: 2, name: content.title, item: pageUrl },
        ],
      },
    ],
  };

  const localized = getLocalizedCalculators(locale);
  const related = content.related
    .map((slug) => localized.find((c) => c.slug === slug))
    .filter((c): c is LocalizedCalculator => Boolean(c));

  const steps = [
    { n: "1", t: dict.cgpa.cgpaLabel, d: dict.cgpa.cgpaHint },
    { n: "2", t: dict.cgpa.ruleLabel, d: dict.cgpa.ruleHint },
    { n: "3", t: dict.cgpa.resultPercentage, d: dict.cgpa.estimateNote },
  ];

  return (
    <div className="calculator-view mx-auto max-w-6xl px-5">
      {/* Hero */}
      <section className="pt-14 text-center sm:pt-16" aria-labelledby="cgpa-title">
        <p className="inline-flex items-center gap-2 rounded-full border border-brand-light/40 bg-brand/15 px-4 py-2 text-[13px] font-bold text-lavender-soft animate-fade-in">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-400" />
          {dict.site.name} &middot; {dict.cgpa.title}
        </p>
        <h1 id="cgpa-title" className="mx-auto mt-5 max-w-3xl text-[clamp(38px,6.4vw,62px)] font-extrabold leading-[1.05] tracking-tight animate-rise">
          {dict.cgpa.heading}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[clamp(16px,2vw,19px)] leading-relaxed text-muted animate-rise" style={{ animationDelay: "0.12s" }}>
          {dict.cgpa.lead}
        </p>
      </section>

      {/* Calculator */}
      <div className="mt-10 animate-rise" style={{ animationDelay: "0.2s" }}>
        <CgpaCalculator dict={dict.cgpa} />
      </div>

      {/* How it works */}
      <section className="reveal mt-16" aria-labelledby="how-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.site.howItWorks}</p>
        <h2 id="how-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
          {dict.cgpa.howTitle}
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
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

      {/* Formula + example + grade table */}
      <section className="reveal mt-16" aria-labelledby="formula-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.site.theMaths}</p>
        <h2 id="formula-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
          {dict.cgpa.formulaTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-muted">{dict.cgpa.formulaLead}</p>
        <div className="mt-6 grid gap-4 md:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-3xl border border-brand-light/40 bg-gradient-to-br from-navy-700 to-navy-900 p-6 shadow-xl sm:p-7">
            <h3 className="text-lg font-extrabold">{dict.site.theFormula}</h3>
            <code className="mt-3 block overflow-x-auto rounded-xl border border-white/10 bg-navy-950/70 px-4 py-4 text-[15.5px] font-bold text-amber-200">
              {content.formulaCode}
            </code>
            <p className="mt-4 text-[15px] text-muted">{content.formula}</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-7">
            <h3 className="text-lg font-extrabold">{content.workedExample.heading}</h3>
            <p className="mt-2 text-[15px] text-muted">{content.workedExample.input}</p>
            <p className="mt-4 rounded-xl border border-brand-light/40 bg-brand/15 px-4 py-3.5 font-bold">
              {content.workedExample.result}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-7">
          <h3 className="text-lg font-extrabold">{dict.cgpa.tableTitle}</h3>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[420px] text-left text-[15px]">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.05] text-[13px] uppercase tracking-wide text-muted">
                  <th scope="col" className="px-4 py-3 font-bold">{dict.cgpa.tableCgpa}</th>
                  <th scope="col" className="px-4 py-3 font-bold">{dict.cgpa.tableCommon}</th>
                  <th scope="col" className="px-4 py-3 font-bold">{dict.cgpa.tableCbse}</th>
                  <th scope="col" className="px-4 py-3 font-bold">{dict.cgpa.tableMinus}</th>
                </tr>
              </thead>
              <tbody>
                {CONVERSION_TABLE.map((row) => (
                  <tr key={row.cgpa} className="border-b border-white/5 last:border-0">
                    <td className="px-4 py-3 font-bold tabular-nums">{row.cgpa.toFixed(1)}</td>
                    <td className="px-4 py-3 tabular-nums">{row.common.toFixed(2)}%</td>
                    <td className="px-4 py-3 tabular-nums">{row.cbse.toFixed(2)}%</td>
                    <td className="px-4 py-3 tabular-nums">{row.minus075.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[15px] text-muted">{dict.cgpa.estimateNote}</p>
        </div>
      </section>

      {/* Long guide */}
      {content.guide && content.guide.length > 0 && (
        <section className="reveal mt-16" aria-labelledby="guide-title">
          <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.site.guide}</p>
          <h2 id="guide-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
            {dict.cgpa.guideTitle}
          </h2>
          <div className="mt-6 space-y-4">
            {content.guide.map((section) => (
              <article key={section.heading} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-7">
                <h3 className="text-lg font-extrabold">{section.heading}</h3>
                {section.paragraphs.map((para, i) => (
                  <p key={i} className="mt-3 text-[15.5px] leading-relaxed text-muted">
                    {para}
                  </p>
                ))}
              </article>
            ))}
          </div>
          <p className="mt-4 text-[15px] text-muted">
            <Link href={`/${locale}/marks-percentage-calculator`} className="font-bold text-brand-light hover:underline">
              {localized.find((c) => c.slug === "marks-percentage-calculator")?.title}
            </Link>
            {" · "}
            <Link href={`/${locale}/percentage-calculator`} className="font-bold text-brand-light hover:underline">
              {localized.find((c) => c.slug === "percentage-calculator")?.title}
            </Link>
            {" · "}
            <Link href={`/${locale}/gpa-calculator`} className="font-bold text-brand-light hover:underline">
              {localized.find((c) => c.slug === "gpa-calculator")?.title}
            </Link>
          </p>
        </section>
      )}

      {/* FAQ */}
      <section id="faq" className="reveal mt-16 scroll-mt-24" aria-labelledby="faq-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.site.faq}</p>
        <h2 id="faq-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
          {dict.cgpa.faqTitle}
        </h2>
        <Faq items={content.faqs} />
      </section>

      {/* Related calculators */}
      <section className="reveal mt-16" aria-labelledby="related-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.site.keepGoing}</p>
        <h2 id="related-title" className="mt-2 text-[clamp(26px,3.6vw,34px)] font-extrabold tracking-tight">
          {dict.cgpa.relatedTitle}
        </h2>
        <p className="mt-2 text-muted">{dict.cgpa.relatedLead}</p>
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
