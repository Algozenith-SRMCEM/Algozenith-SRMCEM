import { signIn } from "./actions";
import { Button } from "@/components/ui/Button";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export function AuthForm({ next }: { next: string }) {
  const enabled = isSupabaseConfigured();
  return <form action={signIn.bind(null, next)} className="space-y-4">
    <p>Use your Google account to sign in or create your private student profile.</p>
    <Button type="submit" disabled={!enabled}>Continue with Google</Button>
    {!enabled && <p role="status">Google sign-in is unavailable until Supabase is configured.</p>}
  </form>;
}
