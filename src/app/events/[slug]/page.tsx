import { GuestCancellation } from "@/features/events/GuestCancellation";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, MapPin, User, ListChecks } from "lucide-react";
import { Banner } from "@/components/cards/Cards";
import { Section } from "@/components/ui/Section";
import { fetchOne, fetchRows } from "@/lib/data";
import type { EventRow } from "@/types";
import { eventStatus, formatDate } from "@/lib/utils";
import { getUser } from "@/lib/supabase/auth";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { RegisterForm } from "@/features/events/RegisterForm";
import { ButtonLink } from "@/components/ui/Button";

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const e = await fetchOne<EventRow>("events", "slug", slug, { status: "published" });
  if (!e) return { title: "Event" };
  return { title: e.title, description: e.description?.slice(0, 160), openGraph: { title: e.title, images: e.banner_url ? [e.banner_url] : [] } };
}

export default async function EventPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const e = await fetchOne<EventRow>("events", "slug", slug, { status: "published" });
  if (!e) notFound();

  const stamp = (date: string) => new Date(date).toISOString().replace(/[-:]/g,"").slice(0,15)+"Z";
  const calendar = new URLSearchParams({ action:"TEMPLATE",text:e.title,location:e.venue ?? "",
    dates:stamp(e.starts_at)+"/"+stamp(e.ends_at ?? new Date(Date.parse(e.starts_at)+3*3600000).toISOString()) });
  const status = eventStatus(e.starts_at, e.ends_at);
  const deadlinePassed = new Date() >= new Date(e.registration_deadline ?? e.starts_at);
  const user = isSupabaseConfigured() ? await getUser() : null;
  let registered = false; let remaining: number | null = null;
  if (e.capacity && isSupabaseConfigured()) {
    const { data: count } = await (await createClient()).rpc("event_registration_count", { p_event_id: e.id });
    if (typeof count === "number") remaining = Math.max(0, e.capacity - count);
  }
  const full = remaining === 0;
  let defaults = {};
  if (user) {
    const supabase = await createClient();
    const [{ data: reg }, { data: prof }] = await Promise.all([
      supabase.from("event_registrations").select("id").eq("event_id", e.id).eq("user_id", user.id).neq("status","cancelled").maybeSingle(),
      supabase.from("profiles").select("full_name,college_email,institution,roll_number,phone,branch,year").eq("id", user.id).maybeSingle(),

    ]);
    registered = Boolean(reg);

    defaults = { institution: prof?.institution ?? "", roll: prof?.roll_number ?? "", fullName: prof?.full_name ?? "", email: user.email ?? "", phone: prof?.phone ?? "", branch: prof?.branch ?? "", year: prof?.year ? String(prof.year) : "" };
  }
  const meeting = registered && !e.cancelled_at
    ? (await (await createClient()).from("event_meetings").select("meeting_url").eq("event_id",e.id).maybeSingle()).data : null;
  const { rows: questions } = await fetchRows<{ id: string; prompt: string; required: boolean; options: string[] | null }>(
    "registration_questions", { eq: { event_id: e.id }, order: { column: "position" } });
  const { rows: docs } = await fetchRows<{ id: string; title: string; url: string }>("event_documents", { eq: { event_id: e.id } });
  const { rows: photos } = await fetchRows<{ id: string; url: string; caption: string | null }>("gallery_media", { select: "id,url,caption,gallery_albums!inner(status)", eq: { event_id: e.id, "gallery_albums.status": "published" }, limit: 6 });

  return (
    <>
      <div className="bg-navy"><Banner src={e.banner_url} alt={`${e.title} banner`} className="mx-auto max-h-[420px] max-w-7xl" /></div>
      <Section tone="white">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <p className="inline-block border border-ink bg-brand px-2.5 py-0.5 font-ui text-xs font-semibold text-ink">{e.category} &middot; {status}{e.is_demo ? " &middot; Demo content" : ""}</p>
            <h1 className="mt-2 text-3xl font-extrabold text-ink sm:text-4xl">{e.title}</h1>
            <dl className="mt-6 grid gap-3 text-sm text-ink/85 sm:grid-cols-2">
              <Info icon={Calendar} label="When">{formatDate(e.starts_at, true)}{e.ends_at ? ` to ${formatDate(e.ends_at, true)}` : ""}</Info>
              <Info icon={MapPin} label="Where">{[e.event_mode,e.venue].filter(Boolean).join(" · ") || "To be announced"}</Info>
              {e.speaker_name && <Info icon={User} label="Speaker">{e.speaker_name}</Info>}
              {e.eligibility && <Info icon={ListChecks} label="Eligibility">{e.eligibility}</Info>}
            </dl>
            {!e.cancelled_at && <div className="mt-5 flex flex-wrap gap-5">
              <a className="underline" href={"https://calendar.google.com/calendar/render?"+calendar} target="_blank" rel="noreferrer">Add to Google Calendar</a>
              {e.event_mode !== "Online" && e.venue && !/online|virtual|https?:/i.test(e.venue) && <a className="underline" href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(e.venue)} target="_blank" rel="noreferrer">Find venue</a>}
            </div>}
            {e.description && <div className="mt-8 whitespace-pre-line leading-relaxed text-ink/85">{e.description}</div>}
            {e.speaker_bio && <><h2 className="mt-10 text-xl font-extrabold text-ink">About the speaker</h2><p className="mt-2 text-ink/85">{e.speaker_bio}</p></>}
            {docs.length > 0 && <><h2 className="mt-10 text-xl font-extrabold text-ink">Related documents</h2><ul className="mt-3 space-y-2">{docs.map((d) => <li key={d.id}><a className="text-ink underline underline-offset-4 hover:bg-brand" href={d.url} target="_blank" rel="noopener noreferrer">{d.title}</a></li>)}</ul></>}
            {e.recap && <><h2 className="mt-10 text-xl font-extrabold text-ink">Event recap</h2><p className="mt-2 whitespace-pre-line text-ink/85">{e.recap}</p></>}
            {photos.length > 0 && <><h2 className="mt-10 text-xl font-extrabold text-ink">Event gallery</h2><ul className="mt-3 grid grid-cols-3 gap-2">{photos.map((p) => <li key={p.id}><Link href="/gallery"><span className="sr-only">{p.caption}</span><div className="aspect-square border border-ink bg-cover bg-center shadow-brutal-sm" style={{ backgroundImage: `url(${p.url})` }} /></Link></li>)}</ul></>}
          </div>
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-none border border-ink bg-surface p-6 shadow-brutal-lg">
              <h2 className="font-heading text-xl font-extrabold">Registration</h2>
              <p className="mt-1 text-sm text-slate-600">{e.registration_deadline ? `${deadlinePassed ? "Closed" : "Closes"} ${formatDate(e.registration_deadline, true)} IST` : `Registration ${deadlinePassed ? "closed" : "closes"} at the event start (IST)`}</p>
              <div className="mt-5">
                {remaining !== null && !deadlinePassed && !e.cancelled_at && <p className="font-semibold">{remaining} of {e.capacity} seats available</p>}
                {e.eligible_years && <p>Eligible years · {e.eligible_years.join(", ")}</p>}
                <p className="mb-4 text-sm">Cancel before {formatDate(e.cancellation_deadline ?? e.starts_at, true)} IST</p>
                {e.cancelled_at ? <p role="status">Event cancelled. All passes have been revoked.</p>
                : status === "Completed" ? <p className="text-sm text-slate-700">This event has ended.</p>
                : registered ? <p className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">You are registered for this event. <Link className="underline" href="/dashboard/registrations">View in dashboard</Link></p>
                : deadlinePassed ? <p className="text-sm text-slate-700">Registration has closed.</p>
                : full ? <p className="text-sm text-slate-700">This event is full.</p>
                : !user && e.registration_mode === "account" ? <ButtonLink href={`/login?next=/events/${slug}`} className="w-full">Log in to register</ButtonLink>
                : <>
                  {!user && e.registration_mode === "both" && <p className="mb-4"><Link className="underline" href={`/login?next=/events/${slug}`}>Sign in</Link> or register as a guest below.</p>}
                  {e.registration_mode === "guest" && <p>Guest registration only. Save the receipt after registering.</p>}
                  <RegisterForm guest={!user || e.registration_mode === "guest"} questions={questions} eventId={e.id} defaults={defaults} />
                </>}
                {meeting?.meeting_url?.startsWith("https://") && <ButtonLink href={meeting.meeting_url} className="mt-3">Join online meeting</ButtonLink>}
                <GuestCancellation />
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}

function Info({ icon: Icon, label, children }: { icon: React.ComponentType<{ className?: string }>; label: string; children: React.ReactNode }) {
  return <div className="flex gap-3"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-ink" /><div><dt className="font-semibold text-ink">{label}</dt><dd>{children}</dd></div></div>;
}
