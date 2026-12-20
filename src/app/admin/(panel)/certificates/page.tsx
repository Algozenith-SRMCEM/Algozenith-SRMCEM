import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { Template } from "@/features/certificates/Template";
import { issue, revoke } from "@/features/certificates/actions";
import { ConfirmButton } from "@/features/admin/ConfirmButton";

export const metadata = { title:"Certificates" };
type Candidate = { registration:string; participant:string; attended:number; total:number; exclusion:string|null };
const card = "space-y-4 border border-ink bg-white p-5 shadow-brutal-sm";

export default async function Certificates({ searchParams }: { searchParams: Promise<Record<string,string>> }) {
  const { role } = await requireAdmin({write:true});
  const db = await createClient();
  const sp = await searchParams;
  const minimum = Number(sp.minimum ?? 80);
  const { data: templates, error } = await db.from("certificate_templates")
    .select("id,event_id,category,version").order("version",{ascending:false});
  const { data: events } = await db.from("events").select("id,title").in("status",["published","archived"]).is("cancelled_at",null);
  if (error || !events || !templates) return <p role="alert">Check access and the certificate migration.</p>;
  const selected = templates.find(t => t.id===sp.template);
  const candidates = selected ? await db.rpc("certificate_candidates",{ target:selected.event_id, minimum }) : null;
  const rows = (candidates?.data ?? []) as Candidate[];
  return (
    <div className="max-w-3xl space-y-5">
      <h1 className="text-3xl font-bold">Certificates</h1>
      <p>Only assigned events can be issued. Delivery is paused until the chapter connects its sender.</p>
      {sp.error && <p role="alert">Check permissions, selected records and file settings. Refresh before retrying.</p>}
      {sp.issued && <p role="status">{sp.issued} newly issued. Existing certificates were skipped.</p>}
      {sp.revoked && <p role="status">Certificate revoked. Reissue after correcting the record.</p>}
      <details className={card}><summary>Create a template version</summary><Template events={events} /></details>
      <form className={card}>
        <label>Template<select className="input" required name="template" defaultValue={selected?.id ?? ""}>
          <option value="">Choose a version</option>
          {templates.map(t => <option key={t.id} value={t.id}>{events.find(e => e.id===t.event_id)?.title} · {t.category} · v{t.version}</option>)}
        </select></label>
        <label>Minimum attendance (%)<input className="input" type="number" required min="0" max="100" name="minimum" defaultValue={minimum} /></label>
        <button className="underline">Review eligibility</button>
      </form>
      {candidates?.error && <p role="alert">Eligibility unavailable. Check the threshold and your access.</p>}
      {selected && !candidates?.error && <form action={issue} className={card} key={selected.id+minimum}>
        <h2 className="text-xl font-bold">{selected.category} · {minimum}% minimum</h2>
        <input type="hidden" name="template" value={selected.id} /><input type="hidden" name="minimum" value={minimum} />
        {!rows.length && <p>No participants.</p>}
        {rows.map(r => <label key={r.registration} className="block">
          <input name="approved" type="checkbox" disabled={!!r.exclusion} defaultChecked={!r.exclusion} value={r.registration} />
          {" "}{r.participant} · {r.attended}/{r.total} · {r.exclusion ?? "Eligible"}
        </label>)}
        {rows.some(r => !r.exclusion) && <ConfirmButton className="bg-brand p-3" message="Issue selected certificates now and queue delivery?">Issue selected</ConfirmButton>}
      </form>}
      {role==="SUPER_ADMIN" && <form action={revoke} className={card}>
        <label>Certificate ID<input className="input" name="certificate" required /></label>
        <label>Correction reason (omit personal data)<input className="input" required name="reason" maxLength={240} /></label>
        <ConfirmButton className="underline" message="Invalidate this certificate and stop pending delivery?">Revoke certificate</ConfirmButton>
      </form>}
    </div>
  );
}
