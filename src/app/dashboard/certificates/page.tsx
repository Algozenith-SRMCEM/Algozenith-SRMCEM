import { studentRecords } from "@/features/dashboard/data";
import { Panel } from "@/features/dashboard/Panel";
import { checked } from "@/features/dashboard/records";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Certificates" };

export default async function Certificates() {
  const { db, rows } = await studentRecords();
  const records = rows.length ? checked(await db.from("certificates")
    .select("id,registration_id,category,issued_at,revision").is("revoked_at", null)
    .in("registration_id", rows.map(r => r.id)).order("issued_at", { ascending: false })) : [];
  return (
    <>
      <h1 className="text-3xl font-bold">Certificates</h1>
      <Panel title="Issued certificates" empty="Your certificates will appear here once the chapter issues them.">
        {records.map(record => (
          <li key={record.id}>
            <strong>{rows.find(r => r.id === record.registration_id)?.events?.title ?? "Past event"}</strong>
            <p>{record.category} · Issued {formatDate(record.issued_at)} · Revision {record.revision}</p>
            <a href={`/dashboard/certificates/${record.id}`} download className="underline">Download PDF</a>
          </li>
        ))}
      </Panel>
    </>
  );
}
