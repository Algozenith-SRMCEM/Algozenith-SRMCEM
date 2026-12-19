"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, type ProfileInput } from "@/lib/validations";
import { useRouter } from "next/navigation";
import { Field, FormMessage } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { updateProfile } from "./dashboardActions";

export function ProfileForm({ defaults, next }: { next?: string; defaults: Partial<ProfileInput> }) {
  const router = useRouter();
  const [r, setR] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const { register, handleSubmit, formState: { errors } } = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: defaults });
  return (
    <form noValidate className="space-y-5" onSubmit={handleSubmit((v) => start(async () => { const result = await updateProfile(v); setR(result); if (result.ok && next) router.replace(next); }))}>
      <Field label="Full name" htmlFor="p-name" error={errors.fullName}><input id="p-name" className="input" {...register("fullName")} /></Field>
      <Field label="Phone" htmlFor="p-phone" error={errors.phone}><input id="p-phone" className="input" {...register("phone")} /></Field>
      {([
        ["institution", "College (use SRMCEM for our college)"], ["course", "Course"],
        ["roll", "University roll number (required for SRMCEM)"], ["graduationYear", "Graduation year"],
        ["interests", "Technical interests (comma separated)"], ["branch", "Branch"],
      ] as const).map(([key,label]) => (
        <Field key={key} label={label} htmlFor={key} error={errors[key]}>
          <input id={key} className="input" {...register(key)} />
        </Field>
      ))}
      <div>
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
