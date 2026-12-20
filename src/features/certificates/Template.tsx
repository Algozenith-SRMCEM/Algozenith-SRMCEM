"use client";

import { useState } from "react";
import { uploadTemplate } from "./actions";

export function Template({ events }: { events: { id: string; title: string }[] }) {
  const [preview, set] = useState("");
  async function show(form: HTMLFormElement) {
    const values = new FormData(form);
    const file = values.get("file");
    if (!(file instanceof File) || !file.size || file.size > 10485760) return set("Choose a PDF or JPG under 10 MB.");
    try {
      const { renderCertificate } = await import("./pdf");
      const bytes = await renderCertificate(new Uint8Array(await file.arrayBuffer()),file.type === "image/jpeg",
        { y:Number(values.get("y")),size:Number(values.get("size")),color:String(values.get("color")),details:values.has("details") },
        { name:String(values.get("sample")), event:events.find(e => e.id===values.get("event"))?.title ?? "",
          category:String(values.get("category")),date:"01 Jan 2026",id:"PREVIEW" });
      const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)],{ type:"application/pdf" }));
      set(url);
      setTimeout(() => URL.revokeObjectURL(url),300000);
    } catch { set("Preview failed. Check the file, character support and text placement."); }
  }
  return (
    <form action={uploadTemplate} className="space-y-3" onChange={() => set("")}>
      <label>Event<select name="event" className="input" required>{events.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}</select></label>
      <label>Category<input name="category" className="input" required defaultValue="Participation" maxLength={60} /></label>
      <label>Background (first PDF page or JPG)<input name="file" type="file" required accept="application/pdf,image/jpeg" className="block w-full" /></label>
      <label>Sample name<input name="sample" className="input" defaultValue="Example Long Participant Name" required /></label>
      <label>Name offset from top (%)<input name="y" type="number" min="10" max="85" defaultValue="45" className="input" required /></label>
      <label>Maximum size (pt)<input name="size" type="number" min="12" max="64" defaultValue="30" className="input" required /></label>
      <label>Text colour <input name="color" type="color" defaultValue="#0f1f1a" /></label>
      <label className="block"><input type="checkbox" name="details" defaultChecked /> Add event, category and date under the name</label>
      <button type="button" className="underline" onClick={e => { if (e.currentTarget.form?.reportValidity()) void show(e.currentTarget.form); }}>Generate preview</button>
      {preview.startsWith("blob:") ? <>
        <a href={preview} target="_blank" rel="noopener" className="block underline">Open preview PDF</a>
        <button className="bg-brand p-3 font-bold">Save reviewed version</button>
      </> : <p role="status">{preview}</p>}
    </form>
  );
}
