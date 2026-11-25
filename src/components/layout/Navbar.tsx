"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { nav } from "@/config/site";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function Navbar({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => { setOpen(false); setDropdown(false); }, [pathname]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setDropdown(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setDropdown(false); setOpen(false); } };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, []);

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const cta = signedIn ? { href: "/dashboard", label: "Dashboard" } : { href: "/login", label: "Log in" };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) =>
              item.children ? (
                <li key={item.label} ref={ref} className="relative">
                  <button aria-expanded={dropdown} aria-haspopup="true" onClick={() => setDropdown((v) => !v)}
                    className={cn("flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium hover:text-brand", active(item.href) ? "text-brand" : "text-slate-700")}>
                    {item.label}<ChevronDown className={cn("h-4 w-4 transition-transform", dropdown && "rotate-180")} />
                  </button>
                  {dropdown && (
                    <ul className="absolute left-0 top-full mt-2 w-72 rounded-xl border border-line bg-white p-2 shadow-lg">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="block rounded-lg px-3 py-2.5 hover:bg-surface">
                            <span className="block text-sm font-semibold">{c.label}</span>
                            <span className="block text-xs text-slate-600">{c.desc}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={item.label}>
                  <Link href={item.href} aria-current={active(item.href) ? "page" : undefined}
                    className={cn("rounded-lg px-3 py-2 text-sm font-medium hover:text-brand", active(item.href) ? "text-brand" : "text-slate-700")}>
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>
        <div className="hidden lg:block"><ButtonLink href={cta.href}>{cta.label}</ButtonLink></div>
        <button className="grid h-11 w-11 place-items-center rounded-lg border border-line lg:hidden" aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && (
        <nav aria-label="Mobile" className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-line bg-white px-4 pb-6 pt-2 lg:hidden">
          <ul className="space-y-1">
            {nav.flatMap((i) => (i.children ? [{ label: i.label, href: i.href }, ...i.children.slice(1)] : [i])).map((i) => (
              <li key={i.href + i.label}>
                <Link href={i.href} className={cn("block rounded-lg px-3 py-3 text-base font-medium", active(i.href) ? "bg-surface text-brand" : "text-slate-800")}>{i.label}</Link>
              </li>
            ))}
          </ul>
          <ButtonLink href={cta.href} className="mt-4 w-full">{cta.label}</ButtonLink>
        </nav>
      )}
    </header>
  );
}
