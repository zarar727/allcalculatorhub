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
      className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[11px] bg-gradient-to-br from-brand via-indigo-600 to-blue-600 shadow-[0_8px_26px_rgba(124,92,255,0.65),0_0_22px_rgba(124,92,255,0.45),inset_0_1px_0_rgba(255,255,255,0.35)]"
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
  // Brand name with "Calc" in glowing violet (preview): split on
  // "Calc" like the hero heading does; fall back to the plain name
  // if a locale ever renders the brand without it.
  const brandParts = dict.site.name.split("Calc");
  const brandBefore = brandParts[0] ?? dict.site.name;
  const brandAfter = brandParts[1] ?? "";
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[rgba(7,11,29,0.72)] shadow-[0_10px_34px_rgba(91,61,240,0.20)] backdrop-blur-[16px]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3.5">
        <Link href={base} className="flex items-center gap-2.5 font-display text-xl font-extrabold leading-none tracking-[-0.02em] text-ink" aria-label={dict.site.name}>
          <LogoMark />
          <span className="leading-tight">
            {brandBefore}
            {brandParts.length > 1 && (
              <span className="text-[#9d7bff] [text-shadow:0_0_16px_rgba(157,123,255,0.75)]">Calc</span>
            )}
            {brandAfter}
            <small className="block font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              {dict.site.tagline}
            </small>
          </span>
        </Link>
        <HeaderSearch dict={dict} locale={locale} items={getLocalizedCalculators(locale)} />
        <nav aria-label={dict.nav.calculators} className="ml-auto flex items-center gap-1">
          <Link
            href={base}
            className="hidden min-h-11 items-center rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-ink md:inline-flex"
          >
            {dict.nav.home}
          </Link>
          <Link
            href={`${base}/age-calculator`}
            className="hidden min-h-11 items-center rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-ink sm:inline-flex"
          >
            {dict.nav.ageCalculator}
          </Link>
          <Link
            href={`${base}/#categories`}
            className="hidden min-h-11 items-center rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-ink sm:inline-flex"
          >
            {dict.nav.categories}
          </Link>
          <Link
            href={`${base}/#faq`}
            className="hidden min-h-11 items-center rounded-full px-3 py-2 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-ink sm:inline-flex"
          >
            {dict.nav.faq}
          </Link>
        </nav>
        <LanguageSwitcher dict={dict} locale={locale} />
      </div>
    </header>
  );
}
