"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/auth";
import { z } from "zod";
import type { ActionResult } from "@/lib/validations";

const teamSchema = z.object({ competitionId: z.string().uuid(), name: z.string().trim().min(3, "Team name needs 3+ characters").max(60) });

export async function createTeam(input: unknown): Promise<ActionResult> {
  const parsed = teamSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const user = await getUser();
  if (!user) return { ok: false, message: "Log in to create a team." };
  const supabase = await createClient();

  const { data: comp } = await supabase.from("competitions").select("id,slug,registration_opens,registration_closes,status").eq("id", parsed.data.competitionId).eq("status", "published").maybeSingle();
  if (!comp) return { ok: false, message: "This competition is not open." };
  const now = Date.now();
  if ((comp.registration_opens && now < new Date(comp.registration_opens).getTime()) || (comp.registration_closes && now > new Date(comp.registration_closes).getTime())) {
    return { ok: false, message: "Registration is not open for this competition." };
  }
  const { data: team, error } = await supabase.from("competition_teams").insert({ competition_id: comp.id, name: parsed.data.name, leader_id: user.id, status: "pending" }).select("id").single();
  if (error || !team) return { ok: false, message: error?.code === "23505" ? "That team name is taken, or you already lead a team here." : "Could not create the team." };
  const { error: mErr } = await supabase.from("competition_team_members").insert({ team_id: team.id, competition_id: comp.id, user_id: user.id });
  if (mErr) {
    await supabase.from("competition_teams").delete().eq("id", team.id);
    return { ok: false, message: mErr.code === "23505" ? "You are already on a team for this competition." : "Could not create the team." };
  }
  revalidatePath(`/competitions/${comp.slug}`);
  revalidatePath("/dashboard/registrations");
  return { ok: true, message: "Team created. Add members, then wait for admin approval." };
}

export async function addTeamMember(input: unknown): Promise<ActionResult> {
  const parsed = z.object({ teamId: z.string().uuid(), email: z.string().trim().toLowerCase().email("Enter a valid email") }).safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const user = await getUser();
  if (!user) return { ok: false, message: "Log in first." };
  if (!isAdminClientConfigured()) return { ok: false, message: "Team management is not configured yet." };
  const supabase = await createClient();

  const { data: team } = await supabase.from("competition_teams").select("id,competition_id,leader_id,status").eq("id", parsed.data.teamId).maybeSingle();
  if (!team || team.leader_id !== user.id) return { ok: false, message: "Only the team leader can add members." };

  const db = createAdminClient();
  const [{ data: comp }, { count }, { data: target }] = await Promise.all([
    db.from("competitions").select("max_team_size,slug").eq("id", team.competition_id).single(),
    db.from("competition_team_members").select("user_id", { count: "exact", head: true }).eq("team_id", team.id),
    db.from("profiles").select("id").eq("college_email", parsed.data.email).maybeSingle(),
  ]);
  if (!target) return { ok: false, message: "No student account uses that email. Ask them to register first." };
  if ((count ?? 0) >= (comp?.max_team_size ?? 1)) return { ok: false, message: "The team is already at its size limit." };
  const { error } = await db.from("competition_team_members").insert({ team_id: team.id, competition_id: team.competition_id, user_id: target.id });
  if (error) return { ok: false, message: error.code === "23505" ? "That student is already on a team for this competition." : "Could not add the member." };
  revalidatePath(`/competitions/${comp?.slug}`);
  return { ok: true, message: "Member added." };
}
