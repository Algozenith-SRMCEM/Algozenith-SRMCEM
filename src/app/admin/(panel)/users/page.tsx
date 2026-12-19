import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, str } from "@/lib/utils";

export const metadata: Metadata = { title: "Users and roles" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin({ superOnly: true });
  const sp = await searchParams;
  const supabase = await createClient();
  const [{ data: profiles }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("id,full_name,college_email,branch,year,created_at").order("created_at", { ascending: false }).limit(200),
    supabase.from("role_assignments").select("user_id,role").is("revoked_at", null),
  ]);
  const roleOf = new Map((roles ?? []).map((r) => [r.user_id as string, r.role as string]));
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Users and roles</h1>
      {sp.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{str(sp.error)}</p>}
      <p className="text-sm text-slate-600">Current chapter assignments are read-only during database setup.</p>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs text-slate-600"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Branch</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Admin role</th></tr></thead>
          <tbody>
            {(profiles ?? []).map((p) => (
              <tr key={p.id} className="border-t border-line">
                <td className="px-4 py-3">{p.full_name}</td><td className="px-4 py-3">{p.college_email}</td><td className="px-4 py-3">{[p.branch, p.year && `Y${p.year}`].filter(Boolean).join(" ")}</td><td className="px-4 py-3">{formatDate(p.created_at)}</td>
                <td className="px-4 py-3">
                  {roleOf.get(p.id) ?? "Student"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
