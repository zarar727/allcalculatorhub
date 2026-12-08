import Link from "next/link";
import HeaderSearch from "./HeaderSearch";
import LanguageSwitcher from "./LanguageSwitcher";
import { getLocalizedCalculators } from "@/content/calculators/loader";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import type { Locale } from "@/lib/i18n/locales";

interface HeaderProps {
  dict: Dictionary;
  locale: Locale;
}

function LogoMark() {
  return (
    <span
      aria-hidden="true"
      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand via-indigo-600 to-blue-600 shadow-lg shadow-brand/40"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" className="h-5 w-5">
        <rect x="4" y="2" width="16" height="20" rx="3" />
        <line x1="8" y1="6" x2="16" y2="6" />
        <line x1="8" y1="11" x2="8" y2="11.01" />
        <line x1="12" y1="11" x2="12" y2="11.01" />
        <line x1="16" y1="11" x2="16" y2="11.01" />
        <line x1="8" y1="15" x2="8" y2="15.01" />
        <line x1="12" y1="15" x2="12" y2="15.01" />
        <line x1="16" y1="15" x2="16" y2="15.01" />
      </svg>
    </span>
  );
}

export default function Header({ dict, locale }: HeaderProps) {
  const base = `/${locale}`;
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy-950/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3.5">
        <Link href={base} className="flex items-center gap-2.5 font-extrabold tracking-tight text-ink" aria-label={dict.site.name}>
          <LogoMark />
          <span className="leading-tight">
            {dict.site.name}
            <small className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {dict.site.tagline}
            </small>
          </span>
        </Link>
        <HeaderSearch dict={dict} locale={locale} items={getLocalizedCalculators(locale)} />
        <nav aria-label={dict.nav.calculators} className="ml-auto flex items-center gap-1">
          <Link
            href={base}
            className="rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-ink"
          >
            {dict.nav.home}
          </Link>
          <Link
            href={`${base}/age-calculator`}
            className="hidden rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-ink sm:inline-block"
          >
            {dict.nav.ageCalculator}
          </Link>
          <Link
            href={`${base}/#categories`}
            className="hidden rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-ink sm:inline-block"
          >
            {dict.nav.categories}
          </Link>
          <Link
            href={`${base}/#faq`}
            className="hidden rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-ink sm:inline-block"
          >
            {dict.nav.faq}
          </Link>
        </nav>
        <LanguageSwitcher dict={dict} locale={locale} />
      </div>
    </header>
  );
}
