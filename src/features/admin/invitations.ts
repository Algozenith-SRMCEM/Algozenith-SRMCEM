"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export async function manageAccess(form: FormData) {
  await requireAdmin({ superOnly: true });
  const db = await createClient();
  const { error } = form.has("target")
    ? await db.rpc("revoke_organizer", { target: form.get("target"), pending: form.has("pending") })
    : await db.rpc("invite_organizer", {
        target: form.get("email"), position_name: form.get("role"), team: form.get("team"),
      });
  if (error) redirect("/admin/users?error=Check+email,+department,+role+and+existing+invitations");
  revalidatePath("/admin/users");
}
