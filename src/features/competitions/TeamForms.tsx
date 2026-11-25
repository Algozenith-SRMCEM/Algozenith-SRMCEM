"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { FormMessage } from "@/components/forms/Field";
import { addTeamMember, createTeam } from "./actions";

export function CreateTeamForm({ competitionId }: { competitionId: string }) {
  const [r, setR] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); const name = String(new FormData(e.currentTarget).get("name") ?? ""); start(async () => setR(await createTeam({ competitionId, name }))); }}>
      <label htmlFor="team-name" className="label">Team name</label>
      <input id="team-name" name="name" className="input" required minLength={3} maxLength={60} />
      <FormMessage result={r} />
      <Button type="submit" disabled={pending} className="w-full">{pending ? "Creating..." : "Create team"}</Button>
    </form>
  );
}

export function AddMemberForm({ teamId }: { teamId: string }) {
  const [r, setR] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); const form = e.currentTarget; const email = String(new FormData(form).get("email") ?? ""); start(async () => { const res = await addTeamMember({ teamId, email }); setR(res); if (res.ok) form.reset(); }); }}>
      <label htmlFor="member-email" className="label">Add a member by college email</label>
      <input id="member-email" name="email" type="email" className="input" required />
      <FormMessage result={r} />
      <Button type="submit" variant="secondary" disabled={pending} className="w-full">{pending ? "Adding..." : "Add member"}</Button>
    </form>
  );
}
