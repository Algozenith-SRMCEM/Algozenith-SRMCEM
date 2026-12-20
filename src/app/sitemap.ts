import type { MetadataRoute } from "next";
import { fetchRows } from "@/lib/data";
import { siteUrl } from "@/lib/utils";

const staticPaths = ["", "/about", "/learning", "/learning/roadmap", "/events", "/competitions", "/resources", "/team", "/gallery",
  "/announcements", "/join", "/projects", "/opportunities", "/mentors", "/contact"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const dynamic = await Promise.all(
    [["gallery_albums","/gallery"], ["events", "/events"], ["competitions", "/competitions"], ["announcements", "/announcements"], ["projects", "/projects"]]
      .map(async ([table, prefix]) => {
        const { rows } = await fetchRows<{ slug: string }>(table, { select: "slug", eq: { status: table === "projects" ? "approved" : "published" }, limit: 500 });
        return rows.map((r) => ({ url: `${base}${prefix}/${r.slug}`, lastModified: new Date() }));
      }),
  );
  return [...staticPaths.map((p) => ({ url: `${base}${p}`, lastModified: new Date() })), ...dynamic.flat()];
}
