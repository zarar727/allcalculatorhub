"use client";

import { useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";

interface ResultActionsProps {
  /** Plain-text result, e.g. "I am 26 years, 1 month and 1 day old …". */
  text: string;
  copyLabel: string;
  copiedLabel: string;
  shareLabel: string;
  sharedLabel: string;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for browsers without async clipboard (or denied permission).
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Copy result + Share result buttons, shown under every calculator
 * result. Share uses the Web Share API when the device supports it
 * (phones) and falls back to copying to the clipboard. Each button
 * shows its "done" label briefly after it succeeds.
 */
export default function ResultActions({ text, copyLabel, copiedLabel, shareLabel, sharedLabel }: ResultActionsProps) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const timer = useRef<number | null>(null);

  const flash = (kind: "copy" | "share") => {
    if (timer.current) window.clearTimeout(timer.current);
    if (kind === "copy") setCopied(true);
    else setShared(true);
    timer.current = window.setTimeout(() => {
      setCopied(false);
      setShared(false);
    }, 2200);
  };

  const handleCopy = async () => {
    if (await copyToClipboard(text)) {
      trackEvent("result_copy");
      flash("copy");
    }
  };

  const handleShare = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ text });
        trackEvent("result_share");
        flash("share");
      } catch {
        // User cancelled the share sheet, or sharing failed —
        // fall back to copying so the result is still shared.
        if (await copyToClipboard(text)) {
          trackEvent("result_copy");
          flash("copy");
        }
      }
    } else if (await copyToClipboard(text)) {
      trackEvent("result_copy");
      flash("copy");
    }
  };

  const buttonClass =
    "inline-flex min-h-11 items-center rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-bold text-ink transition hover:border-lavender/50 hover:bg-white/10 active:translate-y-px";

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      <button type="button" onClick={handleCopy} className={buttonClass} aria-live="polite">
        {copied ? copiedLabel : copyLabel}
      </button>
      <button type="button" onClick={handleShare} className={buttonClass} aria-live="polite">
        {shared ? sharedLabel : shareLabel}
      </button>
    </div>
  );
}
