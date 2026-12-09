import type { AgeResult } from "@/lib/calculators/age";
import { formatLong } from "@/lib/calculators/age";
import StatGrid from "./StatGrid";
import type { Dictionary } from "@/lib/i18n/getDictionary";

interface ResultCardProps {
  result: AgeResult;
  /** Animated (counted-up) display values, keyed by stat id. */
  display: Record<string, string>;
  dict: Dictionary["age"];
  /** Zodiac sign is optional — when false the zodiac stat and its
   * note are hidden (the toggle lives in AgeCalculator). */
  showZodiac: boolean;
}

/**
 * Animated results dashboard for the Age Calculator.
 * Purely presentational: all maths lives in lib/calculators/age.ts
 * and all animation values are passed in as props.
 */
export default function ResultCard({ result, display, dict, showZodiac }: ResultCardProps) {
  return (
    <div className="mt-6 animate-rise" aria-live="polite">
      <div className="glass p-5 shadow-[0_18px_42px_rgba(3,6,23,0.5),0_0_42px_rgba(124,92,255,0.45),0_0_80px_rgba(124,92,255,0.25),inset_0_1px_0_rgba(255,255,255,0.14)] sm:p-7">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-lavender">{dict.resultLabel}</p>
        <p className="mt-2 text-[clamp(30px,6vw,48px)] font-extrabold leading-tight tracking-tight">
          <span className="tabular-nums">{display.years ?? result.years}</span> {dict.years},{" "}
          <span className="tabular-nums">{display.months ?? result.months}</span> {dict.months},{" "}
          <span className="tabular-nums">{display.days ?? result.days}</span> {dict.days}
        </p>
        <p className="mt-1 text-[15px] text-muted">
          {dict.asOf} <strong className="text-ink">{formatLong(result.at)}</strong> &middot; {dict.born}{" "}
          <strong className="text-ink">{formatLong(result.dob)}</strong>
        </p>
      </div>

      <StatGrid
        stats={[
          { value: display.totalDays ?? String(result.totalDays), label: dict.totalDays },
          { value: display.totalMonths ?? String(result.totalMonths), label: dict.totalMonths },
          { value: display.totalWeeks ?? String(result.totalWeeks), label: dict.totalWeeks },
          { value: display.totalHours ?? String(result.totalHours), label: dict.totalHours },
          { value: result.weekday, label: dict.bornOn },
          ...(showZodiac ? [{ value: result.zodiac, label: dict.zodiac }] : []),
        ]}
      />

      {showZodiac && <p className="mt-3 text-[13px] text-muted-2">{dict.zodiacNote}</p>}

      <div className="mt-3 flex flex-wrap items-center gap-4 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4">
        <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-400/20 text-emerald-300">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </span>
        <p className="m-0 text-[15px]">
          {dict.nextBirthday}: <strong>{formatLong(result.nextBirthday)}</strong>
        </p>
        <p className="ml-auto text-right text-[13px] text-muted">
          <b className="block text-2xl tracking-tight text-ink tabular-nums">{display.daysToNext ?? result.daysToNext}</b>
          {dict.daysToGo}
        </p>
      </div>

      <div className="mt-4">
        <div className="flex flex-wrap justify-between gap-3 text-[13px] font-semibold text-muted">
          <span>{dict.yearProgress}</span>
          <span>{result.yearProgress}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand to-sky-400 transition-[width] duration-700 ease-out"
            style={{ width: `${result.yearProgress}%` }}
            role="progressbar"
            aria-valuenow={result.yearProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={dict.yearProgress}
          />
        </div>
      </div>
    </div>
  );
}
