import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import SearchBox from "@/components/SearchBox";
import CountUp from "@/components/CountUp";
import CategoryCard from "@/components/CategoryCard";
import Faq from "@/components/Faq";
import { categories } from "@/lib/calculators/registry";
import { getLocalizedCalculators } from "@/content/calculators/loader";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { localeAlternates } from "@/lib/i18n/alternates";
import { isLocale, locales, openGraphLocales } from "@/lib/i18n/locales";
import { getSiteUrl } from "@/lib/site";
import { notFound } from "next/navigation";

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
    // Title is the page part only — the layout template appends
    // " — AllCalcHub" (previously the brand was duplicated in the
    // served title: "AllCalcHub — … — AllCalcHub").
    title: dict.home.pageTitle,
    description: dict.site.description,
    alternates: {
      canonical: `${base}/${locale}`,
      // Page-level alternates replace the layout's, so hreflang
      // must be repeated here or the homepage has none.
      languages: localeAlternates(base, ""),
    },
    openGraph: {
      // Full block (not just images): page-level openGraph must not
      // rely on merge behaviour with the layout's block.
      title: dict.site.name,
      description: dict.site.description,
      url: `${base}/${locale}`,
      siteName: dict.site.name,
      locale: openGraphLocales[locale] ?? "en_US",
      type: "website",
      images: [
        {
          url: `${base}/og-image.png`,
          width: 1200,
          height: 630,
          alt: dict.site.description,
        },
      ],
    },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  // Hero heading is "AllCalculatorHub" (owner-approved, hero-only —
  // the brand stays "AllCalcHub" everywhere else). Split on
  // "Calculator" so only that word carries the violet gradient.
  const heroParts = dict.home.heroHeading.split("Calculator");
  const heroBefore = heroParts[0] ?? dict.home.heroHeading;
  const heroAfter = heroParts[1] ?? "";

  // Shortcut chips under the search bar: short label + target page.
  const shortcuts = [
    { slug: "loan-calculator", label: dict.home.chipEmi },
    { slug: "age-calculator", label: dict.home.chipAge },
    { slug: "bmi-calculator", label: dict.home.chipBmi },
    { slug: "percentage-calculator", label: dict.home.chipPercent },
    { slug: "discount-calculator", label: dict.home.chipDiscount },
  ];

  // The calculator count and names come from the registry, so they
  // stay correct when calculators are added or removed — the hero
  // circle and FAQ 3 never go stale again. Names are the TRANSLATED
  // titles, so a Urdu/Hindi/Arabic FAQ answer never contains an
  // English list in the middle of a translated sentence.
  const localizedCalculators = getLocalizedCalculators(locale);
  const liveCalculators = localizedCalculators.filter((c) => c.status === "live");
  const liveCount = liveCalculators.length;
  const liveNames = liveCalculators.map((c) => c.title).join(", ");
  const faq3Answer = dict.home.faq3a
    .replace("{count}", String(liveCount))
    .replace("{names}", liveNames);

  const faqs = [
    { question: dict.home.faq1q, answer: dict.home.faq1a },
    { question: dict.home.faq2q, answer: dict.home.faq2a },
    { question: dict.home.faq3q, answer: faq3Answer },
    { question: dict.home.faq4q, answer: dict.home.faq4a },
  ];

  // FAQPage JSON-LD for the 4 FAQs rendered below — same pattern as
  // the calculator pages. Questions/answers come from the dictionary,
  // so they always match the visible FAQ section.
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  const why = [
    { title: dict.home.why1Title, text: dict.home.why1Text },
    { title: dict.home.why2Title, text: dict.home.why2Text },
    { title: dict.home.why3Title, text: dict.home.why3Text },
  ];

  const steps = [
    { n: "1", title: dict.home.howStep1Title, text: dict.home.howStep1Text },
    { n: "2", title: dict.home.howStep2Title, text: dict.home.howStep2Text },
    { n: "3", title: dict.home.howStep3Title, text: dict.home.howStep3Text },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 pb-20">
      {/*
        Hero — FINAL v2, owner-approved. One single-column centred
        layout (max-w 760px) on EVERY screen size: no two-column split
        on desktop, so the hero looks the same on phone and laptop.
        Stack: eyebrow, heading, tagline, search, chips, gold
        cinematic circle, trust blocks (2x2), small result cards,
        Loan/EMI box. The old static trust ribbon is gone — the trust
        words now live in the blocks. Heading is "AllCalculatorHub"
        (hero-only; the brand stays "AllCalcHub" elsewhere).
      */}
      <section className="relative mx-auto w-full max-w-[760px] overflow-x-clip pb-12 pt-14 text-center sm:pt-20" aria-labelledby="home-title">
        {/* Floating glowing orbs (decorative, same violet palette). */}
        <div aria-hidden="true" className="pointer-events-none absolute -left-16 -top-6 h-56 w-56 animate-drift rounded-full bg-brand/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 top-40 h-56 w-56 animate-drift rounded-full bg-brand-deep/25 blur-3xl" style={{ animationDelay: "-14s" }} />

        <p className="relative inline-flex items-center gap-2 rounded-full border border-brand-light/40 bg-brand/15 px-4 py-2 text-[13px] font-bold uppercase tracking-[0.18em] text-lavender-soft animate-fade-in">
          <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
          {dict.home.eyebrow}
        </p>
        <h1 id="home-title" className="relative mx-auto mt-5 min-w-0 text-[clamp(30px,8vw,56px)] font-extrabold leading-[1.05] tracking-tight animate-rise">
          {heroBefore}
          <span className="bg-gradient-to-r from-brand-light via-brand to-lavender bg-clip-text text-transparent">Calculator</span>
          {heroAfter}
        </h1>
        <p className="relative mx-auto mt-4 max-w-2xl text-[clamp(16px,2vw,19px)] leading-relaxed text-muted animate-rise" style={{ animationDelay: "0.12s" }}>
          {dict.home.tagline}
        </p>
        <div className="relative animate-rise" style={{ animationDelay: "0.22s" }}>
          <SearchBox dict={dict} locale={locale} items={localizedCalculators} />
        </div>

        {/* Shortcut chips */}
        <div className="relative mt-6 flex flex-wrap justify-center gap-2 animate-rise" style={{ animationDelay: "0.3s" }}>
          {shortcuts.map((s) => (
            <Link
              key={s.slug}
              href={`/${locale}/${s.slug}`}
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:border-brand-light hover:bg-brand/15"
            >
              {s.label}
            </Link>
          ))}
        </div>

        {/* Gold cinematic circle — glowing core with a calculator
            icon (owner request: icon instead of the big "10"; the
            count stays in the label below). Slow CSS-only
            orbit/glow; frozen under prefers-reduced-motion. */}
        <div className="relative mx-auto mt-10 flex h-56 w-56 items-center justify-center animate-rise sm:h-64 sm:w-64" style={{ animationDelay: "0.38s" }}>
          <div aria-hidden="true" className="absolute inset-0 rounded-full border border-gold/50 shadow-[0_0_70px_rgba(245,197,66,0.35)]" />
          <div aria-hidden="true" className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(245,197,66,0.65)_90deg,transparent_180deg,rgba(157,123,255,0.55)_270deg,transparent_360deg)] opacity-70 animate-spin-slow" />
          <div aria-hidden="true" className="absolute inset-3 rounded-full border border-white/10 bg-navy-900/70 backdrop-blur" />
          <div aria-hidden="true" className="absolute inset-0 animate-orbit">
            <span className="absolute left-1/2 top-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_16px_rgba(245,197,66,0.9)]" />
          </div>
          <div className="relative text-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffe08a"
              strokeWidth="1.8"
              strokeLinecap="round"
              className="mx-auto h-14 w-14 drop-shadow-[0_0_18px_rgba(245,197,66,0.65)]"
            >
              <rect x="4" y="2" width="16" height="20" rx="3" />
              <line x1="8" y1="6" x2="16" y2="6" />
              <line x1="8" y1="11" x2="8" y2="11.01" />
              <line x1="12" y1="11" x2="12" y2="11.01" />
              <line x1="16" y1="11" x2="16" y2="11.01" />
              <line x1="8" y1="15" x2="8" y2="15.01" />
              <line x1="12" y1="15" x2="12" y2="15.01" />
              <line x1="16" y1="15" x2="16" y2="15.01" />
            </svg>
            <p className="mt-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-lavender-soft">{dict.home.calculatorsCount.replace("{count}", String(liveCount))}</p>
          </div>
        </div>

        {/* Trust blocks — the trust words, big and readable, in a 2x2
            grid that is identical on phone and laptop (never stacked
            into one column). Free Forever / No Sign-Up are largest
            and brightest; Instant Results / Private & Safe second. */}
        <div className="relative mt-10 grid min-w-0 grid-cols-2 gap-3 animate-rise" style={{ animationDelay: "0.46s" }}>
          {[
            { title: dict.home.trust1Title, sub: dict.home.trust1Sub, big: true },
            { title: dict.home.trust2Title, sub: dict.home.trust2Sub, big: true },
            { title: dict.home.trust3Title, sub: dict.home.trust3Sub, big: false },
            { title: dict.home.trust4Title, sub: dict.home.trust4Sub, big: false },
          ].map((t) => (
            <div
              key={t.title}
              tabIndex={0}
              className={
                t.big
                  ? "min-w-0 rounded-3xl border border-brand-light/50 bg-gradient-to-br from-brand/25 to-indigo-600/15 p-4 text-left shadow-[0_0_42px_rgba(124,92,255,0.35)] transition-shadow hover:shadow-[0_0_54px_rgba(124,92,255,0.5)] focus-visible:shadow-[0_0_54px_rgba(124,92,255,0.55)] active:shadow-[0_0_54px_rgba(124,92,255,0.55)] sm:p-5"
                  : "min-w-0 rounded-3xl border border-white/10 bg-white/[0.04] p-4 text-left shadow-[0_0_30px_rgba(124,92,255,0.25)] transition-shadow hover:shadow-[0_0_44px_rgba(124,92,255,0.45)] focus-visible:shadow-[0_0_44px_rgba(124,92,255,0.5)] active:shadow-[0_0_44px_rgba(124,92,255,0.5)] sm:p-5"
              }
            >
              <p className={t.big ? "text-[clamp(17px,4.5vw,24px)] font-extrabold leading-tight tracking-tight" : "text-[clamp(15px,4vw,20px)] font-extrabold leading-tight tracking-tight"}>
                <span aria-hidden="true" className="mr-1.5 text-emerald-400">✓</span>
                {t.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted sm:text-sm">{t.sub}</p>
            </div>
          ))}
        </div>

        {/* Three small result cards — figures from the verified worked
            examples (Age 26 years, BMI 22.4, Percentage 50 from 20% of
            250). They link to the real tools. */}
        <div className="relative mt-3 grid min-w-0 grid-cols-3 gap-3 animate-rise" style={{ animationDelay: "0.54s" }}>
          <Link
            href={`/${locale}/age-calculator`}
            className="group min-w-0 rounded-3xl border border-white/10 bg-white/[0.04] p-4 text-left shadow-[0_0_30px_rgba(124,92,255,0.25)] transition hover:-translate-y-0.5 hover:border-brand-light/50 hover:shadow-[0_0_40px_rgba(124,92,255,0.45)] focus-visible:shadow-[0_0_40px_rgba(124,92,255,0.5)] active:shadow-[0_0_40px_rgba(124,92,255,0.5)] animate-float"
            style={{ animationDelay: "-2s" }}
          >
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.home.cardAgeLabel} <span className="normal-case text-muted-2">· {dict.home.exampleLabel}</span></p>
            <p className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">
              {dict.home.cardAgeValue} <span className="text-sm font-bold text-muted">{dict.home.cardAgeUnit}</span>
            </p>
            <p className="mt-0.5 truncate text-xs text-muted">{dict.home.cardAgeDetail}</p>
          </Link>
          <Link
            href={`/${locale}/bmi-calculator`}
            className="group min-w-0 rounded-3xl border border-white/10 bg-white/[0.04] p-4 text-left shadow-[0_0_30px_rgba(124,92,255,0.25)] transition hover:-translate-y-0.5 hover:border-brand-light/50 hover:shadow-[0_0_40px_rgba(124,92,255,0.45)] focus-visible:shadow-[0_0_40px_rgba(124,92,255,0.5)] active:shadow-[0_0_40px_rgba(124,92,255,0.5)] animate-float"
            style={{ animationDelay: "-4s" }}
          >
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.home.cardBmiLabel} <span className="normal-case text-muted-2">· {dict.home.exampleLabel}</span></p>
            <p className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">{dict.home.cardBmiValue}</p>
            <p className="mt-0.5 truncate text-xs text-muted">{dict.home.cardBmiDetail}</p>
          </Link>
          <Link
            href={`/${locale}/percentage-calculator`}
            className="group min-w-0 rounded-3xl border border-white/10 bg-white/[0.04] p-4 text-left shadow-[0_0_30px_rgba(124,92,255,0.25)] transition hover:-translate-y-0.5 hover:border-brand-light/50 hover:shadow-[0_0_40px_rgba(124,92,255,0.45)] focus-visible:shadow-[0_0_40px_rgba(124,92,255,0.5)] active:shadow-[0_0_40px_rgba(124,92,255,0.5)] animate-float"
            style={{ animationDelay: "-6s" }}
          >
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.home.cardPercentLabel} <span className="normal-case text-muted-2">· {dict.home.exampleLabel}</span></p>
            <p className="mt-1 text-xl font-extrabold tracking-tight sm:text-2xl">{dict.home.cardPercentValue}</p>
            <p className="mt-0.5 truncate text-xs text-muted">{dict.home.cardPercentDetail}</p>
          </Link>
        </div>

        {/* Loan / EMI box — below the small cards. Count-up EMI figure
            from the verified worked example (Rs. 100,000 at 10% for
            5 years ≈ Rs. 2,125/month). */}
        <div className="relative mt-3 animate-rise" style={{ animationDelay: "0.62s" }}>
          <Link
            href={`/${locale}/loan-calculator`}
            className="group block rounded-3xl border border-brand-light/40 bg-gradient-to-r from-brand/25 to-indigo-600/15 p-5 text-left shadow-[0_0_30px_rgba(124,92,255,0.3)] transition hover:-translate-y-0.5 hover:border-brand-light hover:shadow-[0_0_44px_rgba(124,92,255,0.5)] focus-visible:shadow-[0_0_44px_rgba(124,92,255,0.55)] active:shadow-[0_0_44px_rgba(124,92,255,0.55)] animate-float"
          >
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-light">{dict.home.cardLoanLabel} <span className="normal-case text-muted-2">· {dict.home.exampleLabel}</span></p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight">
              {dict.home.cardLoanCurrency} <CountUp end={2125} />
              <span className="ml-1 text-base font-bold text-muted">{dict.home.cardLoanPer}</span>
            </p>
            <p className="mt-1 text-sm text-muted">{dict.home.cardLoanDetail}</p>
            <div aria-hidden="true" className="mt-4 h-2 w-4/5 rounded-full bg-gradient-to-r from-brand to-lavender" />
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="reveal mt-20 scroll-mt-24" aria-labelledby="categories-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">Categories</p>
        <h2 id="categories-title" className="mt-2 text-[clamp(26px,3.6vw,36px)] font-extrabold tracking-tight">
          {dict.home.categoriesTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-muted">{dict.home.categoriesLead}</p>
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {categories.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={dict.categories[cat.id] ?? { title: cat.title, description: cat.description }}
              calculators={localizedCalculators.filter((c) => c.category === cat.id)}
              comingSoonLabel={dict.home.comingSoon}
              liveLabel={dict.home.liveLabel}
            />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="reveal mt-20" aria-labelledby="how-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">How it works</p>
        <h2 id="how-title" className="mt-2 text-[clamp(26px,3.6vw,36px)] font-extrabold tracking-tight">{dict.home.howTitle}</h2>
        <p className="mt-2 text-muted">{dict.home.howLead}</p>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <article key={s.n} className="reveal rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition hover:-translate-y-1 hover:border-brand-light/50" style={{ "--d": `${i * 0.1}s` } as CSSProperties}>
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-deep to-indigo-600 text-lg font-extrabold text-white shadow-lg shadow-brand/40">
                {s.n}
              </div>
              <h3 className="mt-4 text-lg font-extrabold">{s.title}</h3>
              <p className="mt-1 text-[15px] text-muted">{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Why */}
      <section className="reveal mt-20" aria-labelledby="why-title">
        <h2 id="why-title" className="text-[clamp(26px,3.6vw,36px)] font-extrabold tracking-tight">{dict.home.whyTitle}</h2>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {why.map((w) => (
            <article key={w.title} className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
              <h3 className="text-lg font-extrabold">{w.title}</h3>
              <p className="mt-1 text-[15px] text-muted">{w.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="reveal mt-20 scroll-mt-24" aria-labelledby="faq-title">
        <p className="text-[13px] font-extrabold uppercase tracking-[0.16em] text-brand-light">FAQ</p>
        <h2 id="faq-title" className="mt-2 text-[clamp(26px,3.6vw,36px)] font-extrabold tracking-tight">{dict.home.faqTitle}</h2>
        <Faq items={faqs} />
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
    </div>
  );
}
