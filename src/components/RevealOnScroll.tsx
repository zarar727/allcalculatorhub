"use client";

import { useEffect } from "react";

/**
 * Adds .is-visible to .reveal elements as they enter the viewport.
 * Mounted once in the locale layout. If IntersectionObserver is
 * unavailable, everything is shown immediately.
 */
export default function RevealOnScroll() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll(".reveal"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    els.forEach((el) => io.observe(el));
    // Fallback: if the observer is slow to fire (slow JS, a long
    // task, a viewer that delays scripts), reveal everything after
    // 800ms — below-hero sections must never look blank on first
    // scroll. The cleanup below clears the timer on unmount.
    const fallback = window.setTimeout(() => {
      els.forEach((el) => el.classList.add("is-visible"));
    }, 800);
    return () => {
      io.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  return null;
}
