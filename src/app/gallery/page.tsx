import type { Metadata } from "next";
import { PageHeader, Section, EmptyState } from "@/components/ui/Section";
import { FilterBar } from "@/components/ui/FilterBar";
import { GalleryGrid, type MediaItem } from "@/components/sections/Lightbox";
import { fetchRows } from "@/lib/data";
import { str } from "@/lib/utils";

export const metadata: Metadata = { title: "Gallery", description: "Photos from workshops, bootcamps, hackathons and chapter activities." };
const categories = ["Workshops", "Bootcamps", "Hackathons", "Competitions", "Orientation", "Team Activities", "Guest Sessions"];

export default async function GalleryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams; const category = str(sp.category);
  const { rows: albums } = await fetchRows<{ id: string; title: string; category: string }>("gallery_albums", { eq: { status: "published", ...(category ? { category } : {}) } });
  const ids = albums.map((a) => a.id);
  const all = await fetchRows<MediaItem & { album_id: string }>("gallery_media", { order: { column: "position" }, limit: 200 });
  const items = all.rows.filter((m) => ids.includes(m.album_id));
  return (
    <>
      <PageHeader title="Gallery" text="Moments from chapter events." />
      <Section tone="light">
        <FilterBar basePath="/gallery" active={category} categories={categories.map((c) => ({ value: c, label: c }))} />
        {items.length ? <GalleryGrid items={items} /> : <EmptyState title="No photos yet" text="Albums appear here after the chapter uploads them." />}
      </Section>
    </>
  );
}
