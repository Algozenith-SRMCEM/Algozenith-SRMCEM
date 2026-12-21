export function sessionWindow(start: string, end: string) {
  const parse = (s: string) => /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?$/.test(s) ? Date.parse(s + "+05:30") : NaN;
  const from = parse(start), to = parse(end);
  if (!Number.isFinite(from) || !Number.isFinite(to)) return "Enter both dates and times in IST.";
  if (to <= from) return "Closing time must be after opening time. If you cross midnight, select the next date.";
  return null;
}

export function sessionError(code: string) {
  switch (code) {
    case "42501": return "Check that the event is published, has not been cancelled and you still have lead access.";
    case "PGRST202": return "Supabase could not find open_session. Check migration 0007 and the schema cache.";
    case "23514": return "Check the opening and closing dates. Closing must be later.";
    case "23505": return "Session conflict. Check Your sessions before retrying.";
    case "22007": case "22008": return "Enter valid session dates in IST.";
    default: return "Session save failed (" + (code || "connection error") + "). Check Your sessions before retrying.";
  }
}
