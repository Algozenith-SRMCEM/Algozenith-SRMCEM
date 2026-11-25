import type { Metadata } from "next";
import { PageHeader, Section, EmptyState } from "@/components/ui/Section";
import { FilterBar } from "@/components/ui/FilterBar";
import { Pagination } from "@/components/ui/Pagination";
import { PostCard } from "@/components/cards/Cards";
import { fetchRows } from "@/lib/data";
import type { PostRow } from "@/types";
import { pageParam, str } from "@/lib/utils";

export const metadata: Metadata = { title: "Announcements", description: "Event updates, hackathon openings, technical articles and recaps." };
const categories = ["Event Announcements", "Hackathon Opportunities", "Coding Challenges", "Technical Articles", "Learning Resources", "Event Recaps", "Student Achievements"];
const PAGE = 9;

export default async function AnnouncementsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams; const q = str(sp.q); const category = str(sp.category); const page = pageParam(sp.page);
  const { rows, count } = await fetchRows<PostRow>("announcements", { eq: { status: "published", ...(category ? { category } : {}) }, search: { column: "title", term: q }, order: { column: "published_at", ascending: false }, page, pageSize: PAGE });
  const featured = !q && !category && page === 1 ? rows.find((r) => r.featured) : undefined;
  const rest = featured ? rows.filter((r) => r.id !== featured.id) : rows;
  return (
    <>
      <PageHeader title="Announcements and articles" />
      <Section tone="light">
        <FilterBar basePath="/announcements" q={q} active={category} categories={categories.map((c) => ({ value: c, label: c }))} />
        {rows.length ? (
          <>
            {featured && <div className="mb-8 max-w-xl"><p className="mb-2 text-sm font-semibold">Featured</p><PostCard p={featured} /></div>}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{rest.map((p) => <PostCard key={p.id} p={p} />)}</div>
            <Pagination page={page} total={count} pageSize={PAGE} basePath="/announcements" params={{ q, category }} />
          </>
        ) : <EmptyState title="Nothing published yet" text="Announcements and articles will appear here." />}
      </Section>
    </>
  );
}
