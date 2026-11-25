import Link from "next/link";
import { site } from "@/config/site";

/** Placeholder mark - replace with the official AlgoZenith and SRMCEM logo files in /public. */
export function Logo({ dark }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3" aria-label="AlgoZenith SRMCEM Chapter home">
      <span aria-hidden className="grid h-10 w-10 place-items-center rounded-lg bg-brand font-heading text-lg font-extrabold text-white">Z</span>
      <span className="leading-tight">
        <span className={`block font-heading text-lg font-extrabold ${dark ? "text-white" : "text-ink"}`}>{site.name}</span>
        <span className={`block text-xs ${dark ? "text-slate-300" : "text-slate-600"}`}>{site.chapter}</span>
      </span>
    </Link>
  );
}
