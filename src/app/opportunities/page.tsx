import type { Metadata } from "next";
import { PageHeader, Section, EmptyState } from "@/components/ui/Section";
import { FilterBar } from "@/components/ui/FilterBar";
import { ButtonLink } from "@/components/ui/Button";
import { fetchRows } from "@/lib/data";
import { formatDate, str } from "@/lib/utils";

export const metadata: Metadata = { title: "Opportunities", description: "Internships, hackathons, scholarships and programs curated for students." };
const cats = ["Internship", "Hackathon", "Scholarship", "Workshop", "Developer Program", "Conference"];
interface Opp { id: string; title: string; category: string; source: string; description: string | null; eligibility: string | null; deadline: string | null; apply_url: string }

export default async function OpportunitiesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams; const q = str(sp.q); const category = str(sp.category);
  const { rows } = await fetchRows<Opp>("opportunities", { eq: { status: "open", ...(category ? { category } : {}) }, search: { column: "title", term: q }, order: { column: "deadline" } });
  return (
    <>
      <PageHeader title="Opportunities board" text="Always check the official source before applying. The chapter only curates links." />
      <Section tone="light">
        <FilterBar basePath="/opportunities" q={q} active={category} categories={cats.map((c) => ({ value: c, label: c }))} />
        {rows.length ? (
          <ul className="grid gap-5 md:grid-cols-2">
            {rows.map((o) => (
              <li key={o.id} className="flex flex-col rounded-none border border-ink bg-white p-6 shadow-brutal-lg">
                <p className="font-ui text-xs font-semibold text-ink">{o.category} &middot; {o.source}</p>
                <h3 className="mt-1 text-lg font-bold text-ink">{o.title}</h3>
                <p className="mt-2 text-sm text-mute">{o.description}</p>
                {o.eligibility && <p className="mt-2 text-sm"><strong>Eligibility:</strong> {o.eligibility}</p>}
                <p className="mt-2 text-sm"><strong>Deadline:</strong> {formatDate(o.deadline)}</p>
                <div className="mt-auto pt-4"><ButtonLink href={o.apply_url}>Apply on official site</ButtonLink></div>
              </li>
            ))}
          </ul>
        ) : <EmptyState title="No open opportunities" text="Check back soon for new listings." />}
      </Section>
    </>
  );
}
