import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";

export const metadata: Metadata = { title: "Application received", robots: { index: false } };

export default function JoinSuccess() {
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_COMMUNITY_URL;
  return (
    <Container className="py-24 text-center">
      <h1 className="text-4xl font-extrabold">Application received</h1>
      <p className="mx-auto mt-4 max-w-lg text-slate-600">Thank you. The chapter team will review your application and contact you on the email you provided.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {wa && <ButtonLink href={wa}>Join the WhatsApp community</ButtonLink>}
        <ButtonLink href="/learning/roadmap" variant="secondary">Start with the roadmap</ButtonLink>
      </div>
    </Container>
  );
}
