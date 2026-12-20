import { redirect } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { PageHeader, Section } from "@/components/ui/Section";
import { getUser } from "@/lib/supabase/auth";
import { communityLinks } from "@/lib/community";
import { fetchRows } from "@/lib/data";

export const metadata = { title: "Community", robots: { index: false } };

export default async function CommunityPage() {
  if (!(await getUser())) redirect("/login?next=/community");
  const { rows } = await fetchRows<{ value: string }>("site_settings", {
    select: "value", eq: { key: "whatsapp_url" },
  });
  const links = communityLinks(rows[0]?.value ?? "");
  return (
    <>
      <PageHeader title="Join the community" text="Choose your year’s WhatsApp group for event reminders and discussions." />
      <Section tone="white">
        <div className="flex flex-wrap gap-4">
          {links.length ? links.map(({ label, href }) => (
            <ButtonLink key={label} href={href}>{label}</ButtonLink>
          )) : <p>Group invites are unavailable. Check back soon or contact the chapter.</p>}
        </div>
        <ButtonLink className="mt-8" href="/contact" variant="secondary">Contact the chapter</ButtonLink>
      </Section>
    </>
  );
}
