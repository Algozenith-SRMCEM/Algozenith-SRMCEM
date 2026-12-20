"use client";

import { useTransition, useState } from "react";
import { cancelRegistration } from "./actions";

export function CancelButton({ id }: { id: string }) {
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  return (
    <><button disabled={pending} className="text-sm font-semibold text-red-600 hover:underline disabled:opacity-50"
      onClick={() => { if (confirm("Cancel this registration?")) start(async () => { setMessage((await cancelRegistration(id)).message); }); }}>
      {pending ? "Cancelling..." : "Cancel"}
    </button>{message && <p role="status">{message}</p>}</>
  );
}
