import { DraftQuestions } from "./DraftQuestions";
import { saveRecord } from "./actions";
import type { AdminModule } from "./modules";
import { createClient } from "@/lib/supabase/server";

type Rec = Record<string, unknown>;

function toLocalInput(v: unknown) {
  if (!v) return "";
  const d = new Date(String(v));
  if (isNaN(d.getTime())) return "";
  const ist = new Date(d.getTime() + 5.5 * 3600 * 1000); // show in IST
  return ist.toISOString().slice(0, 16);
}

export async function RecordForm({ m, record, readOnly }: { m: AdminModule; record?: Rec | null; readOnly?: boolean }) {
  const supabase = await createClient();
  const relations: Record<string, { id: string; label: string }[]> = {};
  for (const f of m.fields.filter((f) => f.type === "relation" && f.relation)) {
    const { data } = await supabase.from(f.relation!.table).select(`id, ${f.relation!.label}`).limit(500);
    relations[f.name] = ((data ?? []) as unknown as Rec[]).map((r) => ({ id: String(r.id), label: String(r[f.relation!.label]) }));
  }
  const event = m.key === "events";
  const headings: Record<string,string> = { title:"Event details", starts_at:"Schedule and location · IST", speaker_name:"Speaker", eligibility:"Registration · IST", recap:"After the event" };
  const id = record ? String(record.id) : null;
  return (
    <form action={saveRecord.bind(null, m.key, id)} className="max-w-3xl space-y-5 rounded-xl border border-line bg-white p-6">
      <fieldset disabled={readOnly} className="space-y-5">
        {m.fields.map((f) => {
          const v = record?.[f.name];
          if (event && f.name === "eligible_years") return <fieldset key={f.name}>
            <legend className="font-semibold">Eligible years</legend>
            <p className="text-sm text-slate-600">Leave all unchecked to allow every year.</p>
            <div className="mt-2 flex flex-wrap gap-4">{[1,2,3,4].map(year =>
              <label key={year}><input type="checkbox" name={f.name} value={year} defaultChecked={Array.isArray(v) && v.includes(year)} /> Year {year}</label>)}</div>
          </fieldset>;
          if (event && !id && f.name === "recap") return null;
          const common = { id: f.name, name: f.name, className: "input", required: f.required && f.type !== "image" && f.type !== "file" };
          return (
            <div key={f.name}>
              {event && headings[f.name] && <h2 className="mb-4 border-b border-line pb-2 text-xl font-bold">{headings[f.name]}</h2>}
              <label htmlFor={f.name} className="label">{f.label}{f.required && " *"}</label>
              {f.type === "textarea" && <textarea {...common} rows={5} defaultValue={(v as string) ?? ""} />}
              {f.type === "tags" && <textarea {...common} rows={4} defaultValue={Array.isArray(v) ? v.join("\n") : ""} />}
              {(f.type === "text" || f.type === "url") && <input {...common} type={f.type === "url" ? "url" : "text"} defaultValue={(v as string) ?? ""} />}
              {f.type === "number" && <input {...common} type="number" step={event ? 1 : "any"} min={event ? 1 : undefined} defaultValue={(v as number) ?? ""} />}
              {f.type === "datetime" && <input {...common} type="datetime-local" defaultValue={toLocalInput(v)} />}
              {f.type === "select" && <select {...common} defaultValue={(v as string) ?? ""}><option value="">Select</option>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>}
              {f.type === "relation" && <select {...common} defaultValue={(v as string) ?? ""}><option value="">Select</option>{relations[f.name]?.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>}
              {f.type === "bool" && <input id={f.name} name={f.name} type="checkbox" defaultChecked={Boolean(v)} className="h-5 w-5" />}
              {(f.type === "image" || f.type === "file") && (
                <div className="space-y-1">
                  <input id={f.name} name={f.name} type="file" accept={f.type === "image" ? "image/jpeg,image/png,image/webp" : ".pdf,.doc,.docx,.ppt,.pptx"} className="block text-sm" />
                  {typeof v === "string" && v && <p className="truncate text-xs text-slate-500">Current: {v}</p>}
                </div>
              )}
              {event && f.name === "registration_deadline" && <p className="text-sm">Leave blank to close at the start. Check AM/PM. A past deadline closes registration immediately.</p>}
              {event && f.name === "venue" && <p className="text-sm">Public location only. Add private meeting links after saving.</p>}
              {f.hint && <p className="mt-1 text-xs text-slate-500">{f.hint}</p>}
            </div>
          );
        })}
        {event && !id && <DraftQuestions />}
      </fieldset>
      {!readOnly && <button className="min-h-11 rounded-lg bg-brand px-6 text-sm font-semibold text-white hover:bg-brand-dark">{event ? id ? "Save changes" : "Save as draft" : "Save"}</button>}
    </form>
  );
}
