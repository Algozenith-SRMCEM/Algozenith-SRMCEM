"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactSchema, type ContactInput } from "@/lib/validations";
import { Field, FormMessage } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { submitContact } from "./actions";

export function ContactForm() {
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ContactInput>({ resolver: zodResolver(contactSchema), defaultValues: { company_website: "" } });
  return (
    <form noValidate className="space-y-5" onSubmit={handleSubmit((v) => start(async () => { const r = await submitContact(v); setResult(r); if (r.ok) reset(); }))}>
      <Field label="Name" htmlFor="c-name" error={errors.name}><input id="c-name" className="input" autoComplete="name" {...register("name")} /></Field>
      <Field label="Email" htmlFor="c-email" error={errors.email}><input id="c-email" type="email" className="input" autoComplete="email" {...register("email")} /></Field>
      <Field label="Subject" htmlFor="c-subject" error={errors.subject}><input id="c-subject" className="input" {...register("subject")} /></Field>
      <Field label="Message" htmlFor="c-msg" error={errors.message}><textarea id="c-msg" rows={6} className="input" {...register("message")} /></Field>
      <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" {...register("company_website")} />
      <FormMessage result={result} />
      <Button type="submit" disabled={pending}>{pending ? "Sending..." : "Send message"}</Button>
    </form>
  );
}
