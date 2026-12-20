import { z } from "zod";
import { Scanner } from "@/features/attendance/Scanner";
import { studentRecords } from "@/features/dashboard/data";
import { Panel } from "@/features/dashboard/Panel";
import { checked } from "@/features/dashboard/records";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Attendance" };

export default async function Attendance() {
  const { db, rows } = await studentRecords();
  const marks = z.array(z.object({ registration:z.string(), session_name:z.string(), marked:z.boolean(), recorded:z.string(), finalized:z.boolean() }));
  const records = marks.parse(checked(await db.rpc("my_attendance")));
  const finalized = records.filter(mark => mark.finalized);
  return (
    <>
      <h1 className="text-3xl font-bold">Attendance</h1>
      <Scanner />
      {rows.filter(row => row.status !== "cancelled").map(row => {
        const counted = finalized.filter(mark => mark.registration === row.id);
        return <p key={row.id}>{row.events?.title ?? "Event"} · {counted.length
          ? counted.filter(mark => mark.marked).length + "/" + counted.length + " finalized sessions attended"
          : "Attendance pending"}</p>;
      })}
      <Panel title="Session records" empty="Recorded attendance will appear after the chapter checks you in or imports the register.">
        {records.map((record,i) => (
          <li key={i}>
            <strong>{rows.find(r => r.id === record.registration)?.events?.title ?? "Past event"}</strong> · {record.session_name}
            <p>{record.marked ? "Present" : "Absent"} · Recorded {formatDate(record.recorded, true)} IST</p>
          </li>
        ))}
      </Panel>
    </>
  );
}
