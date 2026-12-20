import Link from "next/link";
import { ConfirmButton } from "@/features/admin/ConfirmButton";
import { operate } from "@/features/admin/operations";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Chapter operations" };
const card = "space-y-4 border border-ink bg-white p-5 shadow-brutal-sm";
const button = "border border-ink bg-brand px-4 py-3 font-semibold text-ink";

export default async function Operations({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireAdmin({ superOnly: true });
  const sp = await searchParams;
  const db = await createClient();
  const [settings, bin, current, assignments, students] = await Promise.all([
    db.from("site_settings").select("key,value").in("key", ["maintenance", "maintenance_message"]),
    db.from("editorial_bin").select("*").order("removed_at", { ascending: false }),
    db.from("academic_years").select("start_year").eq("is_current", true).single(),
    db.from("role_assignments").select("id,user_id,role,department").is("revoked_at", null),
    db.from("profiles").select("id,college_email").order("college_email"),
  ]);
  if ([settings, bin, current, assignments, students].some(r => r.error) || !current.data)
    return <p role="alert">Operations unavailable. Check migration 0005 and refresh.</p>;
  const config = Object.fromEntries((settings.data ?? []).map(row => [row.key, row.value]));
  const paused = config.maintenance === "true";
  const year = current.data.start_year;
  const roles = assignments.data ?? [];
  const accounts = students.data ?? [];
  return (
    <div className="max-w-3xl space-y-6 [overflow-wrap:anywhere]">
      <h1 className="text-3xl font-bold">Chapter operations</h1>
      {sp.saved && <p role="status">Change saved. <Link className="underline" href="/admin/audit">Review activity</Link></p>}
      {sp.error && <p role="alert">Change refused. Refresh and check permissions, account verification or the restore deadline.</p>}
      <form action={operate} className={card}>
        <h2 className="text-xl font-bold">Public site · {paused ? "Paused" : "Open"}</h2>
        <input type="hidden" name="action" value="maintenance" />
        <input type="hidden" name="enabled" value={paused ? "no" : "yes"} />
        <label>Public maintenance notice<input className="input" name="message" maxLength={240} defaultValue={config.maintenance_message} /></label>
        <ConfirmButton className={button} message={paused ? "Reopen the public site?" : "Pause public access? Admin login remains available."}>
          {paused ? "Resume site" : "Pause for maintenance"}
        </ConfirmButton>
      </form>
      <section className={card}>
        <h2 className="text-xl font-bold">Recycle bin</h2>
        <p>Restore editorial records within 30 days. Published items become visible again immediately.</p>
        {!bin.data?.length && <p>No recoverable items.</p>}
        {bin.data?.map(item => (
          <form className="flex flex-wrap items-center justify-between gap-2 border-t pt-3" key={item.source_table + item.record_id} action={operate}>
            <input type="hidden" name="action" value="restore" />
            <input type="hidden" name="source" value={item.source_table} />
            <input type="hidden" name="id" value={item.record_id} />
            <span>{item.label} · {item.source_table} · {formatDate(item.removed_at)}</span>
            <ConfirmButton className="underline" message="Restore with the previous visibility?">Restore</ConfirmButton>
          </form>
        ))}
        <form action={operate}>
          <input type="hidden" name="action" value="purge" />
          <ConfirmButton className="text-red-800 underline" message="Permanently delete all expired records? This cannot be undone.">Purge expired items</ConfirmButton>
        </form>
      </section>
      <section className={card}>
        <h2 className="text-xl font-bold">Annual handover · {year}–{year + 1}</h2>
        <p>Confirm the incoming lead has signed in with Google. Revoke their prior role in <Link className="underline" href="/admin/users">Users and roles</Link> first. Transfer replaces one lead immediately. Event assignments do not transfer.</p>
        <form action={operate} className="space-y-3">
          <input type="hidden" name="action" value="transfer" />
          <label>Outgoing lead<select className="input" name="role" required defaultValue="">
            <option value="">Select lead</option>
            {roles.filter(r => r.role.endsWith("_lead")).map(r => <option value={r.id} key={r.id}>{r.department} · {accounts.find(a => a.id === r.user_id)?.college_email ?? r.user_id}</option>)}
          </select></label>
          <label>Successor<select className="input" name="successor" required defaultValue="">
            <option value="">Select account</option>
            {accounts.filter(a => a.college_email && !roles.some(r => r.user_id === a.id)).map(a => <option value={a.id} key={a.id}>{a.college_email}</option>)}
          </select></label>
          <ConfirmButton className={button} message="Transfer this role now? The outgoing lead loses access immediately.">Transfer role</ConfirmButton>
        </form>
        <form action={operate} className="border-t pt-4">
          <input name="action" type="hidden" value="advance" />
          <input name="year" type="hidden" value={year} />
          <ConfirmButton className="underline" message="Archive this year’s tagged roster and revoke outstanding invitations? Active roles are unchanged.">Advance to {year + 1}–{year + 2}</ConfirmButton>
        </form>
      </section>
    </div>
  );
}
