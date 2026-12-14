"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Linkedin, Github, BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Story {
  id: string; name: string; department: string | null; year: string | null; achievement: string | null;
  quote: string; photo_url: string | null; linkedin_url: string | null; github_url: string | null;
}

export function StoriesCarousel({ stories }: { stories: Story[] }) {
  const [i, setI] = useState(0);
  const s = stories[i];
  const go = (n: number) => setI((n + stories.length) % stories.length);
  return (
    <div>
      <div className="grid items-center gap-10 lg:grid-cols-[1fr_380px]" aria-live="polite">
        <div>
          {s.achievement && <p className="inline-flex items-center gap-2 border border-ink bg-brand px-2.5 py-1 font-ui text-xs font-semibold text-ink"><BadgeCheck className="h-4 w-4" />{s.achievement}</p>}
          <blockquote className="mt-4 font-heading text-xl leading-relaxed text-ink sm:text-2xl">&ldquo;{s.quote}&rdquo;</blockquote>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div>
              <p className="font-heading text-lg font-bold text-ink">{s.name}</p>
              <p className="text-sm text-mute">{[s.department, s.year && `Year ${s.year}`].filter(Boolean).join(", ")}</p>
            </div>
            {s.linkedin_url && <a href={s.linkedin_url} target="_blank" rel="noopener noreferrer" aria-label={`${s.name} on LinkedIn`} className="grid h-10 w-10 place-items-center rounded-none border border-ink bg-brand text-ink shadow-brutal-sm"><Linkedin className="h-4 w-4" /></a>}
            {s.github_url && <a href={s.github_url} target="_blank" rel="noopener noreferrer" aria-label={`${s.name} on GitHub`} className="grid h-10 w-10 place-items-center rounded-none border border-ink bg-ink text-white shadow-brutal-sm"><Github className="h-4 w-4" /></a>}
          </div>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-full border-2 border-ink bg-surface ring-4 ring-brand">
          {s.photo_url && <Image src={s.photo_url} alt={s.name} fill sizes="380px" className="object-cover" />}
        </div>
      </div>
      <div className="mt-10 flex items-center justify-center gap-3">
        <button onClick={() => go(i - 1)} aria-label="Previous story" className="grid h-11 w-11 place-items-center rounded-full border border-ink bg-white text-ink shadow-brutal-sm hover:bg-brand"><ChevronLeft className="h-5 w-5" /></button>
        <ul className="flex items-center gap-3">
          {stories.map((t, idx) => (
            <li key={t.id}>
              <button onClick={() => setI(idx)} aria-label={`Show story by ${t.name}`} aria-current={idx === i}
                className={cn("relative block h-14 w-14 overflow-hidden rounded-full border border-ink bg-surface transition-[opacity,box-shadow] duration-200 ease-expo", idx === i ? "ring-2 ring-brand ring-offset-2" : "opacity-60 hover:opacity-100")}>
                {t.photo_url && <Image src={t.photo_url} alt="" fill sizes="56px" className="object-cover" />}
              </button>
            </li>
          ))}
        </ul>
        <button onClick={() => go(i + 1)} aria-label="Next story" className="grid h-11 w-11 place-items-center rounded-full border border-ink bg-white text-ink shadow-brutal-sm hover:bg-brand"><ChevronRight className="h-5 w-5" /></button>
      </div>
    </div>
  );
}
