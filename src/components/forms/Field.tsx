import type { FieldError } from "react-hook-form";

export function Field({ label, error, hint, children, htmlFor }: {
  label: string; error?: FieldError | string; hint?: string; children: React.ReactNode; htmlFor: string;
}) {
  const msg = typeof error === "string" ? error : error?.message;
  return (
    <div>
      <label htmlFor={htmlFor} className="label">{label}</label>
      {children}
      {hint && !msg && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      {msg && <p role="alert" className="field-error">{msg}</p>}
    </div>
  );
}

export function FormMessage({ result }: { result: { ok: boolean; message: string } | null }) {
  if (!result) return null;
  return (
    <p role={result.ok ? "status" : "alert"} className={`rounded-lg px-4 py-3 text-sm ${result.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>
      {result.message}
    </p>
  );
}
