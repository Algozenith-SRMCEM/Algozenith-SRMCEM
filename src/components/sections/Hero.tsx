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
    <section className="relative overflow-hidden bg-navy pt-32 pb-20 text-white sm:pt-40 sm:pb-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_-10%,rgba(37,99,235,0.28),transparent_70%),radial-gradient(ellipse_50%_40%_at_80%_20%,rgba(6,182,212,0.14),transparent_70%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_30%,black,transparent)]"
      />

      <Container className="relative">
        <div className="mx-auto max-w-5xl text-center">
          <h1 className="text-[clamp(2.85rem,7.2vw,6.25rem)] font-extrabold leading-[0.95] tracking-[-0.035em] text-white">
            Your Tech Journey Starts Here.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Learn DSA, build real-world software, and compete alongside SRMCEM peers from day one.
          </p>
          <div className="mt-9 flex justify-center">
            <ButtonLink href="/learning" className="px-7 py-3 text-base">
              Explore Learning
            </ButtonLink>
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-navy-2/90 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.75)] backdrop-blur-sm sm:mt-16">
          <div
            role="tablist"
            aria-label="Chapter learning tracks"
            className="flex overflow-x-auto border-b border-white/10 bg-white/[0.02]"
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
                    "shrink-0 border-b-2 px-5 py-3.5 text-sm font-medium transition-colors duration-200 ease-expo",
                    selected
                      ? "border-cyan-brand bg-white/[0.04] text-white"
                      : "border-transparent text-slate-400 hover:text-slate-200",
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
              <h2 className="text-xl font-bold text-white sm:text-2xl">{active.label}</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">{active.summary}</p>
              <Link
                href={active.href}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-brand transition-colors duration-200 hover:text-white"
              >
                Open track <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="overflow-hidden rounded-xl border border-white/10 bg-navy p-4 sm:p-5">
              <pre className="overflow-x-auto font-mono text-[13px] leading-6 text-slate-300">
                <code>{active.snippet}</code>
              </pre>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
