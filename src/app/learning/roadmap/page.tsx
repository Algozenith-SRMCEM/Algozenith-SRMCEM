import type { Metadata } from "next";
import { PageHeader, Section } from "@/components/ui/Section";
import { Roadmap } from "@/components/sections/RoadmapSection";

export const metadata: Metadata = { title: "Your First Year in Tech", description: "An illustrative month-by-month roadmap for first-year students." };

export default function RoadmapPage() {
  return (
    <>
      <PageHeader title="Your first year in tech" text="From programming fundamentals to a first hackathon and interview preparation. Use it as a guide at your own pace." />
      <Section tone="light"><Roadmap full /></Section>
    </>
  );
}
