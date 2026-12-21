"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";

export async function review(id: string, revision: number, decision: string) {
  await requireAdmin({ superOnly: true });
  const db = await createClient();
  const { error } = await db.rpc("review_event", { target: id, expected: revision, decision });
  if (error) {
    const message = error.code === "42501" ? "Review denied. Check your lead role and migration 0011." :
      error.code === "P0002" ? "Revision changed or event unavailable. Reload the latest draft." :
      error.message === "Invalid schedule" ? "Check event dates and deadlines." :
      error.message === "Seats already allocated" ? "Capacity is below the existing registration count." :
      decision === "archive" ? "Only completed published events can be archived." :
      "Review failed (" + error.code + "). Refresh and check the submission status.";
    redirect(`/admin/events/${id}?error=${encodeURIComponent(message)}`);
  }
  revalidatePath("/", "layout");
}

export async function addQuestion(id: string, form: FormData) {
  await requireAdmin({ superOnly: true });
  const db = await createClient();
  const prompt = String(form.get("prompt") ?? "").trim();
  const options = String(form.get("options") ?? "").split("\n").map(o => o.trim()).filter(Boolean);
  if (!prompt || prompt.length > 200 || options.length > 20 || options.some(o => o.length > 100))
    redirect(`/admin/events/${id}?error=Invalid+question`);
  const { error } = await db.from("registration_questions").insert({
    event_id: id, prompt, required: form.has("required"), options: options.length ? options : null,
  });
  if (error) redirect(`/admin/events/${id}?error=Questions+locked`);
  revalidatePath("/admin/events", "layout");
}

export async function saveMeeting(id: string, form: FormData) {
  await requireAdmin({ superOnly:true });
  const db = await createClient();
  const url = String(form.get("meeting") ?? "").trim();
  if (url && (!URL.canParse(url) || !url.startsWith("https://"))) redirect(`/admin/events/${id}?error=Use+an+HTTPS+meeting+link`);
  const { error } = url ? await db.from("event_meetings").upsert({event_id:id,meeting_url:url})
    : await db.from("event_meetings").delete().eq("event_id",id);
  if (error) redirect(`/admin/events/${id}?error=Meeting+save+failed`);
  revalidatePath("/", "layout");
}
