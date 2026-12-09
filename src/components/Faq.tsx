import type { FaqItem } from "@/lib/calculators/types";

interface FaqProps {
  items: FaqItem[];
}

/**
 * Accessible FAQ accordion using native <details>/<summary>, styled
 * like the preview: each question is a glass card with a bright
 * violet "+" toggle that becomes "–" when open.
 */
export default function Faq({ items }: FaqProps) {
  return (
    <div className="mt-6">
      {items.map((item) => (
        <details key={item.question} className="glass group mb-2.5 px-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-[17px] font-bold tracking-tight transition hover:text-lavender-soft [&::-webkit-details-marker]:hidden">
            {item.question}
            <span aria-hidden="true" className="shrink-0 text-[1.3rem] font-semibold leading-none text-brand-light">
              <span className="group-open:hidden">+</span>
              <span className="hidden group-open:inline">–</span>
            </span>
          </summary>
          <p className="mb-[18px] max-w-3xl text-[15.5px] leading-relaxed text-muted">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
