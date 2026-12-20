import { Scanner } from "@/features/attendance/Scanner";
import { studentRecords } from "@/features/dashboard/data";
import { Panel } from "@/features/dashboard/Panel";
import { checked } from "@/features/dashboard/records";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Attendance" };

export default async function Attendance() {
  const { db, rows } = await studentRecords();
  const records = rows.length ? checked(await db.from("attendance_records")
    .select("id,present,registration_id,recorded_at").in("registration_id", rows.map(r => r.id))
    .order("recorded_at", { ascending: false })) : [];
  return (
    <>
      <h1 className="text-3xl font-bold">Attendance</h1>
      <Scanner />
      <Panel title="Session records" empty="Recorded attendance will appear after the chapter checks you in or imports the register.">
        {records.map(record => (
          <li key={record.id}>
            <strong>{rows.find(r => r.id === record.registration_id)?.events?.title ?? "Past event"}</strong>
            <p>{record.present ? "Present" : "Absent"} · Recorded {formatDate(record.recorded_at, true)} IST</p>
          </li>
        ))}
      </Panel>
    </>
  );
}
