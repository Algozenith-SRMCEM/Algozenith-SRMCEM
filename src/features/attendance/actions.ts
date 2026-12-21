"use server";

import { sessionError, sessionWindow } from "./window";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { digest, signEvent, signingReady } from "@/features/events/credentials";

const board = "/admin/attendance";
function result(ok: boolean) {
  revalidatePath(board);
  redirect(board + (ok ? "?saved=1" : "?error=1"));
}

export async function createSession(form: FormData) {
  await requireAdmin({superOnly: true, write: true});
  const target = String(form.get("event") ?? "");
  const label = String(form.get("title") ?? "").trim();
  if (!z.uuid().safeParse(target).success) return { error: "Select a published event." };
  if (!label || label.length > 120) return { error: "Enter a session name of 1–120 characters." };
  const start = String(form.get("starts")), end = String(form.get("ends"));
  const invalid = sessionWindow(start, end);
  if (invalid) return { error: invalid };
  if (!signingReady()) return { error: "Set the server EVENT_PASS_SECRET (at least 32 characters) and restart the app." };
  const id = randomUUID();
  const db = await createClient();
  const { error } = await db.rpc("open_session", {
    target, session_key: id, label, starts: start + "+05:30", ends: end + "+05:30",
    required: form.has("mandatory"), qr: digest(signEvent("session", id)),
  });
  if (error) return { error: sessionError(error.code) };
  revalidatePath(board);
  return { id };
}

export async function manageSession(form: FormData) {
  const action = form.get("action");
  await requireAdmin({ superOnly: action !== "finalize", write: true });
  const db = await createClient();
  const target = form.get("event");
  const time = (key: string) => String(form.get(key)) + "+05:30";
  if (action === "finalize") {
    const { error } = await db.rpc("finalize_session", { session_key: form.get("session") });
    result(!error);
  } else if (action === "grant" || action === "withdraw") {
    const { error } = await db.rpc("grant_operation", {
      target, assignment: form.get("assignment"), capability: form.get("capability"),
      expiry: action === "grant" ? time("expiry") : null,
    });
    result(!error);
  }
  result(false);
}

export async function scan(session: string | null, code: string) {
  await requireUser();
  if (!session) {
    const parts = code.split(".");
    if (parts.length !== 2) return "invalid";
    const [id, token] = parts;
    if (!z.uuid().safeParse(id).success) return "invalid";
    const db = await createClient();
    const { data, error } = await db.rpc("record_presence", { session_key: id, method: "self", proof: digest(token) });
    if (!error) revalidatePath("/dashboard/attendance");
    return error ? "denied" : String(data);
  }
  await requireAdmin();
  const db = await createClient();
  const { data, error } = await db.rpc("record_presence", { session_key: session, method: "scan", proof: digest(code) });
  if (!error) revalidatePath(board);
  return error ? "denied" : String(data);
}

export async function manual(form: FormData) {
  await requireAdmin({ write: true });
  const db = await createClient();
  const { data, error } = await db.rpc("record_presence", {
    session_key: form.get("session"), method: "manual", proof: null, registration: form.get("registration"),
    value: form.get("value") === "yes", reason: String(form.get("reason") ?? "").trim().slice(0, 500),
  });
  return error ? "denied" : String(data);
}

export async function importRows(session: string, input: unknown, source: "xlsx" | "sheets") {
  await requireAdmin({ write: true });
  const parsed = z.array(z.object({ id: z.uuid(), present: z.boolean() })).min(1).max(1000).safeParse(input);
  if (!parsed.success) return "Invalid rows";
  const db = await createClient();
  const { error, data } = await db.rpc("apply_register", {
    session_key: session, entries: parsed.data, checksum: digest(JSON.stringify(parsed.data)), method: source === "sheets" ? "sheets" : "xlsx",
  });
  if (error) return "Import refused. Refresh and check existing attendance or access.";
  revalidatePath(board);
  return `${data} new records. Existing entries were preserved.`;
}
