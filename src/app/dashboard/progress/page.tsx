import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { StageSelect } from "@/features/forms/StageSelect";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "My learning", robots: { index: false } };

function streak(days: string[]) {
  const set = new Set(days.map((d) => d.slice(0, 10)));
  let n = 0; const d = new Date();
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1); // allow "yesterday" to keep the streak alive
  while (set.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export default async function ProgressPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ data: topics }, { data: prog }, { data: profile }] = await Promise.all([
    supabase.from("learning_topics").select("id,slug,title").eq("status", "published").order("position"),
    supabase.from("student_learning_progress").select("topic_id,completed_at").eq("user_id", user.id),
    supabase.from("profiles").select("roadmap_stage").eq("id", user.id).maybeSingle(),
  ]);
  const doneIds = new Set((prog ?? []).map((p) => p.topic_id));
  const total = topics?.length ?? 0;
  const pct = total ? Math.round((doneIds.size / total) * 100) : 0;
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold">My learning</h1>
      <div className="rounded-xl border border-line bg-white p-5">
        <div className="flex items-end justify-between"><p className="text-4xl font-extrabold">{pct}%</p><p className="text-sm text-slate-600">{doneIds.size} of {total} topics &middot; {streak((prog ?? []).map((p) => p.completed_at))} day streak</p></div>
        <div className="mt-3 h-2 rounded-full bg-slate-200" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Learning progress"><div className="h-2 rounded-full bg-brand" style={{ width: `${pct}%` }} /></div>
      </div>
      <StageSelect current={profile?.roadmap_stage ?? null} />
      <section>
        <h2 className="mb-3 font-heading text-lg font-bold">Topics</h2>
        {total ? <ul className="grid gap-2 sm:grid-cols-2">{topics!.map((t) => (
          <li key={t.id}><Link href={`/learning/${t.slug}`} className="flex items-center justify-between rounded-lg border border-line bg-white px-4 py-3 text-sm hover:border-brand">{t.title}<span className={doneIds.has(t.id) ? "font-semibold text-emerald-700" : "text-slate-400"}>{doneIds.has(t.id) ? "Done" : "Open"}</span></Link></li>
        ))}</ul> : <p className="text-sm text-slate-600">No topics are published yet.</p>}
      </section>
      <ButtonLink href="/learning">Continue learning</ButtonLink>
    </div>
  );
}
