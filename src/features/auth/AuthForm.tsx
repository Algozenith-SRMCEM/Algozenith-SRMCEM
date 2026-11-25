"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { signIn, signUp, requestPasswordReset, updatePassword } from "./actions";
import { FormMessage } from "@/components/forms/Field";
import { Button } from "@/components/ui/Button";

type Mode = "login" | "register" | "forgot" | "reset";
const copy: Record<Mode, string> = { login: "Log in", register: "Create account", forgot: "Send reset link", reset: "Set new password" };

export function AuthForm({ mode, next, admin }: { mode: Mode; next?: string; admin?: boolean }) {
  const [r, setR] = useState<{ ok: boolean; message: string; fieldErrors?: Record<string, string[] | undefined> } | null>(null);
  const [pending, start] = useTransition();
  const err = (k: string) => r?.fieldErrors?.[k]?.[0];
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        start(async () => {
          const res = mode === "login" ? await signIn(f, next) : mode === "register" ? await signUp(f) : mode === "forgot" ? await requestPasswordReset(f) : await updatePassword(f);
          if (res) setR(res);
        });
      }}
    >
      {mode === "register" && <div><label htmlFor="fullName" className="label">Full name</label><input id="fullName" name="fullName" className="input" autoComplete="name" required />{err("fullName") && <p className="field-error">{err("fullName")}</p>}</div>}
      {mode !== "reset" && <div><label htmlFor="email" className="label">Email</label><input id="email" name="email" type="email" className="input" autoComplete="email" required />{err("email") && <p className="field-error">{err("email")}</p>}</div>}
      {mode !== "forgot" && <div><label htmlFor="password" className="label">{mode === "reset" ? "New password" : "Password"}</label><input id="password" name="password" type="password" className="input" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} required />{err("password") && <p className="field-error">{err("password")}</p>}</div>}
      <FormMessage result={r} />
      <Button type="submit" disabled={pending} className="w-full">{pending ? "Please wait..." : copy[mode]}</Button>
      {!admin && (
        <p className="text-center text-sm text-slate-600">
          {mode === "login" && <><Link className="text-brand underline" href="/forgot-password">Forgot password?</Link> &middot; <Link className="text-brand underline" href="/register">Create account</Link></>}
          {mode === "register" && <>Already registered? <Link className="text-brand underline" href="/login">Log in</Link></>}
          {mode === "forgot" && <Link className="text-brand underline" href="/login">Back to log in</Link>}
        </p>
      )}
    </form>
  );
}
