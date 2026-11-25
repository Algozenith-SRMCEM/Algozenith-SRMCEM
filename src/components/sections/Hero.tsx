import { Braces, GitBranch, Terminal, Cpu, Code2 } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";

const tiles = [
  { Icon: Braces, cls: "left-0 top-6", delay: "0s" },
  { Icon: GitBranch, cls: "right-2 top-0", delay: "1.2s" },
  { Icon: Terminal, cls: "-left-2 bottom-10", delay: "2s" },
  { Icon: Cpu, cls: "right-0 bottom-4", delay: "0.6s" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.04)_1px,transparent_1px)] bg-[size:48px_48px]" />
      <Container className="relative grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-sm text-slate-300">
            <Code2 className="h-4 w-4 text-cyan-brand" /> AlgoZenith SRMCEM Chapter
          </p>
          <h1 className="text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl">Your Tech Journey Starts Here.</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
            Learn DSA, master development, participate in hackathons, build real-world projects and grow with the AlgoZenith SRMCEM community.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/learning">Explore Learning</ButtonLink>
            <ButtonLink href="/join" variant="dark">Join Our Community</ButtonLink>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-lg py-8" aria-hidden>
          {tiles.map(({ Icon, cls, delay }, i) => (
            <div key={i} style={{ animationDelay: delay }} className={`absolute ${cls} z-10 grid h-14 w-14 animate-floaty place-items-center rounded-xl border border-white/10 bg-navy-card shadow-lg`}>
              <Icon className="h-6 w-6 text-cyan-brand" />
            </div>
          ))}
          <div className="mx-6 overflow-hidden rounded-xl border border-white/10 bg-navy-2 shadow-2xl">
            <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
              <span className="h-3 w-3 rounded-full bg-red-400/70" /><span className="h-3 w-3 rounded-full bg-amber-400/70" /><span className="h-3 w-3 rounded-full bg-emerald-400/70" />
              <span className="ml-3 text-xs text-slate-400">first-year.ts</span>
            </div>
            <pre className="overflow-x-auto p-5 text-[13px] leading-6 text-slate-300"><code>{`const journey = [
  "start early",
  "learn smart",
  "build better",
  "grow together",
];

for (const step of journey) {
  practice(step);
  ship(step);
}`}</code></pre>
          </div>
        </div>
      </Container>
    </section>
  );
}
