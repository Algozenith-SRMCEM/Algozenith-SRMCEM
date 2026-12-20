"use client";

import { Pass } from "./Pass";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { eventRegistrationSchema, type EventRegistrationInput } from "@/lib/validations";
import { branches } from "@/config/site";
import { Field, FormMessage } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";
import { registerForEvent } from "./actions";

export function RegisterForm({ eventId, defaults, guest, questions }: { guest: boolean; questions: { id: string; prompt: string; required: boolean; options: string[] | null }[]; eventId: string; defaults: Partial<EventRegistrationInput> }) {
  const [result, setResult] = useState<Awaited<ReturnType<typeof registerForEvent>> | null>(null);
  const [nonce, setNonce] = useState("");
  const [pending, start] = useTransition();
  const { register, handleSubmit, formState: { errors } } = useForm<EventRegistrationInput>({
    resolver: zodResolver(eventRegistrationSchema), defaultValues: { eventId, ...defaults },
  });

  if (result?.ok) return (
    <div className="space-y-4">
      <FormMessage result={result} />
      {result.image && <Pass image={result.image} />}
      {result.receipt && <>
        <p>Save this private receipt separately to cancel before the deadline.</p>
        <code className="block break-all text-xs">{result.receipt}</code>
        <a className="underline" download="cancellation-receipt.txt" href={"data:text/plain," + result.receipt}>Save receipt</a>
      </>}
    </div>
  );
  return (
    <form onSubmit={handleSubmit((values) => start(async () => {
      const key = nonce || crypto.randomUUID();
      setNonce(key);
      try { setResult(await registerForEvent(values, key, guest)); }
      catch { setResult({ ok: false, message: "Connection interrupted. Retry here with the same details." }); }
    }))} className="space-y-4" noValidate>
      <input type="hidden" {...register("eventId")} />
      <Field label="Full name" htmlFor="r-name" error={errors.fullName}><input id="r-name" className="input" autoComplete="name" {...register("fullName")} /></Field>
      <Field label={guest ? "Email" : "Google email"} htmlFor="r-email" error={errors.email}><input id="r-email" readOnly={!guest} type="email" className="input" autoComplete="email" {...register("email")} /></Field>
      <Field label="College" htmlFor="r-college" error={errors.institution}><input id="r-college" className="input" {...register("institution")} /></Field>
      <Field label="Roll number (required for SRMCEM)" htmlFor="r-roll" error={errors.roll}><input id="r-roll" className="input" {...register("roll")} /></Field>
      <Field label="Phone number" htmlFor="r-phone" error={errors.phone}><input id="r-phone" type="tel" className="input" autoComplete="tel" {...register("phone")} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Branch" htmlFor="r-branch" error={errors.branch}>
          <select id="r-branch" className="input" {...register("branch")}><option value="">Select</option>{branches.map((b) => <option key={b}>{b}</option>)}</select>
        </Field>
        <Field label="Year" htmlFor="r-year" error={errors.year}>
          <select id="r-year" className="input" {...register("year")}><option value="">Select</option>{["1", "2", "3", "4"].map((y) => <option key={y}>{y}</option>)}</select>
        </Field>
      </div>
      {questions.map(q => <label className="block" key={q.id}>{q.prompt}{q.required && " *"}
        {q.options ? <select className="input" {...register(`answers.${q.id}`)}><option value="">Select</option>
          {q.options.map(o => <option key={o}>{o}</option>)}</select>
          : <input className="input" maxLength={500} {...register(`answers.${q.id}`)} />}
      </label>)}
      <FormMessage result={result} />
      <Button type="submit" disabled={pending} className="w-full">{pending ? "Registering..." : "Register for this event"}</Button>
    </form>
  );
}
