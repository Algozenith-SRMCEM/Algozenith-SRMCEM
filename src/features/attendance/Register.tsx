"use client";

import { useState } from "react";
import { importRows, manual } from "./actions";
import { matchRows, type Participant } from "./mapping";

export function Register({ session, people, finalized }: { session: string; people: Participant[]; finalized: boolean }) {
  const [source, setSource] = useState<"xlsx" | "sheets">("xlsx");
  const [rows, setRows] = useState<string[][]>([]);
  const [columns, setColumns] = useState([0, 1]);
  const [message, set] = useState("");
  const preview = matchRows(rows.slice(1), people, columns[0], columns[1]);
  const accepted = preview.flatMap(row => row.entry ? [row.entry] : []);
  async function load(file: File) {
    setRows([]);
    if (file.size > 5242880) return set("Choose an XLSX under 5 MB.");
    try {
      const { default: read } = await import("read-excel-file");
      const data = await read(file);
      if (data.length < 2 || data.length > 1001) return set("Expected a header and 1–1000 records.");
      setSource("xlsx");
      setRows(data.map(row => row.map(cell => String(cell ?? ""))));
      setColumns([0, 1]);
      set("");
    } catch { set("Cannot read workbook. Try an XLSX file."); }
  }
  return (
    <details className="space-y-3">
      <summary>Manual register and corrections · {people.length} participants</summary>
      <form className="space-y-3" action={async form => {
        const status = await manual(form);
        set(status === "conflict" ? "Provide a correction reason." : status);
        if (status === "corrected" || status === "recorded") window.location.reload();
      }}>
        <input type="hidden" name="session" value={session} />
        <select className="input" name="registration" required aria-label="Participant" defaultValue="">
          <option value="">Select participant</option>
          {people.map(p => <option key={p.id} value={p.id}>{p.full_name} · {p.email} · {p.present === undefined ? "Pending" : p.present ? "Present" : "Absent"}</option>)}
        </select>
        <select name="value" className="input" aria-label="Attendance"><option value="yes">Present</option><option value="no">Absent</option></select>
        <input name="reason" className="input" aria-label="Reason" placeholder="Reason required for corrections" />
        <button className="border border-ink bg-brand p-2">Save attendance</button>
      </form>
      {!finalized && <label className="block">Import the first worksheet
        <input type="file" accept=".xlsx" className="block w-full" onChange={e => { const file = e.target.files?.[0]; if (file) void load(file); }} />
      </label>}
      {!finalized && <label className="block">Or paste a Google Sheets range including headers
        <textarea className="input" placeholder="Copy email and attendance columns together" onPaste={e => {
          e.preventDefault();
          const data = e.clipboardData.getData("text/plain").trimEnd().split(/\r?\n/).map(row => row.split("\t"));
          setRows([]);
          if (data.length < 2 || data.length > 1001 || data.some(row => row.length !== data[0].length || row.length < 2))
            return set("Paste a rectangular range with headers and 1–1000 rows.");
          setSource("sheets");
          setColumns([0,1]);
          setRows(data);
          set("");
        }} />
      </label>}
      {rows.length > 0 && !finalized && <>
        {["Email", "Attendance"].map((label,i) => <label key={label}>{label} column
          <select className="input" value={columns[i]} onChange={e => setColumns(columns.map((v,j) => i === j ? Number(e.target.value) : v))}>
            {rows[0].map((name,j) => <option key={j} value={j}>{name}</option>)}
          </select>
        </label>)}
        <ul className="max-h-56 overflow-auto">{preview.map((r,i) => <li key={i}>Row {i+2} · {r.key} · {r.error || (r.entry?.present ? "Present" : "Absent")}</li>)}</ul>
        <button className="border border-ink bg-brand p-2 disabled:opacity-50" disabled={!accepted.length || columns[0] === columns[1]}
          onClick={async () => { if (confirm("Apply only the valid previewed records?")) { set(await importRows(session,accepted,source)); setRows([]); } }}>
          Apply {accepted.length} valid rows
        </button>
      </>}
      <p role="status">{message}</p>
    </details>
  );
}
