import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banner } from "@/components/cards/Cards";
import { Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { fetchOne } from "@/lib/data";
import type { ProjectRow } from "@/types";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await fetchOne<ProjectRow>("projects", "slug", slug, { status: "approved" });
  return p ? { title: p.title, description: p.description.slice(0, 160) } : { title: "Project" };
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const p = await fetchOne<ProjectRow>("projects", "slug", slug, { status: "approved" });
  if (!p) notFound();
  return (
    <>
      <Banner src={p.cover_url} alt={`${p.title} cover`} className="mx-auto max-h-[380px] max-w-5xl" />
      <Section tone="white">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{p.title}</h1>
          {p.member_names && <p className="mt-2 text-sm text-slate-600">By {p.member_names}</p>}
          {p.problem && <><h2 className="mt-8 text-xl font-extrabold">Problem</h2><p className="mt-2 text-slate-700">{p.problem}</p></>}
          <h2 className="mt-8 text-xl font-extrabold">About the project</h2>
          <p className="mt-2 whitespace-pre-line text-slate-700">{p.description}</p>
          {p.tech_stack && <ul className="mt-6 flex flex-wrap gap-2">{p.tech_stack.map((t) => <li key={t} className="rounded bg-surface px-3 py-1 text-sm">{t}</li>)}</ul>}
          <div className="mt-8 flex flex-wrap gap-3">
            {p.github_url && <ButtonLink href={p.github_url} variant="secondary">GitHub repository</ButtonLink>}
            {p.live_url && <ButtonLink href={p.live_url}>Live demo</ButtonLink>}
            {p.demo_video_url && <ButtonLink href={p.demo_video_url} variant="secondary">Demo video</ButtonLink>}
          </div>
        </div>
      </Section>
    </>
  );
}
