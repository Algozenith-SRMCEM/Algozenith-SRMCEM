import type { Metadata } from "next";
import { PageHeader, Section, EmptyState } from "@/components/ui/Section";
import { FilterBar } from "@/components/ui/FilterBar";
import { Pagination } from "@/components/ui/Pagination";
import { ButtonLink } from "@/components/ui/Button";
import { ProjectCard } from "@/components/cards/Cards";
import { fetchRows } from "@/lib/data";
import type { ProjectRow } from "@/types";
import { pageParam, str } from "@/lib/utils";

export const metadata: Metadata = { title: "Student Projects", description: "Projects built by SRMCEM students." };
const PAGE = 9;

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams; const q = str(sp.q); const page = pageParam(sp.page);
  const { rows, count } = await fetchRows<ProjectRow>("projects", { eq: { status: "approved" }, search: { column: "title", term: q }, order: { column: "created_at", ascending: false }, page, pageSize: PAGE });
  return (
    <>
      <PageHeader title="Student projects" text="Projects are reviewed by the chapter before they appear here.">
        <div className="mt-6"><ButtonLink href="/dashboard/projects/new">Submit your project</ButtonLink></div>
      </PageHeader>
      <Section tone="light">
        <FilterBar basePath="/projects" q={q} />
        {rows.length ? <><div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{rows.map((p) => <ProjectCard key={p.id} p={p} />)}</div><Pagination page={page} total={count} pageSize={PAGE} basePath="/projects" params={{ q }} /></>
          : <EmptyState title="No projects yet" text="Be the first to showcase something you built." />}
      </Section>
    </>
  );
}
