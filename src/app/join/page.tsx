import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui/Section";
import { JoinForm } from "@/features/forms/JoinForm";

export const metadata: Metadata = { title: "Join Organizing Team", description: "Apply to help run the AlgoZenith SRMCEM Chapter." };

export default function JoinPage() {
  return (
    <>
      <PageHeader title="Join Organizing Team" text="Help run workshops, contests and chapter activities. Students can attend events without applying. Applications do not grant staff access." />
      <Section tone="light">
        <div className="mx-auto max-w-3xl rounded-xl border border-line bg-white p-6 sm:p-8"><JoinForm /></div>
      </Section>
    </>
  );
}
