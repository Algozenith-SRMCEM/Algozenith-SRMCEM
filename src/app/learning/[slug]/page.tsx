import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { PageHeader, Section } from "@/components/ui/Section";
import { fetchOne, fetchRows } from "@/lib/data";
import type { TopicRow } from "@/types";
import { getUser } from "@/lib/supabase/auth";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { toggleTopicComplete } from "@/features/learning/actions";
import { ToggleButton } from "@/features/learning/ToggleButton";
import { ButtonLink } from "@/components/ui/Button";

type Params = { slug: string };
interface LearningResource { id: string; title: string; url: string; kind: string }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const t = await fetchOne<TopicRow>("learning_topics", "slug", slug, { status: "published" });
  return t ? { title: t.title, description: t.intro ?? undefined } : { title: "Topic" };
}

export default async function TopicPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const topic = await fetchOne<TopicRow>("learning_topics", "slug", slug, { status: "published" });
  if (!topic) notFound();

  const [{ rows: resources }, { rows: siblings }, user] = await Promise.all([
    fetchRows<LearningResource>("learning_resources", { eq: { topic_id: topic.id }, order: { column: "position" } }),
    fetchRows<TopicRow>("learning_topics", { select: "id,slug,title,position", eq: { path_id: topic.path_id, status: "published" }, order: { column: "position" } }),
    isSupabaseConfigured() ? getUser() : Promise.resolve(null),
  ]);
  let done = false;
  if (user) {
    const supabase = await createClient();
    const { data } = await supabase.from("student_learning_progress").select("topic_id").eq("user_id", user.id).eq("topic_id", topic.id).maybeSingle();
    done = Boolean(data);
  }
  const idx = siblings.findIndex((s) => s.id === topic.id);
  const prev = siblings[idx - 1];
  const next = siblings[idx + 1];
  const byKind = (k: string) => resources.filter((r) => r.kind === k);
  const groups = [["video", "Videos"], ["doc", "Documentation"], ["article", "Articles"], ["practice", "Practice"]] as const;

  return (
    <>
      <PageHeader title={topic.title} text={topic.intro ?? undefined} />
      <Section tone="white">
        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <div className="space-y-10">
            {topic.objectives?.length ? <List title="Learning objectives" items={topic.objectives} /> : null}
            {topic.prerequisites?.length ? <List title="Prerequisites" items={topic.prerequisites} /> : null}
            {topic.outline?.length ? <List title="Topic outline" items={topic.outline} ordered /> : null}
            {groups.map(([k, label]) => byKind(k).length ? (
              <div key={k}>
                <h2 className="mb-3 text-xl font-extrabold">{label}</h2>
                <ul className="space-y-2">{byKind(k).map((r) => (
                  <li key={r.id}><a href={r.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-lg border border-line bg-white px-4 py-3 text-sm font-medium hover:border-brand">{r.title}<ExternalLink className="h-4 w-4 text-slate-400" /></a></li>
                ))}</ul>
              </div>
            ) : null)}
            {topic.practice_problems?.length ? (
              <div>
                <h2 className="mb-3 text-xl font-extrabold">Practice problems</h2>
                <ul className="space-y-2">{topic.practice_problems.map((p) => (
                  <li key={p.url}><a href={p.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-lg border border-line bg-white px-4 py-3 text-sm font-medium hover:border-brand">{p.title}<ExternalLink className="h-4 w-4 text-slate-400" /></a></li>
                ))}</ul>
              </div>
            ) : null}
            {!resources.length && <p className="text-sm text-slate-600">Curated resources for this topic have not been added yet.</p>}
          </div>
          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-xl border border-line bg-surface p-5">
              <h2 className="font-heading font-bold">Your progress</h2>
              {user ? (
                <div className="mt-3">
                  <ToggleButton initial={done} onLabel="Completed" offLabel="Mark as completed" action={toggleTopicComplete.bind(null, topic.id, slug)} />
                  <p className="mt-3 text-xs text-slate-500">External resources are never marked complete automatically. You decide when you are done.</p>
                </div>
              ) : (
                <div className="mt-3 space-y-3"><p className="text-sm text-slate-600">Log in to track completed topics.</p><ButtonLink href={`/login?next=/learning/${slug}`}>Log in</ButtonLink></div>
              )}
            </div>
          </aside>
        </div>
        <nav aria-label="Topic navigation" className="mt-12 flex justify-between gap-4 border-t border-line pt-6 text-sm font-semibold">
          {prev ? <Link href={`/learning/${prev.slug}`} className="text-brand">&larr; {prev.title}</Link> : <span />}
          {next ? <Link href={`/learning/${next.slug}`} className="text-brand">{next.title} &rarr;</Link> : <span />}
        </nav>
      </Section>
    </>
  );
}

function List({ title, items, ordered }: { title: string; items: string[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <div>
      <h2 className="mb-3 text-xl font-extrabold">{title}</h2>
      <Tag className={`space-y-1.5 pl-5 text-slate-700 ${ordered ? "list-decimal" : "list-disc"}`}>{items.map((i) => <li key={i}>{i}</li>)}</Tag>
    </div>
  );
}
