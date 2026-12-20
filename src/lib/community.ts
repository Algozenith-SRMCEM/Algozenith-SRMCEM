// Keep the existing authenticated-only setting compatible with a single invite.
export function communityLinks(value: string) {
  const valid = (url: unknown): url is string =>
    typeof url === "string" && /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+(?:\?[\w=&%-]+)?$/.test(url);
  if (valid(value)) return [{ label: "Chapter community", href: value }];
  try {
    const years: unknown = JSON.parse(value);
    if (!years || typeof years !== "object" || Array.isArray(years)) return [];
    return Object.entries(years).flatMap(([year, href]) =>
      /^[1-5]$/.test(year) && valid(href) ? [{ label: `Year ${year}`, href }] : []);
  } catch {
    return [];
  }
}
