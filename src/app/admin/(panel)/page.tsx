import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/auth";
import type { Metadata } from "next";
import { countRows, fetchRows } from "@/lib/data";
import { StatusChart } from "@/features/admin/StatusChart";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminOverview({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const admin = await requireAdmin();
  if (admin.modules) return <p>{admin.role === "VIEWER" ? "Open Attendance to scan passes for your assigned sessions." : "Use the sidebar to access your department modules. Open Attendance for assigned sessions."}</p>;
  const { error } = await searchParams;
  const db = await createClient();
  const { data: totals } = await db.rpc("chapter_totals").single<{events:number;registrations:number;present:number}>();
  const [students, apps, comps, resources, projects] = await Promise.all([
    countRows("profiles"), countRows("membership_applications"),
    countRows("competitions"), countRows("resources", { status: "published" }), countRows("projects"),
  ]);
  const statuses = ["pending", "under_review", "approved", "rejected"];
  const chart = await Promise.all(statuses.map(async (s) => ({ name: s.replace("_", " "), value: await countRows("membership_applications", { status: s }) })));
  const { rows: activity } = await fetchRows<{ id: string; action: string; module: string; created_at: string }>("audit_logs", { order: { column: "created_at", ascending: false }, limit: 8 });
  const cards = [["Student accounts", students], ["Membership applications", apps], ["Published and archived events", totals?.events ?? "—"], ["Active registrations", totals?.registrations ?? "—"], ["Attended registrations", totals?.present ?? "—"], ["Competitions", comps], ["Published resources", resources], ["Projects", projects]] as const;
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold">Overview</h1>
      <nav aria-label="Quick actions" className="flex flex-wrap gap-3">
        {[["events/new","Create event"],["attendance","Take attendance"],["certificates","Issue certificates"]].map(([path,label]) =>
          <Link key={path} className="rounded-lg bg-navy px-4 py-2 font-semibold text-white hover:underline" href={"/admin/"+path}>{label}</Link>)}
      </nav>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error === "readonly" ? "Your role is read-only." : "You do not have access to that area."}</p>}
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">{cards.map(([l, v]) => <li key={l} className="rounded-xl border border-line bg-white p-4"><p className="text-3xl font-extrabold">{v}</p><p className="text-sm text-slate-600">{l}</p></li>)}</ul>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-white p-5"><h2 className="mb-3 font-heading text-lg font-bold">Applications by status</h2>{apps ? <StatusChart data={chart} /> : <p className="text-slate-600">No applications yet. The status breakdown will appear after the first submission.</p>}</section>
        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="mb-3 font-heading text-lg font-bold">Recent activity</h2>
          {activity.length ? <ul className="space-y-2 text-sm">{activity.map((a) => <li key={a.id} className="flex justify-between"><span className="capitalize">{a.action} &middot; {a.module}</span><span className="text-slate-500">{formatDate(a.created_at, true)}</span></li>)}</ul> : <p className="text-sm text-slate-600">No admin activity recorded yet.</p>}
        </section>
      </div>
    </div>
  );
}
