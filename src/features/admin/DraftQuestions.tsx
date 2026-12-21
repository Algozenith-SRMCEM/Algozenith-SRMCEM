"use client";

import { useState } from "react";

export function DraftQuestions() {
  const [ids, setIds] = useState<number[]>([]);
  return <section className="space-y-3 border-t border-line pt-5">
    <h2 className="text-xl font-bold">Registration questions</h2>
    <p className="text-sm">These questions will be saved with the draft. Leave choices blank for a text answer.</p>
    {ids.map((id,i) => <fieldset key={id} className="space-y-2 rounded-lg bg-surface p-4">
      <legend className="font-bold">Question {i+1}</legend>
      <label className="block">Prompt<input className="input" name="prompt" required maxLength={200} pattern=".*\S.*" /></label>
      <label className="block">Choices (one per line, up to 20)<textarea className="input" name="options" /></label>
      <label className="block"><input type="checkbox" name="required" value={id} /> Required</label>
      <input type="hidden" name="questionId" value={id} />
      <button type="button" className="underline" onClick={() => setIds(ids.filter(key => key !== id))}>Remove question</button>
    </fieldset>)}
    {ids.length < 20 && <button type="button" className="font-bold underline" onClick={() => setIds([...ids, (ids.at(-1) ?? 0)+1])}>+ Add a registration question</button>}
  </section>;
}
