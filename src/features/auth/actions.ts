"use server";

import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { safeNext, siteUrl } from "@/lib/utils";
import { requireUser } from "@/lib/supabase/auth";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";

async function google(callback: URL) {
  if (!isSupabaseConfigured()) redirect("/login?error=config");
  const client = await createClient();
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callback.href, queryParams: { prompt: "select_account" } },
  });
  if (error || !data.url) redirect("/login?error=provider");
  redirect(data.url);
}

export async function signIn(next: string) {
  const callback = new URL("/auth/callback", siteUrl());
  callback.searchParams.set("next", safeNext(next));
  await google(callback);
}

export async function deleteAccount(form: FormData) {
  const user = await requireUser();
  if (form.get("confirmation") !== "DELETE") redirect("/dashboard/profile?error=confirm");
  const nonce = randomUUID();
  const callback = new URL("/auth/callback", siteUrl());
  callback.searchParams.set("delete", nonce);
  (await cookies()).set("delete-intent", user.id + ":" + nonce, {
    httpOnly: true, sameSite: "lax", secure: callback.protocol === "https:", path: "/", maxAge: 300,
  });
  await google(callback);
}

export async function signOut() {
  const supabase = await createClient();
  (await cookies()).delete("delete-intent");
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
