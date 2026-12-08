"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n/getDictionary";

interface ContactFormProps {
  dict: Dictionary["contact"];
}

/**
 * Contact form — deliberately simple and honest.
 * AllCalcHub publishes no email address, so the form does NOT send
 * anything itself: it composes a message and opens the visitor's
 * own mail app (a mailto: link with NO hardcoded recipient), so
 * nothing leaves the visitor's device until they press send in
 * their own mail app. No fake contact details anywhere.
 */
export default function ContactForm({ dict }: ContactFormProps) {
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);

  const inputClass =
    "w-full rounded-xl border border-white/20 bg-navy-950/60 px-4 py-3.5 text-base font-semibold text-ink transition hover:border-lavender/50 focus:border-brand-light focus:outline-none focus:ring-4 focus:ring-brand/30";

  const handleOpenMail = (e: React.FormEvent) => {
    e.preventDefault();
    const bodyLines = [
      message,
      "",
      name ? `— ${name}` : "",
      "",
      "Sent from the AllCalcHub contact page.",
    ].join("\n");
    const mailto = `mailto:?subject=${encodeURIComponent(subject || "AllCalcHub")}&body=${encodeURIComponent(bodyLines)}`;
    window.location.href = mailto;
    setOpened(true);
  };

  return (
    <div className="mx-auto max-w-3xl px-5 pb-20">
      <section className="pt-14 text-center sm:pt-16" aria-labelledby="contact-title">
        <h1 id="contact-title" className="mx-auto max-w-3xl text-[clamp(36px,6vw,56px)] font-extrabold leading-[1.05] tracking-tight animate-rise">
          {dict.title}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-[clamp(16px,2vw,19px)] leading-relaxed text-muted animate-rise" style={{ animationDelay: "0.12s" }}>
          {dict.lead}
        </p>
      </section>

      <div className="mt-10 rounded-3xl border border-amber-400/40 bg-amber-400/10 p-6 animate-rise" style={{ animationDelay: "0.2s" }}>
        <h2 className="text-lg font-extrabold text-amber-100">{dict.noEmailTitle}</h2>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">{dict.noEmailText}</p>
      </div>

      <form onSubmit={handleOpenMail} className="mt-8 animate-rise" style={{ animationDelay: "0.28s" }}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {dict.nameLabel}
            </label>
            <input
              type="text"
              id="contact-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="contact-subject" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
              {dict.subjectLabel}
            </label>
            <input
              type="text"
              id="contact-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              className={inputClass}
            />
          </div>
        </div>
        <div className="mt-4">
          <label htmlFor="contact-message" className="mb-2 block text-[13.5px] font-bold tracking-wide text-lavender-soft">
            {dict.messageLabel}
          </label>
          <textarea
            id="contact-message"
            rows={6}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            className={inputClass}
            aria-describedby="contact-message-hint"
          />
          <p id="contact-message-hint" className="mt-1.5 text-[13px] text-muted-2">{dict.messageHint}</p>
        </div>
        <button
          type="submit"
          className="mt-5 rounded-2xl bg-gradient-to-r from-brand-deep via-violet-700 to-indigo-600 px-6 py-4 text-base font-extrabold text-white shadow-xl shadow-brand/40 transition hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0"
        >
          {dict.openMailButton}
        </button>
        <p className="mt-3 text-sm text-muted">{dict.mailNote}</p>
        {opened && (
          <p role="status" className="mt-3 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-100">
            {dict.mailNote}
          </p>
        )}
      </form>
    </div>
  );
}
