import { Crest } from "@/components/ui/Logo";
import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { philosophies } from "@/config/site";

export const metadata: Metadata = { title: "About", description: "What AlgoZenith and the SRMCEM Chapter are, and why technical learning should start early." };

export default function AboutPage() {
  return (
    <>
      <PageHeader title="About the chapter" text="A campus-driven technical learning ecosystem that helps students start early, build strong DSA and development skills, and grow through competitions, mentorship and community." />
      <Section tone="white">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-4 leading-relaxed text-ink/85">
            <Crest />
            <h2 className="text-2xl font-extrabold text-ink">Parent platform and campus chapter</h2>
            <p>AlgoZenith is a technology learning platform focused primarily on DSA and development. The SRMCEM Chapter brings that learning philosophy to campus through structured learning initiatives, hands-on activities, mentorship, events and competitions.</p>
            <p>The chapter website is the public home for that work: a place to learn, register, compete, showcase projects and find people to learn with.</p>
          </div>
          <div className="space-y-4 leading-relaxed text-ink/85">
            <h2 className="text-2xl font-extrabold text-ink">Mission</h2>
            <p>To empower students to begin their technical journey early, develop strong problem-solving abilities, master essential development tools and gain practical experience through collaborative learning, projects, events and competitions.</p>
          </div>
        </div>
      </Section>
      <Section tone="light">
        <h2 className="mb-8 text-3xl font-extrabold text-ink">How we work</h2>
        <dl className="grid gap-6 md:grid-cols-2">
          {philosophies.map((p) => (
            <div key={p.title} className="rounded-none border border-ink bg-white p-6 shadow-brutal-lg"><dt className="font-heading text-lg font-bold text-ink">{p.title}</dt><dd className="mt-2 text-sm leading-relaxed text-mute">{p.text}</dd></div>
          ))}
        </dl>
        <div className="mt-10 flex flex-wrap gap-3"><ButtonLink href="/learning/roadmap">See the first-year roadmap</ButtonLink><ButtonLink href="/join" variant="secondary">Join Organizing Team</ButtonLink></div>
      </Section>
    </>
  );
}
