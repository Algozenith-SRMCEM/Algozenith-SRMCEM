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
                  "flex w-full items-center gap-3.5 rounded-none border px-4 py-3 text-left transition-[background-color,border-color,box-shadow] duration-150",
                  isActive
                    ? "border-ink bg-brand text-ink shadow-brutal-sm"
                    : "border-line bg-white text-ink hover:border-ink",
                )}
              >
                <span className={cn("tabular-nums font-ui text-xs font-bold", isActive ? "text-ink" : "text-mute")}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="min-w-[10rem] lg:min-w-0">
                  <span className={cn("block font-ui text-xs", isActive ? "text-ink/80" : "text-mute")}>{r.label}</span>
                  <span className="block text-sm font-bold leading-snug">{r.title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <article className="rounded-none border border-ink bg-white p-6 shadow-brutal-lg sm:p-8" aria-live="polite">
        <p className="font-ui text-sm font-semibold text-ink">{active.label}</p>
        <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">{active.title}</h3>
        <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-mute">{active.summary}</p>
        <h4 className="mt-6 font-ui text-sm font-bold text-ink">What to learn</h4>
        <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-base text-ink/90">
          {active.learn.map((l) => <li key={l}>{l}</li>)}
        </ul>
        <h4 className="mt-6 font-ui text-sm font-bold text-ink">Where you should be</h4>
        <p className="mt-1.5 max-w-[60ch] text-base text-ink/90">{active.outcome}</p>
        <div className="mt-8 flex flex-wrap items-center gap-5">
          <ButtonLink href={`/learning/${active.topic}`}>Open related topic</ButtonLink>
          {!full && (
            <Link href="/learning/roadmap" className="inline-flex items-center gap-1.5 font-ui text-sm font-semibold text-ink underline underline-offset-4 hover:bg-brand">
              See full roadmap <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        <p className="mt-6 text-sm text-mute">
          This roadmap is an illustrative guide, not a mandatory academic calendar. Move at your own pace.{" "}
          <Link href="/events" className="underline hover:text-ink">See matching events</Link>.
        </p>
      </article>
    </div>
  );
}
