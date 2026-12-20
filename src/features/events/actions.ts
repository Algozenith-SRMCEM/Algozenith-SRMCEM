"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/auth";
import { eventRegistrationSchema, type ActionResult } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";

export async function registerForEvent(input: unknown): Promise<ActionResult> {
  const parsed = eventRegistrationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  const user = await getUser();
  if (!user) return { ok: false, message: "Log in to register for events." };
  if (!(await rateLimit("event-reg", 20, 3600))) return { ok: false, message: "Too many attempts. Please wait and try again." };

  const v = parsed.data;
  const supabase = await createClient();
  const { data: event } = await supabase.from("events").select("id,slug,status,starts_at,ends_at,registration_deadline,capacity").eq("id", v.eventId).eq("status", "published").maybeSingle();
  if (!event) return { ok: false, message: "This event is not open for registration." };

  const now = Date.now();
  const closes = event.registration_deadline ? new Date(event.registration_deadline).getTime() : new Date(event.starts_at).getTime();
  if (now > closes) return { ok: false, message: "Registration for this event has closed." };

  if (event.capacity) {
    const { data: count } = await supabase.rpc("event_registration_count", { p_event_id: event.id });
    if (typeof count === "number" && count >= event.capacity) return { ok: false, message: "This event is full." };
  }

  const { error } = await supabase.from("event_registrations").insert({
    event_id: event.id, user_id: user.id, full_name: v.fullName, email: v.email, phone: v.phone, branch: v.branch, year: Number(v.year), status: "registered",
  });
  if (error) {
    if (error.code === "23505") return { ok: false, message: "You are already registered for this event." };
    return { ok: false, message: "We could not complete your registration. Please try again." };
  }
  revalidatePath(`/events/${event.slug}`);
  revalidatePath("/dashboard/registrations");
  return { ok: true, message: "You are registered. You can see this registration in your dashboard." };
}

export async function cancelRegistration(registrationId: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Log in first." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("event_registrations").delete().eq("id", registrationId).eq("user_id", user.id).eq("status", "registered").select("id").maybeSingle();
  if (error || !data) return { ok: false, message: "Cancellation unavailable. Refresh to check your registration and deadline." };
  revalidatePath("/dashboard", "layout");
  revalidatePath("/dashboard/registrations");
  return { ok: true, message: "Registration cancelled." };
}
