"use server";
import { communityLinks } from "@/lib/community";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { recyclable, moduleMap, type AdminField, type AdminModule } from "./modules";
import { slugify } from "@/lib/utils";
import { z } from "zod";

const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const FILE_TYPES: Record<string, string> = {
  "application/pdf": "pdf", "application/vnd.ms-powerpoint": "ppt", "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
};

async function audit(action: string, module: string, recordId: string | null, meta?: Record<string, unknown>) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  await supabase.from("audit_logs").insert({ actor_id: data.user?.id, action, module, record_id: recordId, meta: meta ?? {} });
}

function getModule(key: string): AdminModule {
  const m = moduleMap[key];
  if (!m) throw new Error("Unknown module");
  return m;
}

async function upload(field: AdminField, file: File, table: string) {
  const isImage = field.type === "image";
  const allowed = isImage ? IMAGE_TYPES : FILE_TYPES;
  const max = isImage ? 5 * 1024 * 1024 : 10 * 1024 * 1024;
  const ext = allowed[file.type];
  if (!ext) throw new Error(isImage ? "Images must be JPEG, PNG or WebP." : "Unsupported file type. Use PDF, Word or PowerPoint.");
  if (file.size > max) throw new Error(`File is too large (max ${max / 1024 / 1024} MB).`);
  const bucket = isImage ? "public-media" : "resource-files";
  const path = `${table}/${randomUUID()}.${ext}`;
  const supabase = await createClient();
  const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error("Upload failed. Check storage policies and your role.");
  if (!isImage) return path;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

export async function saveRecord(moduleKey: string, id: string | null, formData: FormData) {
  const m = getModule(moduleKey);
  await requireAdmin({ write: true, module: moduleKey });
  const payload: Record<string, unknown> = {};
  if (moduleKey === "events" && id) {
    const db = await createClient();
    const { data } = await db.from("events").select("status").eq("id",id).single();
    if (data?.status === "published") {
      const { data: chapterLead } = await db.rpc("has_role",{roles:["chapter_lead"]});
      if (!chapterLead) payload.status = "draft";
    }
  }
  const errors: string[] = [];

  for (const f of m.fields) {
    const raw = formData.get(f.name);
    try {
      if (f.type === "bool") { payload[f.name] = raw === "on"; continue; }
      if (f.type === "image" || f.type === "file") {
        if (raw instanceof File && raw.size > 0) payload[f.name] = await upload(f, raw, m.table);
        else if (f.required && !id) errors.push(`${f.label} is required.`);
        continue;
      }
      const text = typeof raw === "string" ? raw.trim() : "";
      if (!text) { if (f.required) errors.push(`${f.label} is required.`); else payload[f.name] = null; continue; }
      if (f.name === "eligible_years") {
        const years = text.split(",").map(Number);
        if (years.some(y => !Number.isInteger(y) || y < 1 || y > 4)) errors.push("Use years 1 to 4, separated by commas.");
        else payload[f.name] = [...new Set(years)];
      }
      else if (f.type === "number") { const n = Number(text); if (!Number.isFinite(n)) errors.push(`${f.label} must be a number.`); else payload[f.name] = n; }
      else if (f.type === "datetime") { const d = new Date(text + "+05:30"); if (isNaN(d.getTime())) errors.push(`${f.label} is not a valid date.`); else payload[f.name] = d.toISOString(); }
      else if (f.type === "url") { if (!z.url({ protocol: /^https$/ }).safeParse(text).success || (f.name === "drive_url" && new URL(text).hostname !== "drive.google.com")) errors.push(`${f.label} must be a full link starting with https://`); else payload[f.name] = text; }
      else if (f.type === "tags") payload[f.name] = text.split("\n").map((s) => s.trim()).filter(Boolean);
      else if (f.type === "select") { if (f.options && !f.options.includes(text)) errors.push(`${f.label} has an invalid value.`); else payload[f.name] = text; }
      else payload[f.name] = text;
    } catch (e) { errors.push(e instanceof Error ? e.message : `${f.label} is invalid.`); }
  }
  if (errors.length) redirect(`/admin/${moduleKey}/${id ?? "new"}?error=${encodeURIComponent(errors[0])}`);

  if (m.slugFrom && !id) payload.slug = `${slugify(String(payload[m.slugFrom] ?? ""))}-${Math.random().toString(36).slice(2, 6)}`;
  const supabase = await createClient();
  const { data, error } = id
    ? await supabase.from(m.table).update(payload).eq("id", id).select("id").maybeSingle()
    : await supabase.from(m.table).insert(payload).select("id").single();
  if (error || !data) redirect(`/admin/${moduleKey}/${id ?? "new"}?error=${encodeURIComponent("Save failed. You may not have permission, or a value is duplicated.")}`);

  await audit(id ? "update" : "create", moduleKey, data.id);
  revalidatePath(`/admin/${moduleKey}`);
  revalidatePath("/", "layout");
  redirect(`/admin/${moduleKey}?saved=1`);
}

export async function setStatus(moduleKey: string, id: string, status: string) {
  const m = getModule(moduleKey);
  await requireAdmin({ write: true, module: moduleKey });
  if (moduleKey === "events" || !m.statusField || !m.statuses?.includes(status)) throw new Error("Invalid status");
  const patch: Record<string, unknown> = { [m.statusField]: status };
  if (m.publishedAtField && status === m.publishedStatus) patch[m.publishedAtField] = new Date().toISOString();
  const supabase = await createClient();
  const { error } = await supabase.from(m.table).update(patch).eq("id", id);
  if (error) redirect(`/admin/${moduleKey}?error=${encodeURIComponent("Could not change status.")}`);
  await audit("status", moduleKey, id, { status });
  revalidatePath(`/admin/${moduleKey}`);
  revalidatePath("/", "layout");
}

export async function deleteRecord(moduleKey: string, id: string) {
  const m = getModule(moduleKey);
  if (m.noDelete || !recyclable.has(moduleKey)) throw new Error("Not allowed");
  const { role } = await requireAdmin({ write: true, module: moduleKey });
  if (role === "VIEWER") throw new Error("Not allowed");
  const supabase = await createClient();
  const { error } = await supabase.rpc("manage_editorial", { source: m.table, target: id, operation: "remove" });
  if (error) redirect(`/admin/${moduleKey}?error=${encodeURIComponent("Could not move this record. Move album photos first.")}`);

  revalidatePath(`/admin/${moduleKey}`);
  revalidatePath("/", "layout");
}

export async function saveSettings(formData: FormData) {
  await requireAdmin({ write: true, module: "settings" });
  const keys = ["contact_email", "contact_phone", "address", "github_url", "linkedin_url", "instagram_url", "whatsapp_url", "footer_note"];
  const rows = keys.map((key) => ({ key, value: String(formData.get(key) ?? "").trim() }));
  for (const {key,value} of rows) {
    if (!value) continue;
    if (key === "contact_email" && !z.email().safeParse(value).success) redirect("/admin/settings?error=Invalid+email");
    if (key.endsWith("_url") && key !== "whatsapp_url" && !z.url({ protocol:/^https$/ }).safeParse(value).success)
      redirect("/admin/settings?error=Use+valid+HTTPS+links");
  }
  const invites = rows.find((r) => r.key === "whatsapp_url")?.value;
  if (invites && !communityLinks(invites).length) redirect("/admin/settings?error=Invalid+WhatsApp+invites");
  const supabase = await createClient();
  const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
  if (error) redirect("/admin/settings?error=Could+not+save+settings");
  await audit("update", "settings", null);
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=1");
}
