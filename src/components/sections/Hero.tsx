import { ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";

export function Hero() {
  return (
    <section className="border-b border-ink bg-surface pb-16 pt-32 text-center text-ink sm:pb-24 sm:pt-40">
      <Container>
        <p className="mb-7 font-ui text-xs font-bold uppercase tracking-[0.16em]">AlgoZenith · SRMCEM Chapter</p>
        <h1 className="chapter-title text-[clamp(2.6rem,8vw,6.5rem)] font-extrabold leading-[1.06] tracking-tight">
          Your Tech Journey <br />
          <span className="bg-[linear-gradient(transparent_62%,#C6C9FF_62%)]">Starts Here.</span>
        </h1>
        <p className="mx-auto mt-7 max-w-xl text-lg text-mute">
          Practice DSA with peers, build your first web app and find teammates for your next hackathon in Lucknow.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <ButtonLink href="/events" className="text-base">Explore Events <ArrowUpRight aria-hidden size={18} /></ButtonLink>
          <ButtonLink href="/community" variant="secondary" className="text-base">Join Community</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
