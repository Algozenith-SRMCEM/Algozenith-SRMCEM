"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createSession } from "./actions";
import { sessionWindow } from "./window";

export function CreateSession({ events }: { events: {id:string; title:string}[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  if (!events.length) return <p>Publish an event before creating a session.</p>;
  return <form className="mt-4 space-y-4" onSubmit={event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const invalid = sessionWindow(String(data.get("starts")),String(data.get("ends")));
    if (invalid) return setError(invalid);
    setError("");
    start(async () => {
      try {
        const result = await createSession(data);
        if ("error" in result) return setError(result.error ?? "Check your session details.");
        form.reset();
        form.closest("details")?.removeAttribute("open");
        router.push("/admin/attendance?session=" + result.id + "&saved=1#scanner");
      } catch { setError("Connection interrupted. Check Your sessions before retrying."); }
    });
  }}>
    <label className="block">Published event<select name="event" required className="input" defaultValue="">
      <option value="">Select event</option>{events.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
    </select></label>
    <label className="block">Session name<input name="title" className="input" required maxLength={120} /></label>
    <div className="grid gap-3 sm:grid-cols-2">
      <label>Opens (IST)<input type="datetime-local" name="starts" className="input" required /></label>
      <label>Closes (IST)<input type="datetime-local" name="ends" className="input" required /></label>
    </div>
    <p className="text-sm">For overnight sessions, choose the next date for closing.</p>
    <label className="block"><input type="checkbox" name="mandatory" /> Mandatory for certificates</label>
    {error && <p role="alert" className="text-red-800">{error}</p>}
    <button disabled={pending} className="rounded-lg bg-navy px-4 py-2 font-bold text-white">{pending ? "Saving…" : "Create session and open scanner"}</button>
  </form>;
}
