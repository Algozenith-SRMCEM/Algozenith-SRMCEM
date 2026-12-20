const content: Record<string, string[]> = {
  technical: ["categories", "resources"],
  creative: ["announcements", "achievements"],
  photography: ["gallery", "gallery-media"],
  pr: ["mentors"],
  events: [],
};

export function access(role: string, department: string) {
  if (role === "chapter_lead" || role === "technical_lead")
    return { role: "SUPER_ADMIN" as const, modules: null };
  if (role === "volunteer") return { role: "VIEWER" as const, modules: [] as string[] };
  if (role !== "coordinator" && role !== "department_lead") return null;
  const modules = [...(content[department] ?? [])];
  if (role === "department_lead") {
    modules.push("audit");
    if (department === "creative") modules.push(...content.photography);
  }
  return { role: "CONTENT_ADMIN" as const, modules };
}
