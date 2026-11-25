"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { joinSchema, type JoinInput } from "@/lib/validations";
import { branches, interests } from "@/config/site";
import { Field, FormMessage } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { submitApplication } from "./actions";

export function JoinForm() {
  const router = useRouter();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm<JoinInput>({
    resolver: zodResolver(joinSchema), defaultValues: { interests: [], consent: false as unknown as true, company_website: "" },
  });

  const onSubmit = (values: JoinInput) => start(async () => {
    const r = await submitApplication(values);
    if (r.ok) { router.push("/join/success"); return; }
    setResult(r);
    Object.entries(r.fieldErrors ?? {}).forEach(([k, v]) => v?.[0] && setError(k as keyof JoinInput, { message: v[0] }));
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" htmlFor="j-name" error={errors.fullName}><input id="j-name" className="input" autoComplete="name" {...register("fullName")} /></Field>
        <Field label="College email" htmlFor="j-email" error={errors.collegeEmail}><input id="j-email" type="email" className="input" autoComplete="email" {...register("collegeEmail")} /></Field>
        <Field label="Phone number" htmlFor="j-phone" error={errors.phone}><input id="j-phone" type="tel" className="input" autoComplete="tel" {...register("phone")} /></Field>
        <Field label="Skill level" htmlFor="j-skill" error={errors.skillLevel}>
          <select id="j-skill" className="input" {...register("skillLevel")}><option value="">Select</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select>
        </Field>
        <Field label="Branch" htmlFor="j-branch" error={errors.branch}>
          <select id="j-branch" className="input" {...register("branch")}><option value="">Select</option>{branches.map((b) => <option key={b}>{b}</option>)}</select>
        </Field>
        <Field label="Academic year" htmlFor="j-year" error={errors.year}>
          <select id="j-year" className="input" {...register("year")}><option value="">Select</option>{["1", "2", "3", "4"].map((y) => <option key={y}>{y}</option>)}</select>
        </Field>
        <Field label="GitHub profile (optional)" htmlFor="j-gh" error={errors.githubUrl}><input id="j-gh" className="input" placeholder="https://github.com/username" {...register("githubUrl")} /></Field>
        <Field label="LinkedIn profile (optional)" htmlFor="j-li" error={errors.linkedinUrl}><input id="j-li" className="input" placeholder="https://linkedin.com/in/username" {...register("linkedinUrl")} /></Field>
      </div>
      <fieldset>
        <legend className="label">Areas of interest</legend>
        <Controller control={control} name="interests" render={({ field }) => (
          <div className="flex flex-wrap gap-2">
            {interests.map((i) => {
              const on = field.value.includes(i);
              return (
                <label key={i} className={`cursor-pointer rounded-full border px-4 py-2 text-sm ${on ? "border-brand bg-brand text-white" : "border-line bg-white"}`}>
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => field.onChange(on ? field.value.filter((v) => v !== i) : [...field.value, i])} />{i}
                </label>
              );
            })}
          </div>
        )} />
        {errors.interests && <p role="alert" className="field-error">{errors.interests.message}</p>}
      </fieldset>
      <Field label="Why do you want to join?" htmlFor="j-reason" error={errors.reason}><textarea id="j-reason" rows={5} className="input" {...register("reason")} /></Field>
      <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" {...register("company_website")} />
      <div>
        <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1" {...register("consent")} />
          <span>I agree that the chapter may store these details to review my application and contact me.</span></label>
        {errors.consent && <p role="alert" className="field-error">{errors.consent.message}</p>}
      </div>
      <FormMessage result={result} />
      <Button type="submit" disabled={pending}>{pending ? "Submitting..." : "Submit application"}</Button>
    </form>
  );
}
