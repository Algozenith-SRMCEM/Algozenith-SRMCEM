"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { moduleMap, type AdminField, type AdminModule } from "./modules";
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
  const max = isImage ? 5 * 1024 * 1024 : 20 * 1024 * 1024;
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
      if (f.type === "number") { const n = Number(text); if (!Number.isFinite(n)) errors.push(`${f.label} must be a number.`); else payload[f.name] = n; }
      else if (f.type === "datetime") { const d = new Date(text); if (isNaN(d.getTime())) errors.push(`${f.label} is not a valid date.`); else payload[f.name] = d.toISOString(); }
      else if (f.type === "url") { if (!z.string().url().safeParse(text).success) errors.push(`${f.label} must be a full link starting with https://`); else payload[f.name] = text; }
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
  if (!m.statusField || !m.statuses?.includes(status)) throw new Error("Invalid status");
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
  if (m.noDelete) throw new Error("Not allowed");
  const { role } = await requireAdmin({ write: true, module: moduleKey });
  if (role === "VIEWER") throw new Error("Not allowed");
  const supabase = await createClient();
  const { error } = await supabase.from(m.table).delete().eq("id", id);
  if (error) redirect(`/admin/${moduleKey}?error=${encodeURIComponent("Could not delete this record.")}`);
  await audit("delete", moduleKey, id);
  revalidatePath(`/admin/${moduleKey}`);
  revalidatePath("/", "layout");
}

export async function setAdminRole(formData: FormData) {
  const { user } = await requireAdmin({ superOnly: true });
  const target = String(formData.get("userId") ?? "");
  const role = String(formData.get("role") ?? "");
  if (!z.string().uuid().safeParse(target).success || !["NONE", "SUPER_ADMIN", "CONTENT_ADMIN", "VIEWER"].includes(role)) redirect("/admin/users?error=Invalid+request");
  const supabase = await createClient();
  if (target === user.id && role !== "SUPER_ADMIN") redirect("/admin/users?error=You+cannot+remove+your+own+super+admin+role");
  const { error } = role === "NONE"
    ? await supabase.from("admin_roles").delete().eq("user_id", target)
    : await supabase.from("admin_roles").upsert({ user_id: target, role, created_by: user.id });
  if (error) redirect("/admin/users?error=Could+not+update+role");
  await audit("set_role", "users", target, { role });
  revalidatePath("/admin/users");
}

export async function saveSettings(formData: FormData) {
  await requireAdmin({ write: true, module: "settings" });
  const keys = ["contact_email", "contact_phone", "address", "github_url", "linkedin_url", "instagram_url", "whatsapp_url", "footer_note"];
  const rows = keys.map((key) => ({ key, value: String(formData.get(key) ?? "").trim() })).filter((r) => r.value);
  const supabase = await createClient();
  const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
  if (error) redirect("/admin/settings?error=Could+not+save+settings");
  await audit("update", "settings", null);
  revalidatePath("/", "layout");
  redirect("/admin/settings?saved=1");
}
