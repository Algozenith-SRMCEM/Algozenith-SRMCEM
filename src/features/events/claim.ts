"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rate-limit";
import { digest } from "./credentials";

export async function claimGuest(form: FormData) {
  await requireUser();
  const receipt = String(form.get("receipt") ?? "").trim();
  const path = "/dashboard/registrations";
  if (receipt.length !== 101 || !(await rateLimit("claim",15,60))) redirect(path+"?claim=failed");
  const db = await createClient();
  const {error} = await db.rpc("claim_guest_registration",{target:receipt.split(".")[0],receipt:digest(receipt)});
  if (error) redirect(path+"?claim=failed");
  revalidatePath("/dashboard","layout");
  redirect(path+"?claim=linked");
}
