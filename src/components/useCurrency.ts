"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import {
  defaultCurrency,
  detectBrowserCurrency,
  rememberCurrency,
  type CurrencyCode,
} from "@/lib/currency";

const emptySubscribe = () => () => {};

/**
 * Currency state for money calculators.
 *
 * The server render and the first client render both use the
 * worldwide default (USD), so hydration always matches; the browser
 * snapshot then supplies the visitor's remembered choice or the
 * currency detected from their country — no mismatch, no flicker
 * errors, pages stay static.
 *
 * - `setCurrency` is for presets/examples/clear: temporary only.
 * - `chooseCurrency` is for the selector: the visitor's own choice,
 *   remembered for next time and on every money calculator.
 */
export function useCurrency(): [
  CurrencyCode,
  (currency: CurrencyCode | null) => void,
  (currency: CurrencyCode) => void,
] {
  const detected = useSyncExternalStore(
    emptySubscribe,
    detectBrowserCurrency,
    () => defaultCurrency,
  );
  const [override, setOverride] = useState<CurrencyCode | null>(null);

  const chooseCurrency = useCallback((next: CurrencyCode) => {
    setOverride(next);
    rememberCurrency(next);
  }, []);

  return [override ?? detected, setOverride, chooseCurrency];
}
