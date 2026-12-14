"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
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

export function Hero() {
  const [activeId, setActiveId] = useState(tracks[0].id);
  const active = tracks.find((t) => t.id === activeId) ?? tracks[0];

  return (
    <section className="relative overflow-hidden border-b border-line bg-surface pt-32 pb-20 text-ink sm:pt-40 sm:pb-24">
      <Container className="relative">
        <div className="mx-auto max-w-5xl text-center">
          <h1 className="text-[clamp(2.85rem,7vw,5.5rem)] font-extrabold leading-[0.98] tracking-[-0.02em] text-ink">
            Your Tech Journey Starts Here.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ink/80 sm:text-lg">
            Learn DSA, build real-world software, and compete alongside SRMCEM peers from day one.
          </p>
          <div className="mt-9 flex justify-center">
            <ButtonLink href="/learning" className="px-7 py-3 text-base">
              Explore Learning
            </ButtonLink>
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-5xl overflow-hidden rounded-none border border-ink bg-white shadow-brutal-lg sm:mt-16">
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
            role="tabpanel"
            aria-live="polite"
            className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_1.15fr] lg:items-center"
          >
            <div>
              <h2 className="text-2xl font-bold text-ink">{active.label}</h2>
              <p className="mt-3 text-base leading-relaxed text-mute">{active.summary}</p>
              <Link
                href={active.href}
                className="mt-5 inline-flex items-center gap-1.5 font-ui text-sm font-semibold text-ink underline decoration-2 underline-offset-4 transition-colors duration-150 hover:bg-brand"
              >
                Open track <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="overflow-hidden rounded-none border border-ink bg-navy p-4 shadow-brutal-sm sm:p-5">
              <pre className="overflow-x-auto font-mono text-[13px] leading-6 text-slate-200">
                <code>{active.snippet}</code>
              </pre>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
