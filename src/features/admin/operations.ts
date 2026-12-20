"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export async function operate(form: FormData) {
  await requireAdmin({ superOnly: true });
  const db = await createClient();
  const action = form.get("action");
  const result = action === "maintenance"
    ? await db.rpc("set_maintenance", { enabled: form.get("enabled") === "yes", message: String(form.get("message") ?? "").slice(0, 240) })
    : action === "restore"
    ? await db.rpc("manage_editorial", { operation: "restore", source: form.get("source"), target: form.get("id") })
    : action === "purge"
    ? await db.rpc("purge_expired_content")
    : action === "advance"
    ? await db.rpc("advance_year", { expected: Number(form.get("year")) })
    : action === "transfer"
    ? await db.rpc("transfer_lead", { target: form.get("role"), successor: form.get("successor") })
    : null;
  if (!result || result.error) redirect("/admin/operations?error=1");
  revalidatePath("/", "layout");
  redirect("/admin/operations?saved=1");
}
