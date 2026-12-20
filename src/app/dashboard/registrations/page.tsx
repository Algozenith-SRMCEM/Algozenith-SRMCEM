import { claimGuest } from "@/features/events/claim";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { CancelButton } from "@/features/events/CancelButton";
import { Panel } from "@/features/dashboard/Panel";
import { studentRecords } from "@/features/dashboard/data";
import { checked, currentRegistrations, type Registration } from "@/features/dashboard/records";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "My events" };

type Team = { team_id: string; competition_teams: {
  name: string; status: string; competitions: { title: string; slug: string } | null;
} | null };

export default async function RegistrationsPage({searchParams}:{searchParams:Promise<{claim?:string}>}) {
  const {claim} = await searchParams;
  const { db, user, rows, now } = await studentRecords();
  const teams = checked(await db.from("competition_team_members")
    .select("team_id,competition_teams(name,status,competitions(title,slug))")
    .eq("user_id", user.id).returns<Team[]>());
  const current = currentRegistrations(rows, now);
  function registration({ id, events, status }: Registration) {
    return (
      <li key={id} className="space-y-2">
        {events?.status === "published"
          ? <Link className="font-bold underline" href={`/events/${events.slug}`}>{events.title}</Link>
          : <strong>Event unavailable</strong>}
        <p className="capitalize">{status}{events && " · " + formatDate(events.starts_at, true) + " IST"}</p>
        {status === "registered" && events?.status === "published" &&
          now < Date.parse(events.cancellation_deadline ?? events.starts_at) && <CancelButton id={id} />}
      </li>
    );
  }
  return (
    <>
      <h1 className="text-3xl font-bold">My events</h1>
      {claim && <p role="status">{claim === "linked" ? "Registration linked. Use this account to cancel." : "Unable to link. Check the receipt and Google account or ask the organizer."}</p>}
      <details className="border border-ink bg-white p-4">
        <summary>Link a guest registration</summary>
        <form action={claimGuest} className="mt-3 space-y-3">
          <p>Use the Google account matching your registration email. After linking, only your account can cancel.</p>
          <label>Private guest receipt<input className="input" name="receipt" required maxLength={101} /></label>
          <button className="bg-brand px-4 py-2">Link registration</button>
        </form>
      </details>
      <Panel title="Upcoming and ongoing" empty="You have no active events."
        action={<ButtonLink href="/events">Browse events</ButtonLink>}>
        {current.map(registration)}
      </Panel>
      <Panel title="Registration history" empty="No earlier registrations.">
        {rows.filter(r => !current.includes(r)).map(registration)}
      </Panel>
      <Panel title="Competition teams" empty="You have not joined a competition team.">
        {teams.map(({ team_id, competition_teams: team }) => team && (
          <li key={team_id}>
            {team.competitions && <Link className="underline" href={`/competitions/${team.competitions.slug}`}>{team.competitions.title}</Link>}
            <p>{team.name} · {team.status}</p>
          </li>
        ))}
      </Panel>
    </>
  );
}
