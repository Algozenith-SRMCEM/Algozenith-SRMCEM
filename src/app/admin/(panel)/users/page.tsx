import { manageAccess } from "@/features/admin/invitations";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, str } from "@/lib/utils";

export const metadata: Metadata = { title: "Users and roles" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { user } = await requireAdmin({ superOnly: true });
  const sp = await searchParams;
  const supabase = await createClient();
  const [{ data: profiles }, { data: roles }] = await Promise.all([
    supabase.from("profiles").select("id,full_name,college_email,branch,year,created_at").order("created_at", { ascending: false }).limit(200),
    supabase.from("role_assignments").select("id,user_id,role").is("revoked_at", null),
  ]);
  const { data: pending } = await supabase.from("admin_invitations").select("id,email,role,department").is("accepted_at",null).is("revoked_at",null);
  const { data: departments } = await supabase.from("departments").select("code,name");
  const roleOf = new Map((roles ?? []).map((r) => [r.user_id as string, r.role as string]));
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Users and roles</h1>
      {sp.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{str(sp.error)}</p>}
      <p className="text-sm text-slate-600">An invitation takes effect on the next matching verified Google sign-in. No email is sent. Revoke an existing assignment before replacing it.</p>
      <form action={manageAccess} className="grid gap-3 sm:grid-cols-2">
        <input aria-label="Google email" name="email" type="email" required className="input" placeholder="Google email" />
        <select aria-label="Role" name="role" className="input">
          {["volunteer","coordinator","department_lead","technical_lead","chapter_lead"].map(r => <option key={r} value={r}>{r.replaceAll("_"," ")}</option>)}
        </select>
        <select aria-label="Department" name="team" className="input">
          {departments?.map(d => <option key={d.code} value={d.code}>{d.name}</option>)}
        </select>
        <button className="bg-brand p-2 font-bold">Create invitation</button>
      </form>
      {pending?.map(i => <form key={i.id} action={manageAccess}>
        {i.email} · {i.role} · {i.department} <input type="hidden" name="pending" />
        <button name="target" value={i.id} className="underline">Cancel invitation</button>
      </form>)}
      {roles?.filter(r => r.user_id !== user.id).map(r => <details key={r.id}>
        <summary>Revoke {r.role} · {profiles?.find(p => p.id === r.user_id)?.college_email ?? r.user_id}</summary>
        <form action={manageAccess}><button name="target" value={r.id}>Confirm revocation</button></form>
      </details>)}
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
