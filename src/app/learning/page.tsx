import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section } from "@/components/ui/Section";

export const metadata: Metadata = { title: "Learning Hub", description: "Curated DSA, development and developer toolkit learning paths for SRMCEM students." };
export const revalidate = 300;

const sections = [
  { id: "dsa", title: "Data Structures and Algorithms" },
  { id: "development", title: "Development" },
  { id: "toolkit", title: "Developer Toolkit" },
];

export default function LearningPage() {
  return (
    <>
      <PageHeader title="Learning Hub" text="Start with the first-year roadmap or browse the chapter’s public resources.">
        <Link href="/learning/roadmap" className="font-semibold underline">First-year roadmap</Link>
      </PageHeader>
      {sections.map(({ id, title }) => (
        <Section key={id} id={id}>
          <h2 className="text-2xl font-bold">{title}</h2>
          <Link className="underline" href="/resources">Browse the resource library</Link>
        </Section>
      ))}
    </>
  );
}
