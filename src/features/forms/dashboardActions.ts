"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getUser } from "@/lib/supabase/auth";
import { profileSchema, projectSchema, type ActionResult } from "@/lib/validations";
import { slugify } from "@/lib/utils";
import { rateLimit } from "@/lib/rate-limit";

export async function updateProfile(input: unknown): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  const user = await getUser();
  if (!user) return { ok: false, message: "Log in first." };
  const v = parsed.data;
  const supabase = await createClient();
  // Only whitelisted columns are written. Roles live in admin_roles and can never be set here.
  const { error } = await supabase.from("profiles").update({
    institution: v.institution, course: v.course, graduation_year: Number(v.graduationYear),
    roll_number: v.roll || null, interests: v.interests.split(",").map(s => s.trim()).filter(Boolean),
    full_name: v.fullName, phone: v.phone || null, branch: v.branch || null, year: v.year ? Number(v.year) : null,
    github_url: v.githubUrl || null, linkedin_url: v.linkedinUrl || null, bio: v.bio || null,
  }).eq("id", user.id).select("id").single();
  if (error) return { ok: false, message: "Could not save your profile." };
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Profile saved." };
}

export async function setRoadmapStage(stage: string): Promise<ActionResult> {
  const user = await getUser();
  if (!user) return { ok: false, message: "Log in first." };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ roadmap_stage: stage.slice(0, 20) }).eq("id", user.id);
  if (error) return { ok: false, message: "Could not save." };
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Saved." };
}

export async function submitProject(input: unknown): Promise<ActionResult> {
  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", fieldErrors: parsed.error.flatten().fieldErrors };
  const user = await getUser();
  if (!user) return { ok: false, message: "Log in first." };
  if (!(await rateLimit("project", 10, 3600))) return { ok: false, message: "Too many submissions. Try again later." };
  const v = parsed.data;
  const supabase = await createClient();
  const slug = `${slugify(v.title)}-${Math.random().toString(36).slice(2, 7)}`;
  const { data, error } = await supabase.from("projects").insert({
    slug, title: v.title, problem: v.problem, description: v.description, tech_stack: v.techStack.split(",").map((s) => s.trim()).filter(Boolean),
    member_names: v.members || null, github_url: v.githubUrl || null, live_url: v.liveUrl || null, demo_video_url: v.demoVideoUrl || null,
    submitted_by: user.id, status: "pending",
  }).select("id").single();
  if (error || !data) return { ok: false, message: "Could not submit your project." };
  await supabase.from("project_members").insert({ project_id: data.id, user_id: user.id, role: "owner" });
  revalidatePath("/dashboard");
  return { ok: true, message: "Submitted. An admin will review it before it is published." };
}
