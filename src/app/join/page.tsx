import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui/Section";
import { JoinForm } from "@/features/forms/JoinForm";

export const metadata: Metadata = { title: "Join Us", description: "Apply for membership in the AlgoZenith SRMCEM Chapter." };

export default function JoinPage() {
  return (
    <>
      <PageHeader title="Your technical journey starts here" text="Join for learning paths, workshops, competitions, mentorship and a community of builders. Applying does not grant any coordinator or admin role." />
      <Section tone="light">
        <div className="mx-auto max-w-3xl rounded-xl border border-line bg-white p-6 sm:p-8"><JoinForm /></div>
      </Section>
    </>
  );
}
