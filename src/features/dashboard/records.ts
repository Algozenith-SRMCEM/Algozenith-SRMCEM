export type Registration = {
  id: string;
  status: "registered" | "attended" | "cancelled";
  events: {
    title: string; slug: string; starts_at: string; ends_at: string | null;
    status: string; venue: string | null; cancellation_deadline: string | null;
  } | null;
};

export function currentRegistrations(rows: Registration[], now: number) {
  return rows.filter(({ status, events }) => status === "registered" && events?.status === "published"
    && now < (events.ends_at ? Date.parse(events.ends_at) : Date.parse(events.starts_at) + 3 * 3600000))
    .sort((a, b) => Date.parse(a.events!.starts_at) - Date.parse(b.events!.starts_at));
}

export function passStatus(pass?: { revoked_at: string | null }) {
  if (!pass) return "Not issued yet";
  return pass.revoked_at ? "Revoked" : "Issued";
}

export function checked<T>(result: { data: T; error: unknown }): NonNullable<T> {
  if (result.error || result.data == null) throw new Error("Student records unavailable");
  return result.data;
}
