"use client";

import { Button } from "@/components/ui/Button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-28 text-center">
      <h1 className="text-4xl font-extrabold">Something went wrong</h1>
      <p className="mt-4 text-slate-600">We could not load this page. Try again, and contact the chapter if it keeps happening.</p>
      <div className="mt-8 flex justify-center"><Button onClick={reset}>Try again</Button></div>
    </div>
  );
}
