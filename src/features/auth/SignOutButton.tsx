"use client";

import { signOut } from "./actions";

export function SignOutButton({ className }: { className?: string }) {
  return <form action={signOut} onSubmit={() => {
    try {
      localStorage.removeItem("chapter.passes.v1");
      localStorage.removeItem("chapter.passes.v1.owner");
    } catch { /* Sign-out must still work if storage is disabled. */ }
  }}><button className={className ?? "text-sm font-medium text-slate-700 hover:text-brand"}>Log out</button></form>;
}
