import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { CancelButton } from "@/features/events/CancelButton";

export const metadata: Metadata = { title: "My registrations", robots: { index: false } };

export default async function RegistrationsPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ data: regs }, { data: teams }] = await Promise.all([
    supabase.from("event_registrations").select("id,status,events(title,slug,starts_at)").eq("user_id", user.id),
    supabase.from("competition_team_members").select("team_id, competition_teams(name,status,competitions(title,slug))").eq("user_id", user.id),
  ]);
  type R = { id: string; status: string; events: { title: string; slug: string; starts_at: string } | null };
  type T = { team_id: string; competition_teams: { name: string; status: string; competitions: { title: string; slug: string } | null } | null };
  const events = ((regs ?? []) as unknown as R[]).filter((r) => r.events);
  const up = events.filter((r) => new Date(r.events!.starts_at) > new Date());
  const past = events.filter((r) => new Date(r.events!.starts_at) <= new Date());
  const List = ({ items, cancel }: { items: R[]; cancel?: boolean }) => items.length ? (
    <ul className="space-y-2">{items.map((r) => (
      <li key={r.id} className="flex items-center justify-between rounded-lg border border-line bg-white px-4 py-3 text-sm">
        <span><Link className="font-semibold text-brand" href={`/events/${r.events!.slug}`}>{r.events!.title}</Link> <span className="text-slate-500">&middot; {formatDate(r.events!.starts_at)}</span></span>
        {cancel && <CancelButton id={r.id} />}
      </li>))}</ul>
  ) : <p className="text-sm text-slate-600">None yet.</p>;
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold">Events and competitions</h1>
      <section><h2 className="mb-3 font-heading text-lg font-bold">Upcoming events</h2><List items={up} cancel /></section>
      <section><h2 className="mb-3 font-heading text-lg font-bold">Past events</h2><List items={past} /></section>
      <section>
        <h2 className="mb-3 font-heading text-lg font-bold">Competition teams</h2>
        {(teams ?? []).length ? <ul className="space-y-2">{((teams ?? []) as unknown as T[]).map((t) => (
          <li key={t.team_id} className="rounded-lg border border-line bg-white px-4 py-3 text-sm">
            <Link className="font-semibold text-brand" href={`/competitions/${t.competition_teams?.competitions?.slug}`}>{t.competition_teams?.competitions?.title}</Link>
            <span className="text-slate-600"> &middot; Team {t.competition_teams?.name} &middot; <span className="capitalize">{t.competition_teams?.status}</span></span>
          </li>))}</ul> : <p className="text-sm text-slate-600">You are not on a competition team.</p>}
      </section>
    </div>
  );
}
