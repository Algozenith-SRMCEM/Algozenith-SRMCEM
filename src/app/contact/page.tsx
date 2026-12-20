import { fetchRows } from "@/lib/data";
import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui/Section";
import { ContactForm } from "@/features/forms/ContactForm";

export const metadata: Metadata = { title: "Contact Us", description: "Send a message to the AlgoZenith SRMCEM Chapter team." };

export default async function ContactPage() {
  const { rows } = await fetchRows<{key:string;value:string}>("site_settings",{select:"key,value"});
  const settings = Object.fromEntries(rows.map(r => [r.key,r.value]));
  return (
    <>
      <PageHeader title="Contact us" text="Questions about events, membership or collaborations? Send us a message." />
      <Section tone="light"><div className="mx-auto max-w-2xl rounded-none border border-ink bg-white p-6 shadow-brutal-lg sm:p-8"><address className="mb-6 space-y-2 not-italic">
        {settings.contact_email && <a className="block underline" href={"mailto:"+settings.contact_email}>{settings.contact_email}</a>}
        {settings.contact_phone && <p>{settings.contact_phone}</p>}
        {settings.address && <p>{settings.address}</p>}
      </address><ContactForm /></div></Section>
    </>
  );
}
