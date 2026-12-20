import { LearningTracks } from "@/components/sections/LearningTracks";
import type { Metadata } from "next";
import { FileText, Link2, Video, FileType } from "lucide-react";
import { PageHeader, Section, EmptyState } from "@/components/ui/Section";
import { FilterBar } from "@/components/ui/FilterBar";
import { Pagination } from "@/components/ui/Pagination";
import { ButtonLink } from "@/components/ui/Button";
import { fetchRows } from "@/lib/data";
import type { ResourceRow } from "@/types";
import { formatDate, pageParam, str } from "@/lib/utils";
import { getUser } from "@/lib/supabase/auth";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { toggleSavedResource } from "@/features/learning/actions";
import { ToggleButton } from "@/features/learning/ToggleButton";

export const metadata: Metadata = { title: "Resources", description: "Notes, DSA sheets, guides, templates and recordings approved for public use." };
const PAGE = 12;
const icons: Record<string, React.ComponentType<{ className?: string }>> = { pdf: FileText, link: Link2, video: Video, document: FileType };

export default async function ResourcesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = str(sp.q); const category = str(sp.category); const type = str(sp.type); const sort = str(sp.sort) ?? "new"; const page = pageParam(sp.page);
  const [{ rows: cats }, { rows, count }] = await Promise.all([
    fetchRows<{ id: string; name: string }>("resource_categories", { order: { column: "name" } }),
    fetchRows<ResourceRow>("resources", {
      eq: { status: "published", ...(category ? { category_id: category } : {}), ...(type ? { resource_type: type } : {}) },
      search: { column: "title", term: q }, order: sort === "az" ? { column: "title" } : { column: "created_at", ascending: false }, page, pageSize: PAGE,
    }),
  ]);
  const user = isSupabaseConfigured() ? await getUser() : null;
  let saved = new Set<string>();
  if (user) {
    const supabase = await createClient();
    const { data } = await supabase.from("saved_resources").select("resource_id").eq("user_id", user.id);
    saved = new Set((data ?? []).map((d) => d.resource_id as string));
  }
  const types = ["pdf", "link", "video", "document"];
  return (
    <>
      <PageHeader title="Resources library" text="Only resources approved for public distribution are listed." />
      <LearningTracks />
      <Section tone="light">
        <FilterBar basePath="/resources" q={q} active={category} categories={cats.map((c) => ({ value: c.id, label: c.name }))} extra={{ type, sort }} />
        <div className="mb-6 flex flex-wrap items-center gap-3 font-ui text-sm">
          <span className="font-semibold text-ink">Type:</span>
          {[["", "All"], ...types.map((t) => [t, t.toUpperCase()])].map(([v, l]) => (
            <a key={l} href={`/resources?${new URLSearchParams({ ...(q ? { q } : {}), ...(category ? { category } : {}), ...(v ? { type: v } : {}), sort }).toString()}`} className={(type ?? "") === v ? "border border-ink bg-brand px-2 py-0.5 font-semibold text-ink" : "px-1 text-mute hover:text-ink"}>{l}</a>
          ))}
          <span className="ml-auto flex items-center gap-3"><span className="font-semibold text-ink">Sort:</span>
            <a href={`/resources?${new URLSearchParams({ ...(q ? { q } : {}), ...(category ? { category } : {}), ...(type ? { type } : {}), sort: "new" })}`} className={sort === "new" ? "border border-ink bg-brand px-2 py-0.5 font-semibold text-ink" : "text-mute hover:text-ink"}>Newest</a>
            <a href={`/resources?${new URLSearchParams({ ...(q ? { q } : {}), ...(category ? { category } : {}), ...(type ? { type } : {}), sort: "az" })}`} className={sort === "az" ? "border border-ink bg-brand px-2 py-0.5 font-semibold text-ink" : "text-mute hover:text-ink"}>A to Z</a>
          </span>
        </div>
        {rows.length ? (
          <>
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {rows.map((r) => {
                const Icon = icons[r.resource_type] ?? FileText;
                return (
                  <li key={r.id} className="flex flex-col rounded-none border border-ink bg-white p-5 shadow-brutal-lg">
                    <div className="flex items-center gap-2 font-ui text-xs text-mute"><Icon className="h-4 w-4 text-ink" />{r.resource_type.toUpperCase()} &middot; {formatDate(r.created_at)}</div>
                    <h3 className="mt-2 text-lg font-bold leading-snug text-ink">{r.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm text-mute">{r.description}</p>
                    {r.tags && <ul className="mt-3 flex flex-wrap gap-1.5">{r.tags.map((t) => <li key={t} className="rounded-none border border-line bg-surface px-2 py-0.5 font-ui text-xs text-ink">{t}</li>)}</ul>}
                    <div className="mt-auto flex flex-wrap gap-2 pt-4">
                      <ButtonLink href={`/resources/${r.id}/download`}>{r.file_path ? "Download" : "Open link"}</ButtonLink>
                      {user && <ToggleButton variant="secondary" initial={saved.has(r.id)} onLabel="Saved" offLabel="Save" action={toggleSavedResource.bind(null, r.id)} />}
                    </div>
                  </li>
                );
              })}
            </ul>
            <Pagination page={page} total={count} pageSize={PAGE} basePath="/resources" params={{ q, category, type, sort }} />
          </>
        ) : <EmptyState title="No resources found" text="Try a different search or filter. New resources appear after the chapter approves them." />}
      </Section>
    </>
  );
}
