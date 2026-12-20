import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banner, PostCard } from "@/components/cards/Cards";
import { Section } from "@/components/ui/Section";
import { fetchOne, fetchRows } from "@/lib/data";
import type { PostRow } from "@/types";
import { formatDate, siteUrl } from "@/lib/utils";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await fetchOne<PostRow>("announcements", "slug", slug, { status: "published" });
  return p ? { title: p.title, description: p.excerpt ?? undefined, openGraph: { title: p.title, type: "article", images: p.cover_url ? [p.cover_url] : [] } } : { title: "Article" };
}

export default async function PostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const p = await fetchOne<PostRow>("announcements", "slug", slug, { status: "published" });
  if (!p) notFound();
  const { rows: related } = await fetchRows<PostRow>("announcements", { eq: { status: "published", category: p.category }, order: { column: "published_at", ascending: false }, limit: 4 });
  const url = encodeURIComponent(`${siteUrl()}/announcements/${p.slug}`);
  const title = encodeURIComponent(p.title);
  return (
    <>
      <Banner src={p.cover_url} alt="" className="mx-auto max-h-[360px] max-w-5xl" />
      <Section tone="white">
        <article className="mx-auto max-w-3xl">
          <p className="inline-block border border-ink bg-brand px-2.5 py-0.5 font-ui text-xs font-semibold text-ink">{p.category} &middot; {formatDate(p.published_at)}</p>
          <h1 className="mt-2 text-3xl font-extrabold text-ink sm:text-4xl">{p.title}</h1>
          <div className="mt-8 whitespace-pre-line text-lg leading-relaxed text-ink/85">{p.body}</div>
          <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-6 font-ui text-sm">
            <span className="font-semibold text-ink">Share:</span>
            <a className="text-ink underline underline-offset-4 hover:bg-brand" target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${title}%20${url}`}>WhatsApp</a>
            <a className="text-ink underline underline-offset-4 hover:bg-brand" target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${url}`}>LinkedIn</a>
            <a className="text-ink underline underline-offset-4 hover:bg-brand" target="_blank" rel="noopener noreferrer" href={`https://twitter.com/intent/tweet?text=${title}&url=${url}`}>X</a>
          </div>
        </article>
        {related.filter((r) => r.id !== p.id).length > 0 && (
          <div className="mt-16"><h2 className="mb-6 text-2xl font-extrabold">Related articles</h2>
            <div className="grid gap-6 md:grid-cols-3">{related.filter((r) => r.id !== p.id).slice(0, 3).map((r) => <PostCard key={r.id} p={r} />)}</div>
          </div>
        )}
      </Section>
    </>
  );
}
