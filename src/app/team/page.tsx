import type { Metadata } from "next";
import Image from "next/image";
import { Github, Linkedin } from "lucide-react";
import { PageHeader, Section, EmptyState } from "@/components/ui/Section";
import { TeamLanyardRail, type LanyardMember } from "@/components/ui/team-lanyard-rail";
import { ButtonLink } from "@/components/ui/Button";
import { fetchRows } from "@/lib/data";
import type { TeamMemberRow } from "@/types";

export const metadata: Metadata = { title: "Our Team", description: "The students and faculty who run the AlgoZenith SRMCEM Chapter." };
export const revalidate = 600;

const departments: Record<string, string> = {
  leadership: "Chapter Leadership", technical: "Technical Team", events: "Event Management",
  pr: "Public Relations", creative: "Content, Design and Social Media", photography: "Photography",
};
const legacy: Record<string, string> = {
  "PR and Marketing": departments.pr, "Creative Design": departments.creative,
  "Content and Social Media": departments.creative, "Video and Photography": departments.photography,
};

function section(m: TeamMemberRow) {
  if (m.section === "Faculty Coordinator") return m.section;
  return departments[m.department ?? ""] ?? legacy[m.section] ?? m.section;
}

function toLanyardMember(m: TeamMemberRow, index: number): LanyardMember {
  const links = [
    ...(m.linkedin_url ? [{ label: "LinkedIn", href: m.linkedin_url }] : []),
    ...(m.github_url ? [{ label: "GitHub", href: m.github_url }] : []),
  ];
  return {
    id: m.id,
    name: m.full_name,
    role: m.designation,
    team: [section(m), m.branch, m.academic_year].filter(Boolean).join(" · "),
    image: m.photo_url ?? "",
    bio: m.bio ?? undefined,
    tags: m.skills ?? undefined,
    links: links.length ? links : undefined,
    tone: ((index % 5) + 1) as 1 | 2 | 3 | 4 | 5,
  };
}

export default async function TeamPage({ searchParams }: { searchParams: Promise<{ group?: string }> }) {
  const { rows } = await fetchRows<TeamMemberRow>("team_members", { eq: { status: "published" }, order: { column: "position" } });
  const current = rows.filter((r) => !r.is_alumni);
  const alumni = rows.filter((r) => r.is_alumni);
  const sections = [...new Set([...Object.values(departments), ...current.map(section)])]
    .filter((name) => current.some((member) => section(member) === name));
  const { group } = await searchParams;
  const selected = sections.find((name) => name === group);
  const railItems = current.filter((member) => !selected || section(member) === selected).map(toLanyardMember);

  return (
    <>
      <PageHeader title="Our team" text="The people behind the chapter's learning, events and community." />
      {sections.length > 0 && (
        <nav aria-label="Filter team" className="flex flex-wrap justify-center gap-3 p-5">
          {["All", ...sections].map((name) => {
            const active = (selected ?? "All") === name;
            return (
              <ButtonLink key={name} href={name === "All" ? "/team" : "/team?group=" + encodeURIComponent(name)}
                variant={active ? "primary" : "secondary"} aria-current={active ? "page" : undefined}>
                {name}
              </ButtonLink>
            );
          })}
        </nav>
      )}
      {railItems.length > 0 && <TeamLanyardRail key={selected ?? "all"}
        items={railItems}
        eyebrow={`Chapter Team · ${railItems.length} ${railItems.length === 1 ? "member" : "members"}`}
        heading="Meet the people running the chapter."
        caption="Brush along the rail to meet someone, pull a badge down, click to flip it."
        autoplay
        action={<ButtonLink href="/join">Join Organizing Team</ButtonLink>}
        className="border-b border-line"
      />}
      <Section tone="light">
        {rows.length === 0 && <EmptyState title="Team profiles are coming soon" text="Profiles appear here once the chapter publishes them." />}
        {sections.filter((s) => !selected || selected === s).map((s) => {
          const list = current.filter((r) => section(r) === s);
          return list.length ? <Group key={s} title={s} list={list} /> : null;
        })}
        {!selected && alumni.length > 0 && <Group title="Alumni and former leadership" list={alumni} />}
      </Section>
    </>
  );
}

function Group({ title, list }: { title: string; list: TeamMemberRow[] }) {
  return (
    <div className="mb-14">
      <h2 className="mb-6 text-2xl font-extrabold text-ink">{title}</h2>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((m) => (
          <li key={m.id} className="overflow-hidden rounded-none border border-ink bg-white shadow-brutal-lg">
            <div className="relative aspect-square bg-muted">{m.photo_url && <Image src={m.photo_url} alt={m.full_name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />}</div>
            <div className="p-5">
              <h3 className="font-bold text-ink">{m.full_name}</h3>
              <p className="font-ui text-sm font-semibold text-ink">{m.designation}</p>
              <p className="text-xs text-mute">{[m.branch, m.academic_year].filter(Boolean).join(", ")}</p>
              {m.bio && <p className="mt-2 line-clamp-3 text-sm text-mute">{m.bio}</p>}
              {m.skills && <ul className="mt-2 flex flex-wrap gap-1">{m.skills.map((s) => <li key={s} className="rounded-none border border-line bg-surface px-1.5 py-0.5 font-ui text-xs text-ink">{s}</li>)}</ul>}
              <div className="mt-3 flex gap-2">
                {m.linkedin_url && <a href={m.linkedin_url} target="_blank" rel="noopener noreferrer" aria-label={`${m.full_name} on LinkedIn`} className="text-ink hover:bg-brand"><Linkedin className="h-4 w-4" /></a>}
                {m.github_url && <a href={m.github_url} target="_blank" rel="noopener noreferrer" aria-label={`${m.full_name} on GitHub`} className="text-ink hover:bg-brand"><Github className="h-4 w-4" /></a>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
