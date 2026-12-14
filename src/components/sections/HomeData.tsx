import Image from "next/image";
import { fetchRows } from "@/lib/data";
import type { CompetitionRow, EventRow, PostRow, ProjectRow } from "@/types";
import { Section, SectionHeading, EmptyState } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/Button";
import { CompetitionCard, EventCard, PostCard, ProjectCard } from "@/components/cards/Cards";
import { StoriesCarousel, type Story } from "./Stories";

export async function UpcomingEvents() {
  const { rows } = await fetchRows<EventRow>("events", {
    eq: { status: "published" }, gte: { starts_at: new Date().toISOString() }, order: { column: "starts_at" }, limit: 3,
  });
  return (
    <Section tone="white">
      <SectionHeading title="Upcoming events" text="Workshops, bootcamps and talks you can register for." action={<ButtonLink href="/events" variant="secondary">All events</ButtonLink>} />
      {rows.length ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{rows.map((e) => <EventCard key={e.id} e={e} />)}</div>
      ) : (
        <EmptyState title="No upcoming events yet" text="New events appear here as soon as the chapter publishes them." action={<ButtonLink href="/events" variant="secondary">Browse past events</ButtonLink>} />
      )}
    </Section>
  );
}

export async function CompetitionsShowcase() {
  const { rows } = await fetchRows<CompetitionRow>("competitions", { eq: { status: "published" }, order: { column: "registration_closes" }, limit: 3 });
  return (
    <Section tone="dark">
      <SectionHeading dark title="Competitions and hackathons" text="DSA contests, weekly challenges, intra-college and inter-college hackathons." action={<ButtonLink href="/competitions" variant="dark">All competitions</ButtonLink>} />
      {rows.length ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{rows.map((c) => <CompetitionCard key={c.id} c={c} dark />)}</div>
      ) : (
        <p className="rounded-xl border border-white/10 bg-navy-card p-8 text-center text-slate-300">No competitions are open right now. Check back soon.</p>
      )}
    </Section>
  );
}

export async function SuccessStories() {
  const { rows } = await fetchRows<Story>("success_stories", { eq: { status: "published" }, order: { column: "position" }, limit: 8 });
  if (!rows.length) return null; // Only verified, consented stories are ever shown.
  return (
    <Section tone="white">
      <SectionHeading title="Student success stories" />
      <StoriesCarousel stories={rows} />
    </Section>
  );
}

interface Achievement { id: string; title: string; description: string | null; student_name: string | null; photo_url: string | null; org_name: string | null; featured: boolean }

export async function Achievements() {
  const { rows } = await fetchRows<Achievement>("achievements", { eq: { status: "published" }, order: { column: "created_at", ascending: false }, limit: 4 });
  if (!rows.length) return null;
  const featured = rows.find((r) => r.featured) ?? rows[0];
  const rest = rows.filter((r) => r.id !== featured.id).slice(0, 3);
  return (
    <Section tone="dark2">
      <SectionHeading dark title="Chapter achievements" text="Verified results from SRMCEM students." />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <article className="relative flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-none border border-white/25 bg-navy-card p-8">
          {featured.photo_url && <Image src={featured.photo_url} alt={featured.student_name ?? ""} fill sizes="60vw" className="object-cover opacity-40" />}
          <div className="relative">
            {featured.org_name && <p className="font-ui text-sm font-semibold text-brand">{featured.org_name}</p>}
            <h3 className="mt-1 text-2xl font-extrabold">{featured.title}</h3>
            <p className="mt-2 text-slate-300">{featured.description}</p>
            {featured.student_name && <p className="mt-3 text-sm font-semibold">{featured.student_name}</p>}
          </div>
        </article>
        <ul className="grid gap-4">
          {rest.map((a) => (
            <li key={a.id} className="flex gap-4 rounded-none border border-white/20 bg-navy-card p-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-none bg-navy-2">{a.photo_url && <Image src={a.photo_url} alt="" fill sizes="80px" className="object-cover" />}</div>
              <div><h3 className="font-bold leading-snug">{a.title}</h3><p className="mt-1 text-sm text-slate-300">{a.student_name}{a.org_name ? `, ${a.org_name}` : ""}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export async function FeaturedProjects() {
  const { rows } = await fetchRows<ProjectRow>("projects", { eq: { status: "approved" }, order: { column: "created_at", ascending: false }, limit: 3 });
  return (
    <Section tone="light">
      <SectionHeading title="Student projects" text="Things SRMCEM students have built." action={<ButtonLink href="/projects" variant="secondary">All projects</ButtonLink>} />
      {rows.length ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{rows.map((p) => <ProjectCard key={p.id} p={p} />)}</div>
      ) : (
        <EmptyState title="No projects showcased yet" text="Students can submit their work from the dashboard. Approved projects appear here." action={<ButtonLink href="/dashboard/projects/new">Submit a project</ButtonLink>} />
      )}
    </Section>
  );
}

interface Media { id: string; url: string; caption: string | null }

export async function GalleryPreview() {
  const { rows } = await fetchRows<Media>("gallery_media", { order: { column: "created_at", ascending: false }, limit: 6 });
  if (!rows.length) return null;
  return (
    <Section tone="white">
      <SectionHeading title="From the gallery" action={<ButtonLink href="/gallery" variant="secondary">Open gallery</ButtonLink>} />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {rows.map((m) => (
          <li key={m.id} className="group relative aspect-[4/3] overflow-hidden rounded-none border border-ink bg-surface shadow-brutal-sm">
            <Image src={m.url} alt={m.caption ?? "Chapter event photo"} fill sizes="(min-width:768px) 33vw, 50vw" className="object-cover transition-transform duration-300 ease-expo group-hover:scale-[1.03]" loading="lazy" />
          </li>
        ))}
      </ul>
    </Section>
  );
}

export async function LatestAnnouncements() {
  const { rows } = await fetchRows<PostRow>("announcements", { eq: { status: "published" }, order: { column: "published_at", ascending: false }, limit: 3 });
  return (
    <Section tone="light">
      <SectionHeading title="Announcements" action={<ButtonLink href="/announcements" variant="secondary">All announcements</ButtonLink>} />
      {rows.length ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{rows.map((p) => <PostCard key={p.id} p={p} />)}</div>
      ) : (
        <EmptyState title="Nothing announced yet" text="Event updates, hackathon openings and articles will appear here." />
      )}
    </Section>
  );
}
