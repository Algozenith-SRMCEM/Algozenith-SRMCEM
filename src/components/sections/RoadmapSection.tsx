"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { roadmap } from "@/config/site";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";

export function Roadmap({ full }: { full?: boolean }) {
  const [activeId, setActiveId] = useState(roadmap[0].id);
  const active = roadmap.find((r) => r.id === activeId)!;

  return (
    <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
      <ol className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0" aria-label="Roadmap stages">
        {roadmap.map((r, i) => {
          const isActive = r.id === activeId;
          return (
            <li key={r.id} className="shrink-0 lg:shrink">
              <button
                onClick={() => setActiveId(r.id)}
                aria-pressed={isActive}
                className={cn(
                  "flex w-full items-center gap-3.5 rounded-xl border px-4 py-3 text-left transition-[background-color,border-color,color] duration-200 ease-expo",
                  isActive
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-white hover:border-brand/60",
                )}
              >
                <span className={cn("tabular-nums text-xs font-bold", isActive ? "text-blue-100" : "text-slate-400")}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="min-w-[10rem] lg:min-w-0">
                  <span className={cn("block text-xs", isActive ? "text-blue-100" : "text-slate-500")}>{r.label}</span>
                  <span className="block text-sm font-semibold leading-snug">{r.title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <article className="rounded-2xl border border-line bg-white p-6 sm:p-8" aria-live="polite">
        <p className="text-sm font-semibold text-brand">{active.label}</p>
        <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">{active.title}</h3>
        <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-slate-600">{active.summary}</p>
        <h4 className="mt-6 text-sm font-bold text-ink">What to learn</h4>
        <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-base text-slate-700">
          {active.learn.map((l) => <li key={l}>{l}</li>)}
        </ul>
        <h4 className="mt-6 text-sm font-bold text-ink">Where you should be</h4>
        <p className="mt-1.5 max-w-[60ch] text-base text-slate-700">{active.outcome}</p>
        <div className="mt-8 flex flex-wrap items-center gap-5">
          <ButtonLink href={`/learning/${active.topic}`}>Open related topic</ButtonLink>
          {!full && (
            <Link href="/learning/roadmap" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
              See full roadmap <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        <p className="mt-6 text-sm text-slate-500">
          This roadmap is an illustrative guide, not a mandatory academic calendar. Move at your own pace.{" "}
          <Link href="/events" className="underline hover:text-ink">See matching events</Link>.
        </p>
      </article>
    </div>
  );
}
