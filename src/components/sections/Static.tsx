import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Section, SectionHeading } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { domains, philosophies } from "@/config/site";

export function AboutIntro() {
  return (
    <Section tone="white">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="text-3xl font-extrabold sm:text-4xl">A technical growth platform for SRMCEM students</h2>
          <p className="mt-5 leading-relaxed text-slate-600">
            AlgoZenith is a technology learning platform focused on DSA and development. The SRMCEM Chapter brings that learning philosophy to campus through structured learning, hands-on events, mentorship and competitions.
          </p>
          <p className="mt-4 leading-relaxed text-slate-600">
            It exists so students can begin in the first year, learn the right tools, build real projects and grow together instead of figuring it all out alone.
          </p>
          <div className="mt-7"><ButtonLink href="/about" variant="secondary">Learn more about the chapter</ButtonLink></div>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2">
          {["Structured learning paths and a first-year roadmap", "Workshops, bootcamps and tech talks", "Hackathons and coding contests", "Mentors, projects and a peer community"].map((t) => (
            <li key={t} className="rounded-xl border border-line bg-surface p-5 text-sm font-medium leading-relaxed">{t}</li>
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
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {philosophies.map(({ icon: Icon, title, text }) => (
          <li key={title} className="rounded-xl border border-white/10 bg-navy-card p-6 transition-colors hover:border-cyan-brand/50">
            <Icon className="h-7 w-7 text-cyan-brand" aria-hidden />
            <h3 className="mt-4 text-lg font-bold">{title}</h3>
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
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {domains.map(({ icon: Icon, title, text, href }) => (
          <li key={title}>
            <Link href={href} className="group flex h-full flex-col rounded-xl border border-line bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-brand hover:shadow-md">
              <Icon className="h-7 w-7 text-brand" aria-hidden />
              <h3 className="mt-4 text-lg font-bold">{title}</h3>
              <p className="mt-2 flex-1 text-sm text-slate-600">{text}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand">Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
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
        <h2 className="text-3xl font-extrabold sm:text-5xl">Your Technical Journey Starts Here.</h2>
        <p className="mt-5 text-slate-300">Apply for membership to join workshops, contests, mentorship and projects with the chapter.</p>
        <div className="mt-8 flex justify-center"><ButtonLink href="/join">Become a Member</ButtonLink></div>
      </div>
    </Section>
  );
}
