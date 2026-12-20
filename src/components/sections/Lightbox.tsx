"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface MediaItem { id: string; url: string; caption: string | null }

export function GalleryGrid({ items }: { items: MediaItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const move = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + items.length) % items.length)), [items.length]);
  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open, move]);
  const cur = open === null ? null : items[open];
  return (
    <>
      <ul className="columns-2 gap-3 md:columns-3 lg:columns-4">
        {items.map((m, i) => (
          <li key={m.id} className="mb-3 break-inside-avoid">
            <button onClick={() => setOpen(i)} className="relative block w-full overflow-hidden rounded-none border border-ink bg-surface shadow-brutal-sm" aria-label={`Open photo${m.caption ? `: ${m.caption}` : ""}`}>
              <Image src={m.url} alt={m.caption ?? "Chapter photo"} width={600} height={450} className="h-auto w-full" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
      {cur && (
        <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4">
          <button onClick={() => setOpen(null)} aria-label="Close" className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white"><X /></button>
          <button onClick={() => move(-1)} aria-label="Previous photo" className="absolute left-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white"><ChevronLeft /></button>
          <figure className="max-h-full max-w-5xl text-center">
            <Image src={cur.url} alt={cur.caption ?? "Chapter photo"} width={1600} height={1200} className="max-h-[80vh] w-auto object-contain" />
            {cur.caption && <figcaption className="mt-3 text-sm text-slate-200">{cur.caption}</figcaption>}
          </figure>
          <button onClick={() => move(1)} aria-label="Next photo" className="absolute right-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white"><ChevronRight /></button>
        </div>
      )}
    </>
  );
}
