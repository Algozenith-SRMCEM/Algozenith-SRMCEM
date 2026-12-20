import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/auth";
import { fetchRows } from "@/lib/data";
import { saveSettings } from "@/features/admin/actions";
import { str } from "@/lib/utils";

export const metadata: Metadata = { title: "Website settings" };

const fields: [string, string][] = [
  ["contact_email", "Contact email"], ["contact_phone", "Contact phone"], ["address", "Address"], ["github_url", "GitHub link"],
  ["linkedin_url", "LinkedIn link"], ["instagram_url", "Instagram link"], ["whatsapp_url", "WhatsApp invite or JSON map of year numbers (1–5) to invite URLs"], ["footer_note", "Footer note"],
];

export default async function SettingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { role } = await requireAdmin({ superOnly: true });
  const sp = await searchParams;
  const { rows } = await fetchRows<{ key: string; value: string }>("site_settings", { select: "key,value" });
  const v = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Website settings</h1>
      {sp.saved && <p role="status" className="max-w-2xl rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Saved.</p>}
      {sp.error && <p role="alert" className="max-w-2xl rounded-lg bg-red-50 p-3 text-sm text-red-700">{str(sp.error)}</p>}
      <form action={saveSettings} className="max-w-2xl space-y-4 rounded-xl border border-line bg-white p-6">
        <fieldset disabled={role === "VIEWER"} className="space-y-4">
          {fields.map(([k, l]) => <div key={k}><label htmlFor={k} className="label">{l}</label><input id={k} name={k} defaultValue={v[k] ?? ""} className="input" /></div>)}
        </fieldset>
        {role !== "VIEWER" && <button className="min-h-11 rounded-lg bg-brand px-6 text-sm font-semibold text-white">Save settings</button>}
      </form>
    </div>
  );
}
