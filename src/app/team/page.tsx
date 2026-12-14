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

const sections = ["Chapter Leadership", "Technical Team", "Event Management", "PR and Marketing", "Creative Design", "Video and Photography", "Content and Social Media", "Faculty Coordinator"];

function toLanyardMember(m: TeamMemberRow, index: number): LanyardMember {
  const links = [
    ...(m.linkedin_url ? [{ label: "LinkedIn", href: m.linkedin_url }] : []),
    ...(m.github_url ? [{ label: "GitHub", href: m.github_url }] : []),
  ];
  return {
    id: m.id,
    name: m.full_name,
    role: m.designation,
    team: [m.section, m.branch, m.academic_year].filter(Boolean).join(" · "),
    image: m.photo_url ?? "",
    bio: m.bio ?? undefined,
    tags: m.skills ?? undefined,
    links: links.length ? links : undefined,
    tone: ((index % 5) + 1) as 1 | 2 | 3 | 4 | 5,
  };
}

const PLACEHOLDER_TEAM: LanyardMember[] = [
  {
    id: "chapter-lead",
    name: "Aarav Sharma",
    role: "Chapter Lead",
    team: "AlgoZenith · Leadership",
    tone: 1,
    image: "https://cdn.21st.dev/assets/mirror/b3/b30528dd471f65d68c0a32c02007e30235fb6f0292b70cee0b8ce8efc65a0370.jpg",
    bio: "Coordinates chapter initiatives, faculty mentorship, and campus-wide technical events.",
    tags: ["Leadership", "DSA", "SRMCEM"],
    links: [{ label: "LinkedIn", href: "#" }, { label: "GitHub", href: "#" }],
  },
  {
    id: "tech-lead",
    name: "Ananya Verma",
    role: "Technical Lead",
    team: "AlgoZenith · Technical",
    tone: 2,
    image: "https://cdn.21st.dev/assets/mirror/01/0129a921379e99ffcfab45433afaff19fce694d988053594aca9f81bdc84030b.jpg",
    bio: "Designs DSA problem sheets, leads weekly coding sessions, and mentors student builds.",
    tags: ["C++", "Next.js", "Mentorship"],
    links: [{ label: "LinkedIn", href: "#" }, { label: "GitHub", href: "#" }],
  },
  {
    id: "cp-lead",
    name: "Rohan Gupta",
    role: "Competitive Programming Lead",
    team: "AlgoZenith · Contests",
    tone: 3,
    image: "https://cdn.21st.dev/assets/mirror/3c/3cfeb559f917fcbdf360c177307aff2a9ea4db2f283175f2079d152d8e66a16e.jpg",
    bio: "Runs bi-weekly rated contests and editorial walkthroughs for first- and second-year coders.",
    tags: ["Algorithms", "Graphs", "DP"],
    links: [{ label: "LinkedIn", href: "#" }, { label: "GitHub", href: "#" }],
  },
  {
    id: "web-lead",
    name: "Priya Mishra",
    role: "Full-Stack Lead",
    team: "AlgoZenith · Web",
    tone: 4,
    image: "https://cdn.21st.dev/assets/mirror/31/3192d5cfd93963226a5f4c8a6a8cbc6913f975b44ac4e39299fe57ee85367f1e.jpg",
    bio: "Guides students from HTML/CSS basics to shipping full-stack hackathon projects.",
    tags: ["React", "TypeScript", "Postgres"],
    links: [{ label: "LinkedIn", href: "#" }, { label: "GitHub", href: "#" }],
  },
  {
    id: "events-lead",
    name: "Kabir Singh",
    role: "Event Management Lead",
    team: "AlgoZenith · Operations",
    tone: 5,
    image: "https://cdn.21st.dev/assets/mirror/3f/3f7507b8577ffc6f2647006f918735f239d409fe50c5e74c70b924bf618fbcd9.jpg",
    bio: "Organizes campus bootcamps, speaker sessions, and 24-hour intra-college hackathons.",
    tags: ["Hackathons", "Workshops"],
    links: [{ label: "LinkedIn", href: "#" }],
  },
  {
    id: "design-lead",
    name: "Meera Tiwari",
    role: "Creative & Design Lead",
    team: "AlgoZenith · Design",
    tone: 1,
    image: "https://cdn.21st.dev/assets/mirror/a2/a23846f7e9338b8b753b523dcb11db8cb275e76e13eaf1bb738590728f892970.jpg",
    bio: "Shapes the chapter's visual identity, event posters, and UI/UX review sessions.",
    tags: ["UI/UX", "Figma", "Brand"],
    links: [{ label: "LinkedIn", href: "#" }],
  },
];

export default async function TeamPage() {
  const { rows } = await fetchRows<TeamMemberRow>("team_members", { eq: { status: "published" }, order: { column: "position" } });
  const current = rows.filter((r) => !r.is_alumni);
  const alumni = rows.filter((r) => r.is_alumni);
  const railItems = current.length > 0 ? current.slice(0, 8).map(toLanyardMember) : PLACEHOLDER_TEAM;

  return (
    <>
      <PageHeader title="Our team" text="The people behind the chapter's learning, events and community." />
      <TeamLanyardRail
        items={railItems}
        eyebrow={`Chapter Team · ${railItems.length} ${railItems.length === 1 ? "member" : "members"}`}
        heading="Meet the people running the chapter."
        caption="Brush along the rail to meet someone, pull a badge down, click to flip it."
        autoplay
        action={<ButtonLink href="/join">Join the team</ButtonLink>}
        className="border-b border-line"
      />
      <Section tone="light">
        {rows.length === 0 && <EmptyState title="Team profiles are coming soon" text="Profiles appear here once the chapter publishes them." />}
        {sections.map((s) => {
          const list = current.filter((r) => r.section === s);
          return list.length ? <Group key={s} title={s} list={list} /> : null;
        })}
        {alumni.length > 0 && <Group title="Alumni and former leadership" list={alumni} />}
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
