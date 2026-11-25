import { signOut } from "./actions";

export function SignOutButton({ className }: { className?: string }) {
  return <form action={signOut}><button className={className ?? "text-sm font-medium text-slate-700 hover:text-brand"}>Log out</button></form>;
}
