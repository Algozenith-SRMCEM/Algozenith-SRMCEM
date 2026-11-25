import "server-only";
import { headers } from "next/headers";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";

/** Postgres-backed fixed-window limiter (see check_rate_limit() in the migration). Fails closed if the service key is missing. */
export async function rateLimit(bucket: string, max: number, windowSeconds: number) {
  if (!isAdminClientConfigured()) return false;
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const { data, error } = await createAdminClient().rpc("check_rate_limit", {
    p_key: `${bucket}:${ip}`,
    p_max: max,
    p_window_seconds: windowSeconds,
  });
  return !error && data === true;
}
