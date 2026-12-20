"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Section";
import { cn } from "@/lib/utils";

const tracks = [
  {
    id: "dsa",
    label: "DSA & Problem Solving",
    href: "/learning#dsa",
    summary: "Master arrays, recursion, trees, graphs, and dynamic programming through structured weekly sheets.",
    snippet: `// Binary search on answer — O(n log max)
function minDays(bloomDay: number[], m: number, k: number) {
  let lo = 1, hi = Math.max(...bloomDay);
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    canMake(bloomDay, m, k, mid) ? (hi = mid) : (lo = mid + 1);
  }
  return lo;
}`,
  },
  {
    id: "web",
    label: "Full-Stack Development",
    href: "/learning#development",
    summary: "Ship real applications with semantic HTML, TypeScript, React, Next.js, and Postgres backends.",
    snippet: `// Server action with Zod validation
export async function createProject(formData: FormData) {
  const parsed = projectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.flatten() };
  await db.insert("projects").values(parsed.data);
  revalidatePath("/projects");
}`,
  },
  {
    id: "hackathons",
    label: "Contests & Hackathons",
    href: "/competitions",
    summary: "Compete in timed DSA rounds, intra-college sprints, and 36-hour national hackathon builds.",
    snippet: `# 48-hour hackathon sprint checklist
git checkout -b feat/realtime-judge
npm run typecheck && npm run build
# Deploy preview -> pitch -> ship`,
  },
  {
    id: "roadmap",
    label: "First-Year Roadmap",
    href: "/learning/roadmap",
    summary: "Follow a month-by-month path from your first line of code to deployed team projects.",
    snippet: `Month 01 -> Programming fundamentals & debugging
Month 02 -> Git, GitHub & VS Code workflow
Month 04 -> Responsive web & DOM interactivity
Month 09 -> Team hackathons & portfolio polish`,
  },
];

export function LearningTracks() {
  const [activeId, setActiveId] = useState(tracks[0].id);
  const active = tracks.find((t) => t.id === activeId) ?? tracks[0];

  return (
    <Container className="py-10">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-none border border-ink bg-white shadow-brutal-lg">
          <div
            role="tablist"
            aria-label="Chapter learning tracks"
            className="flex overflow-x-auto border-b border-ink bg-surface font-ui"
          >
            {tracks.map((track) => {
              const selected = track.id === active.id;
              return (
                <button
                  key={track.id}
                  role="tab"
                  id={`track-${track.id}`}
                  aria-controls="track-panel"
                  tabIndex={selected ? 0 : -1}
                  onKeyDown={(event) => {
                    const index = tracks.indexOf(track);
                    const next = { ArrowRight: (index + 1) % tracks.length,
                      ArrowLeft: (index + tracks.length - 1) % tracks.length,
                      Home: 0, End: tracks.length - 1 }[event.key];
                    if (next === undefined) return;
                    event.preventDefault();
                    setActiveId(tracks[next].id);
                    document.getElementById(`track-${tracks[next].id}`)?.focus();
                  }}
                  aria-selected={selected}
                  onClick={() => setActiveId(track.id)}
                  className={cn(
                    "shrink-0 border-r border-line px-5 py-3.5 text-sm font-semibold transition-colors duration-150",
                    selected
                      ? "bg-brand text-ink"
                      : "bg-transparent text-mute hover:bg-white hover:text-ink",
                  )}
                >
                  {track.label}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel" id="track-panel" aria-labelledby={`track-${active.id}`} tabIndex={0}
            aria-live="polite"
            className="grid grid-cols-1 gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_1.15fr] lg:items-center"
          >
            <div className="min-w-0">
              <h2 className="text-2xl font-bold text-ink">{active.label}</h2>
              <p className="mt-3 text-base leading-relaxed text-mute">{active.summary}</p>
              <Link
                href={active.href}
                className="mt-5 inline-flex items-center gap-1.5 font-ui text-sm font-semibold text-ink underline decoration-2 underline-offset-4 transition-colors duration-150 hover:bg-brand"
              >
                Open track <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="min-w-0 overflow-hidden rounded-none border border-ink bg-navy p-4 shadow-brutal-sm sm:p-5">
              <pre className="overflow-x-auto font-mono text-[13px] leading-6 text-slate-200">
                <code>{active.snippet}</code>
              </pre>
            </div>
          </div>
        </div>
      </Container>

  );
}
