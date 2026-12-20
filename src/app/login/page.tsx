import type { Metadata } from "next";
import { Container } from "@/components/ui/Section";
import { AuthForm } from "@/features/auth/AuthForm";
import { safeNext } from "@/lib/utils";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; deleted?: string; error?: string }> }) {
  const sp = await searchParams;
  return (
    <Container className="py-16">
      <div className="mx-auto max-w-md rounded-none border border-ink bg-white p-6 shadow-brutal-lg sm:p-8">
        <h1 className="mb-6 text-2xl font-extrabold text-ink">Log in</h1>
        {sp.error === "forbidden" && <p role="alert" className="mb-4 rounded-none border border-red-700 bg-red-50 p-3 text-sm text-red-700">This account does not have admin access.</p>}
        {sp.error && sp.error !== "forbidden" && <p role="alert">Sign-in or account verification failed. Check your Google account and try again.</p>}
        {sp.deleted === "1" && <p role="status">Account deleted.</p>}
        <AuthForm next={safeNext(sp.next)}  />
      </div>
    </Container>
  );
}
