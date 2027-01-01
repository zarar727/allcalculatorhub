import type { NextConfig } from "next";

/**
 * Security headers.
 *
 * CSP note: a strict nonce-based CSP requires dynamic rendering
 * (a fresh nonce per request), which conflicts with this site's
 * static-first architecture — Next.js inlines small scripts/styles
 * into its static pages. The policy below therefore allows
 * 'unsafe-inline' for scripts/styles (still blocking objects,
 * framing, foreign images and form targets), and is revisited if
 * a backend is ever added. See ARCHITECTURE.md.
 *
 * Google Analytics exception (added 2026-12-08, only active when
 * NEXT_PUBLIC_GA_ID is set): gtag.js loads from
 * www.googletagmanager.com, and GA4 sends events to
 * www.google-analytics.com / region1.google-analytics.com.
 * No other third-party origin is allowed.
 */
const securityHeaders = [
  { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.googletagmanager.com; connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://www.google-analytics.com; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Cache Components is deliberately OFF: this site is 100% static
  // pages, and the classic SSG behaviour is more predictable here —
  // unknown locales return a real 404 (dynamicParams=false) and
  // build-time values (e.g. the copyright year) are baked in at
  // build time, as a static site should. See ARCHITECTURE.md.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    // Legacy URL pattern: Google indexed /calculators/<slug>/ (and
    // /<locale>/calculators/<slug>/) from an early build; those URLs
    // 404 today while Search Console still shows them as top pages
    // (SEO audit 2026-12-25). Permanent-redirect ONLY real calculator
    // slugs to their current pages — unknown slugs still 404, so no
    // catch-all masks genuine not-found URLs.
    const legacySlug =
      "age-calculator|percentage-calculator|bmi-calculator|loan-calculator|compound-interest-calculator|discount-calculator|gpa-calculator|date-calculator|scientific-calculator|unit-converter|vat-gst-calculator|zakat-calculator|bill-split-calculator|marks-percentage-calculator|cgpa-calculator|salary-calculator";
    return [
      {
        // The standalone Mortgage Calculator was merged into the Loan
        // Calculator as its "Home loan" mode (final round, Section E).
        // Old links and search results keep working.
        source: "/:locale(en|ur|hi|ar)/mortgage-calculator",
        destination: "/:locale/loan-calculator",
        permanent: true,
      },
      {
        source: "/mortgage-calculator",
        destination: "/en/loan-calculator",
        permanent: true,
      },
      {
        source: "/calculators/mortgage-calculator",
        destination: "/en/loan-calculator",
        permanent: true,
      },
      {
        source: "/:locale(en|ur|hi|ar)/calculators/mortgage-calculator",
        destination: "/:locale/loan-calculator",
        permanent: true,
      },
      {
        source: `/calculators/:slug(${legacySlug})`,
        destination: "/en/:slug",
        permanent: true,
      },
      {
        source: `/:locale(en|ur|hi|ar)/calculators/:slug(${legacySlug})`,
        destination: "/:locale/:slug",
        permanent: true,
      },
      {
        source: `/ru/:slug(${legacySlug})`,
        destination: "/en/:slug",
        permanent: true,
      },
      { source: "/ru", destination: "/en", permanent: true },
      {
        // Legacy calculators index.
        source: "/calculators",
        destination: "/en",
        permanent: true,
      },
      {
        source: "/:locale(en|ur|hi|ar)/calculators",
        destination: "/:locale",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
