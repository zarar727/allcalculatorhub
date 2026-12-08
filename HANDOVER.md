# Handover Note — AllCalcHub Platform (Phase 1)

Read this first if you are a new developer or a new AI assistant continuing this project. You do NOT need the previous assistant. Everything below is true of the code in this folder.

## What this is
A professional, scalable, SEO-optimized, multilingual everyday-calculators website, built as a long-term online business. Phase 1 (foundation) is COMPLETE. Phase 2 has NOT started.

## Stack (exact versions)
- Next.js 16.5.0 (App Router), React 19.3.1, TypeScript 5.9.3, Tailwind CSS 4.3.3, Vitest 4.1.12, Node v24.22.1, npm 10.9.4
- Static-first SSG. No backend, no database, no accounts, no analytics, no ads code in Phase 1.
- Git repo initialized; initial commit `ca1952d` ("Phase 1: Next.js foundation + Age Calculator").

## What Phase 1 built
- Homepage `/en` — hero, working client-side search over the calculator registry, 4 category cards (Age & Date, Everyday Maths, Health, Finance), How it works, FAQ.
- Age Calculator `/en/age-calculator` — DOB + optional "age at" (defaults to today), Calculate/Clear/Copy, results dashboard (years/months/days, total months/weeks/days/hours, birth weekday, zodiac, next birthday + days remaining, year-progress bar), validation, formula, worked example, 5 FAQs, related calculators. Dark navy/violet premium design.
- Reusable system: `src/lib/calculators/registry.ts` is the single source of truth (homepage, search, sitemap, related links all read it). Pure UTC-based logic in `src/lib/calculators/age.ts`, separated from UI. Dictionary-driven UI text in `src/lib/i18n/en.json` — no hardcoded UI strings in reusable components.
- Multilingual foundation: `[locale]` routing, only `en` generated (`generateStaticParams` + `dynamicParams=false`), `lang` attribute, canonical + hreflang (`en`, `x-default`).
- SEO: unique titles/descriptions, Open Graph, JSON-LD (WebSite, WebApplication, FAQPage, BreadcrumbList), `sitemap.ts` (live pages only), `robots.ts`.
- Security/privacy: security headers in `next.config.ts` (CSP, HSTS, X-Frame-Options: DENY, etc.). CSP allows `'unsafe-inline'` for scripts/styles — documented trade-off (nonce-based CSP needs dynamic rendering).
- Docs: `README.md` (setup, run, deploy, adding a calculator, adding a language, backup) and `ARCHITECTURE.md` (all 14 blueprint areas, stack pros/cons, risks, roadmap).

## Verified results (actually run — updated for Phase 2)
- `npm test`: **170/170 Vitest tests pass** (33 Age, 18 Percentage, 20 BMI, 10 Loan, 10 Compound, 9 Mortgage, 18 Discount, 12 GPA, 16 Date, 9 Salary, 15 search synonyms).
- `npx tsc --noEmit`: clean. `npm run lint`: clean (0 errors, 0 warnings). `npm run build`: succeeds; all 11 routes static/SSG.
- Live server: `/` → 307 to `/en`; `/en`, all 10 calculator URLs, `/sitemap.xml`, `/robots.txt` → 200; `/fr`, `/de`, `/en/unknown-calculator` → 404; header search input present in served HTML of `/en/age-calculator` and `/en/loan-calculator`; sitemap lists all 11 URLs.

## Known limitations (do not hide)
- Browser screenshots were NOT done — the build VM's Chromium is blocked by a WebGL domain policy. Layout verified by CSS audit only (breakpoints 900/640/380px). Must be checked on a real phone before launch.
- Not deployed; no GitHub remote. Canonicals/sitemap point at the `http://localhost:3000` fallback until `NEXT_PUBLIC_SITE_URL` is set (see `.env.example`).
- Core Web Vitals not yet measured — needs a deployed URL + PageSpeed Insights.
- Root layout hardcodes `<html lang="en">` (correct today; must change when a 2nd locale is added — noted in code + ARCHITECTURE.md).
- No fake data, no fake analytics/AdSense IDs, no placeholder verification records anywhere (grep-verified).

## How to run
```
cd calculators-platform
npm install
npm run dev      # http://localhost:3000 -> /en
npm test         # 170 tests
npm run build && npm start
```

