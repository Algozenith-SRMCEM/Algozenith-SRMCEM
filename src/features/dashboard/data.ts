import "server-only";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { checked, type Registration } from "./records";

export async function studentRecords() {
  const user = await requireUser();
  const db = await createClient();
  const result = await db.from("event_registrations")
    .select("id,status,events(title,slug,starts_at,ends_at,status,venue,cancellation_deadline)")
    .eq("user_id", user.id).order("created_at", { ascending: false }).returns<Registration[]>();
  return { db, user, rows: checked(result), now: Date.now() };
}
