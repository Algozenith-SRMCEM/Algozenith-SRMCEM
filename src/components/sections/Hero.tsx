import { ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";

export function Hero() {
  return (
    <section className="border-b border-ink bg-surface pb-20 pt-32 text-center text-ink sm:pb-28 sm:pt-40">
      <Container>
        <h1 className="mx-auto max-w-5xl text-[clamp(2.65rem,7.5vw,6.25rem)] font-extrabold leading-[1.04] tracking-[-0.025em] text-ink">
          Your Tech Journey{" "}
          <span className="underline decoration-[#AACDDC] decoration-[0.18em] underline-offset-[-0.06em] [text-decoration-skip-ink:none]">Starts Here.</span>
        </h1>
        <p className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-mute sm:text-lg">
          Practice DSA with peers, build your first web app and find teammates for your next hackathon in Lucknow.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <ButtonLink href="/events" variant="dark" className="bg-navy-2 px-6 py-3 text-base hover:bg-navy">
            Explore Events <ArrowUpRight aria-hidden size={18} />
          </ButtonLink>
          <ButtonLink href="/community" variant="secondary" className="px-6 py-3 text-base">
            Join Community
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
