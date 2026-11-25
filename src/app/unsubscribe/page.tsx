import type { Metadata } from "next";
import { Container } from "@/components/ui/Section";
import { createAdminClient, isAdminClientConfigured } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

export default async function Unsubscribe({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  let done = false;
  if (token && /^[0-9a-f-]{36}$/i.test(token) && isAdminClientConfigured()) {
    const { data } = await createAdminClient().from("newsletter_subscribers").update({ unsubscribed_at: new Date().toISOString() }).eq("unsubscribe_token", token).select("id");
    done = Boolean(data?.length);
  }
  return (
    <Container className="py-24 text-center">
      <h1 className="text-3xl font-extrabold">{done ? "You are unsubscribed" : "Link not valid"}</h1>
      <p className="mt-3 text-slate-600">{done ? "You will no longer receive chapter emails." : "This unsubscribe link is invalid or has expired."}</p>
    </Container>
  );
}
