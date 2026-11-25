"use client";

import { useState, useTransition } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function ToggleButton({ initial, onLabel, offLabel, action, variant = "primary" }: {
  initial: boolean; onLabel: string; offLabel: string; variant?: "primary" | "secondary";
  action: () => Promise<{ ok: boolean; message: string }>;
}) {
  const [on, setOn] = useState(initial);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="inline-flex flex-col items-start gap-1">
      <Button variant={on ? "secondary" : variant} disabled={pending} aria-pressed={on}
        onClick={() => start(async () => { const r = await action(); setMsg(r.ok ? "" : r.message); if (r.ok) setOn((v) => !v); })}>
        {on && <Check className="h-4 w-4" />}{on ? onLabel : offLabel}
      </Button>
      {msg && <span role="alert" className="text-xs text-red-600">{msg}</span>}
    </div>
  );
}
