import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui/Section";
import { ContactForm } from "@/features/forms/ContactForm";

export const metadata: Metadata = { title: "Contact Us", description: "Send a message to the AlgoZenith SRMCEM Chapter team." };

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact us" text="Questions about events, membership or collaborations? Send us a message." />
      <Section tone="light"><div className="mx-auto max-w-2xl rounded-xl border border-line bg-white p-6 sm:p-8"><ContactForm /></div></Section>
    </>
  );
}
