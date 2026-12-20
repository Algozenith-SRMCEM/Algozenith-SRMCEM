export type Participant = { id: string; full_name: string; email: string; present?: boolean };

export function matchRows(rows: string[][], people: Participant[], email: number, mark: number) {
  const normalized = rows.map(row => row[email]?.trim().toLowerCase());
  const byEmail = new Map(people.map(p => [p.email.trim().toLowerCase(), p]));
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const key of normalized) {
    if (seen.has(key)) duplicates.add(key);
    seen.add(key);
  }
  return rows.map((row, index) => {
    const key = normalized[index];
    const person = byEmail.get(key);
    const value = row[mark]?.trim().toLowerCase();
    const present = ["yes","present","1","true"].includes(value);
    const error = !key || !person ? "No registration" : duplicates.has(key) ? "Duplicate email"
      : !present && !["no","absent","0","false"].includes(value) ? "Unknown attendance"
      : person.present !== undefined ? person.present === present ? "Already recorded" : "Conflict" : "";
    return { key, error, entry: !error && person ? { id: person.id, present } : null };
  });
}
