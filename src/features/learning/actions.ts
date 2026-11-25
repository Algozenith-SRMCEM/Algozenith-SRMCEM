"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/auth";

export async function toggleTopicComplete(topicId: string, slug: string) {
  const user = await getUser();
  if (!user) return { ok: false, message: "Log in to track progress." };
  const supabase = await createClient();
  const { data: existing } = await supabase.from("student_learning_progress").select("topic_id").eq("user_id", user.id).eq("topic_id", topicId).maybeSingle();
  const { error } = existing
    ? await supabase.from("student_learning_progress").delete().eq("user_id", user.id).eq("topic_id", topicId)
    : await supabase.from("student_learning_progress").insert({ user_id: user.id, topic_id: topicId });
  if (error) return { ok: false, message: "Could not update progress." };
  revalidatePath(`/learning/${slug}`);
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: existing ? "Marked as not completed." : "Marked as completed." };
}

export async function toggleSavedResource(resourceId: string) {
  const user = await getUser();
  if (!user) return { ok: false, message: "Log in to save resources." };
  const supabase = await createClient();
  const { data: existing } = await supabase.from("saved_resources").select("resource_id").eq("user_id", user.id).eq("resource_id", resourceId).maybeSingle();
  const { error } = existing
    ? await supabase.from("saved_resources").delete().eq("user_id", user.id).eq("resource_id", resourceId)
    : await supabase.from("saved_resources").insert({ user_id: user.id, resource_id: resourceId });
  if (error) return { ok: false, message: "Could not update saved resources." };
  revalidatePath("/resources");
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: existing ? "Removed from saved." : "Saved." };
}
