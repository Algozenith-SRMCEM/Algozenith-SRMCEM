import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui/Section";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function Page() {
  return (
    <>
      <PageHeader title="Terms and Conditions" />
      <Section tone="white">
        <div className="mx-auto max-w-3xl space-y-4 text-slate-700">
          <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">Draft placeholder. Replace this page with the text approved by the chapter and college before launch.</p>
          <p>The chapter collects only the details needed to run events, applications and learning progress, and uses them for those purposes.</p>
        </div>
      </Section>
    </>
  );
}
