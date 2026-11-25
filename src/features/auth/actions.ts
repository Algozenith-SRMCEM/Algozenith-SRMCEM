"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { loginSchema, registerSchema, type ActionResult } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";
import { siteUrl, safeNext } from "@/lib/utils";
import { z } from "zod";

const OFFLINE: ActionResult = { ok: false, message: "Accounts are not available yet. The site backend has not been configured." };

export async function signIn(input: unknown, next?: string): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Enter a valid email and a password of 8+ characters.", fieldErrors: parsed.error.flatten().fieldErrors };
  if (!isSupabaseConfigured()) return OFFLINE;
  if (!(await rateLimit("login", 10, 600))) return { ok: false, message: "Too many attempts. Please wait a few minutes." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, message: error.message === "Email not confirmed" ? "Verify your email first. Check your inbox for the link." : "Incorrect email or password." };
  redirect(safeNext(next));
}

export async function signUp(input: unknown): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  if (!isSupabaseConfigured()) return OFFLINE;
  if (!(await rateLimit("register", 5, 3600))) return { ok: false, message: "Too many attempts. Please try again later." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email, password: parsed.data.password,
    options: { data: { full_name: parsed.data.fullName }, emailRedirectTo: `${siteUrl()}/auth/callback?next=/dashboard` },
  });
  if (error) return { ok: false, message: "Could not create the account. If you already registered, log in or reset your password." };
  return { ok: true, message: "Account created. Check your email and click the verification link to finish." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function requestPasswordReset(input: unknown): Promise<ActionResult> {
  const parsed = z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email") }).safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  if (!isSupabaseConfigured()) return OFFLINE;
  if (!(await rateLimit("reset", 5, 3600))) return { ok: false, message: "Too many attempts. Please try again later." };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, { redirectTo: `${siteUrl()}/auth/callback?next=/reset-password` });
  return { ok: true, message: "If that email has an account, a reset link is on its way." };
}

export async function updatePassword(input: unknown): Promise<ActionResult> {
  const parsed = z.object({ password: z.string().min(8, "Password must be at least 8 characters") }).safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { ok: false, message: "Could not update the password. Open the reset link again." };
  return { ok: true, message: "Password updated. You can now continue." };
}
