import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { setAdminRole } from "@/features/admin/actions";
import { formatDate, str } from "@/lib/utils";

export const metadata: Metadata = { title: "Users and roles" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { role } = await requireAdmin();
  const sp = await searchParams;
  const supabase = await createClient();
  const [{ data: profiles }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("id,full_name,college_email,branch,year,created_at").order("created_at", { ascending: false }).limit(200),
    supabase.from("admin_roles").select("user_id,role"),
  ]);
  const roleOf = new Map((roles ?? []).map((r) => [r.user_id as string, r.role as string]));
  const isSuper = role === "SUPER_ADMIN";
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Users and roles</h1>
      {sp.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{str(sp.error)}</p>}
      <p className="text-sm text-slate-600">Only super admins can change roles. Roles are stored server-side and enforced by database policies.</p>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs text-slate-600"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Branch</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Admin role</th></tr></thead>
          <tbody>
            {(profiles ?? []).map((p) => (
              <tr key={p.id} className="border-t border-line">
                <td className="px-4 py-3">{p.full_name}</td><td className="px-4 py-3">{p.college_email}</td><td className="px-4 py-3">{[p.branch, p.year && `Y${p.year}`].filter(Boolean).join(" ")}</td><td className="px-4 py-3">{formatDate(p.created_at)}</td>
                <td className="px-4 py-3">
                  {isSuper ? (
                    <form action={setAdminRole} className="flex gap-2">
                      <input type="hidden" name="userId" value={p.id} />
                      <label className="sr-only" htmlFor={`r-${p.id}`}>Role for {p.full_name}</label>
                      <select id={`r-${p.id}`} name="role" defaultValue={roleOf.get(p.id) ?? "NONE"} className="input max-w-[11rem] py-1.5">
                        <option value="NONE">Student (no admin)</option><option value="VIEWER">Viewer</option><option value="CONTENT_ADMIN">Content admin</option><option value="SUPER_ADMIN">Super admin</option>
                      </select>
                      <button className="rounded-lg bg-navy px-3 text-xs font-semibold text-white">Apply</button>
                    </form>
                  ) : (roleOf.get(p.id) ?? "Student")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
