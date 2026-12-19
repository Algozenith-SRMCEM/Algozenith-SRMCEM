import { deleteAccount } from "@/features/auth/actions";
import { safeNext } from "@/lib/utils";
import type { Metadata } from "next";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/features/forms/ProfileForm";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const user = await requireUser();
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return (
    <div className="max-w-xl">
      <h1 className="mb-6 text-3xl font-extrabold">Profile</h1>
      <p className="mb-6 text-sm text-slate-600">Signed in as {user.email}</p>
      {error && <p role="alert">{error === "invite" ? "Invitation could not be applied. Contact the Chapter Lead." : "Deletion could not be completed. Check the confirmation and transfer active responsibilities first."}</p>}
      <ProfileForm next={next ? safeNext(next) : undefined} defaults={{
        institution: p?.institution ?? "", course: p?.course ?? "", graduationYear: String(p?.graduation_year ?? ""),
        roll: p?.roll_number ?? "", interests: p?.interests?.join(", ") ?? "", fullName: p?.full_name ?? "", phone: p?.phone ?? "", branch: p?.branch ?? "", year: p?.year ? (String(p.year) as "1") : undefined, githubUrl: p?.github_url ?? "", linkedinUrl: p?.linkedin_url ?? "", bio: p?.bio ?? "" }} />
      <details className="mt-10">
        <summary>Delete account</summary>
        <form action={deleteAccount} className="space-y-3">
          <p>Permanent deletion removes your private account, linked registrations, attendance and certificates. External copies may remain. Choose the same Google account to confirm.</p>
          <label>Type DELETE<input name="confirmation" className="input" required pattern="DELETE" /></label>
          <button className="underline">Confirm deletion with Google</button>
        </form>
      </details>
    </div>
  );
}
