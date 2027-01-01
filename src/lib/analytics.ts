/**
 * GA4 interaction events — privacy-safe by design.
 *
 * Only fixed, non-personal facts are ever sent: the event name, the
 * calculator slug and the page locale (both read from the URL path),
 * and for language switches the from/to locale codes. User input
 * values, results and free text are NEVER sent — the parameter
 * allowlist below drops anything else, so a future caller cannot
 * accidentally leak a number the visitor typed.
 *
 * When GA4 is not loaded (no NEXT_PUBLIC_GA_ID, local dev, blocked
 * script) every call is a silent no-op.
 */

export type AnalyticsEvent =
  | "calculator_calculate_attempt"
  | "calculator_calculate_success"
  | "calculator_calculate_error"
  | "result_copy"
  | "result_share"
  | "language_switch";

const ALLOWED_PARAMS = ["calculator", "locale", "from_locale", "to_locale"] as const;
type AllowedParam = (typeof ALLOWED_PARAMS)[number];

const LOCALES = ["en", "ur", "hi", "ar"];

/** Extract { locale, calculator } from /{locale}/{slug} paths. */
export function parseCalculatorPath(pathname: string): { locale: string; calculator: string } {
  const parts = pathname.split("/").filter(Boolean);
  const locale = parts.length > 0 && LOCALES.includes(parts[0]) ? parts[0] : "en";
  const calculator = parts.length > 1 ? parts[1] : "home";
  return { locale, calculator };
}

/** Keep only allowlisted, short string params — drop everything else. */
export function sanitizeParams(
  params: Record<string, unknown>,
): Partial<Record<AllowedParam, string>> {
  const out: Partial<Record<AllowedParam, string>> = {};
  for (const key of ALLOWED_PARAMS) {
    const value = params[key];
    if (typeof value === "string" && value.length > 0 && value.length <= 64) {
      out[key] = value;
    }
  }
  return out;
}

type GtagFn = (command: "event", eventName: string, params: Record<string, string>) => void;

/**
 * Send one GA4 event. Calculator/locale are filled from the current
 * URL unless explicitly provided. Never throws.
 */
export function trackEvent(
  event: AnalyticsEvent,
  extra: Partial<Record<AllowedParam, string>> = {},
): void {
  try {
    if (typeof window === "undefined") return;
    const gtag = (window as unknown as { gtag?: GtagFn }).gtag;
    if (typeof gtag !== "function") return;
    const fromPath = parseCalculatorPath(window.location.pathname);
    const params = sanitizeParams({ ...fromPath, ...extra });
    gtag("event", event, params);
  } catch {
    // Analytics must never break a calculator.
  }
}
