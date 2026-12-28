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
          // Owner testing must not distort reports: visit any page once
          // with ?internal=1 on each device/browser to mark it internal
          // (stored locally); GA4 Admin > Data filters can then exclude
          // traffic_type=internal. ?internal=0 clears the mark.
          try {
            var q = new URLSearchParams(window.location.search).get('internal');
            if (q === '1') localStorage.setItem('allcalchub_internal', '1');
            if (q === '0') localStorage.removeItem('allcalchub_internal');
          } catch (e) {}
          var internal = false;
          try { internal = localStorage.getItem('allcalchub_internal') === '1'; } catch (e) {}
          gtag('config', '${gaId}', internal ? { traffic_type: 'internal' } : {});
        `}
      </Script>
    </>
  );
}
