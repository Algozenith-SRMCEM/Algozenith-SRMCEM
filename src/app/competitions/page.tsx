import type { Metadata } from "next";
import { PageHeader, Section, EmptyState } from "@/components/ui/Section";
import { FilterBar } from "@/components/ui/FilterBar";
import { CompetitionCard } from "@/components/cards/Cards";
import { fetchRows } from "@/lib/data";
import type { CompetitionRow } from "@/types";
import { str } from "@/lib/utils";

export const metadata: Metadata = { title: "Competitions and Hackathons", description: "DSA contests and hackathons for SRMCEM students." };

const kinds = ["DSA Contest", "Intra-college Hackathon", "Inter-college Hackathon", "Smart India Hackathon", "External Competition"];

export default async function CompetitionsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams; const q = str(sp.q); const kind = str(sp.category);
  const { rows } = await fetchRows<CompetitionRow>("competitions", { eq: { status: "published", ...(kind ? { kind } : {}) }, search: { column: "title", term: q }, order: { column: "registration_closes", ascending: false } });
  return (
    <>
      <PageHeader title="Competitions and hackathons" text="Contests are separate from events because competing and building are central to the chapter. Submissions use external platforms and links for now." />
      <Section tone="light">
        <FilterBar basePath="/competitions" q={q} active={kind} categories={kinds.map((k) => ({ value: k, label: k }))} />
        {rows.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{rows.map((c) => <CompetitionCard key={c.id} c={c} />)}</div> : <EmptyState title="No competitions found" text="Nothing matches yet. New contests and hackathons are listed here when published." />}
      </Section>
    </>
  );
}
