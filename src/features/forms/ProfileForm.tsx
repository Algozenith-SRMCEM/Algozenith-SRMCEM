"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, type ProfileInput } from "@/lib/validations";
import { branches } from "@/config/site";
import { Field, FormMessage } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { updateProfile } from "./dashboardActions";

export function ProfileForm({ defaults }: { defaults: Partial<ProfileInput> }) {
  const [r, setR] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const { register, handleSubmit, formState: { errors } } = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: defaults });
  return (
    <form noValidate className="space-y-5" onSubmit={handleSubmit((v) => start(async () => setR(await updateProfile(v))))}>
      <Field label="Full name" htmlFor="p-name" error={errors.fullName}><input id="p-name" className="input" {...register("fullName")} /></Field>
      <Field label="Phone" htmlFor="p-phone" error={errors.phone}><input id="p-phone" className="input" {...register("phone")} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Branch" htmlFor="p-branch" error={errors.branch}><select id="p-branch" className="input" {...register("branch")}><option value="">Select</option>{branches.map((b) => <option key={b}>{b}</option>)}</select></Field>
        <Field label="Year" htmlFor="p-year" error={errors.year}><select id="p-year" className="input" {...register("year")}><option value="">Select</option>{["1", "2", "3", "4"].map((y) => <option key={y}>{y}</option>)}</select></Field>
      </div>
      <Field label="GitHub" htmlFor="p-gh" error={errors.githubUrl}><input id="p-gh" className="input" {...register("githubUrl")} /></Field>
      <Field label="LinkedIn" htmlFor="p-li" error={errors.linkedinUrl}><input id="p-li" className="input" {...register("linkedinUrl")} /></Field>
      <Field label="About you" htmlFor="p-bio" error={errors.bio}><textarea id="p-bio" rows={4} className="input" {...register("bio")} /></Field>
      <FormMessage result={r} />
      <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save profile"}</Button>
    </form>
  );
}
