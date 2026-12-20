import { requireUser } from "@/lib/supabase/auth";
import { Container } from "@/components/ui/Section";
import { Navigation } from "@/features/dashboard/Navigation";
import { SignOutButton } from "@/features/auth/SignOutButton";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return (
    <Container className="grid items-start gap-6 pb-24 pt-4 md:grid-cols-[210px_1fr] md:gap-10 md:py-10">
      <Navigation />
      <div className="min-w-0 space-y-6 [overflow-wrap:anywhere]">
        {children}
        <SignOutButton className="min-h-11 font-semibold underline" />
      </div>
    </Container>
  );
}
