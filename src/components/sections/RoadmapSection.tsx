"use client";

import Link from "next/link";
import { useState } from "react";
import { roadmap } from "@/config/site";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";

export function Roadmap({ full }: { full?: boolean }) {
  const [activeId, setActiveId] = useState(roadmap[0].id);
  const active = roadmap.find((r) => r.id === activeId)!;

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <ol className={cn("flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0")} aria-label="Roadmap stages">
        {roadmap.map((r, i) => (
          <li key={r.id} className="shrink-0 lg:shrink">
            <button onClick={() => setActiveId(r.id)} aria-pressed={r.id === activeId}
              className={cn("flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                r.id === activeId ? "border-brand bg-brand text-white" : "border-line bg-white hover:border-brand")}>
              <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold", r.id === activeId ? "bg-white/20" : "bg-surface")}>{i + 1}</span>
              <span className="min-w-[10rem] lg:min-w-0">
                <span className={cn("block text-xs", r.id === activeId ? "text-blue-100" : "text-slate-500")}>{r.label}</span>
                <span className="block text-sm font-semibold leading-snug">{r.title}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <article className="rounded-xl border border-line bg-white p-6 sm:p-8" aria-live="polite">
        <p className="text-sm font-medium text-brand">{active.label}</p>
        <h3 className="mt-1 text-2xl font-extrabold">{active.title}</h3>
        <p className="mt-3 text-slate-600">{active.summary}</p>
        <h4 className="mt-6 text-sm font-bold">What to learn</h4>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700">{active.learn.map((l) => <li key={l}>{l}</li>)}</ul>
        <h4 className="mt-6 text-sm font-bold">Where you should be</h4>
        <p className="mt-1 text-sm text-slate-700">{active.outcome}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href={`/learning/${active.topic}`}>Open related topic</ButtonLink>
          {!full && <ButtonLink href="/learning/roadmap" variant="secondary">See full roadmap</ButtonLink>}
        </div>
        <p className="mt-6 text-xs text-slate-500">This roadmap is an illustrative guide, not a mandatory academic calendar. Move at your own pace. <Link href="/events" className="underline">See matching events</Link>.</p>
      </article>
    </div>
  );
}
