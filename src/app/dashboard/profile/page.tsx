import type { Metadata } from "next";
import { requireUser } from "@/lib/supabase/auth";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/features/forms/ProfileForm";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };

export default async function ProfilePage() {
  const user = await requireUser();
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return (
    <div className="max-w-xl">
      <h1 className="mb-6 text-3xl font-extrabold">Profile</h1>
      <p className="mb-6 text-sm text-slate-600">Signed in as {user.email}</p>
      <ProfileForm defaults={{ fullName: p?.full_name ?? "", phone: p?.phone ?? "", branch: p?.branch ?? "", year: p?.year ? (String(p.year) as "1") : "", githubUrl: p?.github_url ?? "", linkedinUrl: p?.linkedin_url ?? "", bio: p?.bio ?? "" }} />
    </div>
  );
}
