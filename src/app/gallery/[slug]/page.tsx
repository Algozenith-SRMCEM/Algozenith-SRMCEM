import { notFound } from "next/navigation";
import { GalleryGrid, type MediaItem } from "@/components/sections/Lightbox";
import { PageHeader, Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { fetchOne, fetchRows } from "@/lib/data";

export default async function Album({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const album = await fetchOne<{ id:string; title:string; category:string; drive_url:string|null }>(
    "gallery_albums","slug",slug,{ status:"published" });
  if (!album) notFound();
  const { rows } = await fetchRows<MediaItem>("gallery_media",{ eq:{album_id:album.id},order:{column:"position"} });
  return (
    <>
      <PageHeader title={album.title} text={album.category} />
      <Section>
        <div className="mb-8 flex flex-wrap gap-4">
          <ButtonLink href="/gallery" variant="secondary">All albums</ButtonLink>
          {album.drive_url && /^https:\/\/drive\.google\.com\//.test(album.drive_url) &&
            <ButtonLink href={album.drive_url}>Full album on Drive</ButtonLink>}
        </div>
        {rows.length ? <GalleryGrid items={rows} /> : <p>No highlights published yet.</p>}
      </Section>
    </>
  );
}
