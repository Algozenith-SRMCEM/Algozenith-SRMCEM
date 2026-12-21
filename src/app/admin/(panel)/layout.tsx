import { AdminMenu, AdminLink } from "@/features/admin/Navigation";
import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { modules } from "@/features/admin/modules";
import { SignOutButton } from "@/features/auth/SignOutButton";
import { Logo } from "@/components/ui/Logo";
import { Bell } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, role, modules: allowed } = await requireAdmin();
  const supabase = await createClient();
  const { count } = await supabase.from("notifications").select("id", { count: "exact", head: true }).is("user_id", null).eq("read", false);
  const groups = ["Content", "People", "Operations"] as const;
  return (
    <div className="min-h-screen bg-surface md:grid md:grid-cols-[248px_minmax(0,1fr)]">
      <aside className="bg-navy p-4 text-slate-300 md:sticky md:top-0 md:h-dvh md:overflow-y-auto">
        <Logo dark />
        <AdminMenu>
          <AdminLink href="/admin">Overview</AdminLink>
          <AdminLink href="/admin/attendance">Attendance</AdminLink>
          {role !== "VIEWER" && <AdminLink href="/admin/certificates">Certificates</AdminLink>}
          {!allowed && <AdminLink href="/admin/operations">Chapter operations</AdminLink>}
          {groups.filter(g => !allowed || modules.some(m => m.group === g && allowed.includes(m.key))).map((g) => (
            <details key={g} open className="border-t border-white/20 pt-1">
              <summary className="cursor-pointer px-3 py-2 font-bold text-white">{g}</summary>
              {modules.filter((m) => m.group === g && (!allowed || allowed.includes(m.key))).map((m) => <AdminLink key={m.key} href={`/admin/${m.key}`}>{m.label}</AdminLink>)}
              {!allowed && g === "People" && <AdminLink href="/admin/users">Users and roles</AdminLink>}
              {!allowed && g === "Operations" && <AdminLink href="/admin/settings">Website settings</AdminLink>}
            </details>
          ))}
        </AdminMenu>
      </aside>
      <div className="min-w-0">
        <header className="flex flex-wrap gap-4 [overflow-wrap:anywhere] items-center justify-between border-b border-line bg-white px-6 py-3">
          <p className="text-sm text-slate-600">Signed in as <strong>{user.email}</strong> ({role.replace("_", " ").toLowerCase()})</p>
          <div className="flex items-center gap-5">
            {!allowed && <Link href="/admin/applications" className="relative" aria-label={`${count ?? 0} unread notifications`}><Bell className="h-5 w-5" />{(count ?? 0) > 0 && <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[10px] text-white">{count}</span>}</Link>}
            <Link href="/" className="text-sm hover:text-brand">View site</Link>
            <SignOutButton />
          </div>
        </header>
        <div className="p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
