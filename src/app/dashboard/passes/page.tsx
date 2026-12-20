import { ClearPasses, SavePass } from "@/features/events/Offline";
import { signEvent, digest, signingReady, qrImage } from "@/features/events/credentials";
import { Pass } from "@/features/events/Pass";
import { ButtonLink } from "@/components/ui/Button";
import { studentRecords } from "@/features/dashboard/data";
import { Panel } from "@/features/dashboard/Panel";
import { checked, currentRegistrations, passStatus } from "@/features/dashboard/records";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "My passes" };

export default async function Passes() {
  const { rows, user, now } = await studentRecords();
  const active = currentRegistrations(rows, now);
  // Passes are server-only. Recheck ownership at the join and check the digest before rendering.
  const passes = active.length && isAdminClientConfigured() ? checked(await createAdminClient()
    .from("event_passes").select("registration_id,revoked_at,credential_digest,event_registrations!inner(user_id)")
    .eq("event_registrations.user_id", user.id).eq("event_registrations.status", "registered")
    .in("registration_id", active.map(r => r.id))) : null;
  const images = new Map<string, string>();
  if (signingReady()) {
    for (const pass of passes ?? []) {
      const token = signEvent("entry", pass.registration_id);
      if (!pass.revoked_at && digest(token) === pass.credential_digest)
        images.set(pass.registration_id, await qrImage(token));
    }
  }
  return (
    <>
      <h1 className="text-3xl font-bold">My passes</h1>
      {passes || !active.length ? <ClearPasses active={[...images.keys()]} /> : null}
      <Panel title="Upcoming and ongoing events" empty="No active registrations. Register for an event to see its pass status here."
        action={<ButtonLink href="/events">Browse events</ButtonLink>}>
        {active.map(({ id, events }) => events && (
          <li key={id} className="space-y-2">
            <span className="inline-block border border-ink bg-surface px-2 text-sm">
              {passes ? passStatus(passes.find(p => p.registration_id === id)) : "Pass status unavailable"}
            </span>
            <h3 className="text-xl font-bold">{events.title}</h3>
            <p>{formatDate(events.starts_at, true)} IST · {events.venue || "Venue to be announced"}</p>
            {images.has(id) ? <Pass image={images.get(id)!} /> : <p>Contact the organizer for check-in instructions.</p>}
            {images.has(id) && <SavePass id={id} image={images.get(id)!} title={events.title} until={events.ends_at ? Date.parse(events.ends_at) : Date.parse(events.starts_at)+10800000} />}
            <ButtonLink href={`/events/${events.slug}`} variant="secondary">Event details</ButtonLink>
          </li>
        ))}
      </Panel>
    </>
  );
}
