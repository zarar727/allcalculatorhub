import Script from "next/script";

/**
 * Google Analytics 4 (gtag.js), loaded only when NEXT_PUBLIC_GA_ID is set.
 * The ID is a public measurement ID (visible in page source by design),
 * never a secret. When the env var is unset (local dev, or before the
 * owner creates the GA4 property) this renders nothing, so no request
 * is ever made to Google. See .env.example.
 */
export default function GoogleAnalytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  if (!gaId) return null;
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${gaId}');
        `}
      </Script>
    </>
  );
}
