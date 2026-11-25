import type { Metadata } from "next";
import { PageHeader, Section, EmptyState } from "@/components/ui/Section";
import { FilterBar } from "@/components/ui/FilterBar";
import { CompetitionCard } from "@/components/cards/Cards";
import { fetchRows } from "@/lib/data";
import type { CompetitionRow } from "@/types";
import { str } from "@/lib/utils";

export const metadata: Metadata = { title: "Competitions and Hackathons", description: "DSA contests, weekly challenges and hackathons for SRMCEM students." };

const kinds = ["DSA Contest", "Weekly Challenge", "Intra-college Hackathon", "Inter-college Hackathon", "Smart India Hackathon", "External Competition"];

export default async function CompetitionsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams; const q = str(sp.q); const kind = str(sp.category);
  const { rows } = await fetchRows<CompetitionRow>("competitions", { eq: { status: "published", ...(kind ? { kind } : {}) }, search: { column: "title", term: q }, order: { column: "registration_closes", ascending: false } });
  const { rows: challenge } = await fetchRows<{ id: string; title: string; description: string | null; difficulty: string; topic: string; deadline: string | null; practice_url: string; discussion: string | null }>("coding_challenges", { eq: { status: "published" }, order: { column: "created_at", ascending: false }, limit: 1 });
  const ch = challenge[0];
  return (
    <>
      <PageHeader title="Competitions and hackathons" text="Contests are separate from events because competing and building are central to the chapter. Submissions use external platforms and links for now." />
      {ch && (
        <Section tone="dark2" className="!py-10">
          <p className="text-sm font-semibold text-cyan-brand">Coding challenge of the week</p>
          <h2 className="mt-1 text-2xl font-extrabold">{ch.title}</h2>
          <p className="mt-2 max-w-2xl text-slate-300">{ch.description}</p>
          <p className="mt-3 text-sm text-slate-300">{ch.difficulty} &middot; {ch.topic}{ch.deadline ? ` &middot; Due ${new Date(ch.deadline).toLocaleDateString("en-IN")}` : ""}</p>
          <a href={ch.practice_url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark">Open on practice platform</a>
        </Section>
      )}
      <Section tone="light">
        <FilterBar basePath="/competitions" q={q} active={kind} categories={kinds.map((k) => ({ value: k, label: k }))} />
        {rows.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{rows.map((c) => <CompetitionCard key={c.id} c={c} />)}</div> : <EmptyState title="No competitions found" text="Nothing matches yet. New contests and hackathons are listed here when published." />}
      </Section>
    </>
  );
}
