import { EventReview } from "@/features/admin/EventReview";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { moduleMap } from "@/features/admin/modules";
import { RecordForm } from "@/features/admin/RecordForm";

export default async function EditRecord({ params, searchParams }: { params: Promise<{ module: string; id: string }>; searchParams: Promise<{ error?: string; saved?: string }> }) {
  const { module: key, id } = await params;
  const m = moduleMap[key];
  if (!m || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { role } = await requireAdmin({ module: key });
  const supabase = await createClient();
  const { data } = await supabase.from(m.table).select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const { error, saved } = await searchParams;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">{role === "VIEWER" ? "View" : "Edit"} {key === "events" ? "event" : m.label.toLowerCase()}</h1>
      {saved && <p role="status">Changes saved. Check the revision below.</p>}
      {error && <p role="alert" className="max-w-3xl rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {key === "applications" && <dl className="grid max-w-3xl gap-2 rounded-xl border border-line bg-white p-5 text-sm sm:grid-cols-2">
        {["full_name", "college_email", "phone", "branch", "year", "skill_level", "github_url", "linkedin_url", "reason"].map((k) => <div key={k} className={k === "reason" ? "sm:col-span-2" : ""}><dt className="font-semibold capitalize">{k.replace(/_/g, " ")}</dt><dd className="break-words text-slate-700">{String((data as Record<string, unknown>)[k] ?? "-")}</dd></div>)}
        <div className="sm:col-span-2"><dt className="font-semibold">Interests</dt><dd>{((data as Record<string, unknown>).interests as string[] | null)?.join(", ")}</dd></div>
      </dl>}
      {key === "messages" && <div className="max-w-3xl rounded-xl border border-line bg-white p-5 text-sm"><p><strong>{String((data as Record<string, unknown>).name)}</strong> ({String((data as Record<string, unknown>).email)})</p><p className="mt-2 whitespace-pre-line">{String((data as Record<string, unknown>).message)}</p></div>}
      {key === "events" && <EventReview id={id} revision={data.revision} status={data.status} submitted={data.submitted} cancelled={!!data.cancelled_at} />}
      <RecordForm m={m} record={data as Record<string, unknown>} readOnly={role === "VIEWER"} />
    </div>
  );
}