## Next step — Phase 4 (needs the owner's approval first)
Phase 3 (Launch Readiness) is COMPLETE (see below). Nothing is
deployed yet — deployment needs the owner's own accounts (domain,
GitHub, hosting). Follow LAUNCH.md in order. Phase 4 is growth:
more calculators, more languages, content/SEO from real Search
Console data. Do NOT start Phase 4 without approval. Do NOT add a
backend/database, analytics, or ads unless the owner asks.

## Phase 3 — Launch Readiness — COMPLETE 2026-12-07
Launch readiness only — nothing deployed, no domain bought, no
account created, no GitHub push (all need the owner's accounts).
- **SEO audit (all 11 pages):** fixed homepage title brand
  duplication (74 → 61 chars), missing homepage hreflang,
  missing og:image on all pages, missing homepage FAQPage JSON-LD.
  New branded OG image generated locally (public/og-image.png,
  1200×630, 111 KB) and wired into all pages. All 10 meta
  descriptions shortened to 112–142 chars; Salary title shortened
  (served 90 → 77 chars). Footer h2 headings changed to <p>
  (same styling). Sitemap: 11 URLs with hreflang; robots.txt
  correct; internal links crawled — all 11 pages 200, no orphans.
  JSON-LD parsed from served HTML and valid (WebSite,
  WebApplication, FAQPage, BreadcrumbList).
- **Performance:** ~180 kB gzip JS per page (almost all Next.js
  framework — no cheap win, none made), 47.7 kB CSS, system fonts
  only (zero downloads), zero images. Real Core Web Vitals need a
  deployed URL + PageSpeed Insights.
- **Accessibility:** all 28 inputs labelled, aria-live results,
  keyboard order logical, focus-visible states, reduced-motion
  handling passes. Contrast computed: everything passes AA except
  white-on-brand-violet (4.35:1) — fixed to ≥6.2:1 on buttons,
  mode pills, step badges and homepage badge (from-brand →
  from-brand-deep). Fixed a no-JS defect: .reveal sections stayed
  invisible with JS disabled (added @media (scripting: none)).
- **Security/privacy:** grep-clean — no cookies, storage,
  tracking, analytics, AdSense, fetch or secrets in src/; zero
  off-device requests; all 6 security headers present on all
  checked routes; no config change needed. CSP 'unsafe-inline'
  trade-off unchanged and documented.
- **Preparation only:** empty NEXT_PUBLIC_GA_ID /
  NEXT_PUBLIC_ADSENSE_CLIENT_ID slots in .env.example (no IDs, no
  code wired); LAUNCH.md written — 8-step owner checklist
  (domain → GitHub → Vercel → verify → Search Console →
  Analytics → AdSense after traffic → post-launch checks), with
  costs and who-does-what for every step.
- **Verified 2026-12-07:** 170/170 tests, tsc clean, lint clean,
  build succeeds, live server: / → 307, /en + all 10 calculator
  pages + sitemap/robots/og-image → 200, /fr + unknown slug →
  404, 6 security headers, served HTML spot-checks for canonical/
  hreflang/OG/JSON-LD pass. Screenshots still blocked on this VM
  (Chromium WebGL policy) — check on a real phone.

## Phase 2 — COMPLETE 2026-12-07
All 10 first calculators live (Age + Percentage, BMI, Loan / EMI,
Compound Interest, Mortgage, Discount, GPA, Date, Salary), each with
its own URL, formula, worked example, 5 FAQs, tests and JSON-LD.
Global search bar added to the header on every page (desktop inline
input; mobile search icon expands a full-width input; synonyms like
"EMI" → Loan / EMI, "percent" → Percentage; Enter jumps to the first
live match; coming-soon entries, if any ever return, show as coming
soon with no link). Verified: 170/170 Vitest tests pass (33 Age,
18 Percentage, 20 BMI, 10 Loan, 10 Compound, 9 Mortgage, 18 Discount,
12 GPA, 16 Date, 9 Salary, 15 search); tsc clean; lint clean;
production build succeeds; live-server checks: / → 307 to /en, all
10 calculator URLs + /sitemap.xml + /robots.txt → 200, /fr /de and
unknown slugs → 404, all 6 security headers present, sitemap lists
all 11 URLs. Worked examples verified: EMI Rs. 100,000 @10%/5yr =
Rs. 2,124.70/mo; compound $1,000 @5%/10yr = $1,628.89; mortgage
$300,000/$60,000 down @6%/30yr = $1,438.92/mo; BMI 70kg/175cm =
22.9 Healthy; GPA example = 2.90; salary $60,000/yr = $5,000/mo.
Honest scope limits: Compound Interest has no monthly contributions
and no currency selector (USD only); Mortgage is P&I only, no
tax/insurance; Salary is gross equivalents only, no tax deducted
(Pakistan FBR version is a separate later page); BMI has a health
disclaimer. One display bug found and fixed in integration:
CategoryCard used to render "N live · 0 coming soon".

## Hero finalized — 2026-12-07
Owner-approved final homepage hero, applied to the real site code
(not just the preview): ONE single-column centred layout
(max-w 760px) on every screen size — phone, tablet, laptop, desktop —
so the hero looks the same everywhere; no two-column split at any
width. Stack: "Answers in seconds" eyebrow, "AllCalcHub" heading
(violet gradient only on "Calc"; "All"/"Hub" white), tagline "Every
calculation you need, all in one place." (16–19px), working registry
search, shortcut chips (EMI, Age, BMI, Percent, Discount), floating
result cards (Loan/EMI Rs. 2,125/month with count-up, Age 26 years,
BMI 22.4, Discount Save 30% — figures from the verified worked
examples), trust ribbon at the bottom ("FREE FOREVER • NO SIGN-UP •
INSTANT RESULTS • PRIVATE — YOUR DATA STAYS ON YOUR DEVICE • WORKS
ON PHONE & LAPTOP") in normal flow with bottom padding, so it can
never be hidden behind an app bar. Old hero copy removed ("Everyday
maths, answered in seconds." etc.). Verified 2026-12-07: 170/170
tests, tsc/lint clean, build succeeds, live server /en 200 with the
new copy present and old copy absent. Screenshots still blocked on
this VM (Chromium WebGL policy) — check on a real phone.

## Hero FINAL v2 — 2026-12-07 (owner: "Zabardast, final kar do")
Same single-column centred layout (max-w 760px, identical on every
screen), updated to the approved v2: heading is now
"AllCalculatorHub" — violet gradient ONLY on "Calculator";
"All"/"Hub" white. (Hero-only: the brand stays "AllCalcHub" in the
header, footer, metadata, JSON-LD and sitemap.) Stack after the
tagline: search, chips (EMI, Age, BMI, Percent, Discount), gold
cinematic circle (glowing gold/violet ring, slow orbit, "10
Calculators" core; gold tokens added to globals.css, CSS-only,
frozen under prefers-reduced-motion), then FOUR trust blocks in a
2x2 grid that is identical on phone and laptop — "Free Forever" and
"No Sign-Up" largest/brightest on top, "Instant Results" and
"Private & Safe" below (each with a one-line subline). No rotating
circular text; the old static trust ribbon is gone and "Works on
Phone & Laptop" appears nowhere. Below the blocks: three small
cards (Age 26 years, BMI 22.4, Percentage 50 from 20% of 250 —
Discount card replaced), then the Loan/EMI box (Rs. 2,125/month,
Rs. 100,000 · 10% · 5 years, count-up + progress bar). Verified
2026-12-07: 170/170 tests, tsc/lint clean, build succeeds (all
routes SSG), live server: / → 307, /en + all 10 calculator pages +
sitemap/robots → 200, /fr → 404, 5 security headers, served /en
HTML contains the new copy ("AllCalculatorHub", trust-block words,
"Rs. 2,125") and not the old copy ("Works on Phone", "Save 30%"
in the hero, old ribbon text). Git commit for this change is the
latest on the branch; zip rebuilt with it.

## Rules the owner set (keep following them)
- Do not skip any requirement silently; do not invent completed features; do not use fake data; do not create hundreds of low-quality pages; do not move to another phase without approval; do not claim a test passed unless it was actually run.
- Correctness, maintainability, performance and SEO over development speed.
- The owner manages the project; the assistant generates and maintains the code. Domain, hosting, GitHub, Google Search Console / Analytics / AdSense accounts are the owner's — the assistant never buys or creates them.
