"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { projectSchema, type ProjectInput } from "@/lib/validations";
import { Field, FormMessage } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { submitProject } from "./dashboardActions";

export function ProjectForm() {
  const [r, setR] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProjectInput>({ resolver: zodResolver(projectSchema) });
  return (
    <form noValidate className="space-y-5" onSubmit={handleSubmit((v) => start(async () => { const res = await submitProject(v); setR(res); if (res.ok) reset(); }))}>
      <Field label="Project name" htmlFor="pr-title" error={errors.title}><input id="pr-title" className="input" {...register("title")} /></Field>
      <Field label="Team members" htmlFor="pr-members" error={errors.members} hint="Comma-separated names"><input id="pr-members" className="input" {...register("members")} /></Field>
      <Field label="Problem statement" htmlFor="pr-problem" error={errors.problem}><textarea id="pr-problem" rows={3} className="input" {...register("problem")} /></Field>
      <Field label="Description" htmlFor="pr-desc" error={errors.description}><textarea id="pr-desc" rows={5} className="input" {...register("description")} /></Field>
      <Field label="Technology stack" htmlFor="pr-tech" error={errors.techStack} hint="Comma-separated, e.g. React, Supabase"><input id="pr-tech" className="input" {...register("techStack")} /></Field>
      <Field label="GitHub repository" htmlFor="pr-gh" error={errors.githubUrl}><input id="pr-gh" className="input" {...register("githubUrl")} /></Field>
      <Field label="Live deployment link" htmlFor="pr-live" error={errors.liveUrl}><input id="pr-live" className="input" {...register("liveUrl")} /></Field>
      <Field label="Demo video link" htmlFor="pr-video" error={errors.demoVideoUrl}><input id="pr-video" className="input" {...register("demoVideoUrl")} /></Field>
      <FormMessage result={r} />
      <Button type="submit" disabled={pending}>{pending ? "Submitting..." : "Submit for review"}</Button>
    </form>
  );
}
