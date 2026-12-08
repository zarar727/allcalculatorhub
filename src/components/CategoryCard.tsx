import type { LocalizedCalculator } from "@/content/calculators/loader";

interface CategoryCardProps {
  /** Translated category name/description, from dict.categories. */
  category: { title: string; description: string };
  calculators: LocalizedCalculator[];
  comingSoonLabel: string;
  liveLabel: string;
}

/** A category card: title, description and its calculators (live or labelled coming soon). */
export default function CategoryCard({ category, calculators, comingSoonLabel, liveLabel }: CategoryCardProps) {
  const liveCount = calculators.filter((c) => c.status === "live").length;
  return (
    <article className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition hover:-translate-y-1 hover:border-brand-light/50 hover:bg-white/[0.06]">
      <h3 className="text-lg font-extrabold tracking-tight">{category.title}</h3>
      <p className="mt-1 text-sm text-muted">{category.description}</p>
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
