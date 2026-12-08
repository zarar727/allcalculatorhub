import type { FaqItem } from "@/lib/calculators/types";

interface FaqProps {
  items: FaqItem[];
}

/** Accessible FAQ accordion using native <details>/<summary>. */
export default function Faq({ items }: FaqProps) {
  return (
    <div className="mt-6 border-t border-white/10">
      {items.map((item) => (
        <details key={item.question} className="group border-b border-white/10 py-1">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-bold tracking-tight transition hover:text-lavender-soft [&::-webkit-details-marker]:hidden">
            {item.question}
            <span
              aria-hidden="true"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 transition-transform duration-300 group-open:rotate-180"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </span>
          </summary>
          <p className="mb-4 max-w-3xl text-[15.5px] text-muted">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
