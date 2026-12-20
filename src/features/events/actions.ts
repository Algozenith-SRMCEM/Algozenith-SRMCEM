"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getUser } from "@/lib/supabase/auth";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { eventRegistrationSchema, type ActionResult } from "@/lib/validations";
import { rateLimit } from "@/lib/rate-limit";
import { signEvent, signingReady, digest, registrationId, qrImage } from "./credentials";

export async function registerForEvent(input: unknown, nonce: string, guest: boolean): Promise<ActionResult & { image?: string; receipt?: string }> {
  const parsed = eventRegistrationSchema.safeParse(input);
  if (!parsed.success || !z.uuid().safeParse(nonce).success) return { ok: false, message: "Please check your registration details." };
  if (!signingReady() || !isAdminClientConfigured()) return { ok: false, message: "Registration is temporarily unavailable." };
  const user = guest ? null : await getUser();
  if (!guest && !user?.email) return { ok: false, message: "Sign in again before registering." };
  if (!(await rateLimit("event-reg", 40, 60))) return { ok: false, message: "Please wait a minute and retry." };
  const { eventId, answers, ...person } = parsed.data;
  if (user?.email) person.email = user.email;
  const id = registrationId(eventId, user?.id ?? person.email, nonce);
  const token = signEvent("entry", id);
  const receipt = id + "." + signEvent("cancel", id);
  const { error } = await createAdminClient().rpc("reserve_event", {
    p_event: eventId, p_user: user?.id ?? null, p_id: id, p_person: person,
    p_digest: digest(token), p_receipt: digest(receipt), p_answers: answers ?? {},
  });
  if (error) {
    const reason: Record<string,string> = {
      Full: "This event is full.", Closed: "Registration has closed.", Ineligible: "Check your year and registration mode.",
      "Check answers": "Check the required event questions.",
    };
    return { ok: false, message: reason[error.message] ?? "Unable to register. Check your details or an existing registration before retrying." };
  }
  revalidatePath("/dashboard", "layout");
  return { ok: true, message: "Registration confirmed. Save your pass now.", image: await qrImage(token), receipt: guest ? receipt : undefined };
}

export async function cancelRegistration(registrationId: string, receipt?: string): Promise<ActionResult> {
  const user = receipt ? null : await getUser();
  const invalid = { ok: false, message: "Cancellation unavailable. Check your receipt and the deadline." };
  if (!isAdminClientConfigured() || !z.uuid().safeParse(registrationId).success || (!user && !receipt)) return invalid;
  if (receipt && (receipt.length !== 101 || !(await rateLimit("guest-cancel", 20, 60)))) return invalid;
  const { error } = await createAdminClient().rpc("cancel_reservation", {
    p_id: registrationId, p_user: user?.id ?? null, p_receipt: receipt ? digest(receipt) : null,
  });
  if (error) return invalid;
  revalidatePath("/", "layout");
  return { ok: true, message: "Registration cancelled. The pass is no longer valid." };
}
