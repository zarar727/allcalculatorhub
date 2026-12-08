interface DateFieldProps {
  id: string;
  label: string;
  hint: string;
  value: string;
  max?: string;
  onChange: (value: string) => void;
}

/** Labelled date input with a consistent premium style. */
export default function DateField({ id, label, hint, value, max, onChange }: DateFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
        {label}
      </label>
      <input
        type="date"
        id={id}
        name={id}
        value={value}
        max={max}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30"
      />
      <p className="mt-1.5 text-[13px] text-muted-2">{hint}</p>
    </div>
  );
}
