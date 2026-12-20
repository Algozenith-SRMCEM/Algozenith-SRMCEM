import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { qrImage, signEvent, signingReady } from "@/features/events/credentials";
import { manageSession } from "@/features/attendance/actions";
import { Scanner } from "@/features/attendance/Scanner";
import { Register } from "@/features/attendance/Register";
import { formatDate } from "@/lib/utils";
import { ConfirmButton } from "@/features/admin/ConfirmButton";

export const metadata = { title: "Attendance" };
const card = "space-y-4 border border-ink bg-white p-5 shadow-brutal-sm";
const button = "border border-ink bg-brand px-4 py-2 font-bold";

export default async function Attendance({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; session?: string }> }) {
  const { role } = await requireAdmin();
  const superAdmin = role === "SUPER_ADMIN";
  const db = await createClient();
  const sp = await searchParams;
  const { data: sessions, error } = await db.from("event_sessions")
    .select("id,title,opens_at,closes_at,finalized_at,event_id,events(title)").eq("cancelled",false)
    .order("opens_at",{ ascending:false }).returns<{id:string;title:string;opens_at:string;closes_at:string;finalized_at:string|null;event_id:string;events:{title:string}|null}[]>();
  if (error) return <p role="alert">Unable to load sessions. Check migration 0007 and try again.</p>;
  const active = sessions.find(s => s.id === sp.session);
  const manage = !!active && (superAdmin || (await db.rpc("event_access", { target: active.event_id, capability: "attendance" })).data === true);
  const scan = !!active && (superAdmin || (await db.rpc("event_access", { target: active.event_id, capability: "scan" })).data === true);
  const { data: events } = await db.from("events").select("id,title").eq("status","published").is("cancelled_at",null);
  const choices = <label>Event<select className="input" name="event" required defaultValue="">
    <option value="">Select event</option>{events?.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
  </select></label>;
  const roles = superAdmin ? (await db.from("role_assignments").select("id,user_id,role,department").is("revoked_at",null)).data : [];
  const profiles = superAdmin ? (await db.from("profiles").select("id,college_email")).data : [];
  const grants = superAdmin ? (await db.from("event_permissions").select("*")).data : [];
  const people = manage && active ? (await db.from("event_registrations").select("id,full_name,email")
    .eq("event_id",active.event_id).neq("status","cancelled").order("full_name")).data : [];
  const marks = manage && active ? (await db.from("attendance_records").select("registration_id,present").eq("session_id",active.id)).data : [];
  const name = (id: string) => profiles?.find(p => p.id === roles?.find(r => r.id === id)?.user_id)?.college_email ?? id;
  return (
    <div className="max-w-3xl space-y-5 [overflow-wrap:anywhere]">
      <h1 className="text-3xl font-bold">Attendance</h1>
      {role !== "VIEWER" && <details className={card}><summary>Export registrations for Excel or Sheets</summary>{events?.map(e => <a key={e.id} className="block underline" download href={`/admin/export/events/${e.id}`}>{e.title} · CSV</a>)}</details>}
      {sp.error && <p role="alert">Check access, window times and pass configuration. Finalize only after closing.</p>}
      {sp.saved && <p role="status">Changes saved.</p>}
      {superAdmin && <>
        <details className={card}><summary>Create session</summary>
          <form action={manageSession} className="space-y-3">
            <input type="hidden" name="action" value="open" />{choices}
            <label>Session name<input name="title" className="input" required maxLength={120} /></label>
            <label>Opens (IST)<input type="datetime-local" name="starts" className="input" required /></label>
            <label>Closes (IST)<input type="datetime-local" name="ends" className="input" required /></label>
            <label className="block"><input type="checkbox" name="mandatory" /> Mandatory for certificates</label>
            <button className={button}>Create session</button>
          </form>
        </details>
        <details className={card}><summary>Expiring event permissions</summary>
          <form action={manageSession} className="space-y-3">
            <input type="hidden" name="action" value="grant" />{choices}
            <label>Organizer<select name="assignment" className="input" required defaultValue="">
              <option value="">Choose organizer</option>{roles?.map(r => <option key={r.id} value={r.id}>{name(r.id)} · {r.role}</option>)}
            </select></label>
            <label>Action<select name="capability" className="input">{["scan","attendance","certificates"].map(c => <option key={c}>{c}</option>)}</select></label>
            <label>Expires (IST)<input type="datetime-local" className="input" name="expiry" required /></label>
            <button className={button}>Grant access</button>
          </form>
          {grants?.map(g => <form key={g.assignment_id+g.event_id+g.action} action={manageSession}>
            <input type="hidden" name="action" value="withdraw" />
            <input type="hidden" name="event" value={g.event_id} />
            <input type="hidden" name="assignment" value={g.assignment_id} />
            <input type="hidden" name="capability" value={g.action} />
            {name(g.assignment_id)} · {events?.find(e => e.id === g.event_id)?.title} · {g.action} · {formatDate(g.expires_at,true)} IST
            <button className="ml-2 underline">Withdraw</button>
          </form>)}
        </details>
      </>}
      <section className={card}>
        <h2 className="text-xl font-bold">Your sessions</h2>
        {!sessions.length && <p>No assigned sessions.</p>}
        {sessions.map(s => <Link key={s.id} className="block underline" href={"/admin/attendance?session="+s.id}>
          {s.events?.title} · {s.title} · {formatDate(s.opens_at,true)} IST {s.finalized_at && "· Finalized"}
        </Link>)}
      </section>
      {active && <section className={card}>
        <h2 className="text-xl font-bold">{active.events?.title} · {active.title}</h2>
        <p>{formatDate(active.opens_at,true)} – {formatDate(active.closes_at,true)} IST</p>
        {scan && !active.finalized_at && <Scanner key={active.id} session={active.id} />}
        {manage && <>
          {!active.finalized_at && signingReady() && <details><summary>Show self check-in QR</summary>
            <Image unoptimized src={await qrImage(active.id+"."+signEvent("session",active.id))} alt="Session check-in QR" width={400} height={400} />
            <p>Registered students can scan from Dashboard → Attendance. Share only during the session.</p>
          </details>}
          {people && marks ? <Register key={active.id} session={active.id} finalized={!!active.finalized_at}
            people={people.map(p => ({ ...p, present: marks.find(m => m.registration_id === p.id)?.present }))} />
            : <p role="alert">Unable to load register.</p>}
          {!active.finalized_at && <form action={manageSession}>
            <input type="hidden" name="session" value={active.id} /><input type="hidden" name="action" value="finalize" />
            <ConfirmButton className={button} message="Mark all missing participants absent and close this register?">Finalize attendance</ConfirmButton>
          </form>}
        </>}
      </section>}
    </div>
  );
}
