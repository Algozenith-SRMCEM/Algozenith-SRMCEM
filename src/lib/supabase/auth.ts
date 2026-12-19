import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "./server";

export type AdminRole = "SUPER_ADMIN" | "CONTENT_ADMIN" | "VIEWER";

export async function getUser() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
}

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

export async function getAdminRole(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("admin_roles")
    .select("role, modules")
    .eq("user_id", userId)
    .maybeSingle();
  return (data as { role: AdminRole; modules: string[] | null } | null) ?? null;
}

/** Server-side gate for admin pages and actions. RLS enforces the same rules again in Postgres. */
export async function requireAdmin(opts?: { write?: boolean; superOnly?: boolean; module?: string }) {
  const user = await getUser();
  if (!user) redirect("/admin/login");
  const admin = await getAdminRole(user.id);
  if (!admin) redirect("/admin/login?error=forbidden");
  if (opts?.superOnly && admin.role !== "SUPER_ADMIN") redirect("/admin?error=forbidden");
  if (opts?.write && admin.role === "VIEWER") redirect("/admin?error=readonly");
  if (opts?.module && admin.role === "CONTENT_ADMIN" && admin.modules && !admin.modules.includes(opts.module)) {
    redirect("/admin?error=module");
  }
  return { user, role: admin.role, modules: admin.modules };
}
