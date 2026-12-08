interface InfoSection {
  heading: string;
  paragraphs: string[];
}

interface InfoPageProps {
  title: string;
  lead: string;
  sections: InfoSection[];
  updatedLabel?: string;
  updatedDate?: string;
}

/**
 * Shared layout for the informational pages (About, Privacy, Terms,
 * Disclaimer): a centred single column, the same width as the
 * homepage, with the page title, an intro, and headed sections.
 * Content comes from the dictionary, so every language renders the
 * same structure.
 */
export default function InfoPage({ title, lead, sections, updatedLabel, updatedDate }: InfoPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-5 pb-20">
      <section className="pt-14 text-center sm:pt-16" aria-labelledby="info-title">
        <h1 id="info-title" className="mx-auto max-w-3xl text-[clamp(36px,6vw,56px)] font-extrabold leading-[1.05] tracking-tight animate-rise">
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[clamp(16px,2vw,19px)] leading-relaxed text-muted animate-rise" style={{ animationDelay: "0.12s" }}>
          {lead}
        </p>
      </section>
      <div className="mt-12 space-y-10 animate-rise" style={{ animationDelay: "0.2s" }}>
        {sections.map((s) => (
          <section key={s.heading} aria-labelledby={s.heading}>
            <h2 id={s.heading} className="text-[clamp(22px,3vw,28px)] font-extrabold tracking-tight">
              {s.heading}
            </h2>
            {s.paragraphs.map((p, i) => (
              <p key={i} className="mt-3 text-[16px] leading-relaxed text-muted">
                {p}
              </p>
            ))}
          </section>
        ))}
        {updatedLabel && updatedDate && (
          <p className="border-t border-white/10 pt-6 text-sm text-muted-2">
            {updatedLabel}: {updatedDate}
          </p>
        )}
      </div>
    </div>
  );
}
