import { requireUser } from "@/lib/supabase/auth";
import { deleteAccount } from "@/features/auth/actions";
import { ButtonLink } from "@/components/ui/Button";

export const metadata = { title: "Account settings" };

export default async function Settings() {
  const user = await requireUser();
  return (
    <section className="space-y-5 border border-ink bg-white p-6 shadow-brutal-sm">
      <h1 className="text-3xl font-bold">Account settings</h1>
      <p>Signed in with Google as {user.email}. Your student profile is private.</p>
      <ButtonLink href="/dashboard/profile">Edit profile</ButtonLink>
      <details className="mt-10">
        <summary>Delete account</summary>
        <form action={deleteAccount} className="space-y-3">
          <p>Permanent deletion removes your private account, linked registrations, attendance and certificates. External copies may remain. Choose the same Google account to confirm.</p>
          <label>Type DELETE<input name="confirmation" className="input" required pattern="DELETE" /></label>
          <button className="underline">Confirm deletion with Google</button>
        </form>
      </details>
    </section>
  );
}
