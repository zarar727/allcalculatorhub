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
          className="glass p-4 transition hover:-translate-y-0.5 hover:border-[rgba(157,123,255,0.65)] hover:shadow-[0_18px_42px_rgba(3,6,23,0.5),0_0_32px_rgba(124,92,255,0.4),inset_0_1px_0_rgba(255,255,255,0.16)]"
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
