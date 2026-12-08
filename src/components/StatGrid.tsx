export interface StatItem {
  value: string;
  label: string;
}

interface StatGridProps {
  stats: StatItem[];
}

/** Clean grid of statistic cards — values are pre-formatted strings. */
export default function StatGrid({ stats }: StatGridProps) {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-2xl border border-white/10 bg-white/[0.05] p-4 transition hover:-translate-y-0.5 hover:border-brand-light/50"
        >
          <div className="text-[clamp(19px,2.6vw,25px)] font-extrabold leading-tight tabular-nums tracking-tight">
            {s.value}
          </div>
          <div className="mt-1 text-[13px] font-semibold text-muted">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
