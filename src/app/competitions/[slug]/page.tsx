import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Banner } from "@/components/cards/Cards";
import { Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { fetchOne, fetchRows } from "@/lib/data";
import type { CompetitionRow } from "@/types";
import { formatDate } from "@/lib/utils";
import { getUser } from "@/lib/supabase/auth";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { AddMemberForm, CreateTeamForm } from "@/features/competitions/TeamForms";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const c = await fetchOne<CompetitionRow>("competitions", "slug", slug, { status: "published" });
  return c ? { title: c.title, description: c.description?.slice(0, 160) } : { title: "Competition" };
}

export default async function CompetitionPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const c = await fetchOne<CompetitionRow>("competitions", "slug", slug, { status: "published" });
  if (!c) notFound();

  const user = isSupabaseConfigured() ? await getUser() : null;
  let myTeam: { id: string; name: string; status: string; leader_id: string } | null = null;
  let members: { user_id: string; profiles: { full_name: string | null } | null }[] = [];
  if (user) {
    const supabase = await createClient();
    const { data: mine } = await supabase.from("competition_team_members").select("team_id").eq("competition_id", c.id).eq("user_id", user.id).maybeSingle();
    if (mine) {
      const { data: t } = await supabase.from("competition_teams").select("id,name,status,leader_id").eq("id", mine.team_id).single();
      myTeam = t;
      const { data: m } = await supabase.from("competition_team_members").select("user_id, profiles(full_name)").eq("team_id", mine.team_id);
      members = (m ?? []) as unknown as typeof members;
    }
  }
  const { rows: results } = await fetchRows<{ id: string; rank: number | null; title: string; notes: string | null }>("competition_results", { eq: { competition_id: c.id, published: true }, order: { column: "rank" } });
  const now = new Date().getTime();
  const open = (!c.registration_opens || now >= new Date(c.registration_opens).getTime()) && (!c.registration_closes || now <= new Date(c.registration_closes).getTime());

  return (
    <>
      <div className="bg-navy"><Banner src={c.banner_url} alt={`${c.title} banner`} className="mx-auto max-h-[380px] max-w-7xl" /></div>
      <Section tone="white">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div className="space-y-8">
            <div>
              <p className="inline-block border border-ink bg-brand px-2.5 py-0.5 font-ui text-xs font-semibold text-ink">{c.kind}{c.is_demo ? " · Demo content" : ""}</p>
              <h1 className="mt-2 text-3xl font-extrabold text-ink sm:text-4xl">{c.title}</h1>
              <p className="mt-4 whitespace-pre-line leading-relaxed text-ink/85">{c.description}</p>
            </div>
            <dl className="grid gap-4 rounded-none border border-ink bg-surface p-5 text-sm shadow-brutal-sm sm:grid-cols-2">
              <div><dt className="font-semibold">Registration</dt><dd>{formatDate(c.registration_opens)} to {formatDate(c.registration_closes)}</dd></div>
              <div><dt className="font-semibold">Submission deadline</dt><dd>{formatDate(c.submission_deadline, true)}</dd></div>
              <div><dt className="font-semibold">Team size</dt><dd>{c.min_team_size} to {c.max_team_size} members</dd></div>
              <div><dt className="font-semibold">Eligibility</dt><dd>{c.eligibility ?? "Open to SRMCEM students"}</dd></div>
            </dl>
            {c.rules && <Block title="Rules">{c.rules}</Block>}
            {c.problem_statements && <Block title="Problem statements">{c.problem_statements}</Block>}
            {c.submission_instructions && <Block title="How to submit">{c.submission_instructions}</Block>}
            {c.submission_url && <ButtonLink href={c.submission_url}>Open submission link</ButtonLink>}
            {results.length > 0 && (
              <div>
                <h2 className="mb-3 text-xl font-extrabold">Results</h2>
                <ol className="space-y-2">{results.map((r) => <li key={r.id} className="rounded-lg border border-line px-4 py-3 text-sm"><strong>{r.rank ? `#${r.rank} ` : ""}{r.title}</strong>{r.notes && <span className="text-slate-600"> &middot; {r.notes}</span>}</li>)}</ol>
              </div>
            )}
          </div>
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-none border border-ink bg-surface p-6 shadow-brutal-lg">
              <h2 className="font-heading text-xl font-extrabold">Team registration</h2>
              <div className="mt-4">
                {!user ? <ButtonLink href={`/login?next=/competitions/${slug}`} className="w-full">Log in to register a team</ButtonLink>
                : myTeam ? (
                  <div className="space-y-4">
                    <div><p className="font-semibold">{myTeam.name}</p><p className="text-sm text-slate-600">Status: <span className="font-semibold capitalize">{myTeam.status}</span></p></div>
                    <ul className="space-y-1 text-sm">{members.map((m) => <li key={m.user_id}>{m.profiles?.full_name ?? "Member"}{m.user_id === myTeam!.leader_id && " (leader)"}</li>)}</ul>
                    {myTeam.leader_id === user.id && members.length < c.max_team_size && <AddMemberForm teamId={myTeam.id} />}
                  </div>
                ) : !open ? <p className="text-sm text-slate-700">Registration is not open right now.</p>
                : <CreateTeamForm competitionId={c.id} />}
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <div><h2 className="mb-2 text-xl font-extrabold">{title}</h2><p className="whitespace-pre-line leading-relaxed text-slate-700">{children}</p></div>;
}
