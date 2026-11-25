import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default async function DashboardPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ data: profile }, { count: total }, { count: done }, { data: regs }, { data: teams }, { data: projects }, { data: saved }] = await Promise.all([
    supabase.from("profiles").select("full_name,branch,year").eq("id", user.id).maybeSingle(),
    supabase.from("learning_topics").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("student_learning_progress").select("topic_id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("event_registrations").select("id, events(title,slug,starts_at)").eq("user_id", user.id),
    supabase.from("competition_team_members").select("team_id, competition_teams(name,status,competitions(title,slug))").eq("user_id", user.id),
    supabase.from("projects").select("id,title,status").eq("submitted_by", user.id),
    supabase.from("saved_resources").select("resource_id, resources(id,title)").eq("user_id", user.id),
  ]);
  const pct = total ? Math.round(((done ?? 0) / total) * 100) : 0;
  type Ev = { id: string; events: { title: string; slug: string; starts_at: string } | null };
  const events = (regs ?? []) as unknown as Ev[];
  const upcoming = events.filter((r) => r.events && new Date(r.events.starts_at) > new Date());
  const cards = [
    ["Learning progress", `${pct}%`], ["Completed topics", String(done ?? 0)], ["Registered events", String(events.length)],
    ["Competition teams", String(teams?.length ?? 0)], ["Submitted projects", String(projects?.length ?? 0)],
  ];
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold">Welcome, {profile?.full_name ?? "student"}</h1>
        <p className="mt-1 text-sm text-slate-600">{[profile?.branch, profile?.year && `Year ${profile.year}`].filter(Boolean).join(", ") || "Complete your profile to personalize your dashboard."}</p>
      </div>
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {cards.map(([l, v]) => <li key={l} className="rounded-xl border border-line bg-white p-4"><p className="text-2xl font-extrabold">{v}</p><p className="text-xs text-slate-600">{l}</p></li>)}
      </ul>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Upcoming events" empty="You have not registered for any upcoming events." cta={<ButtonLink href="/events" variant="secondary">Browse events</ButtonLink>}>
          {upcoming.map((r) => <li key={r.id}><Link className="text-brand hover:underline" href={`/events/${r.events!.slug}`}>{r.events!.title}</Link> <span className="text-slate-500">&middot; {formatDate(r.events!.starts_at)}</span></li>)}
        </Panel>
        <Panel title="My projects" empty="You have not submitted a project yet." cta={<ButtonLink href="/dashboard/projects/new" variant="secondary">Submit a project</ButtonLink>}>
          {(projects ?? []).map((p) => <li key={p.id}>{p.title} <span className="rounded bg-surface px-2 py-0.5 text-xs capitalize">{p.status}</span></li>)}
        </Panel>
        <Panel title="Saved resources" empty="Save resources from the library to find them here." cta={<ButtonLink href="/resources" variant="secondary">Open library</ButtonLink>}>
          {((saved ?? []) as unknown as { resource_id: string; resources: { title: string } | null }[]).map((s) => <li key={s.resource_id}>{s.resources?.title}</li>)}
        </Panel>
        <Panel title="Continue learning" empty="" cta={<ButtonLink href="/learning">Continue learning</ButtonLink>}>
          <li>{done ?? 0} of {total ?? 0} topics completed.</li>
        </Panel>
      </div>
    </div>
  );
}

function Panel({ title, empty, cta, children }: { title: string; empty: string; cta: React.ReactNode; children: React.ReactNode }) {
  const items = Array.isArray(children) ? children : children ? [children] : [];
  return (
    <section className="rounded-xl border border-line bg-white p-5">
      <h2 className="font-heading text-lg font-bold">{title}</h2>
      {items.length ? <ul className="mt-3 space-y-2 text-sm">{children}</ul> : <p className="mt-3 text-sm text-slate-600">{empty}</p>}
      <div className="mt-4">{cta}</div>
    </section>
  );
}
