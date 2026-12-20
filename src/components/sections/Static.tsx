import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { domains, philosophies } from "@/config/site";

export function AboutIntro() {
  const pillars = [
    "Structured learning paths and a first-year roadmap",
    "Workshops, bootcamps and tech talks",
    "Hackathons and coding contests",
    "Mentors, projects and a peer community",
  ];
  return (
    <Section tone="white">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div>
          <h2 className="text-[var(--text-heading)] font-extrabold leading-[1.1] tracking-[-0.02em] text-ink">
            What we do at SRMCEM
          </h2>
          <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-mute">
            AlgoZenith is a technology learning platform focused on DSA and development. The SRMCEM Chapter brings that learning philosophy to campus through structured learning, hands-on events, mentorship and competitions.
          </p>
          <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-mute">
            It exists so students can begin in the first year, learn the right tools, build real projects and grow together instead of figuring it all out alone.
          </p>
          <div className="mt-8">
            <ButtonLink href="/about" variant="secondary">Learn more about the chapter</ButtonLink>
          </div>
        </div>
        <ul className="divide-y divide-line border-y border-line">
          {pillars.map((t) => (
            <li key={t} className="flex items-center justify-between gap-4 py-5 text-base font-medium leading-relaxed text-ink">
              <span>{t}</span>
              <span aria-hidden className="h-2.5 w-2.5 shrink-0 border border-ink bg-brand" />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export function Philosophies() {
  return (
    <Section tone="dark2">
      <SectionHeading dark title="Four ideas we build on" />
      <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {philosophies.map(({ icon: Icon, title, text }) => (
          <li key={title} className="border-t border-white/20 pt-6">
            <Icon className="h-6 w-6 text-brand" aria-hidden />
            <h3 className="mt-4 text-lg font-bold text-white">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Domains() {
  return (
    <Section tone="light">
      <SectionHeading title="Pick a learning domain" text="Each domain opens a curated path with topics, resources and practice." />
      <ul className="divide-y divide-line border border-ink bg-white shadow-brutal-lg">
        {domains.map(({ icon: Icon, title, text, href }) => (
          <li key={title}>
            <Link
              href={href}
              className="group grid items-center gap-4 px-5 py-6 transition-colors duration-150 hover:bg-surface sm:grid-cols-[auto_1fr_auto] sm:px-6"
            >
              <div className="flex items-center gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-none border border-ink bg-surface text-ink transition-colors duration-150 group-hover:bg-brand">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="text-lg font-bold text-ink">{title}</h3>
              </div>
              <p className="text-sm leading-relaxed text-mute sm:px-4">{text}</p>
              <span className="inline-flex items-center gap-1.5 font-ui text-sm font-semibold text-ink">
                Open <ArrowRight className="h-4 w-4 transition-transform duration-200 ease-expo group-hover:translate-x-1" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function JoinCta() {
  return (
    <Section tone="dark">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="text-[var(--text-heading)] font-extrabold leading-[1.08] tracking-[-0.02em] sm:text-5xl">
          Help run the chapter
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-300">
          Plan events, mentor students, design posters or photograph workshops with the organizing team.
        </p>
        <div className="mt-8 flex flex-wrap gap-4 justify-center">
          <ButtonLink href="/team" variant="secondary">Meet the team</ButtonLink>
          <ButtonLink href="/join" className="px-7 py-3 text-base">Join Organizing Team</ButtonLink>
        </div>
      </div>
    </Section>
  );
}
