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
  Upcoming: "bg-blue-50 text-blue-700", Ongoing: "bg-emerald-50 text-emerald-700", Completed: "bg-slate-100 text-slate-600",
};

export function EventCard({ e }: { e: EventRow }) {
  const status = eventStatus(e.starts_at, e.ends_at);
  const open = e.registration_deadline ? new Date(e.registration_deadline) > new Date() : status === "Upcoming";
  const canRegister = open && status !== "Completed";
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-md">
      <Banner src={e.banner_url} alt={`${e.title} banner`} />
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
          <span className={cn("rounded-full px-2.5 py-1 font-semibold", statusStyle[status])}>{status}</span>
          <span className="rounded-full bg-surface px-2.5 py-1 font-medium text-slate-700">{e.category}</span>
          {e.is_demo && <span className="rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-700">Demo</span>}
        </div>
        <h3 className="text-lg font-bold leading-snug"><Link href={`/events/${e.slug}`} className="hover:text-brand">{e.title}</Link></h3>
        <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
          <li className="flex items-center gap-2"><Calendar className="h-4 w-4 shrink-0" />{formatDate(e.starts_at)}</li>
          <li className="flex items-center gap-2"><Clock className="h-4 w-4 shrink-0" />{new Date(e.starts_at).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })}</li>
          <li className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" />{e.venue ?? (e.meeting_url ? "Online" : "Venue to be announced")}</li>
        </ul>
        {e.registration_deadline && <p className="mt-3 text-xs text-slate-500">Register by {formatDate(e.registration_deadline)}</p>}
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
    <article className={cn("flex flex-col rounded-xl border p-6", dark ? "border-white/10 bg-navy-card text-white" : "border-line bg-white")}>
      <div className="mb-3 flex gap-2 text-xs">
        <span className={cn("rounded-full px-2.5 py-1 font-semibold", dark ? "bg-white/10" : "bg-blue-50 text-blue-700")}>{c.kind}</span>
        {c.is_demo && <span className="rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-700">Demo</span>}
      </div>
      <h3 className="text-lg font-bold"><Link href={`/competitions/${c.slug}`} className="hover:text-cyan-brand">{c.title}</Link></h3>
      <p className={cn("mt-2 line-clamp-3 text-sm", dark ? "text-slate-300" : "text-slate-600")}>{c.description}</p>
      <dl className={cn("mt-4 space-y-1 text-sm", dark ? "text-slate-300" : "text-slate-600")}>
        <div className="flex gap-2"><dt className="font-medium">Registration closes:</dt><dd>{formatDate(c.registration_closes)}</dd></div>
        <div className="flex gap-2"><dt className="font-medium">Team size:</dt><dd>{c.min_team_size === c.max_team_size ? c.max_team_size : `${c.min_team_size}-${c.max_team_size}`}</dd></div>
      </dl>
      <div className="mt-auto pt-5"><ButtonLink href={`/competitions/${c.slug}`} variant={dark ? "dark" : "secondary"} className="w-full">View details</ButtonLink></div>
    </article>
  );
}

export function ProjectCard({ p }: { p: ProjectRow }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-white">
      <Banner src={p.cover_url} alt={`${p.title} cover`} />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold"><Link href={`/projects/${p.slug}`} className="hover:text-brand">{p.title}</Link></h3>
        <p className="mt-2 line-clamp-3 text-sm text-slate-600">{p.description}</p>
        {p.tech_stack && <ul className="mt-3 flex flex-wrap gap-1.5">{p.tech_stack.map((t) => <li key={t} className="rounded bg-surface px-2 py-0.5 text-xs text-slate-700">{t}</li>)}</ul>}
        {p.member_names && <p className="mt-3 text-xs text-slate-500">By {p.member_names}</p>}
        <div className="mt-auto flex gap-3 pt-4 text-sm font-semibold text-brand">
          {p.github_url && <a href={p.github_url} target="_blank" rel="noopener noreferrer">GitHub</a>}
          {p.live_url && <a href={p.live_url} target="_blank" rel="noopener noreferrer">Live demo</a>}
        </div>
      </div>
    </article>
  );
}

export function PostCard({ p }: { p: PostRow }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-line bg-white">
      <Banner src={p.cover_url} alt="" className="aspect-[2/1]" />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium text-brand">{p.category}</p>
        <h3 className="mt-1 text-lg font-bold leading-snug"><Link href={`/announcements/${p.slug}`} className="hover:text-brand">{p.title}</Link></h3>
        <p className="mt-2 line-clamp-3 text-sm text-slate-600">{p.excerpt}</p>
        <p className="mt-auto pt-4 text-xs text-slate-500">{formatDate(p.published_at)}</p>
      </div>
    </article>
  );
}
