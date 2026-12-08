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
    return [
      {
        // The standalone Mortgage Calculator was merged into the Loan
        // Calculator as its "Home loan" mode (final round, Section E).
        // Old links and search results keep working.
        source: "/:locale/mortgage-calculator",
        destination: "/:locale/loan-calculator",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
