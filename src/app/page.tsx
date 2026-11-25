import { Hero } from "@/components/sections/Hero";
import { AboutIntro, Domains, JoinCta, Philosophies } from "@/components/sections/Static";
import { Roadmap } from "@/components/sections/RoadmapSection";
import { Section, SectionHeading } from "@/components/ui/Section";
import {
  Achievements, CompetitionsShowcase, FeaturedProjects, GalleryPreview, LatestAnnouncements, SuccessStories, UpcomingEvents,
} from "@/components/sections/HomeData";

export const revalidate = 300;

export default function HomePage() {
  return (
    <>
      <Hero />
      <AboutIntro />
      <Philosophies />
      <Domains />
      <Section tone="white" id="roadmap">
        <SectionHeading title="Your first year in tech" text="Pick a stage to see what to learn and what you should be able to do by the end of it." />
        <Roadmap />
      </Section>
      <UpcomingEvents />
      <CompetitionsShowcase />
      <SuccessStories />
      <Achievements />
      <FeaturedProjects />
      <GalleryPreview />
      <LatestAnnouncements />
      <JoinCta />
    </>
  );
}
