"use client";

import { useState, useTransition } from "react";
import { roadmap } from "@/config/site";
import { setRoadmapStage } from "./dashboardActions";

export function StageSelect({ current }: { current: string | null }) {
  const [v, setV] = useState(current ?? "");
  const [msg, setMsg] = useState("");
  const [, start] = useTransition();
  return (
    <div>
      <label htmlFor="stage" className="label">Current roadmap stage</label>
      <select id="stage" className="input max-w-sm" value={v} onChange={(e) => { setV(e.target.value); start(async () => setMsg((await setRoadmapStage(e.target.value)).message)); }}>
        <option value="">Not set</option>
        {roadmap.map((r) => <option key={r.id} value={r.id}>{r.label}: {r.title}</option>)}
      </select>
      <p role="status" className="mt-1 text-xs text-slate-500">{msg}</p>
    </div>
  );
}
