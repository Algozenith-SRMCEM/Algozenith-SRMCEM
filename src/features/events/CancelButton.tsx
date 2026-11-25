"use client";

import { useTransition } from "react";
import { cancelRegistration } from "./actions";

export function CancelButton({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button disabled={pending} className="text-sm font-semibold text-red-600 hover:underline disabled:opacity-50"
      onClick={() => { if (confirm("Cancel this registration?")) start(async () => { await cancelRegistration(id); }); }}>
      {pending ? "Cancelling..." : "Cancel"}
    </button>
  );
}
