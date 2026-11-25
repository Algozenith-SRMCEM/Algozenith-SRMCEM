"use server";

import { randomUUID } from "node:crypto";
import { contactSchema, joinSchema, newsletterSchema, type ActionResult } from "@/lib/validations";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { rateLimit } from "@/lib/rate-limit";

const NOT_CONFIGURED: ActionResult = { ok: false, message: "This form is not available yet. The site backend has not been configured." };
const TOO_MANY: ActionResult = { ok: false, message: "Too many attempts. Please wait a few minutes and try again." };

export async function submitApplication(input: unknown): Promise<ActionResult> {
  const parsed = joinSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  if (!isAdminClientConfigured()) return NOT_CONFIGURED;
  if (!(await rateLimit("join", 5, 3600))) return TOO_MANY;

  const v = parsed.data;
  const db = createAdminClient();
  const { error } = await db.from("membership_applications").insert({
    full_name: v.fullName, college_email: v.collegeEmail, phone: v.phone, branch: v.branch, year: Number(v.year),
    interests: v.interests, skill_level: v.skillLevel, github_url: v.githubUrl || null, linkedin_url: v.linkedinUrl || null,
    reason: v.reason, consent: true, status: "pending",
  });
  if (error) {
    if (error.code === "23505") return { ok: false, message: "An application with this email already exists. We will be in touch." };
    return { ok: false, message: "We could not save your application. Please try again." };
  }
  // Workflow notification for admins (shown in the admin header). No email is sent until a provider is configured.
  await db.from("notifications").insert({ user_id: null, kind: "new_application", title: `New application from ${v.fullName}`, href: "/admin/applications" });
  return { ok: true, message: "Application received." };
}

export async function submitContact(input: unknown): Promise<ActionResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  if (!isAdminClientConfigured()) return NOT_CONFIGURED;
  if (!(await rateLimit("contact", 5, 3600))) return TOO_MANY;
  const v = parsed.data;
  const db = createAdminClient();
  const { error } = await db.from("contact_messages").insert({ name: v.name, email: v.email, subject: v.subject, message: v.message });
  if (error) return { ok: false, message: "We could not send your message. Please try again." };
  await db.from("notifications").insert({ user_id: null, kind: "new_message", title: `Message from ${v.name}`, href: "/admin/messages" });
  return { ok: true, message: "Message sent. The chapter team will reply to your email." };
}

export async function subscribeNewsletter(input: unknown): Promise<ActionResult> {
  const parsed = newsletterSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: Object.values(parsed.error.flatten().fieldErrors)[0]?.[0] ?? "Check your details." };
  if (!isAdminClientConfigured()) return NOT_CONFIGURED;
  if (!(await rateLimit("newsletter", 5, 3600))) return TOO_MANY;
  const { error } = await createAdminClient().from("newsletter_subscribers").insert({
    email: parsed.data.email, consent: true, unsubscribe_token: randomUUID(),
  });
  if (error) {
    if (error.code === "23505") return { ok: true, message: "You are already subscribed." };
    return { ok: false, message: "Subscription failed. Please try again." };
  }
  return { ok: true, message: "Subscribed. Updates will be sent once the chapter enables email delivery." };
}
