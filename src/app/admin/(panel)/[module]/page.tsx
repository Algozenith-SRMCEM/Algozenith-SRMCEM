import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { moduleMap, recyclable } from "@/features/admin/modules";
import { deleteRecord, setStatus } from "@/features/admin/actions";
import { ConfirmButton } from "@/features/admin/ConfirmButton";
import { formatDate, pageParam, str } from "@/lib/utils";
import { buttonClass } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";

const PAGE = 20;

export async function generateMetadata({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  return { title: moduleMap[module]?.label ?? "Admin" };
}

export default async function ModuleListPage({ params, searchParams }: { params: Promise<{ module: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { module: key } = await params;
  const m = moduleMap[key];
  if (!m) notFound();
  const { role } = await requireAdmin({ module: key });
  const sp = await searchParams;
  const q = str(sp.q); const status = str(sp.status); const page = pageParam(sp.page);
  const writable = role !== "VIEWER";

  const supabase = await createClient();
  let query = supabase.from(m.table).select("*", { count: "exact" });
  if (key === "events" && status) {
    if (status === "cancelled") query = query.not("cancelled_at", "is", null);
    else {
      query = query.is("cancelled_at", null);
      if (status === "pending_approval" || status === "draft")
        query = query.eq("status", "draft").eq("submitted", status === "pending_approval");
      else query = query.eq("status",status);
    }
  } else if (status && m.statusField) query = query.eq(m.statusField, status);
  if (q && m.searchColumn) query = query.ilike(m.searchColumn, `%${q.replace(/[%,()]/g, " ")}%`);
  if (m.order) query = query.order(m.order.column, { ascending: m.order.ascending });
  const from = (page - 1) * PAGE;
  const { data, count, error } = await query.range(from, from + PAGE - 1);
  if (error) return <p role="alert">Unable to load records. Refresh to retry.</p>;
  const rows = (data ?? []) as Record<string, unknown>[];

  const show = (v: unknown, col: string) => {
    if (v === null || v === undefined || v === "") return "-";
    if (typeof v === "boolean") return v ? "Yes" : "No";
    if (col.endsWith("_at") || col === "deadline" || col.endsWith("closes") || col.endsWith("opens")) return formatDate(String(v), true);
    return String(v);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">{m.label}</h1>
        <div className="flex gap-2">
          {key === "applications" && role !== "VIEWER" && <Link download prefetch={false} href="/admin/export/applications" className={buttonClass("secondary")}>Export CSV</Link>}
          {!m.noCreate && writable && <Link href={`/admin/${key}/new`} className={buttonClass()}>Add new</Link>}
        </div>
      </div>
      {sp.saved && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Saved.</p>}
      {sp.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{str(sp.error)}</p>}
      <form className="flex flex-wrap gap-2" role="search">
        {m.searchColumn && <><label className="sr-only" htmlFor="q">Search</label><input id="q" name="q" defaultValue={q} placeholder="Search" className="input max-w-xs" /></>}
        {m.statuses && <><label className="sr-only" htmlFor="status">Status</label><select id="status" name="status" defaultValue={status ?? ""} className="input max-w-[11rem]"><option value="">All statuses</option>{m.statuses.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select></>}
        {(m.searchColumn || m.statuses) && <button className="min-h-11 rounded-lg bg-navy px-5 text-sm font-semibold text-white">Filter</button>}
      </form>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs text-slate-600"><tr>{m.columns.map((c) => <th key={c} className="px-4 py-3 font-semibold capitalize">{c.replace(/_/g, " ")}</th>)}<th className="px-4 py-3">Actions</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={m.columns.length + 1} className="px-4 py-10 text-center text-slate-600">No records yet.</td></tr>}
            {rows.map((r) => {
              const id = String(r.id);
              return (
                <tr key={id} className="border-t border-line align-top">
                  {m.columns.map((c) => <td key={c} className="max-w-xs truncate px-4 py-3 capitalize-none">{key === "events" && c === "status"
                    ? <span className="inline-block rounded-full border border-line bg-surface px-3 py-1 text-xs font-bold capitalize">{r.cancelled_at ? "Cancelled" : r.submitted ? "Pending approval" : String(r.status)}</span>
                    : show(r[c], c)}</td>)}
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="flex flex-wrap items-center gap-3">
                      {(m.fields.length > 0) && <Link className="font-semibold text-ink underline" href={`/admin/${key}/${id}`}>{writable ? "Edit" : "View"}</Link>}
                      {writable && key !== "events" && m.statuses && m.statusField && m.statuses.filter((s) => s !== r[m.statusField!]).map((s) => (
                        <form key={s} action={setStatus.bind(null, key, id, s)}><button className="text-slate-700 hover:text-brand">{s === m.publishedStatus ? "Publish" : s === "archived" ? "Archive" : s.replace("_", " ")}</button></form>
                      ))}
                      {writable && recyclable.has(key) && !m.noDelete && <form action={deleteRecord.bind(null, key, id)}><ConfirmButton message="Move to recycle bin? Super Admins can restore it for 30 days." className="text-red-600 hover:underline">Move to bin</ConfirmButton></form>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Pagination page={page} total={count ?? 0} pageSize={PAGE} basePath={`/admin/${key}`} params={{ q, status }} />
    </div>
  );
}
