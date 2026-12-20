import Link from "next/link";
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
  const { rows: albums } = await fetchRows<{ id: string; slug: string; title: string; category: string }>("gallery_albums", { eq: { status: "published", ...(category ? { category } : {}) } });
  const ids = albums.map((a) => a.id);
  const all = await fetchRows<MediaItem & { album_id: string }>("gallery_media", { order: { column: "position" }, limit: 200 });
  const items = all.rows.filter((m) => ids.includes(m.album_id));
  return (
    <>
      <PageHeader title="Gallery" text="Moments from chapter events." />
      <Section tone="light">
        <FilterBar basePath="/gallery" active={category} categories={categories.map((c) => ({ value: c, label: c }))} />
        <ul className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {albums.map(album => <li key={album.id}>
            <Link className="block border border-ink bg-white p-4 shadow-brutal-sm hover:bg-brand" href={"/gallery/"+album.slug}>
              <span className="text-sm">{album.category}</span>
              <h2 className="text-xl font-bold">{album.title} ↗</h2>
            </Link>
          </li>)}
        </ul>
        {items.length ? <GalleryGrid items={items} /> : !albums.length && <EmptyState title="No photos yet" text="Albums appear here after the chapter uploads them." />}
      </Section>
    </>
  );
}
