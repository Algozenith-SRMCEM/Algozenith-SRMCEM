import type { Metadata } from "next";
import { PageHeader, Section, EmptyState } from "@/components/ui/Section";
import { FilterBar } from "@/components/ui/FilterBar";
import { Pagination } from "@/components/ui/Pagination";
import { EventCard } from "@/components/cards/Cards";
import { fetchRows } from "@/lib/data";
import type { EventRow } from "@/types";
import { pageParam, str } from "@/lib/utils";

export const metadata: Metadata = { title: "Events", description: "Workshops, DSA bootcamps, tech talks and career sessions from the AlgoZenith SRMCEM Chapter." };

const categories = ["Technical Workshops", "DSA Bootcamps", "Career Development", "Tech Talks", "SIH Bootcamps", "Orientation", "Networking"];
const PAGE = 9;

export default async function EventsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = str(sp.q); const category = str(sp.category); const when = str(sp.when) ?? "upcoming"; const page = pageParam(sp.page);
  const now = new Date().toISOString();
  const { rows, count } = await fetchRows<EventRow>("events", {
    eq: { status: "published", ...(category ? { category } : {}) },
    ...(when === "upcoming" ? { gte: { starts_at: now } } : { lt: { starts_at: now } }),
    search: { column: "title", term: q }, order: { column: "starts_at", ascending: when === "upcoming" }, page, pageSize: PAGE,
  });
  const tab = (w: string, label: string) => (
    <a href={`/events?when=${w}`} aria-current={when === w ? "page" : undefined} className={`rounded-lg px-4 py-2 text-sm font-semibold ${when === w ? "bg-navy text-white" : "bg-white border border-line"}`}>{label}</a>
  );
  return (
    <>
      <PageHeader title="Events" text="Find a workshop, bootcamp or talk, register, and keep track of it in your dashboard." />
      <Section tone="light">
        <div className="mb-6 flex gap-2">{tab("upcoming", "Upcoming and ongoing")}{tab("past", "Completed")}</div>
        <FilterBar basePath="/events" q={q} active={category} categories={categories.map((c) => ({ value: c, label: c }))} extra={{ when }} />
        {rows.length ? (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{rows.map((e) => <EventCard key={e.id} e={e} />)}</div>
            <Pagination page={page} total={count} pageSize={PAGE} basePath="/events" params={{ q, category, when }} />
          </>
        ) : (
          <EmptyState title="No events match" text={when === "upcoming" ? "There are no upcoming events for these filters. Check back soon." : "No completed events match these filters."} />
        )}
      </Section>
    </>
  );
}
