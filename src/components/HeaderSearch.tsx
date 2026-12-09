"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CalculatorIcon } from "./CalculatorIcon";
import { usePathname, useRouter } from "next/navigation";
import { searchItems } from "@/lib/calculators/registry";
import type { LocalizedCalculator } from "@/content/calculators/loader";
import type { Dictionary } from "@/lib/i18n/getDictionary";
import type { Locale } from "@/lib/i18n/locales";

interface HeaderSearchProps {
  dict: Dictionary;
  locale: Locale;
  /** Localised search index (translated titles/descriptions), built
   * by the server Header — the search box itself is a client
   * component and must not import the content files directly. */
  items: LocalizedCalculator[];
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className={className ?? "h-5 w-5"}
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

/**
 * Global search, visible in the header on EVERY page.
 * Type a name, keyword or synonym (e.g. "EMI" → Loan / EMI
 * Calculator, "percent" → Percentage Calculator) and jump straight
 * to that calculator. Live calculators link to their page;
 * coming-soon entries are shown with an honest label and no link.
 *
 * Desktop: inline input in the header bar. Mobile: a search icon
 * expands a full-width input row below the header bar.
 */
export default function HeaderSearch({ dict, locale, items }: HeaderSearchProps) {
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchItems(items, query), [items, query]);
  const firstLive = results.find((c) => c.status === "live");
  const hasQuery = query.trim().length > 0;
  // Same live-count placeholder as the hero search box.
  const liveCount = items.filter((c) => c.status === "live").length;
  const placeholder = dict.home.searchPlaceholder.replace("{count}", String(liveCount));
  // Compact result rows like the preview: icon + title + category.
  // The long description stays on the calculator page, not in the
  // dropdown, so rows stay one line and never clip on phones.
  const categoryTitle = (c: LocalizedCalculator) => dict.categories[c.category]?.title ?? "";

  // Homepage-only: the hero already has the big search bar, so the
  // header search hides here and the homepage shows exactly ONE
  // search bar. It stays on every calculator page, where it is the
  // only search. (Placed after all hooks — an early return above
  // them would break React's hook order.)
  if (pathname === `/${locale}` || pathname === `/${locale}/`) {
    return null;
  }

  const goToFirstLive = () => {
    if (firstLive) {
      setQuery("");
      setShowResults(false);
      setMobileOpen(false);
      router.push(`/${locale}/${firstLive.slug}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      goToFirstLive();
    } else if (e.key === "Escape") {
      setQuery("");
      setShowResults(false);
      setMobileOpen(false);
    }
  };

  const pick = () => {
    setQuery("");
    setShowResults(false);
    setMobileOpen(false);
  };

  const resultList = (
    <>
      {results.length === 0 ? (
        <p className="px-4 py-4 text-sm text-muted">{dict.home.searchNoResults}</p>
      ) : (
        <ul>
          {results.map((c) => (
            <li key={c.slug} className="border-b border-white/5 last:border-0">
              {c.status === "live" ? (
                <Link
                  href={`/${locale}/${c.slug}`}
                  onClick={pick}
                  className="flex items-center gap-3 px-4 py-3 text-left transition hover:bg-white/5"
                >
                  <span aria-hidden="true" className="shrink-0 text-muted">
                    <CalculatorIcon slug={c.slug} size={20} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[15px] font-bold text-ink">{c.title}</span>
                  <span className="shrink-0 text-[13px] text-muted">{categoryTitle(c)}</span>
                </Link>
              ) : (
                <div className="flex items-center gap-3 px-4 py-3">
                  <span aria-hidden="true" className="shrink-0 text-muted">
                    <CalculatorIcon slug={c.slug} size={20} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[15px] font-bold text-ink">{c.title}</span>
                  <span className="shrink-0 text-[13px] text-muted">{categoryTitle(c)}</span>
                  <span className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-bold text-muted">
                    {dict.home.comingSoon}
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );

  const inputClass =
    "w-full rounded-xl border border-white/20 bg-navy-950/70 py-2.5 pl-10 pr-3 text-sm font-semibold text-ink shadow-[0_0_20px_rgba(124,92,255,0.25)] placeholder:text-muted-2 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30 focus:shadow-[0_0_36px_rgba(124,92,255,0.55)]";

  return (
    <>
      {/* Desktop: inline search in the header bar */}
      <div
        className="relative mx-auto hidden w-full max-w-xs flex-1 md:block"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setShowResults(false);
        }}
      >
        <label htmlFor="header-search" className="sr-only">
          {dict.home.searchLabel}
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <SearchIcon className="h-4 w-4" />
          </span>
          <input
            ref={desktopInputRef}
            id="header-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowResults(true);
            }}
            onFocus={() => setShowResults(true)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            autoComplete="off"
            className={inputClass}
          />
        </div>
        {hasQuery && showResults && (
          <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-navy-800/95 shadow-xl backdrop-blur">
            {resultList}
          </div>
        )}
      </div>

      {/* Mobile: search icon toggles a full-width input row */}
      <button
        type="button"
        onClick={() => {
          setMobileOpen((v) => !v);
          setShowResults(true);
          window.setTimeout(() => mobileInputRef.current?.focus(), 0);
        }}
        aria-label={dict.home.searchLabel}
        aria-expanded={mobileOpen}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/5 text-lavender-soft transition hover:bg-white/10 md:hidden"
      >
        <SearchIcon />
      </button>

      {mobileOpen && (
        <div className="w-full pb-3 md:hidden">
          <label htmlFor="header-search-mobile" className="sr-only">
            {dict.home.searchLabel}
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
              <SearchIcon className="h-4 w-4" />
            </span>
            <input
              ref={mobileInputRef}
              id="header-search-mobile"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowResults(true);
              }}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              autoComplete="off"
              className={inputClass}
            />
          </div>
          {hasQuery && showResults && (
            <div className="mt-2 overflow-hidden rounded-2xl border border-white/10 bg-navy-800/95 shadow-xl backdrop-blur">
              {resultList}
            </div>
          )}
        </div>
      )}
    </>
  );
}
