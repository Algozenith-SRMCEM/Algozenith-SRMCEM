import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { safeNext, siteUrl } from "@/lib/utils";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const code = params.get("code");
  const origin = new URL(siteUrl()).origin;
  const go = (path: string) => NextResponse.redirect(origin + path);
  if (!code || !isSupabaseConfigured()) return go("/login?error=link");
  const client = await createClient();
  const { data, error } = await client.auth.exchangeCodeForSession(code);
  const user = data.user;
  if (error || !user) return go("/login?error=link");
  async function fail() {
    await client.auth.signOut({ scope: "local" });
    return go("/login?error=identity");
  }
  if (user.app_metadata.provider !== "google" || !user.email_confirmed_at) return fail();
  const jar = await cookies();
  const intent = jar.get("delete-intent")?.value;
  jar.delete("delete-intent");
  const nonce = params.get("delete");
  if (nonce) {
    if (intent !== user.id + ":" + nonce || !isAdminClientConfigured()) return fail();
    const result = await createAdminClient().auth.admin.deleteUser(user.id);
    if (result.error) return go("/dashboard/profile?error=delete");
    await client.auth.signOut({ scope: "local" });
    return go("/login?deleted=1");
  }
  const { error: claimError } = await client.rpc("accept_chapter_invitation");
  if (claimError) return go("/dashboard/profile?error=invite");
  const next = safeNext(params.get("next"));
  const { data: profile } = await client.from("profiles").select("institution,course,branch,year,graduation_year,full_name").eq("id",user.id).maybeSingle();
  if (!profile || !Object.values(profile).every(Boolean)) {
    return go("/dashboard/profile?next=" + encodeURIComponent(next));
  }
  return go(next);
}
