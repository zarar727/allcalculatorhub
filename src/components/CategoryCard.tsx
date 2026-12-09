import { CategoryIcon } from "./CalculatorIcon";
import type { LocalizedCalculator } from "@/content/calculators/loader";

interface CategoryCardProps {
  /** Registry id (for the icon), plus the translated name/description. */
  id: string;
  category: { title: string; description: string };
  calculators: LocalizedCalculator[];
  comingSoonLabel: string;
  liveLabel: string;
}

/**
 * A category card in the preview's glass style: glowing gradient
 * icon badge, Sora title, description and its calculators (live or
 * labelled coming soon).
 */
export default function CategoryCard({ id, category, calculators, comingSoonLabel, liveLabel }: CategoryCardProps) {
  const liveCount = calculators.filter((c) => c.status === "live").length;
  return (
    <article className="glass p-5 transition hover:-translate-y-1 hover:border-[rgba(157,123,255,0.65)] hover:shadow-[0_22px_48px_rgba(3,6,23,0.5),0_0_32px_rgba(124,92,255,0.42),inset_0_1px_0_rgba(255,255,255,0.16)]">
      <span className="icon-badge" aria-hidden="true">
        <CategoryIcon id={id} size={24} />
      </span>
      <h3 className="mt-3 font-display text-[1.08rem] font-extrabold tracking-tight">{category.title}</h3>
      <p className="mt-1.5 text-[0.92rem] leading-relaxed text-muted">{category.description}</p>
      <p className="mt-3 text-xs font-bold uppercase tracking-wider text-muted-2">
        {liveCount} {liveLabel}
        {calculators.length - liveCount > 0 && (
          <>
            {" "}&middot; {calculators.length - liveCount} {comingSoonLabel.toLowerCase()}
          </>
        )}
      </p>
      <ul className="mt-4 space-y-2">
        {calculators.map((c) => (
          <li key={c.slug} className="flex items-center justify-between gap-2 text-sm">
            <span className="font-semibold text-ink">{c.title}</span>
            {c.status === "coming-soon" && (
              <span className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-xs font-bold text-muted">
                {comingSoonLabel}
              </span>
            )}
          </li>
        ))}
      </ul>
    </article>
  );
}
