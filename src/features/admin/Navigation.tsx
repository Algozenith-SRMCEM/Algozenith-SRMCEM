"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

export function PublicOnly({ children }: { children: ReactNode }) {
  const path = usePathname();
  return path === "/admin" || path.startsWith("/admin/") ? null : children;
}

export function AdminMenu({ children }: { children: ReactNode }) {
  const [expanded, toggle] = useState(false);
  return <>
    <button className="mt-3 w-full border border-white/40 p-2 text-white md:hidden"
      aria-expanded={expanded} aria-controls="admin-links" onClick={() => toggle(!expanded)}>
      {expanded ? "Close navigation" : "Admin navigation"}
    </button>
    <nav aria-label="Admin" id="admin-links" onClick={event => { if (event.target instanceof Element && event.target.closest("a")) toggle(false); }} className={`mt-4 space-y-1 text-sm md:block ${expanded ? "block" : "hidden"}`}>
      {children}
    </nav>
  </>;
}

export function AdminLink({ href, children }: { href: string; children: ReactNode }) {
  const path = usePathname();
  const current = path === href || (href !== "/admin" && path.startsWith(href + "/"));
  return <Link href={href} aria-current={current ? "page" : undefined}
    className={`block rounded-lg px-3 py-2 ${current ? "bg-white font-bold text-navy" : "text-white hover:bg-white/15"}`}>
    {children}
  </Link>;
}
