/**
 * Canonical site URL.
 * Production value comes from NEXT_PUBLIC_SITE_URL (see .env.example).
 * It is never hardcoded to a fake domain: unset in development it
 * falls back to localhost, which is clearly a local address.
 * Set NEXT_PUBLIC_SITE_URL before launch or canonicals, sitemap
 * and Open Graph URLs will point at localhost.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  if (raw) return raw;
  return "http://localhost:3000";
}
