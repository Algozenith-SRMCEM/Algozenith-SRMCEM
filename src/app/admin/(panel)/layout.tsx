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
    <div className="min-h-screen bg-surface md:grid md:grid-cols-[260px_1fr]">
      <aside className="bg-navy p-4 text-slate-300 md:sticky md:top-20 md:h-[calc(100vh-5rem)] md:overflow-y-auto">
        <Logo dark />
        <nav aria-label="Admin" className="mt-6 space-y-5 text-sm">
          <Link href="/admin" className="block rounded-lg px-3 py-2 font-semibold text-white hover:bg-white/10">Overview</Link>
          <Link href="/admin/attendance" className="block px-3 py-2 font-semibold text-white">Attendance</Link>
          {role !== "VIEWER" && <Link href="/admin/certificates" className="block px-3 py-2 font-semibold text-white">Certificates</Link>}
          {!allowed && <Link href="/admin/operations" className="block px-3 py-2 font-semibold text-white">Chapter operations</Link>}
          {groups.map((g) => (
            <div key={g}>
              <p className="px-3 pb-1 text-xs font-semibold text-slate-500">{g}</p>
              {modules.filter((m) => m.group === g && (!allowed || allowed.includes(m.key))).map((m) => <Link key={m.key} href={`/admin/${m.key}`} className="block rounded-lg px-3 py-1.5 hover:bg-white/10 hover:text-white">{m.label}</Link>)}
              {!allowed && g === "People" && <Link href="/admin/users" className="block rounded-lg px-3 py-1.5 hover:bg-white/10 hover:text-white">Users and roles</Link>}
              {!allowed && g === "Operations" && <Link href="/admin/settings" className="block rounded-lg px-3 py-1.5 hover:bg-white/10 hover:text-white">Website settings</Link>}
            </div>
          ))}
        </nav>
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
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
