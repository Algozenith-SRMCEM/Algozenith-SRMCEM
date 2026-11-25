import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section, EmptyState } from "@/components/ui/Section";
import { fetchRows } from "@/lib/data";
import type { PathRow, TopicRow } from "@/types";

export const metadata: Metadata = { title: "Learning Hub", description: "Curated DSA, development and developer toolkit learning paths for SRMCEM students." };
export const revalidate = 300;

const sections = [
  { id: "dsa", title: "Data Structures and Algorithms" },
  { id: "development", title: "Development" },
  { id: "toolkit", title: "Developer Toolkit" },
];

export default async function LearningPage() {
  const [{ rows: paths }, { rows: topics }] = await Promise.all([
    fetchRows<PathRow>("learning_paths", { eq: { status: "published" }, order: { column: "position" } }),
    fetchRows<TopicRow>("learning_topics", { select: "id,path_id,slug,title,position", eq: { status: "published" }, order: { column: "position" } }),
  ]);
  return (
    <>
      <PageHeader title="Learning Hub" text="A curated library of topics, resources and practice. It points you to the best material instead of replacing it.">
        <div className="mt-6"><Link href="/learning/roadmap" className="font-semibold text-cyan-brand underline">Start with the first-year roadmap</Link></div>
      </PageHeader>
      {sections.map((s, idx) => {
        const pathIds = paths.filter((p) => p.category === s.id).map((p) => p.id);
        const list = topics.filter((t) => pathIds.includes(t.path_id));
        return (
          <Section key={s.id} id={s.id} tone={idx % 2 ? "light" : "white"}>
            <h2 className="mb-6 text-3xl font-extrabold">{s.title}</h2>
            {list.length ? (
              <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((t, i) => (
                  <li key={t.id}>
                    <Link href={`/learning/${t.slug}`} className="flex h-full items-center gap-4 rounded-xl border border-line bg-white p-4 hover:border-brand">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface text-sm font-bold">{i + 1}</span>
                      <span className="font-semibold">{t.title}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            ) : <EmptyState title="Topics are on the way" text="Topics for this path have not been published yet." />}
          </Section>
        );
      })}
    </>
  );
}
