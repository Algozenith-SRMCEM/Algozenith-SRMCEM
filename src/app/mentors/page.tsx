import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader, Section, EmptyState } from "@/components/ui/Section";
import { FilterBar } from "@/components/ui/FilterBar";
import { ButtonLink } from "@/components/ui/Button";
import { fetchRows } from "@/lib/data";
import { str } from "@/lib/utils";

export const metadata: Metadata = { title: "Mentorship Directory", description: "Find senior students, members, alumni and guest mentors." };
const kinds = ["Senior Student", "Club Member", "Alumni", "Guest Mentor"];
interface Mentor { id: string; full_name: string; kind: string; expertise: string[] | null; intro: string | null; photo_url: string | null; contact_url: string | null }

export default async function MentorsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams; const q = str(sp.q); const kind = str(sp.category);
  const { rows } = await fetchRows<Mentor>("mentors", { eq: { status: "published", ...(kind ? { kind } : {}) }, search: { column: "full_name", term: q } });
  return (
    <>
      <PageHeader title="Mentorship directory" text="Guidance for DSA, development, hackathons, resumes and projects." />
      <Section tone="light">
        <FilterBar basePath="/mentors" q={q} active={kind} categories={kinds.map((k) => ({ value: k, label: k }))} />
        {rows.length ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((m) => (
              <li key={m.id} className="flex flex-col rounded-none border border-ink bg-white p-5 shadow-brutal-lg">
                <div className="flex items-center gap-4">
                  <div className="relative h-16 w-16 overflow-hidden rounded-full border border-ink bg-surface ring-2 ring-brand">{m.photo_url && <Image src={m.photo_url} alt={m.full_name} fill sizes="64px" className="object-cover" />}</div>
                  <div><h3 className="font-bold text-ink">{m.full_name}</h3><p className="font-ui text-sm font-semibold text-mute">{m.kind}</p></div>
                </div>
                <p className="mt-3 text-sm text-mute">{m.intro}</p>
                {m.expertise && <ul className="mt-3 flex flex-wrap gap-1.5">{m.expertise.map((e) => <li key={e} className="rounded-none border border-line bg-surface px-2 py-0.5 font-ui text-xs text-ink">{e}</li>)}</ul>}
                {m.contact_url && <div className="mt-auto pt-4"><ButtonLink href={m.contact_url} variant="secondary">Request guidance</ButtonLink></div>}
              </li>
            ))}
          </ul>
        ) : <EmptyState title="No mentors listed yet" text="Mentor profiles will appear here once published." />}
      </Section>
    </>
  );
}
