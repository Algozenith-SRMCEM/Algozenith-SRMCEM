"use client";

import { useState, useTransition } from "react";
import { subscribeNewsletter } from "./actions";

export function NewsletterForm() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        start(async () => {
          const r = await subscribeNewsletter({
            email: String(f.get("email") ?? ""),
            consent: f.get("consent") === "on",
            company_website: String(f.get("company_website") ?? ""),
          } as never);
          setMsg({ ok: r.ok, text: r.message });
        });
      }}
      className="space-y-3"
    >
      <label htmlFor="nl-email" className="sr-only">Email address</label>
      <div className="flex gap-2">
        <input id="nl-email" name="email" type="email" required placeholder="you@srmcem.ac.in" className="input" />
        <button disabled={pending} className="min-h-11 shrink-0 rounded-none border border-ink bg-brand px-4 font-ui text-sm font-semibold text-ink shadow-brutal-sm transition-colors duration-150 hover:bg-brand-dark disabled:opacity-60">Subscribe</button>
      </div>
      <input name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="flex items-start gap-2 text-xs text-slate-300">
        <input type="checkbox" name="consent" required className="mt-0.5" />
        I agree to receive chapter updates by email and can unsubscribe at any time.
      </label>
      {msg && <p role="status" className={`text-xs ${msg.ok ? "text-cyan-300" : "text-red-300"}`}>{msg.text}</p>}
    </form>
  );
}
