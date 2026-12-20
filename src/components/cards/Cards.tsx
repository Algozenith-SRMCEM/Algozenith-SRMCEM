import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin, Clock } from "lucide-react";
import type { EventRow, PostRow, ProjectRow, CompetitionRow } from "@/types";
import { eventStatus, formatDate, cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";

export function Banner({ src, alt, className }: { src?: string | null; alt: string; className?: string }) {
  return src ? (
    <div className={cn("relative aspect-[16/9] w-full overflow-hidden bg-slate-200", className)}>
      <Image src={src} alt={alt} fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" />
    </div>
  ) : (
    <div className={cn("grid aspect-[16/9] w-full place-items-center bg-navy-card text-sm text-slate-400", className)} aria-hidden>
      Banner placeholder
    </div>
  );
}

const statusStyle: Record<string, string> = {
  Upcoming: "border border-ink bg-brand text-ink", Ongoing: "border border-ink bg-sky text-ink", Completed: "border border-line bg-surface text-mute",
};

export function EventCard({ e }: { e: EventRow }) {
  const status = e.cancelled_at ? "Cancelled" : eventStatus(e.starts_at, e.ends_at);
  const open = e.registration_deadline ? new Date(e.registration_deadline) > new Date() : status === "Upcoming";
  const canRegister = !e.cancelled_at && open && status !== "Completed";
  return (
    <article className="flex flex-col overflow-hidden rounded-none border border-ink bg-white shadow-brutal-lg">
      <Banner src={e.banner_url} alt={`${e.title} banner`} />
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2 font-ui text-xs">
          <span className={cn("rounded-none px-2.5 py-1 font-semibold", statusStyle[status])}>{status}</span>
          <span className="rounded-none border border-line bg-surface px-2.5 py-1 font-medium text-ink">{e.category}</span>
          {e.is_demo && <span className="rounded-none border border-ink bg-amber-100 px-2.5 py-1 font-medium text-ink">Demo</span>}
        </div>
        <h3 className="text-lg font-bold leading-snug text-ink"><Link href={`/events/${e.slug}`} className="hover:underline">{e.title}</Link></h3>
        <ul className="mt-3 space-y-1.5 text-sm text-mute">
          <li className="flex items-center gap-2"><Calendar className="h-4 w-4 shrink-0 text-ink" />{formatDate(e.starts_at)}</li>
          <li className="flex items-center gap-2"><Clock className="h-4 w-4 shrink-0 text-ink" />{new Date(e.starts_at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}</li>
          <li className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0 text-ink" />{e.venue ?? "Venue to be announced"}</li>
        </ul>
        {e.registration_deadline && <p className="mt-3 text-xs text-mute">Register by {formatDate(e.registration_deadline)}</p>}
        <div className="mt-auto pt-5">
          <ButtonLink href={`/events/${e.slug}`} variant={canRegister ? "primary" : "secondary"} className="w-full">
            {canRegister ? "Register" : "View details"}
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}

export function CompetitionCard({ c, dark }: { c: CompetitionRow; dark?: boolean }) {
  return (
    <article className={cn("flex flex-col rounded-none border p-6", dark ? "border-white/25 bg-navy-card text-white" : "border-ink bg-white shadow-brutal-lg")}>
      <div className="mb-3 flex gap-2 font-ui text-xs">
        <span className={cn("rounded-none px-2.5 py-1 font-semibold", dark ? "border border-ink bg-brand text-ink" : "border border-ink bg-brand text-ink")}>{c.kind}</span>
        {c.is_demo && <span className="rounded-none border border-ink bg-amber-100 px-2.5 py-1 font-medium text-ink">Demo</span>}
      </div>
      <h3 className="text-lg font-bold"><Link href={`/competitions/${c.slug}`} className={dark ? "hover:text-brand" : "hover:underline"}>{c.title}</Link></h3>
      <p className={cn("mt-2 line-clamp-3 text-sm", dark ? "text-slate-300" : "text-mute")}>{c.description}</p>
      <dl className={cn("mt-4 space-y-1 text-sm", dark ? "text-slate-300" : "text-mute")}>
        <div className="flex gap-2"><dt className="font-medium">Registration closes:</dt><dd>{formatDate(c.registration_closes)}</dd></div>
        <div className="flex gap-2"><dt className="font-medium">Team size:</dt><dd>{c.min_team_size === c.max_team_size ? c.max_team_size : `${c.min_team_size}-${c.max_team_size}`}</dd></div>
      </dl>
      <div className="mt-auto pt-5"><ButtonLink href={`/competitions/${c.slug}`} variant={dark ? "primary" : "secondary"} className="w-full">View details</ButtonLink></div>
    </article>
  );
}

export function ProjectCard({ p }: { p: ProjectRow }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-none border border-ink bg-white shadow-brutal-lg">
      <Banner src={p.cover_url} alt={`${p.title} cover`} />
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-lg font-bold text-ink"><Link href={`/projects/${p.slug}`} className="hover:underline">{p.title}</Link></h3>
        <p className="mt-2 line-clamp-3 text-sm text-mute">{p.description}</p>
        {p.tech_stack && <ul className="mt-3 flex flex-wrap gap-1.5">{p.tech_stack.map((t) => <li key={t} className="rounded-none border border-line bg-surface px-2 py-0.5 font-ui text-xs text-ink">{t}</li>)}</ul>}
        {p.member_names && <p className="mt-3 text-xs text-mute">By {p.member_names}</p>}
        <div className="mt-auto flex gap-4 pt-4 font-ui text-sm font-semibold text-ink">
          {p.github_url && <a href={p.github_url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:bg-brand">GitHub</a>}
          {p.live_url && <a href={p.live_url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:bg-brand">Live demo</a>}
        </div>
      </div>
    </article>
  );
}

export function PostCard({ p }: { p: PostRow }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-none border border-ink bg-white shadow-brutal-lg">
      <Banner src={p.cover_url} alt="" className="aspect-[2/1]" />
      <div className="flex flex-1 flex-col p-6">
        <p className="font-ui text-xs font-semibold text-ink">{p.category}</p>
        <h3 className="mt-1 text-lg font-bold leading-snug text-ink"><Link href={`/announcements/${p.slug}`} className="hover:underline">{p.title}</Link></h3>
        <p className="mt-2 line-clamp-3 text-sm text-mute">{p.excerpt}</p>
        <p className="mt-auto pt-4 font-ui text-xs text-mute">{formatDate(p.published_at)}</p>
      </div>
    </article>
  );
}
