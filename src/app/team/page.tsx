import type { Metadata } from "next";
import Image from "next/image";
import { Github, Linkedin } from "lucide-react";
import { PageHeader, Section, EmptyState } from "@/components/ui/Section";
import { fetchRows } from "@/lib/data";
import type { TeamMemberRow } from "@/types";

export const metadata: Metadata = { title: "Our Team", description: "The students and faculty who run the AlgoZenith SRMCEM Chapter." };
export const revalidate = 600;

const sections = ["Chapter Leadership", "Technical Team", "Event Management", "PR and Marketing", "Creative Design", "Video and Photography", "Content and Social Media", "Faculty Coordinator"];

export default async function TeamPage() {
  const { rows } = await fetchRows<TeamMemberRow>("team_members", { eq: { status: "published" }, order: { column: "position" } });
  const current = rows.filter((r) => !r.is_alumni);
  const alumni = rows.filter((r) => r.is_alumni);
  return (
    <>
      <PageHeader title="Our team" text="The people behind the chapter's learning, events and community." />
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
      <h2 className="mb-6 text-2xl font-extrabold">{title}</h2>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((m) => (
          <li key={m.id} className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="relative aspect-square bg-slate-200">{m.photo_url && <Image src={m.photo_url} alt={m.full_name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />}</div>
            <div className="p-4">
              <h3 className="font-bold">{m.full_name}</h3>
              <p className="text-sm font-medium text-brand">{m.designation}</p>
              <p className="text-xs text-slate-600">{[m.branch, m.academic_year].filter(Boolean).join(", ")}</p>
              {m.bio && <p className="mt-2 line-clamp-3 text-sm text-slate-600">{m.bio}</p>}
              {m.skills && <ul className="mt-2 flex flex-wrap gap-1">{m.skills.map((s) => <li key={s} className="rounded bg-surface px-1.5 py-0.5 text-xs">{s}</li>)}</ul>}
              <div className="mt-3 flex gap-2">
                {m.linkedin_url && <a href={m.linkedin_url} target="_blank" rel="noopener noreferrer" aria-label={`${m.full_name} on LinkedIn`}><Linkedin className="h-4 w-4" /></a>}
                {m.github_url && <a href={m.github_url} target="_blank" rel="noopener noreferrer" aria-label={`${m.full_name} on GitHub`}><Github className="h-4 w-4" /></a>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
