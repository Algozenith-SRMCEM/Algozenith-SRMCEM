import { NextResponse } from "next/server";
import { getAdminRole, getUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

const cols = ["full_name", "college_email", "phone", "branch", "year", "skill_level", "status", "created_at"];
// Neutralise spreadsheet formula injection and quote values.
const cell = (v: unknown) => `"${String(v ?? "").replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;

export async function GET() {
  const user = await getUser();
  const admin = user ? await getAdminRole(user.id) : null;
  if (!user || !admin || admin.role !== "SUPER_ADMIN") return new NextResponse("Forbidden", { status: 403 });
  const supabase = await createClient();
  const { data } = await supabase.from("membership_applications").select(cols.join(",")).order("created_at", { ascending: false });
  const csv = [cols.join(","), ...((data ?? []) as unknown as Record<string, unknown>[]).map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
  await supabase.from("audit_logs").insert({ actor_id: user.id, action: "export", module: "applications", meta: { rows: data?.length ?? 0 } });
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="applications.csv"' } });
}
