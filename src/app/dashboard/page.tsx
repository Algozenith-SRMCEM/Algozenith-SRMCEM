import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { Panel } from "@/features/dashboard/Panel";
import { studentRecords } from "@/features/dashboard/data";
import { checked, currentRegistrations } from "@/features/dashboard/records";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Student dashboard" };

export default async function DashboardPage() {
  const { db, user, rows } = await studentRecords();
  const [profile, projects, saved] = await Promise.all([
    db.from("profiles").select("full_name,branch,year,institution,course,graduation_year").eq("id", user.id).maybeSingle(),
    db.from("projects").select("id,title,status").eq("submitted_by", user.id),
    db.from("saved_resources").select("resource_id,resources(title,status)").eq("user_id", user.id)
      .returns<{ resource_id: string; resources: { title: string; status: string } | null }[]>(),
  ]);
  if (profile.error) throw new Error("Profile unavailable");
  const student = profile.data;
  const upcoming = currentRegistrations(rows, Date.now());
  const next = upcoming[0]?.events;
  return (
    <>
      <header>
        <p className="mb-2 font-ui text-xs font-bold uppercase tracking-widest">Student dashboard</p>
        <h1 className="text-4xl font-bold">Welcome, {student?.full_name || "student"}</h1>
        {student && Object.values(student).every(Boolean)
          ? <p>{student.branch} · Year {student.year} · {student.institution}</p>
          : <Link href="/dashboard/profile" className="underline">Complete your private profile</Link>}
      </header>
      <section className="space-y-4 border border-ink bg-[#C6C9FF] p-6 shadow-brutal">
        <p className="font-ui text-sm font-bold uppercase tracking-wider">{next ? "Next on your schedule" : "Get involved"}</p>
        <h2 className="text-3xl font-bold">{next?.title ?? "Find your next event"}</h2>
        <p>{next ? formatDate(next.starts_at, true) + " IST" : "You have no upcoming registrations. Explore workshops, contests and bootcamps."}</p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={next ? "/dashboard/passes" : "/events"}>{next ? "View passes" : "Browse events"}</ButtonLink>
          <ButtonLink variant="secondary" href={next ? `/events/${next.slug}` : "/community"}>{next ? "Event details" : "Join community"}</ButtonLink>
        </div>
      </section>
      <div className="grid gap-5 sm:grid-cols-2">
        <Panel title="Saved resources" empty="Save notes and guides from the library to find them here."
          action={<ButtonLink href="/resources" variant="secondary">Open library</ButtonLink>}>
          {checked(saved).map(({ resource_id, resources }) => resources?.status === "published" &&
            <li key={resource_id}><a className="underline" href={`/resources/${resource_id}/download`}>{resources.title}</a></li>)}
        </Panel>
        <Panel title="My projects" empty="You haven’t submitted a project yet."
          action={<ButtonLink href="/dashboard/projects/new" variant="secondary">Submit a project</ButtonLink>}>
          {checked(projects).map(p => <li key={p.id}>{p.title} · {p.status}</li>)}
        </Panel>
      </div>
    </>
  );
}
