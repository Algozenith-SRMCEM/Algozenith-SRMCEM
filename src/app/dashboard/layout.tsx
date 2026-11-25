import Link from "next/link";
import { requireUser } from "@/lib/supabase/auth";
import { Container } from "@/components/ui/Section";
import { SignOutButton } from "@/features/auth/SignOutButton";

export const dynamic = "force-dynamic";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/progress", label: "My learning" },
  { href: "/dashboard/registrations", label: "Events and competitions" },
  { href: "/dashboard/projects/new", label: "Submit a project" },
  { href: "/dashboard/profile", label: "Profile" },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return (
    <Container className="grid gap-8 py-10 md:grid-cols-[220px_1fr]">
      <aside>
        <nav aria-label="Dashboard" className="flex gap-2 overflow-x-auto md:flex-col md:gap-1">
          {links.map((l) => <Link key={l.href} href={l.href} className="shrink-0 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-white hover:text-brand">{l.label}</Link>)}
          <div className="px-3 py-2.5"><SignOutButton /></div>
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </Container>
  );
}
